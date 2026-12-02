import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {apiClient,AuthService} from '../../services/api/apiClient';
import {readWebxrAccess,readWebxrSubject} from '../../core/auth/webxrAccess';
import {clearBookmark,type NormalRoom,type ResumePose} from './checkpoint';
import {learningRoom,normalBookmark,saveNormalBookmark} from './normalBookmark';
import {isPresentationPaused,setPresentationPaused,subscribePresentationPause} from './presentationPause';
import './presentationControls.css';
import {LobbyControlHelp,useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';

export const PresentationIdentity=createContext<string|null>(null);
let initialPageEntry=true;
export type PresentationControlsValue={paused:boolean;checking:boolean;pause:()=>void;resume:()=>void};
export function useNormalPresentation(world:'lobby'|'factory'|'learning'|'review'|null,checkTraining:()=>Promise<{state:string}>) {
  const subject=useContext(PresentationIdentity),location=useLocation(),navigate=useNavigate();
  const enabled=Boolean(subject&&world),paused=useSyncExternalStore(subscribePresentationPause,isPresentationPaused);
  const [checking,setChecking]=useState(false),[error,setError]=useState('');
  const live=useRef(true),attempt=useRef(0),inFlight=useRef(false),identity=useRef(apiClient.getIdentityGeneration()),latest=useRef<{room:NormalRoom;pose:ResumePose;draftStep?:number}>();
  const initial=useMemo(()=>{if(!subject)return;const mayResume=initialPageEntry||location.state?.presentationResume===true;return mayResume?normalBookmark(subject):undefined;},[subject]);
  const initialKey=useRef(location.key);
  const currentInitial=location.key===initialKey.current?initial:undefined;
  const save=useCallback((room:NormalRoom,pose:ResumePose,draftStep?:number)=>{
    if(!subject||!world||isPresentationPaused()||!apiClient.getAuthDiagnostics().hasToken||identity.current!==apiClient.getIdentityGeneration())return;
    const value={room,pose,draftStep};latest.current=value;saveNormalBookmark(subject,room,pose,draftStep);
  },[subject,world]);
  const flush=useCallback(()=>{const p=latest.current;if(subject&&p&&apiClient.getAuthDiagnostics().hasToken&&identity.current===apiClient.getIdentityGeneration())saveNormalBookmark(subject,p.room,p.pose,p.draftStep);},[subject]);
  const pause=useCallback(()=>{if(!enabled)return;flush();setPresentationPaused(true);},[enabled,flush]);
  const resume=useCallback(async()=>{
    if(!enabled||!subject||inFlight.current)return;inFlight.current=true;const request=++attempt.current,context=apiClient.getAuthorizationContext();
    setChecking(true);setError('');
    const current=()=>live.current&&request===attempt.current&&apiClient.getAuthorizationContext()===context&&apiClient.getAuthDiagnostics().hasToken;
    try {
      const user=readWebxrSubject(await AuthService.getMe());
      if(!current())return;
      const access=user&&readWebxrAccess(user,await AuthService.getAccess());
      if(!current())return;
      if(!user||String(user.id)!==subject||access?.kind!=='official')throw Error('Akses akun berubah. Silakan masuk kembali melalui aplikasi PharmVR.');
      if((world==='learning'||world==='review')&&(await checkTraining()).state!=='ready')throw Error('Prasyarat atau izin review ruang belum terpenuhi. Kembali melalui Lobby Premium.');
      if(!current())return;
      setPresentationPaused(false);
    } catch(e) {
      if(!live.current||request!==attempt.current)return;
      clearBookmark();setError(e instanceof Error?e.message:'Akses belum dapat diperiksa. Coba lagi.');
      if(!apiClient.getAuthDiagnostics().hasToken)apiClient.invalidateAuthorization();
    } finally {inFlight.current=false;if(live.current&&request===attempt.current)setChecking(false);}
  },[enabled,subject,world,checkTraining]);
  useEffect(()=>{
    live.current=true;
    if(!enabled)return;
    initialPageEntry=false;
    const generation=apiClient.getIdentityGeneration();
    const hide=()=>{if(document.hidden)pause();},leave=()=>{flush();setPresentationPaused(true);};
    const key=(event:KeyboardEvent)=>{
      if(event.key==='Escape'&&!isPresentationPaused()&&event.target instanceof Element&&event.target.closest('[data-lobby-dialog]'))return;
      if(event.key==='Escape'&&!event.repeat){event.preventDefault();event.stopImmediatePropagation();if(isPresentationPaused())void resume();else pause();return;}
      if(isPresentationPaused()&&event.target instanceof Element&&!event.target.closest('[data-presentation-menu]')){event.preventDefault();event.stopImmediatePropagation();}
    };
    const auth=apiClient.subscribeAuthorization(()=>{if(!apiClient.getAuthDiagnostics().hasToken||apiClient.getIdentityGeneration()!==generation){clearBookmark();setPresentationPaused(true);}});
    document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',leave);window.addEventListener('beforeunload',leave);window.addEventListener('keydown',key,true);
    return()=>{live.current=false;++attempt.current;flush();auth();document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',leave);window.removeEventListener('beforeunload',leave);window.removeEventListener('keydown',key,true);setPresentationPaused(false);};
  },[enabled,pause,resume,flush]);
  useEffect(()=>{
    if(!enabled||!initial||location.pathname!=='/lobby'||location.state?.fromFactory||location.state?.returnFromTraining)return;
    const path=initial.room==='factory'?'/lobby/factory':['gallery','training','lab'].includes(initial.room)?'/learning-gallery':null;
    if(path)navigate(path,{replace:true,state:{presentationResume:true}});
  },[enabled,initial,navigate]);
  const controls=enabled?{paused,checking,pause,resume:()=>{void resume();}}:undefined;
  return {subject,initial:currentInitial,save,controls,error,learningRoom};
}

export function PresentationControls({value,error,note,lobbyControls=false,productionRoom=false,presenterManaged=false}:{value?:PresentationControlsValue;error:string;note?:string;lobbyControls?:boolean;productionRoom?:boolean;presenterManaged?:boolean}) {
  const lobbyReturnFocus=useRef<HTMLElement|null>(null);
  useLobbyDialogFocus(lobbyControls&&!presenterManaged&&Boolean(value?.paused),'.presentation-controls-lobby .presentation-scrim [role="dialog"]');
  useEffect(()=>{
    if(presenterManaged||!lobbyControls||value?.paused)return;
    const remember=()=>{const target=document.activeElement;if(target instanceof HTMLElement&&!target.closest('[data-presentation-menu]'))lobbyReturnFocus.current=target;};
    remember();document.addEventListener('focusin',remember);
    return()=>document.removeEventListener('focusin',remember);
  },[lobbyControls,value?.paused,presenterManaged]);
  useEffect(()=>{
    if(presenterManaged||!lobbyControls||!value?.paused)return;
    return()=>{const previous=lobbyReturnFocus.current;if(previous?.isConnected&&previous!==document.body&&!previous.matches(':disabled')&&previous.getClientRects().length>0)previous.focus();else document.querySelector<HTMLButtonElement>('.lobby-pause')?.focus();};
  },[lobbyControls,value?.paused,presenterManaged]);
  if(!value||presenterManaged)return null;
  return <div className={'presentation-controls'+(lobbyControls?' presentation-controls-lobby':'')+(productionRoom?' presentation-controls-production':'')} data-presentation-menu data-lobby-ui>
    {!value.paused?<button className="presentation-pause" onClick={value.pause}>Ⅱ Jeda</button>:
    <div className="presentation-scrim"><section role="dialog" aria-modal="true" aria-label="Simulasi dijeda">
      <span>PHARMVR / LANJUTKAN LATIHAN</span><h2>Simulasi dijeda</h2>
      <p>{note??'Gerak, animasi proses dan suara dijeda. Posisi terakhir tersimpan pada tab ini.'}</p>
      <p>Waktu sesi dan penilaian resmi tetap dihitung oleh server.</p>
      {error&&<p role="alert">{error}</p>}
      {lobbyControls&&<details className="lobby-pause-help"><summary>Bantuan kontrol</summary><LobbyControlHelp/></details>}
      <button autoFocus disabled={value.checking} onClick={value.resume}>{value.checking?'Memeriksa akses…':'Lanjutkan'}</button>
    </section></div>}
  </div>;
}
