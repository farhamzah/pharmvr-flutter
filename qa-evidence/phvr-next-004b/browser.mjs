// Actual Chrome renderer, deterministic local Flutter fixture only. No credentials.
import {mkdirSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const origin = process.env.PHVR_BROWSER_ORIGIN || 'http://127.0.0.1:5306';
if(!['http://127.0.0.1:5306','http://127.0.0.1:5307','http://127.0.0.1:5308'].includes(origin)) throw Error('Only isolated static origins allowed');
const output = fileURLToPath(new URL('./evidence/'+(process.env.PHVR_CAPTURE_SET || 'after')+'/', import.meta.url));
const pause = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(output, {recursive:true});
const tabs = await fetch('http://127.0.0.1:'+(process.env.PHVR_DEBUG_PORT || '9258')+'/json/list').then(r=>r.json());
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
async function ax(){const {nodes}=await cdp('Accessibility.getFullAXTree');return nodes.filter(n=>!n.ignored&&n.name?.value).map(n=>({role:n.role.value,name:n.name.value,node:n.backendDOMNodeId,properties:Object.fromEntries((n.properties??[]).map(p=>[p.name,p.value.value]))}));}
async function key(key,code=key,virtual=13){await cdp('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:virtual});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:virtual});await pause(450);}
async function enable(){
 for(let i=0;i<60;i++){
  const a=await ax();
  if(a.some(n=>n.name.includes('SYNTHETIC QA PREVIEW')||n.name.includes('Welcome back')))return;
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

const phase=process.argv[2]??'after';
try {
 if(phase==='ordinary') {
  await size(390);await nav('/assessments/hygiene/pre?saved=true');
  requireCheck('ordinary result protected', (await ax()).some(x=>x.name.includes('Welcome back')));
  requireCheck('ordinary has no synthetic banner', !(await ax()).some(x=>x.name.includes('SYNTHETIC QA')));
  await shot('ordinary-protected-login',390);
 } else {
  await size(1440);await nav('/dashboard');requireCheck('SYNTHETIC label', (await ax()).some(x=>x.name.includes('SYNTHETIC QA PREVIEW')));await shot('SYNTHETIC-home',1440);
  await size(320);await nav('/journey','?text_scale=2');await shot('SYNTHETIC-journey200',320);
  await size(1440);await nav('/journey');await button('Ringkas sidebar');
  const selected=(await ax()).find(x=>x.role==='button'&&x.name.includes('Belajar, halaman aktif'));
  requireCheck('selected nav exists',!!selected);
  requireCheck('compact name expected '+phase, phase==='before'?selected.name==='Belajar, halaman aktif Belajar, halaman aktif':selected.name==='Belajar, halaman aktif');
  await cdp('DOM.focus',{backendNodeId:selected.node});await shot('SYNTHETIC-compact-focus',1440);
  await key('Enter');requireCheck('Enter navigates to Learn', (await cdp('Runtime.evaluate',{expression:'location.hash',returnByValue:true})).result.value==='#/learn');
  await size(390);await nav('/assessments/hygiene/post');await shot('SYNTHETIC-post-intro',390);
  requireCheck('post Intro type '+phase, (await ax()).some(x=>x.name.startsWith(phase==='before'?'Pretest Hygiene':'Posttest Hygiene')));
  if(phase==='after') {
   await button('Lihat Hasil');await pause(800);await shot('SYNTHETIC-post-result',390);
   requireCheck('post result identity', (await ax()).some(x=>x.name.includes('ID asesmen: 38')));
   requireCheck('post duration', (await ax()).some(x=>x.name.includes('Durasi: 24 detik')));
   await nav('/assessments/hygiene/pre');await button('Lihat Hasil');await pause(800);await shot('SYNTHETIC-pre-result',390);
   requireCheck('pre result identity', (await ax()).some(x=>x.name.includes('ID asesmen: 37')));
   const history=await cdp('Page.getNavigationHistory');await cdp('Page.navigateToHistoryEntry',{entryId:history.entries[history.currentIndex-1].id});await pause(900);await enable();
   requireCheck('Back returns Intro', (await cdp('Runtime.evaluate',{expression:'location.hash',returnByValue:true})).result.value==='#/assessments/hygiene/pre');
   await nav('/dashboard');await button('Buka navigasi');await key('Escape','Escape',27);
   requireCheck('Escape restores menu focus',(await ax()).some(x=>x.name==='Buka navigasi'&&x.properties.focused));await shot('SYNTHETIC-menu-focus-return',390);
  }
 }
 requireCheck('zero backend request attempts',!blocked.some(x=>x.path.startsWith('/api/')||['8000','8001'].includes(x.port)));
 requireCheck('only local GET static responses',requests.every(x=>['GET','HEAD'].includes(x.method)&&x.port===new URL(origin).port));
 requireCheck('zero runtime exceptions',errors.length===0);
} catch(error) {errors.push(error.message);process.exitCode=1;try {const {data}=await cdp('Page.captureScreenshot',{format:'png'});writeFileSync(output+'BLOCKER.png',Buffer.from(data,'base64'));writeFileSync(output+'BLOCKER.ax.json',JSON.stringify(await ax(),null,2));}catch(e){errors.push('Blocker capture: '+e.message);}}
finally {closing=true;await cdp('Fetch.disable').catch(()=>{});writeFileSync(output+'receipt.json',JSON.stringify({phase,origin,browserVersion,shots,checks,requests,blocked,consoleMessages,errors,synthetic:phase!=='ordinary'},null,2));await cdp('Page.navigate',{url:'about:blank'}).catch(()=>{});ws.close();}
