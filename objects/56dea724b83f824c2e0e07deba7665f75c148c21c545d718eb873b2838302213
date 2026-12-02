import {lazy,Suspense,useCallback,useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {configureTextBuilder} from 'troika-three-text';
import textFont from 'gl-matrix/docs/fonts/OpenSans-Regular-webfont.woff?url';
import PharmVRXRCanvas from '../../components/xr/PharmVRXRCanvas';
import {SceneDeviceProvider} from '../../components/scene-ui/SceneDeviceControls';
import {readRndReviewerAccess,readWebxrAccess,readWebxrSubject} from '../../core/auth/webxrAccess';
import {runtimeConfig} from '../../core/config/runtime';
import {apiClient,AuthService} from '../../services/api/apiClient';
import {isWetBayView} from '../rd-complex-r01/wetBayPlan';
import RdSharedHost from '../rd-complex-r01/RdSharedHost';
import {clearInput} from '../rd-complex-r01/store';
import {pilotRequest,type PilotState} from '../rd-p1-local/api';
import {activityCatalog,lookupActivity,type ActivityId} from '../rd-wave6-activities/catalog';
import {objectAssessmentCases,readReviewerTrial,startObjectAssessment,type ObjectAssessmentTrial} from '../rd-wave8-assessment/api';
import {isPresentationPaused,setPresentationPaused,subscribePresentationPause} from '../player-resume-r01/presentationPause';
import {releasedReviewer,releaseMachineAssessment,releaseMachineLearning,releaseObjectAssessment,releaseOperatorRecords,type RndReleaseMode} from './config';
import './release.css';

if(releaseMachineLearning||releaseMachineAssessment)configureTextBuilder({defaultFontURL:textFont});
const ObjectWorkbench = releaseObjectAssessment ? lazy(() => import('../rd-wave8-assessment/ObjectAssessmentWorkbench')) : null;
const WetRecords = releaseOperatorRecords ? lazy(() => import('../rd-wave8-assessment/WetOperatorRecords')) : null;

type Principal={id:string;context:string;student:boolean;expires?:number};
const trialFormat=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

async function inspectPrincipal(mode:RndReleaseMode):Promise<Principal|null> {
  const context=apiClient.getAuthorizationContext();
  if(!apiClient.getAuthDiagnostics().hasToken)return null;
  const user=readWebxrSubject(await AuthService.getMe());
  if(!user||apiClient.getAuthorizationContext()!==context)return null;
  const access=await AuthService.getAccess();
  if(apiClient.getAuthorizationContext()!==context)return null;
  const student=user.role==='student';
  const technical=readRndReviewerAccess(user,access);
  const official=readWebxrAccess(user,access).kind==='official';
  if(mode==='assessment'?!technical:!official&&!technical)return null;
  const expires=technical&&(mode==='assessment'||!official)?Date.parse(technical.expires_at):undefined;
  return {id:String(user.id),context,student,expires};
}

export default function RndReleaseRoute({mode}:{mode:RndReleaseMode}) {
  const authority=useSyncExternalStore(apiClient.subscribeAuthorization,apiClient.getAuthorizationContext);
  const paused=useSyncExternalStore(subscribePresentationPause,isPresentationPaused);
  const [principal,setPrincipal]=useState<Principal|null>(null);
  const [checking,setChecking]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [trial,setTrial]=useState<PilotState|null>(null);
  const [objectTrial,setObjectTrial]=useState<ObjectAssessmentTrial|null>(null);
  const [objectCase,setObjectCase]=useState<ActivityId|null>(null);
  const [covered,setCovered]=useState(false);
  const active=useRef(false);
  const guard=useRef(false);
  const verified=principal?.context===authority;
  const review=mode==='assessment';
  const live=useCallback(()=>Boolean(principal&&principal.context===apiClient.getAuthorizationContext()&&apiClient.getAuthDiagnostics().hasToken
    &&(principal.expires===undefined||Date.now()<principal.expires)),
    [principal]);

  useEffect(()=>{
    active.current=true;
    return()=>{active.current=false;setPresentationPaused(false);};
  },[]);
  useEffect(()=>{
    let current=true;
    setChecking(true);setError('');setPrincipal(null);setTrial(null);setObjectTrial(null);
    void (async()=>{
      try{
        await apiClient.bootstrapAuthFromUrl();
        const admitted=await inspectPrincipal(mode);
        if(!current)return;
        setPrincipal(admitted);
        if(review&&admitted){
          const id=new URL(location.href).searchParams.get('trial');
          if(id&&trialFormat.test(id)){
            const existing=releaseObjectAssessment ? await readReviewerTrial(id)
              : {family:'hsg' as const,trial:await pilotRequest(releasedReviewer,'/'+id)};
            if(current&&apiClient.getAuthorizationContext()===admitted.context&&existing.trial.mode==='assessment'){
              if(existing.family==='objects')setObjectTrial(existing.trial);
              else setTrial(existing.trial);
            }
          }
        }
      }catch{if(current)setError('Sesi R&D belum dapat diverifikasi.');}
      finally{if(current)setChecking(false);}
    })();
    return()=>{current=false;};
  },[authority,mode,review]);

  const pause=useCallback(()=>{setPresentationPaused(true);clearInput();},[]);
  const resume=useCallback(async()=>{
    if(guard.current||!principal||!live())return;
    guard.current=true;setBusy(true);setError('');
    try{
      const current=await inspectPrincipal(mode);
      if(!current||current.id!==principal.id||current.context!==principal.context)throw Error();
      if(trial){
        const fresh=await pilotRequest(releasedReviewer,'/'+trial.id);
        if(!live())return;
        setTrial(fresh);
      }
      if(objectTrial){
        const fresh=await readReviewerTrial(objectTrial.id);
        if(!live()||fresh.family!=='objects')return;
        setObjectTrial(fresh.trial);
      }
      setPresentationPaused(false);clearInput();
    }catch{if(active.current)setError('Izin atau status R&D belum dapat diperiksa.');}
    finally{guard.current=false;if(active.current)setBusy(false);}
  },[mode,principal,live,trial,objectTrial]);
  useEffect(()=>{
    if(!verified)return;
    const visibility=()=>{if(document.hidden)pause();};
    document.addEventListener('visibilitychange',visibility);
    return()=>document.removeEventListener('visibilitychange',visibility);
  },[pause,verified]);
  useEffect(()=>{
    if(principal?.expires===undefined)return;
    const expiry=window.setTimeout(()=>{setPrincipal(null);pause();},Math.max(0,principal.expires-Date.now()));
    return()=>window.clearTimeout(expiry);
  },[principal,pause]);

  async function start() {
    if(!review||!principal?.student||!live()||guard.current||trial||objectTrial)return;
    guard.current=true;setBusy(true);setError('');
    try{
      const next=releaseObjectAssessment&&objectCase
        ? {family:'objects' as const,trial:await startObjectAssessment(objectCase)}
        : {family:'hsg' as const,trial:await pilotRequest(releasedReviewer,'',{mode:'assessment'})};
      if(!active.current||!live()||next.trial.mode!=='assessment')return;
      const url=new URL(location.href);
      url.search='';url.searchParams.set('trial',next.trial.id);
      history.replaceState(history.state,'',url.pathname+url.search);
      if(next.family==='objects')setObjectTrial(next.trial);
      else setTrial(next.trial);
    }catch(error){
      if(active.current)setError(error instanceof Error?error.message:'Assessment belum tersedia untuk akun ini.');
    }finally{guard.current=false;if(active.current)setBusy(false);}
  }
  const onReturn=useCallback(()=>window.location.assign('/lobby/factory'),[]);
  if(checking||!verified||review&&!trial&&!objectTrial)return <main className="rd-wave6-gate">
    <section>
      <h1>{review?'Assessment R&D':'Machine Explorer R&D'}</h1>
      {checking?<p role="status">Memeriksa sesi PharmVR…</p>:verified&&review?
        <><p>Masuk melalui sesi reviewer. Aktivitas dicatat sebagai penilaian draf.</p>
          {releaseObjectAssessment&&<label>Skenario Assessment
            <select aria-label="Skenario Assessment" value={objectCase??''} disabled={busy||!principal?.student}
              onChange={event=>setObjectCase(lookupActivity(event.target.value))}>
              <option value="">Alur HSG dan pengujian sampel</option>
              {objectAssessmentCases.map(id=><option key={id} value={id}>{activityCatalog[id].title}</option>)}
            </select>
          </label>}
          <button disabled={busy||!principal?.student} onClick={()=>{void start();}}>
            {objectCase?'Mulai Assessment objek':'Mulai Assessment HSG'}
          </button></>:
        <p>Akses belum tersedia. Buka kembali dari akun PharmVR yang memiliki izin.</p>}
      {error&&<p role="alert">{error}</p>}
      <a href={runtimeConfig.mainAppBaseUrl}>Kembali ke PharmVR Student</a>
    </section>
  </main>;

  const controls={paused,checking:busy,pause,resume:()=>{void resume();}};
  const view=new URLSearchParams(window.location.search).get('view');
  const releaseStart=!review&&(view==='reception'||view==='corridor'||view==='receiving'||isWetBayView(view))?view:'pilot';
  const completedId=trial?.stage==='complete'?trial.id
    :objectTrial?.object_assessment.phase==='complete'?objectTrial.id:null;
  const objectAssessment=ObjectWorkbench&&objectTrial
    ? {area:activityCatalog[objectTrial.scenario_id].area,
       content:<Suspense fallback={null}><ObjectWorkbench key={objectTrial.id} trial={objectTrial} paused={paused}
         onTrial={next=>{if(live())setObjectTrial(current=>current?.id===next.id&&next.sequence>=current.sequence?next:current);}}
         onPause={pause} onExit={onReturn} editable={Boolean(principal?.student)}/></Suspense>}
    : undefined;
  return <main className="rd-shell">
    {review&&completedId&&<a className="rd-wave6-result"
      href={runtimeConfig.mainAppBaseUrl+'/#/progress?rndTrial='+encodeURIComponent(completedId)}>Lihat hasil percobaan</a>}
    <SceneDeviceProvider active controls={controls} error={error}>
      <PharmVRXRCanvas sceneOwnsUI arrivalFade={covered}
        arrival={<><RdSharedHost key={authority}
          releaseMode={mode} releaseStart={releaseStart} localPilotTrial={trial} onReleaseTrial={setTrial}
          objectAssessment={objectAssessment} live={live} onReturn={onReturn} onCovered={setCovered}/>
          {review&&WetRecords&&trial?.stage==='complete'&&<Suspense fallback={null}>
            <WetRecords key={trial.id} trialId={trial.id} paused={paused} editable={Boolean(principal?.student)}/>
          </Suspense>}
        </>}/>
    </SceneDeviceProvider>
  </main>;
}
