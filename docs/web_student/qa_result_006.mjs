// Ordinary Web browser evidence. Fixtures intercept every QA API request and
// never reach Laravel. Live credentials enter via DPAPI -> stdin, memory only.
import {mkdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const phase = process.argv[2];
const fixture = phase?.startsWith('fixture');
const origin = 'http://127.0.0.1:5273';
const api = 'http://127.0.0.1:8000';
const output = fileURLToPath(new URL(`./evidence/client-qa-006/${fixture ? 'fixture-browser' : 'laravel-browser'}/`, import.meta.url));
mkdirSync(output, {recursive:true});
const targets = await fetch(`http://127.0.0.1:${fixture ? 9235 : 9234}/json/list`).then(r=>r.json());
const target = targets.find(t=>t.type==='page' && t.url.startsWith(origin))
  ?? targets.find(t=>t.type==='page' && t.url==='about:blank');
if (!target) throw new Error('Isolated QA Chrome unavailable');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
let next=0;
const pending=new Map(), requests=new Map(), events=[], summaries=[], jobs=[], states=[];
let consoleErrors=0, blockedWrites=0;
function cdp(method,params={}) {const id=++next;return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const user={id:'fixture-web-006',name:'SYNTHETIC TRANSPORT FIXTURE',email:'fixture-web@example.invalid',role:'student'};
function fixtureResponse(path) {
  if(path==='/api/v1/auth/login') return {data:{token:'fixture-only-no-server-authority',user}};
  if(path==='/api/v1/auth/me') return {data:user};
  if(path==='/api/v1/auth/logout') return {};
  if(path==='/api/v1/assessments/hygiene/pretest') return {data:{
    id:37,type:'pretest',title:'SYNTHETIC FIXTURE · Hygiene pretest',description:'Automated transport fixture; not a live learner result.',
    module_summary:{slug:'hygiene',title:'Hygiene'},total_questions:1,estimated_duration:'5 minutes',passing_score:80,
    is_eligible:true,can_start:false,recommended_action:'Review available activities in Journey',
    attempt_info:{has_previous_attempt:true,latest_score:100,highest_score:100,status:'completed',has_passed:true,vr_completed:false,
      latest_completed_result:{attempt_id:83,status:'completed',attempt_number:3}},
  }};
  if(path==='/api/v1/assessment-attempts/83/result') return {data:{
    id:83,assessment_id:37,assessment_type:'pretest',module_summary:{slug:'hygiene',title:'Hygiene'},
    score:100,percentage:'100%',passed:true,status:'completed',attempt_number:3,completed_at:'2026-10-10T01:00:18Z',
    summary:{total_questions:1,correct_count:1,incorrect_count:0,time_taken_seconds:18},
    integrity:{state:'captured_complete',provenance:'immutable_attempt_snapshot',snapshot_version:1},
  }};
  return null;
}
ws.addEventListener('message',async event=>{
  const m=JSON.parse(event.data), p=m.params;
  if(m.method==='Fetch.requestPaused') {
    const path=new URL(p.request.url).pathname;
    if(!['GET','OPTIONS'].includes(p.request.method) && !['/api/v1/auth/login','/api/v1/auth/logout'].includes(path)) {
      blockedWrites++; await cdp('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'});
    } else if(fixture) {
      const body=fixtureResponse(path), options=p.request.method==='OPTIONS';
      await cdp('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:options?204:body?200:404,
        responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:origin},
          {name:'Access-Control-Allow-Headers',value:'authorization,content-type,accept'},{name:'Access-Control-Allow-Methods',value:'GET,POST,OPTIONS'}],
        body:Buffer.from(options?'':JSON.stringify(body??{})).toString('base64')});
    } else await cdp('Fetch.continueRequest',{requestId:p.requestId});
  }
  if(m.method==='Network.requestWillBeSent' && p.request.url.startsWith(api+'/api/v1/')) {
    const record={method:p.request.method,path:new URL(p.request.url).pathname,status:null};
    events.push(record);requests.set(p.requestId,record);
  }
  if(m.method==='Network.responseReceived' && requests.has(p.requestId)) requests.get(p.requestId).status=p.response.status;
  if(m.method==='Network.loadingFailed' && requests.has(p.requestId)) requests.get(p.requestId).error=p.errorText;
  if(m.method==='Network.loadingFinished') {
    const r=requests.get(p.requestId);
    if(r?.method==='GET' && r.status===200 && r.path.startsWith('/api/v1/assessments/')) jobs.push((async()=>{
      const raw=await cdp('Network.getResponseBody',{requestId:p.requestId});
      const data=JSON.parse(raw.base64Encoded?Buffer.from(raw.body,'base64').toString():raw.body).data;
      summaries.push({path:r.path,count:data.total_questions,hasDiscovery:Object.hasOwn(data.attempt_info,'latest_completed_result'),
        discoveryNull:data.attempt_info.latest_completed_result===null,canStart:data.can_start,isEligible:data.is_eligible});
    })().catch(()=>summaries.push({path:r.path,metadataUnavailable:true})));
  }
  if(m.method==='Runtime.consoleAPICalled' && p.type==='error') consoleErrors++;
  const call=pending.get(m.id);if(call){pending.delete(m.id);m.error?call.reject(new Error(m.error.message)):call.resolve(m.result);}
});
async function click(x,y){for(const type of ['mousePressed','mouseReleased'])await cdp('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});}
async function size(width){await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});}
async function shot(name,width=1440){await size(width);await delay(1500);const pic=await cdp('Page.captureScreenshot',{format:'png',fromSurface:true});writeFileSync(output+name+'-'+width+'.png',Buffer.from(pic.data,'base64'));const s=await cdp('Runtime.evaluate',{expression:'location.hash',returnByValue:true});states.push({name,width,route:s.result.value});process.stdout.write(`${name}: ${s.result.value}\n`);}
async function navigate(route){await cdp('Page.navigate',{url:origin+'/#'+route});await delay(4500);}
async function login(credential){await size(1440);await navigate('/assessments/hygiene/pre');await click(1085,442);await cdp('Input.insertText',{text:credential.username});await click(1085,513);await cdp('Input.insertText',{text:credential.password});credential.username='';credential.password='';await click(1085,589);await delay(5000);}
try {
  for(const method of ['Page.enable','Runtime.enable','Network.enable'])await cdp(method);
  await cdp('Fetch.enable',{patterns:[{urlPattern:api+'/*'}]});
  if(fixture)await cdp('Network.setBlockedURLs',{urls:[]});
  if(phase==='live-login') {
    let raw='';for await(const chunk of process.stdin)raw+=chunk;const credential=JSON.parse(raw);raw='';
    await login(credential);await shot('intro-null-after-login');
  } else if(phase==='fixture-navigation') {
    await size(1440);await navigate('/assessments/hygiene/pre');
    await click(377,484);await delay(4000);await shot('FIXTURE-lihat-hasil-click');
    await cdp('Page.reload');await delay(5000);await shot('FIXTURE-result-refresh');
    await cdp('Runtime.evaluate',{expression:'history.back()'});await delay(4000);await shot('FIXTURE-result-back');
    await cdp('Runtime.evaluate',{expression:'history.forward()'});await delay(4000);await shot('FIXTURE-result-forward');
  } else if(fixture) {
    await login({username:'fixture-web@example.invalid',password:'fixture-only'});
    await shot('FIXTURE-intro');
    await navigate('/assessments/hygiene/pre?saved=true');
    for(const width of [1440,1280,1024,768,390])await shot('FIXTURE-saved-result',width);
  } else if(phase==='live-view') {
    await navigate('/assessments/hygiene/pre?saved=true');
    for(const width of [1440,1280,1024,768,390])await shot('null-saved-result',width);
    await size(1440);await cdp('Page.reload');await delay(5000);await shot('null-after-refresh');
    await navigate('/assessments/hygiene/post');await shot('post-intro-null');
    await cdp('Runtime.evaluate',{expression:'history.back()'});await delay(4500);await shot('null-after-back');
    await cdp('Runtime.evaluate',{expression:'history.forward()'});await delay(4500);await shot('post-after-forward');
  } else if(phase==='live-cold') {
    await navigate('/assessments/hygiene/pre?saved=true');await delay(2500);await shot('null-cold-browser-restoration');
  } else if(phase==='live-logout') {
    await size(1440);await navigate('/profile');await click(363,544);await delay(3500);await shot('explicit-logout');
    await navigate('/assessments/hygiene/pre?saved=true');await shot('protected-saved-deep-link');
  } else throw new Error('Unknown QA phase');
  await Promise.all(jobs);
  if(blockedWrites)throw new Error('Unexpected mutating request blocked');
  if(!fixture && events.some(r=>r.path.startsWith('/api/v1/assessment-attempts/')))throw new Error('Unexpected result read for Web null identity');
  if(!fixture && summaries.some(s=>!s.metadataUnavailable && (!s.hasDiscovery || !s.discoveryNull)))throw new Error('Expected live explicit-null discovery');
  writeFileSync(output+phase+'.json',JSON.stringify({mode:fixture?'SYNTHETIC_TRANSPORT_FIXTURE':'LIVE_DISPOSABLE_LARAVEL',events,summaries,states,consoleErrors,blockedWrites},null,2));
  process.stdout.write(`requests=${events.length} introSummaries=${summaries.length} errors=${consoleErrors}\n`);
} finally {
  // Keep a retained fixture tab unable to contact Laravel between phases.
  if(fixture)await cdp('Network.setBlockedURLs',{urls:[api+'/*']});
  await cdp('Fetch.disable');ws.close();
}
