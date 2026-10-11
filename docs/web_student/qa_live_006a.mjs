// PHVR-CLIENT-QA-006A: real Chrome acceptance, no response substitution.
// Credentials and bearer tokens remain in process memory. Never print session.
import {mkdirSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const origin = 'http://127.0.0.1:5273';
const api = 'http://127.0.0.1:8001';
const out = fileURLToPath(new URL('./evidence/client-qa-006a/browser/', import.meta.url));
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const recordedTokens=[];
export async function connect() {
  mkdirSync(out, {recursive:true});
  const tabs = await fetch('http://127.0.0.1:9236/json/list').then(r=>r.json());
  const target = tabs.find(t=>t.type==='page' && (t.url==='about:blank' || t.url.startsWith(origin)));
  if(!target) throw new Error('Task Chrome tab unavailable');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
  let next=0, token='', ownerAttempt=null, phase='setup';
  const pending=new Map(), requests=new Map(), events=[], summaries=[], shots=[], jobs=[], tokens=recordedTokens;
  let blockedWrites=0, wrongTargets=0, consoleErrors=0, metadataReadErrors=0;
  function cdp(method,params={}) { const id=++next; return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(new Error('QA protocol timeout: '+method));},20000);
    pending.set(id,{resolve:value=>{clearTimeout(timer);resolve(value);},reject:error=>{clearTimeout(timer);reject(error);}});ws.send(JSON.stringify({id,method,params}));}); }
  ws.addEventListener('message', event=>{
    const m=JSON.parse(event.data), p=m.params;
    const call=pending.get(m.id); if(call){pending.delete(m.id); m.error?call.reject(new Error(m.error.message)):call.resolve(m.result);return;}
    if(m.method==='Fetch.requestPaused') jobs.push((async()=>{
      const u=new URL(p.request.url), path=u.pathname;
      const apiRequest=path.startsWith('/api/v1/');
      if(apiRequest && u.origin!==api) { wrongTargets++; await cdp('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'}); return; }
      if(apiRequest && !['GET','OPTIONS'].includes(p.request.method) && !['/api/v1/auth/login','/api/v1/auth/logout'].includes(path)) {
        blockedWrites++; await cdp('Fetch.failRequest',{requestId:p.requestId,errorReason:'BlockedByClient'}); return;
      }
      // The actual login destination is verified before credentials leave Chrome.
      await cdp('Fetch.continueRequest',{requestId:p.requestId});
    })());
    if(m.method==='Network.requestWillBeSent') {
      const u=new URL(p.request.url);
      if(u.origin===api){const bearer=Object.entries(p.request.headers).find(([k])=>k.toLowerCase()==='authorization')?.[1];
        if(bearer?.startsWith('Bearer ')){token=bearer.slice(7);if(!tokens.includes(token))tokens.push(token);}}
      if(u.pathname.startsWith('/api/v1/')) {const r={method:p.request.method,path:u.pathname,port:Number(u.port)||443,status:null};events.push(r); requests.set(p.requestId,{record:r,phase});}
    }
    if(m.method==='Network.responseReceived' && requests.has(p.requestId)) requests.get(p.requestId).record.status=p.response.status;
    if(m.method==='Network.loadingFinished' && requests.has(p.requestId)) jobs.push((async()=>{
      const {record:r,phase:requestPhase}=requests.get(p.requestId);
      if(r.status!==200 || r.method==='OPTIONS')return;
      if(!/\/auth\/login$|\/assessments\/|\/assessment-attempts\/.*\/result$/.test(r.path))return;
      const raw=await cdp('Network.getResponseBody',{requestId:p.requestId});
      const d=JSON.parse(raw.base64Encoded?Buffer.from(raw.body,'base64').toString():raw.body).data;
      if(r.path.endsWith('/auth/login')) {token=d.token;tokens.push(token);return;}
      if(r.path.startsWith('/api/v1/assessments/')) {
        const ref=d.attempt_info?.latest_completed_result;
        if(ref && ownerAttempt===null)ownerAttempt=ref.attempt_id;
        const forbiddenKeys=[];
        function inspectKeys(value){if(!value || typeof value!=='object')return;for(const [k,v] of Object.entries(value)){if(/^(correct_answer|correct_option|answer_key|is_correct|answers|question_snapshots)$/.test(k))forbiddenKeys.push(k);inspectKeys(v);}}
        inspectKeys(d);
        summaries.push({phase:requestPhase,kind:'intro',assessmentId:d.id,type:d.type,module:d.module_summary,
          questionCount:d.total_questions,canStart:d.can_start,isEligible:d.is_eligible,
          discovery:ref??null,forbiddenAnswerKeys:forbiddenKeys});
      } else summaries.push({phase:requestPhase,kind:'result',attemptId:d.id,assessmentId:d.assessment_id,type:d.assessment_type,
        module:d.module_summary,status:d.status,attemptNumber:d.attempt_number,score:d.score,passed:d.passed,
        durationSeconds:d.summary?.time_taken_seconds,integrity:d.integrity});
    })().catch(()=>{metadataReadErrors++;}));
    if(m.method==='Runtime.consoleAPICalled' && p.type==='error')consoleErrors++;
  });
  for(const method of ['Page.enable','Runtime.enable','Network.enable','Accessibility.enable'])await cdp(method);
  await cdp('Fetch.enable',{patterns:[{urlPattern:'*/api/v1/*'}]});
  await cdp('Network.setCacheDisabled',{cacheDisabled:true});
  async function settle(){await pause(1200);await Promise.all(jobs);if(wrongTargets || blockedWrites)throw new Error('QA network guard blocked an unauthorized request');}
  async function size(width){await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});await pause(400);}
  async function click(x,y){for(const type of ['mousePressed','mouseReleased'])await cdp('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});await settle();}
  async function ax(){const {nodes}=await cdp('Accessibility.getFullAXTree');return nodes.filter(n=>!n.ignored && n.name?.value).map(n=>({role:n.role?.value,name:n.name.value,node:n.backendDOMNodeId}));}
  async function clickText(name,role='button'){
    const matches=(await ax()).filter(n=>n.name===name && n.role===role);
    if(matches.length!==1)throw new Error(`Expected one ${role} named ${name}; found ${matches.length}`);
    const {model}=await cdp('DOM.getBoxModel',{backendNodeId:matches[0].node});const q=model.border;
    await click((q[0]+q[2]+q[4]+q[6])/4,(q[1]+q[3]+q[5]+q[7])/4);
  }
  async function semantics(){const a=await ax();const enable=a.find(n=>n.name==='Enable accessibility');if(enable){
    await cdp('DOM.focus',{backendNodeId:enable.node});
    await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
    await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await settle();
  }}
  async function navigate(route){await cdp('Page.navigate',{url:origin+'/#'+route});await pause(4500);await semantics();await settle();}
  async function capture(name,width=1440){await size(width);await settle();const p=await cdp('Page.captureScreenshot',{format:'png',fromSurface:true});writeFileSync(out+name+'-'+width+'.png',Buffer.from(p.data,'base64'));const s=await cdp('Runtime.evaluate',{expression:'location.hash',returnByValue:true});shots.push({name,width,route:s.result.value});return {name,width,route:s.result.value};}
  async function fill(name,value){const a=(await ax()).filter(n=>n.role==='textbox' && n.name===name);if(a.length!==1)throw new Error('Expected one login field');await cdp('DOM.focus',{backendNodeId:a[0].node});await cdp('Input.insertText',{text:value});}
  async function login(selector){
    if(!['web','foreign'].includes(selector))throw new Error('Unknown QA identity');
    const command=`$q = & 'E:/PharmVR-QA/PHVR-QA-BE-006/scripts/Get-QACredential.ps1' -Account ${selector}; @{username=$q.UserName;password=$q.GetNetworkCredential().Password} | ConvertTo-Json -Compress`;
    let raw=execFileSync('powershell.exe',['-NoProfile','-Command',command],{encoding:'utf8',windowsHide:true});
    const credential=JSON.parse(raw);raw='';
    await fill('Email address',credential.username);await fill('Password',credential.password);credential.username='';credential.password='';
    await clickText('Sign in');await pause(5000);await semantics();await settle();return {loggedIn:!!token};
  }
  async function probe(path,authenticated=false){
    if(!path.startsWith('/api/v1/'))throw new Error('Unsupported probe');
    if(authenticated && !token)throw new Error('No current QA auth token');
    const expr=`fetch(${JSON.stringify(api+path)}, {method:'GET', credentials:'omit',headers:${JSON.stringify(authenticated?{Accept:'application/json',Authorization:'Bearer '+token}:{Accept:'application/json'})}}).then(r=>({status:r.status,cors:r.type}))`;
    const r=await cdp('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});await settle();return r.result.value;
  }
  async function preflight(){await size(1440);await navigate('/login');return probe('/api/v1/assessments/hygiene/pretest');}
  async function history(direction){const h=await cdp('Page.getNavigationHistory');const entry=h.entries[h.currentIndex+(direction==='back'?-1:1)];if(!entry)throw new Error('No browser history entry');await cdp('Page.navigateToHistoryEntry',{entryId:entry.id});await pause(3500);await semantics();await settle();}
  async function refresh(){await cdp('Page.reload');await pause(5000);await semantics();await settle();}
  async function save(name){await settle();writeFileSync(out+name+'.json',JSON.stringify({mode:'REAL_LARAVEL_BE006',events,summaries,shots,consoleErrors,blockedWrites,wrongTargets,metadataReadErrors},null,2));return {requests:events.length,summaries:summaries.length,shots:shots.length,blockedWrites,wrongTargets,metadataReadErrors};}
  async function revoked(){const checks=[];for(const t of tokens){const r=await fetch(api+'/api/v1/auth/me',{headers:{Accept:'application/json',Authorization:'Bearer '+t}});checks.push({method:'GET',path:'/api/v1/auth/me',port:8001,status:r.status});}return checks;}
  return {cdp,ax,size,click,clickText,navigate,capture,login,probe,preflight,history,refresh,save,revoked,
    setPhase(value){phase=value;},getOwnerAttempt(){return ownerAttempt;},getSummaries(){return summaries;},
    async close(){await cdp('Fetch.disable');ws.close();token='';}};
}

if(process.argv[2]==='interactive') {
  const {createInterface}=await import('node:readline');
  let session=await connect(), observedOwnerAttempt=null;
  process.stdout.write('QA_READY\n');
  for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})) {
    try {
      const command=JSON.parse(line);let result;
      switch(command.op) {
        case 'preflight':result=await session.preflight();break;
        case 'phase':session.setPhase(command.value);result='phase set';break;
        case 'inspect':result=await session.ax();break;
        case 'navigate':await session.navigate(command.route);result=await session.ax();break;
        case 'click':await session.clickText(command.name,command.role??'button');result=await session.ax();break;
        case 'coordinate':await session.click(command.x,command.y);result=await session.ax();break;
        case 'capture':result=await session.capture(command.name,command.width??1440);break;
        case 'login':result=await session.login(command.account);break;
        case 'refresh':await session.refresh();result=await session.ax();break;
        case 'history':await session.history(command.direction);result=await session.ax();break;
        case 'save':result=await session.save(command.name);observedOwnerAttempt??=session.getOwnerAttempt();break;
        case 'metadata':result=session.getSummaries();break;
        case 'probe':result=await session.probe(command.path,command.authenticated);break;
        case 'foreignProbe':if(observedOwnerAttempt===null)throw new Error('No observed owner reference');result=await session.probe(`/api/v1/assessment-attempts/${observedOwnerAttempt}/result`,true);break;
        case 'revoked':result=await session.revoked();writeFileSync(out+'token-revocation.json',JSON.stringify(result,null,2));break;
        case 'disconnect':await session.close();result='disconnected';break;
        case 'reconnect':session=await connect();result='reconnected';break;
        case 'exit':await session.close();recordedTokens.fill('');process.stdout.write('QA_CLOSED\n');process.exit(0);break;
        default:throw new Error('Unsupported QA operation');
      }
      process.stdout.write(JSON.stringify({op:command.op,result})+'\n');
    } catch(error) {process.stdout.write(JSON.stringify({error:error.message})+'\n');}
  }
}
