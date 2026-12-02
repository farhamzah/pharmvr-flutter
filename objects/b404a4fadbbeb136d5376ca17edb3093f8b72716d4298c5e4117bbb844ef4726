import type {SceneUIModel} from '../../components/scene-ui/sceneUI';
import {SceneSpatialPanel} from '../../components/scene-ui/SceneSpatialPanel';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import type {DoorDecision} from '../../components/lobby/factory/FactoryHud';
import LearningGalleryExperience,{type LearningResumePose} from './LearningGalleryExperience';
import {REVIEW_RECHECK_MS} from '../factory-room-review-r01/reviewAccess';
import type {GalleryPreviewMode} from './adminGalleryPreview';
type Check=(signal?:AbortSignal)=>Promise<DoorDecision>;
type Props={enabled?:boolean;active:boolean;authorityContext:unknown;publicExplore?:boolean;ownerPreview?:boolean;previewMode?:GalleryPreviewMode;checkAccess:Check;onOfficialTraining?:Check;onReturn:()=>void;renderWorld:(content:ReactNode,covered?:boolean,ui?:SceneUIModel)=>ReactNode;initialPose?:LearningResumePose;initialView?:'gallery'|'training'|'lab';initialDraftStep?:number;onPresentation?:(pose:LearningResumePose,step:number)=>void};
/** Existing readiness is rechecked; local demonstration state never authorizes access. */
export default function LearningGalleryRoute({enabled=true,active,authorityContext,publicExplore=false,ownerPreview=false,previewMode,checkAccess,onOfficialTraining,onReturn,renderWorld,initialPose,initialView,initialDraftStep,onPresentation}:Props){
 const [retry,setRetry]=useState(0),[result,setResult]=useState<{check:Check;context:unknown;entry:number;retry:number;state:string;reason:string}|null>(null);
 const request=useRef(0),wasActive=useRef(false),entry=useRef(0),priorContext=useRef(authorityContext),contextEpoch=useRef(0);
 if(active&&!wasActive.current)entry.current++;wasActive.current=active;
 if(priorContext.current!==authorityContext){priorContext.current=authorityContext;contextEpoch.current++;}

 useEffect(()=>{
  if(!active||publicExplore)return;
  let controller:AbortController|undefined,renewal:number|undefined;
  let cancelled=false;
  const suspend=()=>{
   ++request.current;controller?.abort();window.clearTimeout(renewal);setResult(null);
  };
  const read=async(retain=false)=>{
   if(cancelled||document.hidden)return;
   controller?.abort();window.clearTimeout(renewal);
   const next=new AbortController();
   controller=next;
   const generation=++request.current,entryId=entry.current;
   const live=()=>!cancelled&&!next.signal.aborted&&generation===request.current;
   if(!retain)setResult(null);
   try{
    const decision=await checkAccess(next.signal);
    if(!live())return;
    setResult({check:checkAccess,context:authorityContext,entry:entryId,retry,state:decision.state,reason:decision.reason});
    if(ownerPreview&&decision.state==='ready')renewal=window.setTimeout(()=>{void read(true);},REVIEW_RECHECK_MS);
   }catch{
    if(live())setResult({check:checkAccess,context:authorityContext,entry:entryId,retry,state:'locked',reason:'Akses belum dapat diverifikasi. Silakan periksa kembali.'});
   }
  };
  const focus=()=>{if(!document.hidden){if(ownerPreview)void read(true);else setRetry(n=>n+1);}};
  const visibility=()=>{if(ownerPreview&&document.hidden)suspend();else focus();};
  window.addEventListener('focus',focus);document.addEventListener('visibilitychange',visibility);
  void read();
  return()=>{
   cancelled=true;++request.current;controller?.abort();window.clearTimeout(renewal);
   window.removeEventListener('focus',focus);document.removeEventListener('visibilitychange',visibility);
  };
 },[active,authorityContext,checkAccess,retry,ownerPreview,publicExplore]);
 const current=result?.check===checkAccess&&result.context===authorityContext&&result.entry===entry.current&&result.retry===retry;
 const ready=active&&(publicExplore||current&&result.state==='ready');
 if(!enabled)return <>{renderWorld(null)}</>;
 return <><LearningGalleryExperience resetKey={contextEpoch.current} entryKey={entry.current} active={ready} preview={ownerPreview} previewMode={previewMode} onOfficialTraining={ready?onOfficialTraining:undefined} onReturn={onReturn} initialPose={initialPose} initialView={initialView} initialDraftStep={initialDraftStep} onPresentation={onPresentation}
 renderWorld={(content,covered,ui)=>renderWorld(active?(ready?content:<group name="LGTC.ReadinessBlocked"><color attach="background" args={['#102f42']}/><SceneSpatialPanel id="learning-access" title="Akses Gallery" text={current?result.reason:'Memeriksa akses akun…'} modal actions={[{id:'return',label:'Lobby Premium',run:onReturn},{id:'retry',label:'Periksa kembali',disabled:!current,run:()=>setRetry(n=>n+1)}]}/></group>):null,active&&covered,active&&ready?ui:undefined)}/>
 {active&&!ready&&<div className="lgtc-access"><section role="status"><h1>{current?'Akses belum tersedia':'Memeriksa akses Gallery'}</h1><p>{current?result.reason:ownerPreview?'Memeriksa akses Owner untuk pratinjau lokal.':'Memakai autentikasi dan prasyarat Laravel yang sudah tersedia.'}</p><button onClick={onReturn}>Kembali ke Lobby Premium</button>{current&&<button onClick={()=>setRetry(n=>n+1)}>Periksa kembali</button>}</section></div>}</>;
}
