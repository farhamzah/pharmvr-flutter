// Actual Chrome renderer, deterministic local Flutter fixture only. No credentials.
import {mkdirSync, writeFileSync, readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const origin = process.env.PHVR_BROWSER_ORIGIN || 'http://127.0.0.1:5365';
if(!['http://127.0.0.1:5365','http://127.0.0.1:5366','http://127.0.0.1:5367'].includes(origin)) throw Error('Only isolated static origins allowed');
const output = fileURLToPath(new URL('./evidence/'+(process.env.PHVR_CAPTURE_SET || 'after')+'/', import.meta.url));
const pause = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(output, {recursive:true});
const owner=JSON.parse(readFileSync(new URL('./processes.json',import.meta.url)));
if(!owner.chrome.command.includes('--remote-debugging-port=9276') || process.env.PHVR_DEBUG_PORT!=='9276')throw Error('Task browser receipt required');
if(!Number.isInteger(owner.chrome.pid))throw Error('Invalid browser PID receipt');
const actual=JSON.parse(execFileSync('powershell.exe',['-NoProfile','-Command',`Get-CimInstance Win32_Process -Filter 'ProcessId=${owner.chrome.pid}' | Select-Object ProcessId,CommandLine | ConvertTo-Json -Compress`],{encoding:'utf8'}));
if(!actual?.CommandLine?.includes('phvr-next-005b-unified-copy')||!actual.CommandLine.includes('next005b-chrome')||!actual.CommandLine.includes('--remote-debugging-port=9276'))throw Error('Actual browser identity mismatch');
const tabs = await fetch('http://127.0.0.1:'+(process.env.PHVR_DEBUG_PORT || '9276')+'/json/list').then(r=>r.json());
const tab = tabs.find(t=>t.type==='page' && (t.url==='about:blank'||t.url.startsWith(origin)));
if(!tab) throw Error('Dedicated fixture tab required');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
let sequence=0;
let currentBundleSha=null; let closing=false;
const responsePaths=new Map(), requestMethods=new Map();
const pending=new Map(), requests=[], consoleMessages=[], blocked=[], shots=[], checks=[], errors=[], cancelled=[];
function cdp(method,params={}) {return new Promise((resolve,reject)=>{
  const id=++sequence;
  const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},20000);
  pending.set(id,{resolve:x=>{clearTimeout(timer);resolve(x);},reject:x=>{clearTimeout(timer);reject(x);}});
  ws.send(JSON.stringify({id,method,params}));
});}
ws.addEventListener('message',async event=>{
  const m=JSON.parse(event.data),p=m.params;
  const q=pending.get(m.id);if(q){pending.delete(m.id);m.error?q.reject(Error(m.error.message)):q.resolve(m.result);return;}
  if(m.method==='Fetch.requestPaused'){
    const u=new URL(p.request.url);
    const allowed=u.origin===origin && ['GET','HEAD'].includes(p.request.method) && !u.pathname.startsWith('/api/');
    try {
    if(!allowed){blocked.push({method:p.request.method,path:u.pathname,port:u.port});await cdp('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'});}
    else await cdp('Fetch.continueRequest',{requestId:p.requestId});
    } catch(error) {
      if(/Invalid InterceptionId/.test(error.message)) cancelled.push({path:u.pathname,reason:'navigation-cancelled'});
      else if(closing) cancelled.push({path:u.pathname,reason:'teardown: '+error.message}); else errors.push('Interception failure: '+error.message);
    }
  }
  if(m.method==='Network.requestWillBeSent') requestMethods.set(p.requestId,p.request.method);
  if(m.method==='Network.responseReceived') {const u=new URL(p.response.url);responsePaths.set(p.requestId,u.pathname);requests.push({method:requestMethods.get(p.requestId),path:u.pathname,port:u.port,status:p.response.status});}
  if(m.method==='Network.loadingFinished' && responsePaths.get(p.requestId)==='/main.dart.js'){try{const b=await cdp('Network.getResponseBody',{requestId:p.requestId});currentBundleSha=createHash('sha256').update(b.base64Encoded?Buffer.from(b.body,'base64'):b.body).digest('hex');}catch(error){errors.push('Cannot identify loaded JS bundle: '+error.message);}}
  if(m.method==='Runtime.consoleAPICalled') consoleMessages.push({type:p.type,text:p.args.map(a=>a.value??a.description??'').join(' ').slice(0,1000)});
  if(m.method==='Runtime.exceptionThrown') errors.push(p.exceptionDetails.text);
});
for(const m of ['Page.enable','Runtime.enable','Network.enable','Accessibility.enable'])await cdp(m);
await cdp('Fetch.enable',{patterns:[{urlPattern:'http*',requestStage:'Request'}]});
await cdp('Network.setCacheDisabled',{cacheDisabled:true});
await cdp('Network.setBypassServiceWorker',{bypass:true});
const browserVersion=await cdp('Browser.getVersion');
async function ax(){const {nodes}=await cdp('Accessibility.getFullAXTree');return nodes.filter(n=>!n.ignored&&n.name?.value).map(n=>({role:n.role.value,name:n.name.value,description:n.description?.value,node:n.backendDOMNodeId,properties:Object.fromEntries((n.properties??[]).map(p=>[p.name,p.value.value]))}));}
async function key(key,code=key,virtual=13){await cdp('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:virtual});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:virtual});await pause(450);}
async function enable(){
 for(let i=0;i<60;i++){
  const a=await ax();
  if(a.some(n=>n.name.includes('SYNTHETIC QA PREVIEW')||n.name.includes('Welcome back')||n.name.includes('Selamat datang kembali')))return;
  const n=a.find(n=>n.name==='Enable accessibility');
  if(n){await cdp('DOM.focus',{backendNodeId:n.node});await key('Enter');}
  await pause(500);
 }
 throw Error('Flutter did not expose ready semantics');
}
async function size(width){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await pause(350);}
async function nav(route,query=''){const url=new URL(origin+'/'+query+'#'+route);url.searchParams.set('capture_run',String(Date.now()));await cdp('Page.navigate',{url:url.href});await pause(2500);await enable();await pause(600);}
async function button(name){let n;for(let i=0;i<20;i++){n=(await ax()).find(n=>n.role==='button'&&n.name===name&&!n.properties.disabled);if(n)break;await enable();await pause(500);}if(!n)throw Error('Missing accessible button: '+name);await cdp('DOM.focus',{backendNodeId:n.node});await key('Enter');return n;}
async function shot(name,width){await size(width);const {data}=await cdp('Page.captureScreenshot',{format:'png',fromSurface:true});writeFileSync(output+name+'-'+width+'.png',Buffer.from(data,'base64'));const tree=await ax();writeFileSync(output+name+'-'+width+'.ax.json',JSON.stringify(tree,null,2));if(!currentBundleSha)throw Error('Loaded JS bundle hash required');shots.push({name,width,bundleSha256:currentBundleSha});}
function requireCheck(name,condition){checks.push({name,pass:!!condition});if(!condition)throw Error(name);}


const phase=process.argv[2];
try {
 if(phase==='login') {
  await size(1440);await nav('/login');
  requireCheck('authorized Indonesian greeting',(await ax()).some(x=>x.name==='Selamat datang kembali'));
  requireCheck('no hidden obsolete greeting',!(await ax()).some(x=>x.name.includes('Welcome back')||x.name==='Sign in'));
  for(const w of [390,1440])await shot('ordinary-login',w);
  await size(390);await key('Tab','Tab',9);requireCheck('named keyboard focus',(await ax()).some(x=>x.properties.focused&&x.name));
  await button('Masuk');requireCheck('invalid email without request',(await ax()).some(x=>x.role==='textbox'&&x.name==='Alamat email'&&x.properties.invalid==='true'));
  requireCheck('missing password without request',(await ax()).some(x=>x.role==='textbox'&&x.name==='Kata sandi'&&x.properties.invalid==='true'));await shot('ordinary-validation',390);
  await nav('/assessments/hygiene/pre?saved=true');await cdp('Page.reload');await pause(3500);await enable();
  requireCheck('protected refresh remains login',(await ax()).some(x=>x.name.includes('Selamat datang kembali')));
  requireCheck('protected data absent',!(await ax()).some(x=>x.name.includes('100 / 100')||x.name.includes('SYNTHETIC QA PREVIEW')));await shot('ordinary-protected-result',390);
 } else if(phase==='saved') {
  for(const [type,id,duration] of [['pre',37,18],['post',38,24]]) {
   await size(390);await nav('/assessments/hygiene/'+type);await shot('SYNTHETIC-'+type+'-intro',390);await button('Lihat Hasil');await pause(1500);
   requireCheck('saved identity '+type,(await ax()).some(x=>x.name.includes('ID asesmen: '+id)));
   requireCheck('saved duration '+type,(await ax()).some(x=>x.name.includes('Durasi: '+duration+' detik')));await shot('SYNTHETIC-'+type+'-result',390);
   await cdp('Page.reload');await pause(3500);await enable();requireCheck('saved refresh '+type,(await ax()).some(x=>x.name.includes('ID asesmen: '+id)));
   const h=await cdp('Page.getNavigationHistory');await cdp('Page.navigateToHistoryEntry',{entryId:h.entries[h.currentIndex-1].id});await pause(1000);await enable();requireCheck('back to intro '+type,(await cdp('Runtime.evaluate',{expression:'location.hash',returnByValue:true})).result.value==='#/assessments/hygiene/'+type);
  }
 } else if(phase==='states') {
  for(const kind of ['loading','error']) {
   await size(320);await nav('/qa/'+kind,'?text_scale=2');await shot('SYNTHETIC-'+kind+'200',320);
   requireCheck('synthetic preview '+kind,(await ax()).some(x=>x.name.includes('Pratinjau sintetis')));
   requireCheck('retry distinct '+kind,(await ax()).some(x=>x.name==='Coba lagi')===(kind==='error'));
  }
  await size(768);await nav('/journey','?qa_scenario=status_unknown');await shot('SYNTHETIC-unknown',768);
  requireCheck('unknown remains visible',(await ax()).some(x=>x.name.includes('Airlock Status belum tersedia')&&x.name.includes('Production Corridor Pretest belum selesai Terkunci')));
  await size(320);await nav('/journey','?text_scale=2');await shot('SYNTHETIC-journey200',320);
  const box=(await cdp('Runtime.evaluate',{expression:'({w:innerWidth,s:document.documentElement.scrollWidth})',returnByValue:true})).result.value;requireCheck('320 reflow',box.s<=box.w);
  for(const state of ['null','mismatched']){await size(390);await nav('/assessments/hygiene/post?saved=true','?result_state='+state);requireCheck('no fabricated result '+state,!(await ax()).some(x=>x.name.includes('100 / 100')));await shot('SYNTHETIC-'+state,390);}
 } else throw Error('Unsupported phase');
 requireCheck('zero backend attempts',!blocked.some(x=>x.path.startsWith('/api/')||['8000','8001'].includes(x.port)));
 requireCheck('only local static GET responses',requests.every(x=>['GET','HEAD'].includes(x.method)&&x.port===new URL(origin).port));
 requireCheck('zero runtime exceptions',errors.length===0);
} catch(error){errors.push(error.message);process.exitCode=1;try{const {data}=await cdp('Page.captureScreenshot',{format:'png'});writeFileSync(output+'BLOCKER.png',Buffer.from(data,'base64'));writeFileSync(output+'BLOCKER.ax.json',JSON.stringify(await ax(),null,2));}catch(e){errors.push(e.message);}}
finally{closing=true;await cdp('Fetch.disable').catch(()=>{});writeFileSync(output+'receipt.json',JSON.stringify({phase,origin,browserVersion,shots,checks,requests,blocked,consoleMessages,errors,synthetic:phase!=='login'},null,2));await cdp('Page.navigate',{url:'about:blank'}).catch(()=>{});ws.close();}
