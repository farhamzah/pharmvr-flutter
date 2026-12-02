import {usePresentationFrame as useFrame} from '../../features/player-resume-r01/usePresentationFrame';
import type {DoorDecision} from '../../components/lobby/factory/FactoryHud';
import type {SceneUIModel} from '../../components/scene-ui/sceneUI';
import {SceneDeviceBoundary} from '../../components/scene-ui/SceneDeviceControls';
import {SceneScreenPresenter} from '../../components/scene-ui/SceneScreenPresenter';
import {useRoomUIAdapter,isHudPanel} from '../../components/scene-ui/useRoomUIAdapter';
import {PremiumMoveStick} from '../../components/navigation/PremiumTouchControls';
import {SceneSpatialPanel,type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {isPresentationPaused,presentationTimeout,subscribePresentationPause} from '../player-resume-r01/presentationPause';
import {speakVira,stopVira} from '../vira/ViraSpeechService';
import {useAppStore} from '../../stores/useAppStore';
import {memo,Suspense,useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {useThree} from '@react-three/fiber';
import {Interactive,useXR} from '@react-three/xr';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {GalleryNavigation} from './GalleryNavigation';
import {premiumStick,type PremiumInput} from '../../components/navigation/premiumControlProfile';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import GowningVira from './GalleryVira';
import {useEntryAudio} from '../hygiene-entry-r02/entryAudio';
import {Architecture,Bay,LightRing} from './Architecture';
import {ProcessSamples,TabletPress} from './Machines';
import {TabletPressPartsPanel} from './TabletPressHotspots';
import {pressPartOrientations,tabletPressExhibit,tabletPressPart,tabletPressParts,turnPressPart,type PressPartTurn,type PressPartView,type TabletPressInspection} from './tabletPressParts';
import {ALL_EXHIBITS,initialPractice,practiceAction,measuredPracticeTime,PRACTICE_STEPS,type Exhibit,type ExhibitId,type LearningMode,type PracticeState} from './content';
import {learningEntryPose,learningPolicy,nearestExhibit,type LearningPresentation} from './layout';
import ProcessRibbon from './ProcessRibbon';
import LabWing from './LabWing';
import ExhibitStream from './ExhibitStream';
import {allowsGalleryCommand,balanceFocus,GALLERY_DEVICES,galleryCommand,galleryControlPlan,galleryRun,galleryStatus,type GalleryRun,type MachineCommand} from './galleryEquipment';
import {BALANCE_DOSE_MS,balanceProfiles,balanceReading,balanceStability,finishBalanceDose,formatBalanceMass,isBalanceKind,settleBalance,type BalanceKind} from '../../components/weighing/balancePractice';
import {GalleryWeighingPanel} from './GalleryWeighingPanel';
import {FormulationPanel} from './FormulationPanel';
import {FormulationWing} from './FormulationWing';
import {FORMULATION,formulationPages,formulationSettings,isFormulationId,type FormulationId} from './formulation';
import {GalleryMixingPanel} from './GalleryMixingPanel';
import {PrimaryPackingPicker,primaryPackingChoices} from './PrimaryPackingPicker';
import {GalleryMachinePracticePanel,useMachinePracticeSpatial} from './GalleryMachinePracticePanel';
import {advanceMachinePractice,isMachinePractice} from './machinePractice';
import {equipmentPartSpatial} from './EquipmentPartActions';
import {GalleryGranulationPanel} from './GalleryGranulationPanel';
import {
 advanceGranulation,granulationControlPlan,granulationFocusAction,granulationKinds,granulationNumber,
 granulationLoadActions,granulationLoadLabel,granulationPages,granulationPartAction,granulationProfiles,granulationReadouts,granulationSettingActions,hasAdjustableGranulationLoad,
 granulationStatus,isGranulationKind,nextGranulationAction,
} from './granulationPractice';
import {isMixingKind,mixingFocus,mixingKinds,mixingPages,mixingParameters,mixingSettingActions,mixingStations,type MixingKind,type MixingReadings} from './galleryMixing';
import {packagingFocus,packingViews} from '../../components/production-kit/packingFocus';
import type {GalleryPreviewMode} from './adminGalleryPreview';
import {useGalleryEntryIntent} from './useGalleryEntryIntent';
import {RoomContinuation} from '../../components/lobby/RoomContinuation';
import {GalleryProcessCase} from './GalleryProcessCase';
import './learningGallery.css';


export type LearningResumePose={position:[number,number,number];yaw:number;pitch?:number};
type Sample={near:Exhibit|null;studio:boolean;lab:boolean;atStudio:boolean;position:{x:number;z:number};yaw:number;pitch:number};
type Props={resetKey?:number;active:boolean;onOfficialTraining?:()=>Promise<DoorDecision>;renderWorld:(content:ReactNode,covered?:boolean,ui?:SceneUIModel)=>ReactNode;onReturn:(pose?:LearningResumePose)=>void;initialView?:'gallery'|'training'|'lab';preview?:boolean;previewMode?:GalleryPreviewMode;entryKey?:number;initialPose?:LearningResumePose;initialDraftStep?:number;onPresentation?:(pose:LearningResumePose,step:number)=>void};
function Runtime({report,onReturn,onStep,tick,initialYaw=0,initialPitch=0,inspection=false}:{report:(s:Sample)=>void;onReturn:(pose?:LearningResumePose)=>void;onStep:()=>void;tick:(dt:number,visible:boolean)=>void;initialYaw?:number;initialPitch?:number;inspection?:boolean}){
 const platform=useAppStore(s=>s.platform);
 const {camera,gl}=useThree(),{isPresenting}=useXR();
 const scratch=useMemo(()=>({
  position:new THREE.Vector3(),view:new THREE.Vector3(),towards:new THREE.Vector3(),
  quaternion:new THREE.Quaternion(),orientation:new THREE.Euler(0,0,0,'YXZ'),
 }),[]);
 const last=useRef(0),distance=useRef(0),previous=useRef<{x:number;z:number}|null>(null),returning=useRef(false);
 useLayoutEffect(()=>{if(!isPresenting&&platform!=='cardboard')camera.rotation.set(initialPitch,initialYaw,0,'YXZ');const before=gl.localClippingEnabled;gl.localClippingEnabled=true;return()=>{gl.localClippingEnabled=before;};},[camera,gl,isPresenting,initialYaw,initialPitch,platform]);
 useFrame(({clock},delta)=>{
  if(inspection){previous.current=null;return;}
  const head=isPresenting?gl.xr.getCamera():camera;
  const pos=head.getWorldPosition(scratch.position);
  if(!previous.current)previous.current={x:pos.x,z:pos.z};
  const previousPosition=previous.current;
  const travelled=Math.hypot(previousPosition.x-pos.x,previousPosition.z-pos.z);
  if(travelled<.5)distance.current+=travelled;
  if(distance.current>.72){distance.current=0;onStep();}
  previousPosition.x=pos.x;previousPosition.z=pos.z;

  const studio=pos.z<-22,atStudio=Math.hypot(pos.x,pos.z+31.2)<6.6;
  if(studio){
   const direction=head.getWorldDirection(scratch.view);
   const towards=scratch.towards.set(0,1.75,-31.4).sub(pos).normalize();
   tick(Math.min(delta,.1),!document.hidden&&atStudio&&direction.dot(towards)>.5);
  }
  const returningNow=pos.z>14.3&&!returning.current;
  const sampleDue=clock.elapsedTime-last.current>.18;
  if(!returningNow&&!sampleDue)return;
  const orientation=scratch.orientation.setFromQuaternion(head.getWorldQuaternion(scratch.quaternion),'YXZ');
  if(returningNow){
   returning.current=true;
   onReturn({position:[pos.x,pos.y,pos.z],yaw:orientation.y,pitch:orientation.x});
  }
  if(sampleDue){
   last.current=clock.elapsedTime;
   report({near:nearestExhibit(pos,head.getWorldDirection(scratch.view)),studio,lab:pos.x>14,atStudio,position:{x:pos.x,z:pos.z},yaw:orientation.y,pitch:orientation.x});
  }
 });return null;
}
function GalleryPracticeClock({enabled,advance}:{enabled:boolean;advance:(dt:number)=>void}){
 const elapsed=useRef(0);
 useFrame((_,dt)=>{
  if(!enabled||document.hidden){elapsed.current=0;return;}
  elapsed.current+=Math.min(dt,.1);
  if(elapsed.current>=.20){const step=elapsed.current;elapsed.current=0;advance(step);}
 });
 return null;
}
function Kiosk({label,sub,act,at}:{label:string;sub:string;act:()=>void;at:[number,number,number]}){
 return <Interactive onSelect={act}><group position={at} onClick={e=>{if(e.delta<6){e.stopPropagation();act();}}}>
 <RoundedBox args={[.65,.92,.5]} position={[0,.46,0]} radius={.08} smoothness={3}><meshStandardMaterial color="#d3dfe2" metalness={.6} roughness={.28}/></RoundedBox>
 <group position={[0,1.02,.03]} rotation={[-.38,0,0]}><RoundedBox args={[1.03,.62,.085]} radius={.06} smoothness={3}><meshStandardMaterial color="#334d5b" metalness={.7} roughness={.2}/></RoundedBox>
 <CanvasSign text={label} sub={sub} width={.94} height={.53} position={[0,0,.05]} bg="#073c56"/></group></group></Interactive>;
}
// ContactShadows captures once per render. Refresh on model arrival/room changes, not every camera report.
const GalleryEnvironment=memo(function GalleryEnvironment({openings,sound}:{openings:{current:Record<string,number>};sound:()=>void;revision:number;zone:string}){
 return <><Architecture openings={openings} sound={sound}/><RoomContinuation room="lobby" openings={openings} sound={sound}/><LabWing openings={openings} sound={sound}/><FormulationWing/></>;
});
const ProcessScreen=ProcessRibbon;
export default function LearningGalleryExperience(props:Props){return <SceneDeviceBoundary active={props.active}><LearningGalleryWorld {...props}/></SceneDeviceBoundary>;}
function LearningGalleryWorld({active,resetKey,renderWorld,onReturn,onOfficialTraining,initialView='gallery',preview=false,previewMode,entryKey,initialPose,initialDraftStep,onPresentation}:Props){
 const [leaving,setLeaving]=useState(false),returnTimer=useRef<number>(),returnPending=useRef(false);
 useEffect(()=>{returnPending.current=false;setLeaving(false);return()=>window.clearInterval(returnTimer.current);},[active]);
 const [speaking,setSpeaking]=useState(false);
 const speechRequested=useRef(false);
 const stopSpeaking=useCallback(()=>{
  if(!speechRequested.current)return;
  speechRequested.current=false;
  stopVira();
  setSpeaking(false);
 },[]);
 const leave=()=>{if(returnPending.current||isPresentationPaused())return;returnPending.current=true;stopSpeaking();clearStick();setLeaving(true);returnTimer.current=presentationTimeout(()=>onReturn(),210);};
 const [trainingBusy,setTrainingBusy]=useState(false),[trainingMessage,setTrainingMessage]=useState('');
 const trainingRequest=useRef(0),trainingLocked=useRef(false);
 useEffect(()=>{++trainingRequest.current;trainingLocked.current=false;setTrainingBusy(false);setTrainingMessage('');return()=>{++trainingRequest.current;};},[active,resetKey,entryKey,onOfficialTraining]);
 const beginOfficialTraining=async()=>{
  if(!active||!onOfficialTraining||trainingLocked.current||returnPending.current||isPresentationPaused())return;
  const request=++trainingRequest.current;trainingLocked.current=true;clearStick();setTrainingBusy(true);setTrainingMessage('Memeriksa akses dan prasyarat sesi Training…');
  try {const result=await onOfficialTraining();if(request===trainingRequest.current&&result.state!=='ready')setTrainingMessage(result.reason);}
  catch {if(request===trainingRequest.current)setTrainingMessage('Akses sesi Training belum dapat diperiksa. Silakan periksa kembali.');}
  finally {if(request===trainingRequest.current){trainingLocked.current=false;setTrainingBusy(false);}}
 };
 const [state,setState]=useState<Sample>(()=>{const pose=initialPose??learningEntryPose(initialView,0);return {near:null,studio:initialView==='training',lab:initialView==='lab',atStudio:false,position:{x:pose.position[0],z:pose.position[2]},yaw:pose.yaw,pitch:initialPose?.pitch??0};});
 const [selected,setSelected]=useState<Exhibit|null>(null),[panel,setPanel]=useState<'observe'|'detail'|'try'|'simulate'|'vira'|'menu'|'task'|'settings'|'help'|null>(null),[run,setRun]=useState<GalleryRun|null>(null),[mode,setMode]=useState<LearningMode>('training'),[answer,setAnswer]=useState<number|null>(null);
 const [pressPart,setPressPart]=useState<TabletPressInspection>('overview');
 const entryIntent=useGalleryEntryIntent(active,Boolean(panel));
 const studioFree=preview&&initialView==='training'&&previewMode==='free';
 const [manualPress,setManualPress]=useState(()=>galleryRun('tabletting'));
 useEffect(()=>{if(!active)setManualPress(galleryRun('tabletting'));},[active]);
 const [practice,setPractice]=useState<PracticeState>(()=>{const step=Number.isInteger(initialDraftStep)&&initialDraftStep!>=0&&initialDraftStep!<=4?(initialDraftStep===3?2:initialDraftStep!):0;return {...initialPractice,step,feedback:step?'Konteks latihan dipulihkan. Mesin berhenti; periksa kembali sebelum menjalankan.':initialPractice.feedback};}),[touched,setTouched]=useState<ExhibitId[]>([]),[audioOn,setAudioOn]=useState(false);
 const previousReset=useRef(resetKey);
 const openings=useRef<Record<string,number>>({premium:1,'gallery-studio':0,studio:0}),audio=useEntryAudio(false),practiceRef=useRef(practice),time=useRef(0),stateRef=useRef(state),stick=useRef<{id:number;x:number;y:number}|null>(null);
 const [stickDisplay,setStickDisplay]=useState({x:0,y:0});
 const audioRef=useRef(audio);audioRef.current=audio;const doorSound=useCallback(()=>audioRef.current.cue('door'),[]);
 const readyModels=useRef(new Set<ExhibitId>());
 const [modelRevision,setModelRevision]=useState(0),modelReady=useCallback((id:ExhibitId,ready:boolean)=>{
  if(readyModels.current.has(id)===ready)return;
  if(ready)readyModels.current.add(id);else readyModels.current.delete(id);
  setModelRevision(revision=>revision+1);
 },[]);
 const operatorRequest=useRef<BalanceKind>();
 const mixingOperatorRequest=useRef<MixingKind>();
 const formulationRequest=useRef<FormulationId>();
 const [granXRSettings,setGranXRSettings]=useState(0),[granXROptions,setGranXROptions]=useState(false);
 const [mixingReading,setMixingReading]=useState<MixingReadings>();
 const input=useRef<PremiumInput>({keys:new Set(),stick:{x:0,y:0},yaw:0,pitch:0});
 const policy=useMemo(()=>({...learningPolicy(()=>openings.current),entryIntent,initializeBeforePaint:true}),[entryIntent]);
 const studioNearby=state.position.x<10.5&&state.position.z<-14;
 const activeBefore=useRef(false),directEntry=useRef(0),savedPose=useRef<LearningPresentation&{pitch?:number}>();
 if(active&&!activeBefore.current)directEntry.current++;activeBefore.current=active;
 const entry=entryKey??directEntry.current;
 const presentation=useMemo(()=>{const saved=savedPose.current;if(saved?.entry===entry)return saved;return initialPose?{...initialPose,entry}:learningEntryPose(initialView,entry);},[active,entry,initialView,initialPose]);
 const initial=presentation.position;
 stateRef.current=state;
 useEffect(()=>{practiceRef.current=practice;},[practice]);
 const close=useCallback(()=>{
  setPanel(null);setAnswer(null);setPressPart('overview');setMixingReading(undefined);stopSpeaking();
  setRun(current=>current&&(current.id==='mixing'||current.id==='granulation'||isMachinePractice(current.id)||isFormulationId(current.id))?null:current?.id==='weighing'&&isBalanceKind(current.device)?{...current,device:'weighing'}:current);
 },[stopSpeaking]);
 useEffect(()=>{
  if(!active)return;
  const pause=()=>{if(isPresentationPaused())stopSpeaking();};
  const hide=()=>{if(document.hidden)stopSpeaking();};
  const unsubscribe=subscribePresentationPause(pause);
  document.addEventListener('visibilitychange',hide);
  return()=>{
   unsubscribe();
   document.removeEventListener('visibilitychange',hide);
   stopSpeaking();
  };
 },[active,panel,stopSpeaking]);
 const clearStick=useCallback(()=>{stick.current=null;setStickDisplay({x:0,y:0});input.current.keys.clear();input.current.stick={x:0,y:0};},[]);
 useEffect(()=>{
  if(previousReset.current===resetKey)return;previousReset.current=resetKey;
  // Clear the old draft and input without re-keying the shell that owns the shared Canvas.
  window.clearInterval(returnTimer.current);returnPending.current=false;setLeaving(false);
  close();clearStick();setPractice(initialPractice);practiceRef.current=initialPractice;setRun(null);setSelected(null);setTouched([]);savedPose.current=undefined;
 },[resetKey,close,clearStick]);
 const speak=(text:string)=>{
  if(!active||returnPending.current||isPresentationPaused()||document.hidden)return;
  speechRequested.current=true;
  setSpeaking(false);
  speakVira(text,()=>setSpeaking(true),()=>{
   speechRequested.current=false;
   setSpeaking(false);
  });
 };
 const runRef=useRef(run);
 runRef.current=run;
 const open=useCallback((e:Exhibit,p:'observe'|'detail'|'try'|'simulate')=>{
 if(isPresentationPaused()||Math.hypot(stateRef.current.position.x-e.position[0],stateRef.current.position.z-e.position[2])>4.9)return;
 if(p==='detail'&&e.id==='tabletting'&&runRef.current?.id===e.id&&runRef.current.running)return;
 const next=(e.id==='granulation'||isMachinePractice(e.id))&&p!=='try'?'simulate':p;
 setSelected(e);setPanel(next);setAnswer(null);setPressPart('overview');
 if(p==='observe')setTouched(t=>t.includes(e.id)?t:[...t,e.id]);
 if(next==='simulate')setRun(current=>current?.id===e.id&&e.id!=='mixing'?current:galleryRun(e.id));},[]);
 const pressView=useRef<PressPartView>({yaw:0,pitch:0});
 const turnPress=useCallback((turn:PressPartTurn)=>{
  if(isPresentationPaused()||document.hidden)return;
  pressView.current=turnPressPart(pressView.current,turn);
 },[]);
 const pressRunning=run?.id==='tabletting'&&run.running;
 const openPress=useCallback((part:TabletPressInspection)=>{
  const position=stateRef.current.position;
  if(!active||leaving||pressRunning||isPresentationPaused()||document.hidden||
   Math.hypot(position.x-tabletPressExhibit.position[0],position.z-tabletPressExhibit.position[2])>4.9)return;
  open(tabletPressExhibit,'detail');
  pressView.current={yaw:0,pitch:0};
  setPressPart(part);
 },[active,leaving,pressRunning,open]);
 /** A public exhibit carries its own draft and stops when the operator leaves its bay. */
 useEffect(()=>{
  if(!run) return;
  const exhibit=ALL_EXHIBITS.find(item=>item.id===run.id);
  const position=state.position;
  if(!active||leaving||state.studio||!exhibit||
   Math.hypot(position.x-exhibit.position[0],position.z-exhibit.position[2])>4.9){
   setRun(null);
   if(panel==='simulate') close();
  }
 },[active,leaving,state.studio,state.position.x,state.position.z,run?.id,panel,close]);
 const recordMixing=useCallback((reading:MixingReadings)=>{
  const current=runRef.current;
  if(current?.id==='mixing'&&current.device===reading.kind&&current.sample)setMixingReading(reading);
 },[]);
 const operate=useCallback((id:ExhibitId,command:MachineCommand)=>{
  if(!active||leaving||isPresentationPaused()||document.hidden)return;
  const exhibit=ALL_EXHIBITS.find(item=>item.id===id),position=stateRef.current.position;
  if(!exhibit||Math.hypot(position.x-exhibit.position[0],position.z-exhibit.position[2])>4.9)return;
  if(isMachinePractice(id)){
   if(id==='cartoning'&&command==='packing-open-cartoner'){
    if(!panel&&readyModels.current.has(id))open(exhibit,'simulate');
    return;
   }
   if(id==='blister'&&(command==='primary-choose-blister'||command==='primary-choose-strip')){
    if(!readyModels.current.has(id)||panel&&(panel!=='simulate'||selected?.id!==id)||runRef.current?.practice&&runRef.current.running)return;
    setSelected(exhibit);setPanel('simulate');setAnswer(null);
    setRun(galleryRun(id,command==='primary-choose-strip'?'strip':'blister'));
    return;
   }
   if(panel!=='simulate'||selected?.id!==id||!readyModels.current.has(id))return;
   setRun(current=>current?.id===id?galleryCommand(current,command):current);
   return;
  }
  if(id==='granulation'){
   const inPanel=panel==='simulate'&&selected?.id==='granulation';
   const focusAction=granulationKinds.some(kind=>granulationFocusAction(kind)===command);
   if(!readyModels.current.has(id)||!inPanel&&(command!=='shakeDone'&&(!focusAction||Boolean(panel))))return;
   const current=runRef.current?.id===id?runRef.current:galleryRun(id);
   if(!allowsGalleryCommand(current,command))return;
   if(focusAction){
    setGranXRSettings(0);setGranXROptions(false);
    if(!inPanel){setSelected(exhibit);setPanel('simulate');setAnswer(null);}
   }
   setRun(previous=>galleryCommand(previous?.id===id?previous:galleryRun(id),command));
   return;
  }
  if(id==='mixing'){
   const inMixing=panel==='simulate'&&selected?.id==='mixing';
   const next=mixingFocus(command);
   if(next){
    if(panel&&!inMixing)return;
    if(inMixing&&runRef.current?.device===next)return;
    setSelected(exhibit);setPanel('simulate');setAnswer(null);
    readyModels.current.delete(id);
   }else if(!inMixing)return;
   if(command==='mixing-overview')readyModels.current.delete(id);
   else if(!next&&!readyModels.current.has(id))return;
   const current=runRef.current;
   if(next||command==='mixing-overview'||(command==='load'&&current&&allowsGalleryCommand(current,command)))setMixingReading(undefined);
   if(command==='start'&&current&&allowsGalleryCommand(current,command)){
    const targetTurns=mixingParameters(current).turns;
    setMixingReading(previous=>previous?{...previous,turns:0,targetTurns}:previous);
   }
   setRun(previous=>galleryCommand(previous?.id===id?previous:galleryRun(id),command));
   return;
  }
  if(isFormulationId(id)){
   if(panel!=='simulate'||selected?.id!==id||!readyModels.current.has(id))return;
   setRun(current=>current?.id===id?galleryCommand(current,command):current);
   return;
  }
  if(command!=='stop'&&!readyModels.current.has(id))return;
  if(id==='weighing'){
   const inBench=panel==='simulate'&&selected?.id==='weighing';
   if(balanceFocus(command)){
    if(panel&&!inBench)return;
    setSelected(exhibit);setPanel('simulate');setAnswer(null);
   }else if(!inBench)return;
   const weighedAt=command==='record-weight'?Date.now():undefined;
   setRun(previous=>galleryCommand(previous?.id===id?previous:galleryRun(id),command,weighedAt));
   return;
  }
  const current=runRef.current?.id===id?runRef.current:galleryRun(id);
  if(!allowsGalleryCommand(current,command)){
   if(command==='start')open(exhibit,'simulate');
   return;
  }
  setRun(previous=>galleryCommand(previous?.id===id?previous:galleryRun(id),command));
  if(command==='start'||command==='shake'||command==='binder')close();
 },[active,leaving,open,close,panel,selected?.id]);
 const setWeighingInitials=(raw:string)=>{
  if(!active||leaving||isPresentationPaused()||panel!=='simulate'||selected?.id!=='weighing')return;
  const initials=raw.toUpperCase().replace(/[^A-Z.-]/g,'').slice(0,8);
  setRun(current=>{
   if(current?.id!=='weighing'||!current.balances||!isBalanceKind(current.device))return current;
   const kind=current.device;
   return {...current,balances:{...current.balances,[kind]:{...current.balances[kind],initials}}};
  });
 };
 const toggleExhibit=useCallback((exhibit:Exhibit)=>{
  if(runRef.current?.id===exhibit.id&&runRef.current.running)operate(exhibit.id,'stop');
  else open(exhibit,'simulate');
 },[operate,open]);
 useEffect(()=>{
  if(!active)return;
  const key=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){close();return;}
   if(isPresentationPaused()||event.repeat||event.code!=='KeyE'||panel||/INPUT|TEXTAREA|SELECT/.test((event.target as HTMLElement).tagName))return;
   const near=stateRef.current.near;
   if(near)toggleExhibit(near);
  };
  window.addEventListener('keydown',key);
  window.addEventListener('blur',clearStick);
  return()=>{window.removeEventListener('keydown',key);window.removeEventListener('blur',clearStick);clearStick();};
 },[active,panel,close,clearStick,toggleExhibit]);
 const selectDevice=(device:string)=>{
  if(!active||leaving||isPresentationPaused()||!selected||!GALLERY_DEVICES[selected.id]?.some(item=>item.id===device))return;
  setRun(current=>current?.id===selected.id&&!current.running&&!current.filterShaking?galleryRun(current.id,device):current);
 };
 const operating=selected&&run?.id===selected.id?run:null;
 const mixingOpen=panel==='simulate'&&operating?.id==='mixing';
 const granulationOpen=panel==='simulate'&&operating?.id==='granulation';
 const granRun=granulationOpen?operating:undefined;
 const focusedGranulation=granRun&&isGranulationKind(granRun.device)?granRun.device:undefined;
 const granProfile=focusedGranulation?granulationProfiles[focusedGranulation]:undefined;
 const granState=granRun?.granulation;
 const machineRun=panel==='simulate'&&operating?.practice&&isMachinePractice(operating.id)?operating:undefined;
 const primaryPicker=panel==='simulate'&&operating?.id==='blister'&&!operating.practice;
 const focusedPractice=primaryPicker?'blister':machineRun?.id;
 const focusedPartStation=operating?.partFocused?operating.id:undefined;
 const advanceBatch=useCallback((dt:number)=>setRun(current=>current?.id==='granulation'?advanceGranulation(current,dt):current&&isMachinePractice(current.id)?advanceMachinePractice(current,dt):current),[]);
 const focusedFormulation=panel==='simulate'&&operating&&isFormulationId(operating.id)?operating.id:undefined;
 const formulationOpen=!!focusedFormulation;
 const pressInspection=panel==='detail'&&selected?.id==='tabletting'?pressPart:undefined;
 const focusedPressPart=pressInspection&&tabletPressPart(pressInspection);
 const pressInReach=Math.hypot(state.position.x-tabletPressExhibit.position[0],state.position.z-tabletPressExhibit.position[2])<=4.9;
 const formulationRoom=state.position.x<-13.9;
 const focusedMixer=mixingOpen&&isMixingKind(operating.device)?operating.device:undefined;
 const exhibitRun=useMemo(()=>run&&(run.id==='granulation'||isMachinePractice(run.id))?{...run,soundEnabled:audioOn}:run?.id==='mixing'&&!mixingOpen?null:run,[run,audioOn,mixingOpen]);
 const primaryControls:SpatialAction[]=primaryPackingChoices.map(item=>({id:item.action,label:item.title,
  disabled:!readyModels.current.has('blister'),run:()=>operate('blister',item.action)}));
 const operationReady=!!operating&&(operating.id==='mixing'&&!focusedMixer||readyModels.current.has(operating.id));
 const weighingOpen=panel==='simulate'&&operating?.id==='weighing';
 const weighingFocus=weighingOpen&&isBalanceKind(operating.device)?operating.device:undefined;
 const balance=weighingFocus?operating?.balances?.[weighingFocus]:undefined;
 const dosing=balance?.pendingMaterial!==undefined;
 const balanceRevision=balance&&(dosing||balance.settling)?balance.revision:undefined;
 useEffect(()=>{
  if(!active||leaving||!weighingFocus||balanceRevision===undefined)return;
  const timer=presentationTimeout(()=>setRun(current=>{
   if(current?.id!=='weighing'||current.device!==weighingFocus||!current.balances)return current;
   const before=current.balances[weighingFocus];
   const next=dosing?finishBalanceDose(before,balanceRevision):settleBalance(before,balanceRevision);
   return next===before?current:{...current,balances:{...current.balances,[weighingFocus]:next}};
  }),dosing?BALANCE_DOSE_MS:balanceProfiles[weighingFocus].settleMs);
  return()=>window.clearInterval(timer);
 },[active,leaving,weighingFocus,balanceRevision,dosing]);
 const nearRunning=Boolean(state.near&&run?.id===state.near.id&&run.running&&(run.id!=='mixing'||mixingOpen));
 const nearbyAction=state.near?{id:nearRunning?'stop-active':'simulate',label:state.near.id==='mixing'?'Pilih mesin Final Mixing':state.near.id==='blister'?'Pilih mesin pengemasan primer':(nearRunning?'Hentikan ':'Simulasikan ')+state.near.title,run:()=>toggleExhibit(state.near!)}:undefined;
 const nearControlLabel=state.near?.id==='cartoning'?'Kontrol cartoner':state.near?.id==='blister'?'Kontrol lini blister':
  state.near?.id==='granulation'?'Kontrol mesin granulasi':
  state.near?.id==='pw-generator'?'Kontrol aliran PW':
  state.near?.id==='environment-monitor'?'Kontrol pemantauan':undefined;
 const nearControls=nearControlLabel&&nearRunning&&state.near
  ?{id:'running-controls',label:nearControlLabel,run:()=>open(state.near!,'simulate')}:undefined;
 const returnToExhibitOverview=(id:ExhibitId)=>{
  if(!active||leaving||isPresentationPaused()||runRef.current?.id!==id||runRef.current.running||runRef.current.filterShaking)return;
  setRun(null);
  close();
 };
 const packingExhibit=!machineRun&&(operating?.id==='blister'||operating?.id==='cartoning')?operating.id:null;
 const operationActions:SpatialAction[]=operating?[
  ...(packingExhibit?packingViews.map(view=>({
   id:'packing-view-'+view,label:packagingFocus[packingExhibit][view].label,disabled:(operating.packingView??'overview')===view,
   run:()=>{if(active&&!leaving&&!isPresentationPaused())setRun(current=>current?.id===packingExhibit?{...current,packingView:view}:current);},
  })):[]),
  ...(GALLERY_DEVICES[operating.id]??[]).map(device=>({id:'select-'+device.id,label:device.label,disabled:operating.running||operating.filterShaking||operating.device===device.id,run:()=>selectDevice(device.id)})),
  ...galleryControlPlan(operating).map(control=>({id:control.id,label:control.label,disabled:!operationReady||!allowsGalleryCommand(operating,control.id),run:()=>operate(operating.id,control.id)})),
  ...(operating.id==='physical-testing'?[{id:'physical-overview',label:'Kembali ke tiga alat',disabled:operating.running,run:()=>returnToExhibitOverview('physical-testing')}]:[]),
  ...(operating.id==='uv-vis'||operating.id==='dissolution'||operating.id==='particle-counter'||operating.id==='hplc'||operating.id==='pw-generator'||operating.id==='premises'||operating.id==='environment-monitor'||packingExhibit?[{id:operating.id==='uv-vis'?'uv-overview':operating.id+'-overview',label:'Keluar dari fokus',disabled:operating.running||operating.filterShaking,run:()=>returnToExhibitOverview(operating.id)}]:[]),
 ]:[];
 const granControls:SpatialAction[]=granRun?granulationControlPlan(granRun).map(item=>({
  id:item.id,label:item.label,disabled:!operationReady||!allowsGalleryCommand(granRun,item.id),run:()=>operate('granulation',item.id),
 })):[];

 const selectGranXR=(id:MachineCommand,label:string):SpatialAction=>({
  id,label,disabled:granRun?!allowsGalleryCommand(granRun,id):true,
  run:()=>{setGranXROptions(false);operate('granulation',id);},
 });
 const backToPractice=selectGranXR('gran-operate','Praktik');
 const granXRSetting=granProfile?.settings[granXRSettings];
 const granLoadSetting=granRun&&hasAdjustableGranulationLoad(granRun.device)?granProfile?.settings.length:undefined;
 const granXRLoad=granLoadSetting!==undefined&&granXRSettings===granLoadSetting;
 const granNext=granRun?granControls.find(item=>item.id===nextGranulationAction(granRun)):undefined;
 const granStop=granControls.find(item=>item.id==='stop'&&!item.disabled);
 const granPower=granControls.find(item=>item.id==='power'&&!item.disabled);
 const shakeFilter=granControls.find(item=>item.id==='shake'&&!item.disabled);
 const granOverview=selectGranXR('gran-overview','Lihat empat mesin');
 const exitGranulation:SpatialAction={id:'gran-exit',label:'Tutup praktik',run:close};
 const granXR:SpatialAction[]=granRun&&granState&&granProfile&&(granXRSetting||granXRLoad)?(
  granXROptions?[
   ...(granStop?[granStop]:[]),granOverview,
   ...[granPower,shakeFilter??exitGranulation].filter((item):item is SpatialAction=>!!item),
   backToPractice,
  ].slice(0,4):
  granState.view==='settings'?[
   ...(['less','more'] as const).map(direction=>selectGranXR(
    (granXRLoad?granulationLoadActions:granulationSettingActions[granXRSettings])[direction],direction==='less'?'Kurangi':'Tambah')),
   {id:'gran-next-setting',label:'Parameter berikutnya',run:()=>setGranXRSettings((granXRSettings+1)%(granProfile.settings.length+Number(granLoadSetting!==undefined)))},
   backToPractice,
  ]:granState.view==='parts'?granRun.partFocused?equipmentPartSpatial(granRun,command=>operate('granulation',command)):[
   {id:'gran-part-back',label:'Bagian sebelumnya',disabled:granState.part===0,
    run:()=>operate('granulation',granulationPartAction(granState.part-1))},
   {id:'gran-part-next',label:'Bagian berikutnya',disabled:granState.part>=granProfile.parts.length-1,
    run:()=>operate('granulation',granulationPartAction(granState.part+1))},
   ...equipmentPartSpatial(granRun,command=>operate('granulation',command)),backToPractice,
  ]:[
   ...(granNext&&!granNext.disabled?[granNext]:granStop?[granStop]:[]),
   granNext?.id==='binder'&&granStop?granStop:selectGranXR('gran-settings','Parameter'),
   selectGranXR('gran-parts','Bagian'),
   {id:'gran-xr-options',label:'Opsi mesin',run:()=>setGranXROptions(true)},
  ]
 ):granControls;
 const granText=granRun&&granState&&granProfile?(granXROptions?'Kelola daya atau kembali ke empat mesin.':
  granState.view==='parts'?granProfile.parts[granState.part].label+'. '+granProfile.parts[granState.part].use:
  granState.view==='settings'&&granXRLoad?granulationLoadLabel(granRun.device)+' · '+granulationNumber(granState.loadKg,'kg')+'. Atur isi sebelum proses dimulai.':
  granState.view==='settings'&&granXRSetting?granXRSetting.label+' · '+granulationNumber(granState.settings[granXRSettings],granXRSetting.unit)+'. '+granXRSetting.effect:
  granulationStatus(granRun)+' '+granulationReadouts(granRun).map(item=>item.label+' '+item.value).join(' · ')):
  granulationOpen?'Pilih HSG, pengayak basah, FBD, atau pengayak kering untuk membuka praktik.':undefined;
 const machineSpatial=useMachinePracticeSpatial({run:machineRun,ready:operationReady,controls:operationActions,
  select:action=>{if(machineRun)operate(machineRun.id,action);},close,pause:()=>hud.dispatch('pause')});
 const weighingActions:SpatialAction[]=weighingOpen?[
  {id:'focus-precision',label:'Timbangan presisi',disabled:weighingFocus==='precision'||!operationReady,run:()=>operate('weighing','focus-precision')},
  {id:'focus-analytical',label:'Timbangan analitik',disabled:weighingFocus==='analytical'||!operationReady,run:()=>operate('weighing','focus-analytical')},
  ...operationActions,
  ...(weighingFocus?[{id:'balance-overview',label:'Lihat kedua alat',run:()=>operate('weighing','balance-overview')}]:[]),
 ]:[];
 const mixer=focusedMixer?mixingStations[focusedMixer]:undefined;
 const mixerPage=operating?.mixingPage??'controls';
 const reading=mixingReading?.kind===focusedMixer?mixingReading:undefined;
 const mixingActions:SpatialAction[]=mixingOpen?focusedMixer&&operating?[
  ...mixingPages.filter(item=>item.page!==mixerPage).map(item=>({
   id:item.id,label:item.label,disabled:!operationReady,run:()=>operate('mixing',item.id),
  })),
  ...(mixerPage==='controls'?operationActions:mixerPage==='parameters'?mixingSettingActions(operating).map(item=>({
   id:item.id,label:item.label,disabled:!operationReady||!allowsGalleryCommand(operating,item.id),run:()=>operate('mixing',item.id),
  })):[]),
  {id:'mixing-overview',label:'Pilih mesin lain',run:()=>operate('mixing','mixing-overview')},
 ]:mixingKinds.map(kind=>({id:mixingStations[kind].select,label:mixingStations[kind].name,run:()=>operate('mixing',mixingStations[kind].select)})):[];
 let mixingText:string|undefined;
 if(mixer&&operating&&operationReady){
  const settings=mixingParameters(operating);
  const setpoints=`${settings.fill}% isi · ${settings.rpm} rpm · ${settings.turns} putaran.`;
  if(mixerPage==='guide')mixingText=[mixer.principle,mixer.material,mixer.exercise].join(' ');
  else if(mixerPage==='parameters')mixingText=setpoints+' '+(settings.material==='uniform'?'Granul seukuran.':'Granul halus dan kasar.')+' Isi dan bahan diatur sebelum pemuatan. Mesin berhenti pada target putaran.';
  else if(mixerPage==='distribution')mixingText=reading?
   'Granul biru pada tiga bagian. Awal '+reading.initialBlue.join('/')+'%. Sekarang '+reading.blue.join('/')+'%. Perhatikan arah panah di dalam wadah.':
   'Isi wadah untuk melihat sebaran awal, lalu jalankan mixer untuk mengamati perubahannya.';
  else mixingText=galleryStatus(operating)+' '+setpoints;
 }
 const formProfile=focusedFormulation?FORMULATION[focusedFormulation]:undefined;
 const formState=formulationOpen?operating?.formulation:undefined;
 const formActions:SpatialAction[]=formState&&operating&&formProfile?[
  ...formulationPages.filter(item=>item.value!==formState.view).map(item=>({
   id:item.id,label:item.label,disabled:!operationReady,run:()=>operate(operating.id,item.id),
  })),
  ...(formState.view==='controls'?operationActions:formState.view==='parameters'?formulationSettings(operating).map(item=>({
   id:item.id,label:item.label,disabled:!operationReady||!allowsGalleryCommand(operating,item.id),run:()=>operate(operating.id,item.id),
  })):[]),
  ...(formState.view!=='controls'&&operating.running?[{id:'form-quick-stop',label:'Hentikan mesin',run:()=>operate(operating.id,'stop')}]:[]),
 ]:[];
 const formText=formState&&formProfile&&operating?(formState.view==='guide'?formProfile.guide.map(item=>item.text).join(' '):
  formState.view==='parameters'?'Atur setelan dan pilih kasus. Ulangi latihan untuk mengubah setelan siklus berikutnya.':
  galleryStatus(operating)+(formState.vacuum?'. Tekanan '+Math.round(formState.vacuum.pressure)+' kPa absolut, sisa gelembung '+Math.round(formState.vacuum.air)+'%.':formState.liquid?'. Suhu '+Math.round(formState.liquid.temperature)+' °C, pelarutan '+Math.round(formState.liquid.dissolved)+'%.':
   '. Kapsul lolos '+formState.accepted+', dialihkan '+formState.rejected+'.')):undefined;
 const manualStudioActions:SpatialAction[]=galleryControlPlan(manualPress).map(control=>({
  id:control.id,label:control.label,disabled:!state.atStudio||!allowsGalleryCommand(manualPress,control.id),
  run:()=>{
   if(!active||leaving||!studioFree||!stateRef.current.atStudio||isPresentationPaused())return;
   setManualPress(current=>galleryCommand(current,control.id));
  },
 }));
 const action=(a:Parameters<typeof practiceAction>[1])=>{if(isPresentationPaused()||!stateRef.current.atStudio||mode==='assessment')return;setPractice(s=>practiceAction(s,a));audio.cue(a==='guard'?'door':'tap');};
 const tick=(dt:number,visible:boolean)=>{practiceRef.current=measuredPracticeTime(practiceRef.current,dt,visible);time.current+=dt;if(time.current>.25){time.current=0;if(practiceRef.current.running)setPractice(practiceRef.current);}};
 const report=(sample:Sample)=>{
  savedPose.current={entry,position:[sample.position.x,1.65,sample.position.z],yaw:sample.yaw,pitch:sample.pitch};
  onPresentation?.(savedPose.current,practiceRef.current.step);
  setState(previous=>previous.near===sample.near&&previous.studio===sample.studio&&previous.lab===sample.lab
   &&previous.atStudio===sample.atStudio&&previous.position.x===sample.position.x&&previous.position.z===sample.position.z
   &&previous.yaw===sample.yaw&&previous.pitch===sample.pitch?previous:sample);
 };
 const pressActions:SpatialAction[]=pressInspection?[
  {id:'press-overview',label:'Seluruh mesin',disabled:pressInspection==='overview',run:()=>openPress('overview')},
  ...(focusedPressPart?pressPartOrientations.map(item=>({id:'turn-press-'+item.id,label:item.label,run:()=>turnPress(item.id)})):[]),
  ...tabletPressParts.map(part=>({id:'press-'+part.id,label:part.label,disabled:pressInspection===part.id,run:()=>openPress(part.id)})),
 ]:[];
 const pressEntry:SpatialAction={id:'press-parts',label:'Bagian mesin tablet',disabled:pressRunning,run:()=>openPress('overview')};
 const xrActions:SpatialAction[]=pressInspection?pressActions:panel==='vira'?[{id:'speak',label:'Dengarkan Vira',run:()=>speak('Dekati alat di Gallery lalu pilih Simulasikan alat. Anda juga bisa melihat detail dan mencoba pertanyaan.')}]:panel&&selected?[
  ...(selected.id==='tabletting'?[pressEntry]:[]),
  ...(panel==='simulate'?operationActions:panel==='try'?selected.options.map((o,i)=>({id:'answer-'+i,label:o,run:()=>setAnswer(i)})):[
    {id:'observe',label:'Amati',run:()=>open(selected,'observe')},{id:'simulate',label:'Simulasikan alat',run:()=>open(selected,'simulate')},{id:'detail',label:'Lihat detail',run:()=>open(selected,'detail')},{id:'try',label:'Coba pertanyaan',run:()=>open(selected,'try')},
    {id:'speak',label:'Dengarkan penjelasan',run:()=>speak(panel==='detail'?selected.detail:selected.observe)}]),
 ]:state.studio?(studioFree?[...manualStudioActions,{id:'return',label:'Lobby Premium',disabled:leaving,run:leave}]:[
  {id:'inspect',label:'Periksa hopper',disabled:!state.atStudio||practice.step>0,run:()=>action('inspect')},
  {id:'guard',label:'Tutup pelindung',disabled:!state.atStudio||practice.step>1,run:()=>action('guard')},
  {id:'start',label:'Jalankan demo',disabled:!state.atStudio||practice.running||practice.step>2,run:()=>action('start')},
  {id:'stop',label:'Hentikan demo',disabled:!state.atStudio||!practice.running,run:()=>action('stop')},
  {id:'return',label:'Lobby Premium',disabled:leaving,run:leave},{id:'vira',label:'Panduan Vira',run:()=>setPanel('vira')},
 ]):[
  nearbyAction??{id:'simulate',label:'Dekati alat',disabled:true,run:()=>{}},
  ...(nearControls?[nearControls]:[]),
  {id:'return',label:'Lobby Premium',disabled:leaving,run:leave},
  {id:'vira',label:'Panduan Vira',run:()=>setPanel('vira')},
  {id:'audio',label:audioOn?'Audio mati':'Aktifkan audio',run:()=>{audio.toggle();setAudioOn(v=>!v);}},
 ];
 const xrText=pressInspection?(focusedPressPart?focusedPressPart.use+' '+focusedPressPart.look:'Pilih titik pada mesin atau pilih nama bagian di panel.'):
  panel==='vira'?'Dekati alat lalu pilih Simulasikan alat, Amati, atau Lihat detail.':panel&&selected?(panel==='simulate'&&operating?(!operationReady?'Menyiapkan model dari ruang asal':galleryStatus(operating)):panel==='try'?(answer===null?selected.question:(answer===selected.answer?'Hubungan fungsi sesuai.':'Periksa kembali fungsi alat.')):panel==='detail'?selected.detail:selected.observe):state.studio?(studioFree?galleryStatus(manualPress):practice.feedback):'Joystick kiri bergerak, kanan memutar. Pilih titik teleport dengan trigger.';
 const orientationAction=onOfficialTraining?{id:'official-training',label:'Masuk Ruang Orientasi',disabled:!active||leaving||trainingBusy,run:()=>{void beginOfficialTraining();}}:undefined;
 const hud=useRoomUIAdapter({active,id:state.studio?'training-center':state.lab?'laboratory-gallery':'learning-gallery',title:state.studio?'Training Center':state.lab?'Galeri Laboratorium':formulationRoom?'Galeri Formulasi':'Learning Gallery',mode:previewMode==='free'?'Jelajah bebas · pratinjau':previewMode==='scenario'?'Dengan skenario · pratinjau':'Draf latihan · belum menjadi hasil resmi',task:trainingMessage||(nearRunning?state.near?.title+' sedang berjalan. Pilih Hentikan untuk berhenti.':state.studio?(studioFree?'Dekati tablet press untuk membuka kontrol latihan.':practice.feedback):state.lab?'Dekati alat lab, lalu pilih Simulasikan alat.':
  state.near?.id==='granulation'?'Pilih mesin granulasi. Suara mesin dapat diaktifkan dari Menu.':
  formulationRoom?'Pilih miniatur mesin untuk membuka praktik.':'Dekati mesin. Pintu Galeri Formulasi ada di kiri galeri utama.'),panel,setPanel:next=>setPanel(next as typeof panel),clearInput:clearStick,busy:leaving||trainingBusy,onVira:()=>setPanel('vira'),
 context:state.studio?studioFree?{id:'manual-press',label:'Kontrol tablet press',disabled:!state.atStudio,run:()=>setPanel('task')}:{id:'practice',label:practice.step===0?'Periksa hopper':practice.step===1?'Tutup pelindung':practice.running?'Hentikan demo':'Jalankan demo',disabled:!state.atStudio||practice.step>3,run:()=>action(practice.step===0?'inspect':practice.step===1?'guard':practice.running?'stop':'start')}:nearbyAction??(state.lab?undefined:orientationAction),
 actions:[...(orientationAction?[orientationAction]:[]),...(nearControls?[nearControls]:[]),...(pressInReach?[pressEntry]:[]),...(state.near?(['simulate','observe','detail','try'] as const).map((id,i)=>({id,label:['Simulasikan alat','Amati','Lihat detail','Coba pertanyaan'][i],run:()=>open(state.near!,id)})):[]),{id:'audio',label:audioOn?'Bisukan audio':'Aktifkan audio',run:()=>{audio.toggle();setAudioOn(v=>!v);}},{id:'return',label:'Kembali ke Lobby Premium',disabled:leaving,run:leave}]});
 const world=active?<Suspense fallback={null}>
 <GalleryEnvironment openings={openings} sound={doorSound} revision={modelRevision} zone={(state.position.x>8.2?'lab':'')+(state.position.x<15.6&&state.position.z>-23?'gallery':'studio')}/><GalleryNavigation input={input} initialPosition={initial} initialYaw={presentation.yaw} initialPitch={(presentation as LearningResumePose).pitch??0} policy={policy} blocked={Boolean(panel)||leaving||trainingBusy} onRelease={clearStick} onExit={leave} weighingFocus={weighingFocus} operatorRequest={operatorRequest} focusedMixer={focusedMixer} mixingOperatorRequest={mixingOperatorRequest} focusedFormulation={focusedFormulation} formulationRequest={formulationRequest} pressInspection={pressInspection}
  focusedGranulation={focusedGranulation} focusedPractice={focusedPractice} focusedPartStation={focusedPartStation}/>
 <GalleryPracticeClock enabled={!!run?.running&&(run.id==='granulation'||isMachinePractice(run.id))&&!leaving} advance={advanceBatch}/>
 <Runtime report={report} onReturn={leave} onStep={()=>audio.cue('step')} tick={tick} initialYaw={presentation.yaw} initialPitch={(presentation as LearningResumePose).pitch??0} inspection={Boolean(weighingFocus||focusedMixer||focusedFormulation||pressInspection||focusedGranulation||focusedPractice)}/><group visible={state.position.z>-23&&state.position.x<15.6}><GalleryProcessCase/></group>
 <ExhibitStream openFormulation={exhibit=>open(exhibit,'simulate')} closeFormulation={close} onMixingReadings={recordMixing} onReady={modelReady} onOperate={operate} position={state.position} near={state.near?.id} focused={panel==='simulate'||panel==='detail'?selected?.id:undefined} run={exhibitRun} active={active&&!leaving&&!hud.paused} detail={panel==='detail'?selected?.id??null:null}
  pressInspection={pressInspection} pressView={pressView} onPressPart={pressInReach&&(!panel||pressInspection)?openPress:undefined}
 kiosk={e=>{const side=e.id==='weighing'||e.id==='premises'||e.id==='granulation'||e.id==='blister'||e.id==='cartoning';return <group position={side?[-2.11,.22,.62]:[1.7,.22,1.25]} scale={side?.66:1}>
   <Kiosk at={[0,0,0]} label={run?.id===e.id&&run.running?"HENTIKAN SIMULASI":e.id==='blister'?"PILIH MESIN":"SIMULASIKAN ALAT"} sub={e.number+' / '+e.title} act={()=>toggleExhibit(e)}/></group>;}}/>
 {studioNearby&&<><group visible={state.position.z<-12} position={[0,0,-31.2]} name="LGTC.Training-stage"><RoundedBox args={[6.1,.25,4.8]} radius={.1} smoothness={6} position={[0,.125,0]}><meshPhysicalMaterial color="#aebfc9" metalness={.8} roughness={.23}/></RoundedBox>
 <group position={[0,.25,-.2]}>
  <Suspense fallback={null}><TabletPress active={active&&!hud.paused} running={studioFree?manualPress.running:practice.running} detail={panel==='detail'} guardClosed={studioFree?manualPress.guardClosed:practice.step>=2}/></Suspense>
 </group>
 <LightRing at={[0,.26,0]} r={2.35} color="#46eff3"/><Kiosk at={[-2.3,.25,1.6]} label="DEMONSTRASI TABLETTING" sub="Dekati mesin untuk mencoba" act={()=>{if(stateRef.current.atStudio)setPanel('vira');}}/></group><ProcessScreen/>
 <group position={[-8.8,0,-31.7]} rotation={[0,Math.PI/2,0]}><Bay number="STUDIO" title="Dari serbuk menjadi tablet" sub="Amati transformasi, bukan angka produksi"><group position={[0,1.05,0]}><ProcessSamples animated={practice.running}/></group></Bay></group>
 <group position={[8.2,0,-31.7]} rotation={[0,-Math.PI/2,0]}><Bay number="REFLEKSI" title="Mengapa langkah ini penting?" sub="OBSERVASI • HUBUNGAN • PENJELASAN"><CanvasSign text="Aktivitas selesai berbeda dari kompetensi terbukti" sub="Latihan lokal · tanpa skor dan hasil resmi" width={4.6} height={1.1} position={[0,2,-1.25]} bg="#0d586a"/></Bay></group>
 <group position={[5.5,0,-36.8]} rotation={[0,-.35,0]}><GowningVira speaking={speaking}/></group><CanvasSign text="VIRA" sub="Instruktur virtual" width={1.25} height={.27} position={[5.5,2.13,-36.8]} bg="#124962"/>
 <pointLight position={[4,4,-35]} intensity={20} distance={9} color="#ecf8ff"/><pointLight position={[-4,4,-29]} intensity={22} distance={9} color="#e6f4ff"/></>}
 {!isHudPanel(panel)&&<SceneSpatialPanel id={primaryPicker?'learning-practice-primary':machineRun?'learning-practice-'+machineRun.practice?.kind:granulationOpen?'learning-gran-'+(focusedGranulation??'overview'):pressInspection?'learning-press-'+pressInspection:focusedFormulation?'learning-form-'+focusedFormulation+'-'+(formState?.view??'controls'):focusedMixer?'learning-mix-'+focusedMixer+'-'+mixerPage:weighingOpen?'learning-balance-'+(weighingFocus??'overview'):'learning-'+(panel??'walk')}
  title={primaryPicker?'Pengemasan Primer':machineSpatial?.title??(granulationOpen?(granProfile?.title??'Granulasi'):pressInspection?(focusedPressPart?focusedPressPart.name:'Bagian mesin tablet'):formProfile?formProfile.title:focusedMixer?mixingStations[focusedMixer].name:weighingFocus?balanceProfiles[weighingFocus].name:panel==='vira'?'Vira':selected&&panel?selected.title:state.studio?'Training Center':state.lab?'Galeri Laboratorium':'Learning Gallery')}
  text={primaryPicker?'Pilih Blister atau Stripping untuk melihat mesin dari dekat.':machineSpatial?.text??granText??(weighingFocus&&balance?(balance.powered?formatBalanceMass(weighingFocus,balanceReading(balance,weighingFocus))+' · ':'')+balanceStability(balance)+'. '+xrText+
   (hud.immersive?' Tahan Grip dekat wadah atau spatula. Celupkan spatula ke bahan, lalu miringkan di atas wadah.':''):formText??mixingText??xrText)}
  beside={Boolean(weighingFocus||focusedMixer||focusedFormulation||pressInspection||focusedGranulation||focusedPractice)} modal={Boolean(panel)} onClose={panel?close:undefined}
  pageResetKey={machineSpatial?.pageResetKey}
  actions={primaryPicker?primaryControls:machineSpatial?.actions??(granulationOpen?granXR:focusedFormulation?[
   ...(hud.immersive?[{id:'form-operator',label:'Ke titik operator',run:()=>{formulationRequest.current=focusedFormulation;}}]:[]),
   ...formActions,{id:'pause-formulation',label:'Jeda',disabled:hud.toolbar.find(item=>item.id==='pause')?.disabled,run:()=>hud.dispatch('pause')}]:mixingOpen?[
   ...(focusedMixer&&hud.immersive?[{id:'mixing-operator',label:'Ke titik operator',run:()=>{mixingOperatorRequest.current=focusedMixer;}}]:[]),
   ...mixingActions,{id:'pause-mixer',label:'Jeda',disabled:hud.toolbar.find(item=>item.id==='pause')?.disabled,run:()=>hud.dispatch('pause')}]:weighingOpen?[
   ...(weighingFocus&&hud.immersive?[{id:'balance-operator',label:'Ke titik operator',run:()=>{operatorRequest.current=weighingFocus;}}]:[]),
   ...weighingActions,{id:'pause-balance',label:'Jeda',disabled:hud.toolbar.find(item=>item.id==='pause')?.disabled,run:()=>hud.dispatch('pause')}]:xrActions)}/>}
 </Suspense>:null;
 return <>{renderWorld(world,active&&leaving,active?hud:undefined)}{active&&<><SceneScreenPresenter model={hud} bodyOverride={state.studio&&hud.panel==='task'&&!hud.paused?studioFree?<section className="scene-ui-task-content" aria-label="Kontrol tablet press">
  <h2>Rotary Tablet Press</h2><p role="status">{galleryStatus(manualPress)}</p>
  {!state.atStudio&&<p>Dekati mesin di tengah Training Center.</p>}
  <div className="lgtc-practice-actions lgtc-machine-actions">{manualStudioActions.map(control=><button key={control.id} disabled={control.disabled} onClick={control.run}>{control.label}</button>)}</div>
 </section>:<section className="scene-ui-task-content" aria-label="Latihan Tabletting"><div className="lgtc-mode"><button aria-pressed={mode==='training'} onClick={e=>{setMode('training');e.currentTarget.blur();}}>Training</button><button aria-pressed={mode==='practice'} onClick={e=>{setMode('practice');e.currentTarget.blur();}}>Practice</button><button disabled title="Prasyarat dan rubrik OBE belum disahkan">Assessment terkunci</button></div>
 <h2>Rotary Tablet Press</h2><p>{mode==='training'?'Vira menjelaskan urutan. Coba setiap tindakan pada mesin.':'Coba mandiri; bantuan tersedia melalui Vira.'}</p>
 <ol>{PRACTICE_STEPS.map((s,i)=><li key={s} className={practice.step===i?'current':practice.step>i?'done':''}>{s}</li>)}</ol><p role="status">{practice.feedback}</p>
 <div className="lgtc-practice-actions"><button disabled={!state.atStudio||practice.step>0} onClick={e=>{action('inspect');e.currentTarget.blur();}}>Periksa hopper</button><button disabled={!state.atStudio||practice.step>1} onClick={e=>{action('guard');e.currentTarget.blur();}}>Tutup pelindung</button><button disabled={!state.atStudio||practice.running||practice.step>2} onClick={e=>{action('start');e.currentTarget.blur();}}>Jalankan demo</button><button disabled={!state.atStudio||!practice.running} onClick={e=>{action('stop');e.currentTarget.blur();}}>Hentikan</button></div>
 {practice.step===4&&<><label>Refleksi Anda<textarea placeholder="Apa hubungan punch, die, dan turret?"/></label><button onClick={e=>{const text=e.currentTarget.parentElement?.querySelector('textarea');if(text&&text.value.trim().length>8)action('reflect');e.currentTarget.blur();}}>Simpan refleksi lokal</button></>}
 {!state.atStudio&&<small>Dekati mesin di tengah studio untuk mencoba.</small>}</section>:undefined}/>
 <div className="lgtc-ui" data-lobby-ui style={{display:hud.paused?'none':undefined}} aria-hidden={hud.paused||undefined}>
 {weighingOpen&&operating&&!hud.paused&&!hud.immersive&&!hud.stereo&&<GalleryWeighingPanel run={operating} actions={operationActions}
  choose={command=>operate('weighing',command)} setInitials={setWeighingInitials} close={close} pause={()=>hud.dispatch('pause')}
  canPause={hud.toolbar.some(item=>item.id==='pause'&&!item.disabled)} ready={operationReady}/>}
 {mixingOpen&&operating&&!hud.paused&&!hud.immersive&&!hud.stereo&&<GalleryMixingPanel state={operating} reading={reading} actions={operationActions}
  select={command=>operate('mixing',command)} close={close} pause={()=>hud.dispatch('pause')}
  canPause={hud.toolbar.some(item=>item.id==='pause'&&!item.disabled)} ready={operationReady}/>}
 {formulationOpen&&operating&&!hud.paused&&!hud.immersive&&!hud.stereo&&<FormulationPanel run={operating} ready={operationReady} controls={operationActions}
  select={action=>operate(operating.id,action)} close={close} pause={()=>hud.dispatch('pause')}
  canPause={hud.toolbar.some(item=>item.id==='pause'&&!item.disabled)}/>}
 {granRun&&!hud.paused&&!hud.immersive&&!hud.stereo&&<GalleryGranulationPanel run={granRun} ready={operationReady}
  controls={granControls} select={action=>operate('granulation',action)} close={close} pause={()=>hud.dispatch('pause')}
  canPause={hud.toolbar.some(item=>item.id==='pause'&&!item.disabled)}/>}
 {primaryPicker&&!hud.paused&&!hud.immersive&&!hud.stereo&&<PrimaryPackingPicker ready={operationReady} close={close}
  select={action=>operate('blister',action)}/>}
 {machineRun&&!hud.paused&&!hud.immersive&&!hud.stereo&&<GalleryMachinePracticePanel run={machineRun} ready={operationReady}
  controls={operationActions} select={action=>operate(machineRun.id,action)} close={close} pause={()=>hud.dispatch('pause')}
  canPause={hud.toolbar.some(item=>item.id==='pause'&&!item.disabled)}/>}
 {pressInspection&&!hud.paused&&!hud.immersive&&!hud.stereo&&<TabletPressPartsPanel inspection={pressInspection} onSelect={openPress} onClose={close} onTurn={turnPress}/>}
 {panel&&!primaryPicker&&!machineRun&&!pressInspection&&!granulationOpen&&!weighingOpen&&!mixingOpen&&!formulationOpen&&!isHudPanel(panel)&&<div className={panel==='simulate'?'lgtc-scrim lgtc-machine-scrim':'lgtc-scrim'} onPointerDown={e=>{if(e.target===e.currentTarget)close();}}><section className="lgtc-panel" role="dialog" aria-modal="true" aria-label={panel==='vira'?'Panduan Vira':selected?.title}>
 <button className="lgtc-close" autoFocus onClick={close} aria-label="Tutup panel">×</button><small>{panel==='vira'?'VIRA / INSTRUKTUR VIRTUAL':'EXHIBIT '+selected?.number+' / DRAF PEMBELAJARAN'}</small><h2>{panel==='vira'?'Belajar melalui eksplorasi':selected?.title}</h2>
 {panel==='vira'?<><p>Saya Vira. Di Gallery, dekati mesin lalu pilih Simulasikan alat. Anda juga bisa melihat detail atau mencoba pertanyaan. Training Center berada di ujung Gallery. Galeri alat lab dan particle counter dapat diakses melalui pintu kanan dekat entrance. Di studio, periksa hopper, tutup pelindung, jalankan lalu hentikan demonstrasi dan tulis refleksi.</p><p>Simulasi Gallery tidak mencatat progres atau nilai resmi.</p><button onClick={()=>speak('Saya Vira. Mari amati hopper, turret, punch dan die. Setelah pelindung tertutup, coba demonstrasi lokal. Latihan ini bukan bukti kompetensi resmi.')}>Dengarkan Vira</button></>:selected&&<><p aria-live={panel==='simulate'?'polite':undefined}>{panel==='detail'?selected.detail:panel==='simulate'&&operating?galleryStatus(operating):selected.observe}</p><p className="lgtc-objective">Tujuan: {selected.objective}</p>
 {panel==='observe'&&<button onClick={()=>open(selected,'simulate')}>Simulasikan alat</button>}
 {selected.id==='tabletting'&&<button disabled={pressRunning} onClick={()=>openPress('overview')}>Bagian mesin tablet</button>}
 {panel==='simulate'&&operating&&<>
  {(!operationReady||!['uv-vis','hplc','pw-generator','premises','environment-monitor','weighing','granulation','blister','cartoning'].includes(operating.id))&&<p>{operationReady?operating.id==='physical-testing'?'Pilih alat untuk melihatnya dari dekat. Nyalakan daya, masukkan sampel, lalu mulai uji.':'Setelah mulai, alat langsung terlihat bekerja. Pilih Hentikan untuk berhenti.':'Menyiapkan model dari ruang asal…'}</p>}
  <div className="lgtc-practice-actions lgtc-machine-actions" aria-label="Kontrol simulasi mesin">{operationActions.map(control=>
    <button key={control.id} disabled={control.disabled} onClick={control.run}>{control.label}</button>)}</div>
 </>}
 {panel==='detail'&&!['hplc','pw-generator','premises','environment-monitor'].includes(selected.id)&&<p>Cutaway memperlihatkan mekanisme. Tutup panel untuk mengembalikan tampilan.</p>}
 {panel==='try'&&<><h3>{selected.question}</h3><div className="lgtc-answers">{selected.options.map((o,i)=><button key={o} onClick={()=>setAnswer(i)} aria-pressed={answer===i}>{o}</button>)}</div>{answer!==null&&<p role="status">{answer===selected.answer?'Hubungan fungsi sesuai. Jelaskan kembali alasannya.':'Periksa kembali fungsi bagian mesin, lalu coba lagi.'} Umpan balik ini bukan skor resmi.</p>}</>}
 <button onClick={()=>speak(panel==='detail'?selected.detail:selected.observe)}>Dengarkan penjelasan</button></>}
 <footer>DRAF · review ahli diperlukan · {preview?'tanpa akun/backend':'tidak mengubah hasil resmi'}</footer></section></div>}
 {!hud.immersive&&!hud.stereo&&!panel&&!hud.paused&&<div className="scene-ui-movement"><PremiumMoveStick locked={leaving} onMove={value=>{input.current.stick=value;}}/></div>}
 </div></>}</>;
}
