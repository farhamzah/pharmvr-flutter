// Actual Chrome renderer, deterministic local Flutter fixture only. No credentials.
import {mkdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const origin = 'http://127.0.0.1:5275';
const output = fileURLToPath(new URL('./evidence/ui-004a/browser/', import.meta.url));
const pause = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(output, {recursive:true});
const tabs = await fetch('http://127.0.0.1:9222/json/list').then(r=>r.json());
const tab = tabs.find(t=>t.type==='page' && (t.url==='about:blank'||t.url.startsWith(origin)));
if(!tab) throw Error('Dedicated fixture tab required');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
let sequence=0;
const pending=new Map(), requests=[], blocked=[], shots=[], checks=[], errors=[];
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
    if(!allowed){blocked.push({method:p.request.method,path:u.pathname,port:u.port});await cdp('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'});}
    else await cdp('Fetch.continueRequest',{requestId:p.requestId});
  }
  if(m.method==='Network.responseReceived') {const u=new URL(p.response.url);requests.push({path:u.pathname,port:u.port,status:p.response.status});}
  if(m.method==='Runtime.exceptionThrown') errors.push(p.exceptionDetails.text);
});
for(const m of ['Page.enable','Runtime.enable','Network.enable','Accessibility.enable'])await cdp(m);
await cdp('Fetch.enable',{patterns:[{urlPattern:'http*',requestStage:'Request'}]});
await cdp('Network.setCacheDisabled',{cacheDisabled:true});
async function ax(){const {nodes}=await cdp('Accessibility.getFullAXTree');return nodes.filter(n=>!n.ignored&&n.name?.value).map(n=>({role:n.role.value,name:n.name.value,node:n.backendDOMNodeId,properties:Object.fromEntries((n.properties??[]).map(p=>[p.name,p.value.value]))}));}
async function key(key,code=key,virtual=13){await cdp('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:virtual});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:virtual});await pause(450);}
async function enable(){for(let i=0;i<35;i++){const a=await ax();const n=a.find(n=>n.name==='Enable accessibility');if(n){await cdp('DOM.focus',{backendNodeId:n.node});await key('Enter');await pause(500);return;}if(a.length>4)return;await pause(600);}throw Error('Flutter did not expose semantics');}
async function size(width){await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});await pause(350);}
async function nav(route,query=''){await cdp('Page.navigate',{url:origin+'/'+query+'#'+route});await pause(1400);await enable();await pause(600);}
async function button(name){const n=(await ax()).find(n=>n.role==='button'&&n.name===name&&!n.properties.disabled);if(!n)throw Error('Missing accessible button: '+name);await cdp('DOM.focus',{backendNodeId:n.node});await key('Enter');return n;}
async function shot(name,width){await size(width);const {data}=await cdp('Page.captureScreenshot',{format:'png',fromSurface:true});writeFileSync(output+name+'-'+width+'.png',Buffer.from(data,'base64'));const tree=await ax();writeFileSync(output+name+'-'+width+'.ax.json',JSON.stringify(tree,null,2));shots.push({name,width});}
function requireCheck(name,condition){checks.push({name,pass:!!condition});if(!condition)throw Error(name);}
const phase=process.argv[2]??'inspect';
try{
  if(phase==='inspect'){await size(390);await nav('/dashboard');console.log(JSON.stringify(await ax(),null,2));}
  if(phase==='pages'){
    for(const [name,route] of [['dashboard','/dashboard'],['journey','/journey'],['module','/module/hygiene'],['intro','/assessments/hygiene/pre'],['result','/assessments/hygiene/pre?saved=true']]){
      await size(1440);await nav(route);
      for(const width of [1440,1280,1024,768,390])await shot(name,width);
      console.log('Captured '+name);
    }
  }
  if(phase==='menu'){
    for(const width of [390,768,320]){
      await size(width);await nav('/dashboard');
      const closed=(await ax()).find(n=>n.name==='Buka navigasi'&&n.role==='button');
      requireCheck('collapsed menu button '+width,closed?.properties.expanded===false);
      await button('Buka navigasi');
      const open=await ax();
      requireCheck('expanded close button '+width,open.some(n=>n.name==='Tutup navigasi'&&n.role==='button'&&n.properties.expanded===true));
      for(const label of ['Beranda','Belajar','Simulasi','Asesmen','Progres','Pengetahuan','Profil'])requireCheck('readable destination '+label+' '+width,open.some(n=>n.name===label));
      await shot('mobile-drawer',width);await key('Escape','Escape',27);
      requireCheck('Escape restores focus '+width,(await ax()).some(n=>n.name==='Buka navigasi'&&n.properties.focused));
      await shot('menu-focus',width);
      await key(' ','Space',32);requireCheck('Space opens '+width,(await ax()).some(n=>n.name==='Tutup navigasi'));
      await button('Asesmen');await pause(500);
      const route=await cdp('Runtime.evaluate',{expression:'location.hash',returnByValue:true});requireCheck('drawer destination route '+width,route.result.value==='#/assessments');
      requireCheck('destination closes drawer '+width,!(await ax()).some(n=>n.name==='Tutup navigasi'));
    }
  }
  if(phase==='states'){
    for(const mode of ['null','error','retry','loading']){
      await size(1440);await nav('/assessments/hygiene/pre?saved=true','?result_state='+mode);
      await shot('result-'+mode,1440);await shot('result-'+mode,390);
      if(mode==='retry'){await button('Coba lagi');await pause(1200);requireCheck('retry shows actual fixture result',(await ax()).some(n=>n.name.includes('100 / 100')));await shot('result-retry-recovered',390);}
      if(mode==='loading'){await pause(25000);requireCheck('loading terminates',(await ax()).some(n=>n.name.includes('100 / 100')));await shot('result-loading-complete',390);}
    }
    for(const route of ['/dashboard','/journey','/module/hygiene','/assessments/hygiene/pre','/assessments/hygiene/pre?saved=true']){
      await size(320);await nav(route,'?text_scale=2');await shot('text200-'+route.split('/')[1]+(route.includes('saved')?'-result':''),320);
    }
  }
  if(phase==='recovery'){
    await size(1280);await nav('/assessments/hygiene/pre');await button('Lihat Hasil');await pause(1200);
    requireCheck('open saved result',(await ax()).some(n=>n.name.includes('100 / 100')));await shot('result-open',1280);
    await cdp('Page.reload');await pause(1600);await enable();await pause(800);
    requireCheck('refresh result',(await ax()).some(n=>n.name.includes('100 / 100')));await shot('result-refresh',1280);
    for(const direction of [-1,1]){const h=await cdp('Page.getNavigationHistory');await cdp('Page.navigateToHistoryEntry',{entryId:h.entries[h.currentIndex+direction].id});await pause(800);await enable();await shot(direction<0?'history-back':'history-forward',1280);}
  }
  if(phase==='supplement'){
    await size(320);await nav('/dashboard','?text_scale=2');await button('Buka navigasi');await shot('drawer-text200',320);await key('Escape','Escape',27);
    for(const scenario of ['status_unknown','scene_locked','scene_available']){
      await size(1440);await nav('/journey','?qa_scenario='+scenario);await shot(scenario,1440);
    }
    for(const scenario of ['start','resume','wrong','expired','desktop']){
      await nav('/simulation/airlock','?qa_scenario='+scenario);await shot('simulation-'+scenario,1440);
    }
    await size(390);await nav('/assessments/hygiene/pre?saved=true');
    await cdp('Input.dispatchMouseEvent',{type:'mouseWheel',x:280,y:700,deltaX:0,deltaY:600});await pause(500);await shot('result-details-scroll',390);
    await size(320);await nav('/assessments/hygiene/pre?saved=true','?text_scale=2');
    await cdp('Input.dispatchMouseEvent',{type:'mouseWheel',x:230,y:750,deltaX:0,deltaY:900});await pause(500);await shot('result-text200-scroll',320);
    await size(390);await nav('/assessments/hygiene/pre?saved=true','?result_state=null');
    requireCheck('null discovery has no fixture score',!(await ax()).some(n=>n.name.includes('100 / 100')));
    await shot('null-confirmed',390);
  }
  requireCheck('zero backend request attempts',!blocked.some(r=>r.path.startsWith('/api/') || ['8000','8001'].includes(r.port)));
  requireCheck('only recognized startup assets blocked',blocked.every(r=>r.path==='/gsi/client'||r.path.startsWith('/s/roboto/')));
  requireCheck('all received responses are local static assets',requests.every(r=>r.port==='5275'));
  requireCheck('zero browser runtime errors',errors.length===0);
} finally {
  writeFileSync(output+phase+'-evidence.json',JSON.stringify({mode:'DETERMINISTIC_LOCAL_FIXTURE_NOT_LARAVEL',requests,blocked,errors,checks,shots},null,2));
  await cdp('Fetch.disable');ws.close();
}
