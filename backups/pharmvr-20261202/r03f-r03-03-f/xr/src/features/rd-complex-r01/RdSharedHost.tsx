import EquipmentExplorer,{hasParts,partModeAllowed,panelId as equipmentPartPanel} from '../rd-equipment-parts/EquipmentExplorer';
import {lazy,Suspense,useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {Html} from '@react-three/drei';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {SceneScreenPresenter} from '../../components/scene-ui/SceneScreenPresenter';
import {SceneXRPresenter} from '../../components/scene-ui/SceneXRPresenter';
import {useRoomUIAdapter} from '../../components/scene-ui/useRoomUIAdapter';
import type {SceneUIPanel} from '../../components/scene-ui/sceneUI';
import {PremiumMoveStick} from '../../components/navigation/PremiumTouchControls';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {useAppStore} from '../../stores/useAppStore';
import {isPresentationPaused,presentationTimeout} from '../player-resume-r01/presentationPause';
import {resetRdEntry,rdReturnFromRoom} from './rdConnection';
import type {LobbyPose} from '../../components/lobby/factory/factoryLayout';
import {useRd,bindRdAdmission,clearInput,rdCanInput} from './store';
import {useRdForm} from './formState';
import {useRdAudio} from './audio';
import {useAudioPreferences,useVolumeControl} from '../polish-r02/useMachineSound';
import {rooms,frames,type Area} from './layout';
import {WetBayProvider} from '../rd-wet-bay/WetBayContext';
import type {WetBayView} from './wetBayPlan';
import RdWorld from './World';
import {rdFormKeyTarget} from './useRdNavigation';
import StabilityDesk from '../stability-e/StabilityDesk';
import DevelopmentDesk from '../development-d/DevelopmentDesk';
import {GuideShortcut,useRouteCue} from '../rd-tablet-entry/GuideMap';
import {TrailMarker} from '../rd-tablet-entry/TrailMarker';
import {locationName,useGuide} from '../rd-tablet-entry/places';
import {learningChoices,pressName, inPressReach} from '../rd-tablet-entry/press';
import {b07Hardware} from './B07Zones';
import {getPilotMode,setPilotMode,usePilotMode,requestPilotStation} from '../particle-b02/pilotStations';
import {pilotGuidance} from '../pilot-b07/guidance';
import Panels,{stageTitles} from './Panels';
import './rd.css';
import {atReceivingBench} from './facilityPlan';
import {releasedTrialPhase,type PilotState} from '../rd-p1-local/api';
import {releaseMachineLearning,releaseMachineAssessment,releasedReviewer,type RndReleaseMode} from '../rd-wave6-release/config';
// The dedicated review entry runs device-local trials. Access to the private URL is enforced by the hosting proxy.
const reviewEntry=location.origin==='https://xr-staging.pharmvr.cloud' && location.pathname==='/scene/rnd-machine-explorer';
const localB03=import.meta.env.VITE_RND_B03_LOCAL==='true' && (['localhost','127.0.0.1'].includes(location.hostname) || (import.meta.env.VITE_RND_B07_VISUAL==='true' && reviewEntry));
const ParticleLab=(localB03||import.meta.env.VITE_RND_B02_LOCAL==='true'&&releaseMachineLearning)?lazy(()=>import('../particle-b02/ParticleLab')):null;
const PilotWorkspace=import.meta.env.DEV?lazy(()=>import('../rd-p1-local/PilotWorkspace')):null;
const machineModule=import.meta.env.DEV||releaseMachineLearning||releaseMachineAssessment
 ?()=>import('../machine-explorer-r01/ExplorerHost'):undefined;
const candidateLoader=import.meta.env.DEV||releaseMachineLearning ?()=>import('../rd-wave5-stations/CandidateHost'):undefined;
const wave3MachineLoader=import.meta.env.DEV||releaseMachineLearning ?()=>import('../rd-wave3-machines/Wave3RoomEquipment'):undefined;
const wave3ActivityLoader=import.meta.env.DEV?()=>import('../rd-wave3-stations/Wave3Stations'):undefined;
const releaseActivityLoader=releaseMachineLearning||localB03?()=>import('../rd-wave6-activities/ActivityHost'):undefined;
const releaseEquipmentLoader=releaseMachineLearning?()=>import('../rd-wave7-machines/StationHost'):undefined;
const WetBayWorkbench=releaseMachineLearning||releaseMachineAssessment?lazy(()=>import('../rd-wet-bay/WetBayWorkbench')):null;
const WetStudyDesk=releaseMachineLearning?lazy(()=>import('../rd-wet-bay/WetStudyDesk')):null;
const ReviewDesk=releaseMachineAssessment?lazy(()=>import('../rd-wave6-release/ReviewEvidenceDesk')):null;
type Wave3Modules={
 machines:typeof import('../rd-wave3-machines/Wave3RoomEquipment');
 activities?:typeof import('../rd-wave3-stations/Wave3Stations');
};
type Wave3Selection={kind:'machine'|'activity';id:string;area:Area};

/** Presentation-only leaf: the existing Factory review host owns identity, renewal and Canvas. */
export default function RdSharedHost({live,onReturn,onCovered,initialPose,checkpointPose,onCheckpoint,freePreview=false,localPilotToken,localPilotTrial,localPilotStart='pilot',localWave3Preview=false,localMachinePreview,localMachineGuest=false,localWave5Review=false,releaseMode,releaseStart,integratedProjects=false,onReleaseTrial,objectAssessment}:{integratedProjects?:boolean;freePreview?:boolean;live:()=>boolean;onReturn:(pose?:LobbyPose)=>void;onCovered?:(covered:boolean)=>void;initialPose?:LobbyPose;checkpointPose?:LobbyPose;onCheckpoint?:(pose:LobbyPose)=>void;localPilotToken?:string;localPilotTrial?:PilotState|null;localPilotStart?:'pilot'|'testing';localWave3Preview?:boolean;localMachinePreview?:'learning'|'assessment';localMachineGuest?:boolean;localWave5Review?:boolean;releaseMode?:RndReleaseMode;releaseStart?:'pilot'|'testing'|'reception'|'receiving'|'corridor'|WetBayView;onReleaseTrial?:(state:PilotState)=>void;objectAssessment?:{area:Area;content:ReactNode}}){
 const devices=useRequiredSceneDevices(),paused=Boolean(devices.controls?.paused),q=useRd(),[hud,setHud]=useState<SceneUIPanel>(null);
 const localPilot=Boolean(PilotWorkspace&&localPilotToken&&import.meta.env.VITE_RND_P1_LOCAL==='true'&&import.meta.env.VITE_DEPLOYMENT_PROFILE==='LOCAL_DEVELOPMENT'&&['127.0.0.1','localhost'].includes(location.hostname));
 const releaseLearning=releaseMachineLearning&&releaseMode==='learning';
 const particle=Boolean(ParticleLab&&(releaseLearning||localB03)&&(integratedProjects||releaseStart==='particle'));
 const releaseReview=releaseMachineAssessment&&releaseMode==='assessment';
 const localMachine=Boolean(import.meta.env.DEV&&localMachinePreview&&
  (localPilot||localMachineGuest&&import.meta.env.VITE_RND_P1_LOCAL==='true'&&import.meta.env.VITE_DEPLOYMENT_PROFILE==='LOCAL_DEVELOPMENT'&&['127.0.0.1','localhost'].includes(location.hostname)));
 const assessmentArea=releaseReview?objectAssessment?.area:undefined;
 const selectedPilotMode=usePilotMode(releaseReview);
 const showPractice=releaseLearning&&!integratedProjects||integratedProjects&&selectedPilotMode==='Practice'&&!restrictedMode();
 function restrictedMode(){return releaseReview||localMachinePreview==='assessment';}
 const machineEnabled=!assessmentArea&&(localMachine||releaseLearning||releaseReview);
 const [machine,setMachine]=useState<typeof import('../machine-explorer-r01/ExplorerHost').default|null>(null);
 const [machineFailed,setMachineFailed]=useState(false);
 const machineOpen=q.panel==='machine-explorer';
 const restrictedMachine=releaseReview||localMachinePreview==='assessment';
 const receivingEnabled=!restrictedMachine&&!freePreview&&q.study.mode!=='Assessment'&&(releaseLearning||!localPilot);
 const assessmentOpened=useRef(false);
 const [candidateModule,setCandidateModule]=useState<typeof import('../rd-wave5-stations/CandidateHost')|null>(null);
 const [candidate,setCandidate]=useState<string|null>(null);
 const candidateOpen=q.panel==='wave5-station';
 const [activities,setActivities]=useState<typeof import('../rd-wave6-activities/ActivityHost')|null>(null);
 const [activity,setActivity]=useState<string|null>(null);
 const [equipment,setEquipment]=useState<typeof import('../rd-wave7-machines/StationHost')|null>(null);
 const [selectedEquipment,setSelectedEquipment]=useState<string|null>(null);
 const instrument=q.panel==='wave7-machine'?equipment?.equipmentForArea(q.area).find(station=>station.id===selectedEquipment):undefined;
 const [releaseLoadError,setReleaseLoadError]=useState(false);
 const activityOpen=q.panel==='wave6-activity';
 const reviewOpen=q.panel==='wave6-review';
 const reviewPhase=releaseReview&&!assessmentArea&&localPilotTrial?releasedTrialPhase(localPilotTrial.stage):null;
 const openActivity=useCallback((id:string)=>{
  const current=useRd.getState();
  if(!showPractice||!rdCanInput()||current.panel||!activities?.wave6ActivitiesForRoom(current.area).some(item=>item.id===id))return;
  setActivity(id);current.open('wave6-activity');
 },[activities,showPractice]);
 const closeActivity=useCallback(()=>{
  if(useRd.getState().panel==='wave6-activity')useRd.getState().open(null);
 },[]);
 const openEquipment=useCallback((id:string)=>{
  const current=useRd.getState();
  const station=equipment?.equipmentForArea(current.area).find(item=>item.id===id);
  if(!station||!rdCanInput()||current.panel)return;
  setSelectedEquipment(id);
  current.open('wave7-machine');
 },[equipment]);
 const localMixers=integratedProjects&&localB03&&!releaseLearning&&!releaseReview&&selectedPilotMode!=='Assessment'&&q.area==='pilot';
 const selectLocalMixer=async(id:'ibc'|'drum')=>{
  if(!localMixers||!rdCanInput())return;
  setHud(null);
  try {
    const module=equipment??await import('../rd-wave7-machines/StationHost');
    const current=useRd.getState();
    if(!rdCanInput()||current.area!=='pilot'||current.panel||getPilotMode()==='Assessment')return;
    setEquipment(module);setSelectedEquipment(id);current.open('wave7-machine');
  }catch{setReleaseLoadError(true);}
 };
 const closeEquipment=useCallback(()=>{
  if(useRd.getState().panel==='wave7-machine')useRd.getState().open(null);
 },[]);
 const openReview=useCallback(()=>{
  const current=useRd.getState();
  if(rdCanInput()&&reviewPhase&&current.area===reviewPhase&&!current.panel)current.open('wave6-review');
 },[reviewPhase]);
 const closeReview=useCallback(()=>{
  if(useRd.getState().panel==='wave6-review')useRd.getState().open(null);
 },[]);
 const openCandidate=useCallback((id:string)=>{
  const current=useRd.getState();
  if(!rdCanInput()||current.panel)return;
  setCandidate(id);current.open('wave5-station');
 },[]);
 const closeCandidate=useCallback(()=>{
  if(useRd.getState().panel==='wave5-station')useRd.getState().open(null);
 },[]);
 useEffect(()=>{
  if(!candidateLoader||!machineEnabled||restrictedMachine||!(releaseLearning||import.meta.env.DEV&&localWave5Review))return;
  let live=true;
  void candidateLoader().then(module=>{if(live)setCandidateModule(module);},()=>{if(live)setReleaseLoadError(true);});
  return()=>{live=false;};
 },[localWave5Review,machineEnabled,restrictedMachine,releaseLearning]);
 useEffect(()=>{
  if(!releaseActivityLoader||!showPractice)return;
  let live=true;
  void releaseActivityLoader().then(module=>{if(live)setActivities(module);},()=>{if(live)setReleaseLoadError(true);});
  return()=>{live=false;};
 },[showPractice]);
 useEffect(()=>{
  if(!releaseEquipmentLoader||!releaseLearning)return;
  let current=true;
  void releaseEquipmentLoader().then(module=>{if(current)setEquipment(module);},()=>{if(current)setReleaseLoadError(true);});
  return()=>{current=false;};
 },[releaseLearning]);
 useEffect(()=>{
  if(!machineModule||!machineEnabled)return;
  let live=true;
  void machineModule().then(module=>{if(live)setMachine(()=>module.default);},()=>{if(live)setMachineFailed(true);});
  return()=>{live=false;};
 },[machineEnabled]);
 useEffect(()=>{
  if(!restrictedMachine||!machine||q.area!=='pilot'||paused||assessmentOpened.current||!rdCanInput()||releaseReview&&reviewPhase)return;
  assessmentOpened.current=true;
  useRd.getState().open('machine-explorer');
 },[restrictedMachine,machine,q.area,paused,releaseReview,reviewPhase]);
 const [wave3,setWave3]=useState<Wave3Modules|null>(null),[selection,setSelection]=useState<Wave3Selection|null>(null);
 const [wave3LoadFailed,setWave3LoadFailed]=useState(false);
 const spatialOnly=useAppStore(s=>s.isVRActive||s.platform==='cardboard');
 const showWave3=Boolean(selection&&q.panel==='wave3'&&!paused&&!hud&&!spatialOnly);
 const closeWave3=useCallback(()=>{setSelection(null);useRd.getState().open(null);},[]);
 useLobbyDialogFocus(showWave3,'[data-testid="wave3-room-panel"]');
 useEffect(()=>{
  if(!showWave3)return;
  const key=(event:KeyboardEvent)=>{
   if(event.key==='Escape')closeWave3();
  };
  window.addEventListener('keydown',key);
  return()=>window.removeEventListener('keydown',key);
 },[showWave3,closeWave3]);
 useEffect(()=>{
  const legacy=import.meta.env.DEV&&(localPilot||localMachine)&&localWave3Preview&&!restrictedMachine;
  if(!wave3MachineLoader||!releaseLearning&&!legacy)return;
  let current=true;
  void Promise.all([wave3MachineLoader(),legacy?wave3ActivityLoader?.():undefined]).then(
   ([machines,activities])=>{if(current)setWave3({machines,activities});},
   ()=>{if(current)setWave3LoadFailed(true);}
  );
  return()=>{current=false;};
 },[localPilot,localWave3Preview,localMachine,restrictedMachine,releaseLearning]);
 const returnEpoch=useRef(0),returnTimer=useRef<number>();
 const authority=useRef(live),leaving=useRef(false),action=useRef<()=>void>(()=>{});authority.current=live;
 const isLive=useCallback(()=>!leaving.current&&authority.current(),[]);
 useLayoutEffect(()=>{const resetDoors=()=>{for(const frame of Object.values(frames))Object.assign(frame,{progress:0,target:false,clear:0});};resetDoors();resetRdEntry(true);useRd.getState().reset();useRdForm.getState().reset();const unbind=bindRdAdmission(isLive);if(freePreview)useRd.setState({freePreview:true,freePilotRunning:false,started:true,panel:null});if(localPilot||machineEnabled||assessmentArea||localB03)useRd.setState({releaseLearning:releaseLearning||localB03,started:true,panel:localB03?null:assessmentArea?'wave8-assessment':machineEnabled?null:'station'});return()=>{++returnEpoch.current;window.clearTimeout(returnTimer.current);onCovered?.(false);unbind();resetDoors();resetRdEntry();useRdForm.getState().reset();clearInput();};},[isLive,freePreview,localPilot,machineEnabled,releaseLearning,assessmentArea]);
 useLayoutEffect(()=>{useRd.setState({paused});if(paused)clearInput();},[paused]);
 useLayoutEffect(()=>{useRd.setState({receivingEnabled});},[receivingEnabled,isLive,freePreview,localPilot,machineEnabled,releaseLearning,assessmentArea]);
 useEffect(()=>{useRd.setState({hudOpen:Boolean(hud)});if(hud&&!assessmentArea)useRd.getState().open(null);},[hud,assessmentArea]);
 useRdAudio();
 useAudioPreferences();
 const machineVolume=useVolumeControl();
 const cancelReturn=useCallback(()=>{if(!leaving.current)return;leaving.current=false;++returnEpoch.current;window.clearTimeout(returnTimer.current);returnTimer.current=undefined;onCovered?.(false);clearInput();},[onCovered]);
 const back=useCallback((pose?:LobbyPose)=>{if(!isLive()||isPresentationPaused()||document.hidden)return;clearInput();leaving.current=true;const generation=++returnEpoch.current;onCovered?.(true);returnTimer.current=presentationTimeout(()=>{returnTimer.current=undefined;const s=useRd.getState();if(generation!==returnEpoch.current||!authority.current()||isPresentationPaused()||document.hidden||s.paused||s.hudOpen||s.panel){cancelReturn();return;}onReturn(rdReturnFromRoom(pose));},185);},[isLive,onReturn,onCovered,cancelReturn]);
 useEffect(()=>{if(paused||q.hudOpen||q.panel)cancelReturn();},[paused,q.hudOpen,q.panel,cancelReturn]);
 useEffect(()=>{const blur=()=>{if(document.hidden||isPresentationPaused()||!document.hasFocus())cancelReturn();};window.addEventListener('blur',blur);document.addEventListener('visibilitychange',blur);return()=>{window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',blur);};},[cancelReturn]);
 const capture=useCallback((next:()=>void)=>{action.current=next;},[]);
 const setHudPanel=(next:SceneUIPanel)=>{clearInput();setHud(next);};
 const room=rooms.find(r=>r.id===q.area);
 const openMachine=useCallback(()=>{
  const current=useRd.getState();
  if(!rdCanInput()||current.area!=='pilot'||current.panel)return;
  if(Math.hypot(current.pose.x+9,current.pose.z+16)>5.5)return;
  current.open('machine-explorer');
 },[]);
 const closeMachine=useCallback(()=>{
  if(useRd.getState().panel==='machine-explorer')useRd.getState().open(null);
 },[]);
 const openWave3=(kind:Wave3Selection['kind'],area:Area,id:string)=>{
  const current=useRd.getState();
  if(!rdCanInput()||!wave3||spatialOnly||current.area!==area||current.panel)return;
  setSelection({kind,area,id});
  current.open('wave3');
 };
 const activeWave3Machine=q.panel==='wave3'&&selection?.kind==='machine'?selection.id:undefined;
 const renderRoomEquipment=wave3||activities||equipment?(area:Area)=>{
  const Wave3RoomEquipment=wave3?.machines.Wave3RoomEquipment;
  const Wave3Stations=wave3?.activities?.Wave3Stations;
  const ActivityDesk=activities?.ActivityDesk;
  const StationBeacons=equipment?.StationBeacons;
  return <>
   {Wave3RoomEquipment&&<Wave3RoomEquipment area={area} activeStation={activeWave3Machine} paused={paused}
    onSelect={spatialOnly||Boolean(q.panel)?undefined:id=>openWave3('machine',area,id)}/>}
   {Wave3Stations&&<Wave3Stations area={area} paused={paused}
    onSelect={spatialOnly||Boolean(q.panel)?undefined:id=>openWave3('activity',area,id)}/>}
   {ActivityDesk&&area===q.area&&<ActivityDesk area={area} paused={paused} onSelect={q.panel?undefined:openActivity}/>}
   {StationBeacons&&area===q.area&&!q.panel&&!paused&&<StationBeacons area={area} open={openEquipment}/>}
  </>;
 }:undefined;
 const wave3Actions=wave3&&room&&!spatialOnly?[
  ...wave3.machines.wave3MachinesForRoom(room.id).map(({id,label})=>({id:'wave3-machine-'+id,label,run:()=>openWave3('machine',room.id,id)})),
  ...(wave3.activities?.wave3ActivitiesForRoom(room.id)??[]).map(({id,label})=>({id:'wave3-activity-'+id,label,run:()=>openWave3('activity',room.id,id)})),
 ]:[];
 const nearPilot=q.area==='pilot'&&Math.hypot(q.pose.x+6.5,q.pose.z+19.9)<4;
 const togglePilot=useCallback(()=>{
  const current=useRd.getState();
  if(!rdCanInput()||!current.freePreview||current.area!=='pilot'||current.panel||current.hudOpen||
    Math.hypot(current.pose.x+6.5,current.pose.z+19.9)>=4)return;
  useRd.setState({freePilotRunning:!current.freePilotRunning});
  return true;
 },[]);
 const pilotAction={id:'pilot-control',label:q.freePilotRunning?'Hentikan demo pilot':'Jalankan demo pilot',disabled:!nearPilot||paused,run:togglePilot};
 const supportTitle=q.area==='receiving'?'Penerimaan Sampel 00B':q.area==='corridor'?'Koridor Pengembangan':'Reception 00';
 const learningTask=q.area==='receiving'
  ?'Pindai wadah di meja verifikasi dan bandingkan lot dengan COA.'
  :q.area==='reception'?'Buka peta, lalu ikuti jalur personel ke ruang 01–07 atau pintu petugas 00B.'
  :'Pilih alat di Pilot 04 atau Prototype Testing 05.';

 const trackedRoute=useRouteCue();
 useEffect(()=>()=>useGuide.getState().track(null),[]);
 const pilotHelp=integratedProjects?{mode:selectedPilotMode,hint:pilotGuidance(selectedPilotMode,q.area)}:undefined;
 const guidance:Record<string,[string,string]>={design:['Desain formula','Pilih dossier formula, risiko mutu atau desain eksperimen di meja ilmuwan.'],pre:['Preformulasi','Periksa bahan di meja penerimaan, lalu pilih DSC atau ATR-FTIR.'],formulation:['Formulasi','Pilih alat timbang, pencampur, cetakan atau lemari pendingin.'],pilot:['Ruang Pengembangan Proses','Cari Mesin Cetak Tablet pada peta atau pilih mesinnya dari dekat.'],testing:['Pengujian prototipe','Pilih stasiun, periksa identitas sampel dan versi metode pengujian.'],stability:['Stabilitas','Pilih chamber, arsip retain atau meja pemantauan studi.'],review:['Telaah pengembangan','Bandingkan hasil eksperimen dan buka meja transfer teknologi.'],reception:['Resepsionis','Cari Mesin Cetak Tablet di Peta R&D.'],receiving:['Penerimaan sampel','Periksa identitas wadah sebelum menuju ruang terkait.'],corridor:['Koridor pengembangan','Pilih pintu ruang R&D yang Anda tuju.']};
 const [modeLabel,pilotTask]=guidance[q.area]??['R&D','Buka peta untuk memilih ruang pengembangan.'];
 const xlPosition=b07Hardware.find(unit=>unit.id==='xl')!.anchor;
 const pressCue=integratedProjects&&!restrictedMachine&&q.area==='pilot'&&q.cue==='Jelajahi koridor R&D'
   &&inPressReach(q.pose,xlPosition)&&((q.pose.x-xlPosition[0])*Math.sin(q.pose.yaw)+(q.pose.z-xlPosition[1])*Math.cos(q.pose.yaw))>0;
 const useNearby=()=>{if(pressCue)requestPilotStation({zone:'tablet',station:'xl'});else action.current();};
 const canInspectLog=useMemo(()=>partModeAllowed(q.area),[q.panel,q.area,selectedPilotMode]);
 const equipmentParts=integratedProjects&&!restrictedMachine&&!assessmentArea&&selectedPilotMode==='Explorer'&&q.study.mode!=='Assessment'&&hasParts(q.area)&&canInspectLog;
 const roomUI=useRoomUIAdapter({active:true,id:'rd-complex',title:'R&D · '+(integratedProjects?locationName(q.area):room?.name??supportTitle),mode:pilotHelp?modeLabel+' · '+(learningChoices[selectedPilotMode]?.label??pilotHelp.mode):assessmentArea?'Assessment R&D':machineEnabled?'Industrial Machine Explorer':localPilot?'P1 lokal · S05 → S06':freePreview?'Jelajah bebas · pratinjau':'DRAF / DATA DEMO · '+q.study.mode,
  task:integratedProjects&&trackedRoute&&!assessmentArea?trackedRoute.route.message:pilotHelp?pilotTask:assessmentArea?'Kerjakan aktivitas Assessment yang dipilih.':releaseLearning?learningTask:machineEnabled?'Dekati granulator di Pilot 04 untuk inspeksi.':localPilot?'Gunakan stasiun Pilot 04 dan Pengujian 05. Buka pintu dari koridor.':freePreview?(nearPilot?(q.freePilotRunning?'Demo pilot berjalan.':'Demo pilot berhenti.'):'Dekati ruang Pilot untuk mencoba alat.'):'RD-'+String(q.study.step).padStart(2,'0')+' · '+stageTitles[q.study.step-1],caption:releaseLearning?'Simulasi teknis · data sintetis · validasi ahli tertunda':localPilot?'Data sintetis · penilaian draf lokal':'Simulasi lokal',
  panel:paused?hud:q.panel??hud,setPanel:setHudPanel,clearInput,compactSpatial:true,
  context:pressCue&&!spatialOnly?undefined:freePreview&&nearPilot&&!q.panel&&!hud?pilotAction:q.started&&!q.panel&&!hud&&(!(freePreview||restrictedMachine)||/^(Buka|Tutup) pintu/.test(q.cue))?{id:'use',label:pressCue?pressName:q.cue,disabled:!isLive()||paused,run:()=>{if(rdCanInput()&&!useRd.getState().hudOpen)useNearby();}}:undefined,
  actions:[...(restrictedMachine?[]:[{id:'map',label:'Peta fasilitas R&D',run:()=>q.open('map')}]),
   ...(receivingEnabled&&atReceivingBench(q.pose)?[{id:'receiving-workstation',label:'Periksa bahan dan sampel',run:()=>q.open('receiving')}]:[]),
   ...(freePreview||restrictedMachine?[]:[{id:'journal',label:integratedProjects?'Catatan perangkat':'Jurnal eksperimen',run:()=>{if(!integratedProjects){q.open('journal');return;}setHud(null);requestAnimationFrame(()=>window.dispatchEvent(new Event('pharmvr:b07-eln')));}}]),...wave3Actions,
   ...(WetBayWorkbench&&q.area==='pilot'&&!assessmentArea&&(releaseLearning||releaseReview)?[{id:'wet-transfer',label:'Transfer lot HSG–FBD',run:()=>q.open('wet-transfer')}]:[]),
   ...(WetStudyDesk&&q.area==='pilot'&&releaseLearning?[{id:'wet-study',label:'Buka meja studi formulasi',run:()=>q.open('wet-study')}]:[]),
   ...(machine&&q.area==='pilot'?[{id:'machine-explorer',label:'Inspeksi granulator HSG',disabled:Math.hypot(q.pose.x+9,q.pose.z+16)>5.5,run:openMachine}]:[]),
   ...(candidateModule&&room?candidateModule.candidatesForArea(room.id).map(item=>({
    id:'wave5-'+item.id,label:item.label,run:()=>openCandidate(item.id),
   })):[]),
   ...(integratedProjects&&!restrictedMode()&&selectedPilotMode!=='Assessment'&&selectedPilotMode!=='Practice'&&room?[{id:'practice-mode',label:'Buka Practice ruang ini',run:()=>setPilotMode('Practice')}]:[]),
   ...(showPractice&&activities?activities.wave6ActivitiesForRoom(q.area).map(({id,label})=>({
    id:'wave6-'+id,label,run:()=>openActivity(id),
   })):[]),
   ...(equipmentParts?[{id:'rd-parts',label:'Kenali bagian alat',run:()=>{setHud(null);q.open(equipmentPartPanel);}}]:[]),
   ...(localMixers?[{id:'wave7-ibc',label:'Inspeksi IBC Bin Blender',run:()=>{void selectLocalMixer('ibc');}},{id:'wave7-drum',label:'Inspeksi Drum mixer',run:()=>{void selectLocalMixer('drum');}}]:[]),
   ...(localMixers&&Math.hypot(q.pose.x+7.13,q.pose.z+20.15)<3.7?[{id:'precision-balance',label:'Neraca presisi preparasi',run:()=>{setHud(null);q.open('precision-balance');}}]:[]),
   ...(equipment&&releaseLearning?equipment.equipmentForArea(q.area).map(({id,name})=>({id:'wave7-'+id,label:'Inspeksi '+name,run:()=>openEquipment(id)})):[]),
   ...(reviewPhase===q.area&&!spatialOnly?[{id:'rnd-review-evidence',label:'Dokumen dan pengujian alikuot',run:openReview}]:[]),
   {id:'audio',label:q.muted?'Aktifkan audio':'Bisukan audio',run:()=>{if(rdCanInput())useRd.setState({muted:!useRd.getState().muted});}},
   {id:'machine-volume',label:'Volume mesin '+Math.round(machineVolume.value*100)+'% · ubah',run:()=>{if(rdCanInput())machineVolume.cycle();}},
   {id:'return-factory',label:localPilot||localMachine?'Keluar dari preview lokal':'Kembali ke Factory',disabled:!isLive(),run:()=>localPilot||localMachine||releaseStart?onReturn():back()}],onVira:()=>{if(!restrictedMachine)q.open('vira');}});
 const ui=restrictedMachine?{...roomUI,
  toolbar:roomUI.toolbar.filter(item=>item.id!=='vira'),
  page:{...roomUI.page,actions:roomUI.page.actions.filter(item=>item.id!=='vira')},
  xrPage:{...roomUI.xrPage,actions:roomUI.xrPage.actions.filter(item=>item.id!=='vira')},
 }:roomUI;
 const spatial=ui.immersive||ui.stereo;
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key.toLowerCase()!=='e'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||rdFormKeyTarget(e.target))return;const app=useAppStore.getState();if(app.platform==='cardboard'||app.isVRActive)return;const s=useRd.getState();if(rdCanInput()&&s.started&&!s.panel&&!s.hudOpen){if(restrictedMachine&&!/^(Buka|Tutup) pintu/.test(s.cue)){if(reviewPhase===s.area)openReview();else openMachine();return;}if(!s.freePreview||!togglePilot())useNearby();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[togglePilot,restrictedMachine,reviewPhase,openReview,openMachine,pressCue]);
 const Machine=machine;
 const Candidate=candidateModule?.default;
 const Activity=showPractice?activities?.default:undefined;
 const Equipment=equipment?.default;
 return <WetBayProvider key={localPilotTrial?.id??'learning'} trial={releaseReview?localPilotTrial:null}><group name="FactoryRndR01.SharedHost">
  {integratedProjects&&!restrictedMachine&&!assessmentArea&&<><DevelopmentDesk/><StabilityDesk/></>}
  <RdWorld pilotHelp={pilotHelp} integratedProjects={integratedProjects} onReturn={assessmentArea?onReturn:back} onAction={capture} initialPose={initialPose}
   checkpointPose={assessmentArea||restrictedMachine?undefined:checkpointPose} onCheckpoint={assessmentArea||restrictedMachine?undefined:onCheckpoint}
   localPilotStart={assessmentArea??releaseStart??(localPilot||localMachine?localPilotStart:undefined)}
   onInspectWetMachine={!particle&&releaseLearning&&!restrictedMachine&&machine&&equipment?(id)=>id==='hsg'?openMachine():openEquipment('fbd'):undefined}
   onStudyBench={releaseLearning&&!restrictedMachine?()=>useRd.getState().open('wet-study'):undefined}
   particle={particle} renderRoomEquipment={particle?undefined:renderRoomEquipment} useMachineExplorer={Boolean(Machine)} hiddenEquipment={instrument?.replaces}/>
  {WetBayWorkbench&&q.area==='pilot'&&!assessmentArea&&(releaseLearning||releaseReview)&&q.panel==='wet-transfer'&&<Suspense fallback={null}><WetBayWorkbench paused={paused||Boolean(hud)} spatial={spatial} onClose={()=>useRd.getState().open(null)} onPause={devices.controls?.pause}/></Suspense>}
  {WetStudyDesk&&releaseLearning&&q.area==='pilot'&&q.panel==='wet-study'&&<Suspense fallback={null}><WetStudyDesk paused={paused||Boolean(hud)} spatial={spatial} onClose={()=>useRd.getState().open(null)} onPause={devices.controls?.pause}/></Suspense>}
  {particle&&ParticleLab&&<Suspense fallback={null}><ParticleLab assessmentOnly={releaseReview} inBay={q.area==='pilot'}/></Suspense>}
  {Machine&&!particle&&<Machine visible={q.area==='pilot'||Math.hypot(q.pose.x+9,q.pose.z+16)<10}
   near={q.area==='pilot'&&Math.hypot(q.pose.x+9,q.pose.z+16)<=5.5} opened={machineOpen} onOpen={openMachine}
   onClose={closeMachine} paused={paused||Boolean(hud)} muted={q.muted} spatial={spatialOnly||spatial}
   assessmentOnly={restrictedMachine} token={releaseReview?releasedReviewer:localPilotToken} trialId={localPilotTrial?.id}
   onTrialChange={releaseReview?onReleaseTrial:undefined}/>}
  {Candidate&&!particle&&!restrictedMachine&&<Candidate area={q.area} pose={q.pose} active={candidateOpen?candidate:null}
   paused={paused||Boolean(hud)} blocked={Boolean(q.panel)} muted={q.muted} onOpen={openCandidate} onClose={closeCandidate} spatial={spatialOnly||spatial}/>}
  {Activity&&<Activity station={activityOpen?activity:null} area={q.area} paused={paused||Boolean(hud)} muted={q.muted}
   onPause={devices.controls?.pause} close={closeActivity}/>}
  {equipmentParts&&!paused&&<EquipmentExplorer area={q.area} spatial={spatial}/>}
  {integratedProjects&&!restrictedMachine&&!assessmentArea&&<TrailMarker/>}
  {assessmentArea&&objectAssessment?.content}
  {Equipment&&instrument&&<Equipment key={instrument.id} station={instrument} loadReferenceMaterials={releaseLearning} paused={paused||Boolean(hud)} muted={q.muted}
   onPause={devices.controls?.pause} close={closeEquipment}/>}
  {(!q.panel||paused)&&<SceneXRPresenter model={ui} deviceOnly/>}
  <Html wrapperClass="rd-host-overlay" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
   <div data-rd-host="R01" data-rd-area={q.area} data-rd-pose={[q.pose.x,q.pose.z,q.pose.yaw].join(',')}><SceneScreenPresenter model={ui}/>{integratedProjects&&!restrictedMachine&&!assessmentArea&&!spatial&&!paused&&<GuideShortcut/>}{!assessmentArea&&!localPilot&&((!localB03&&!machineEnabled)||q.panel==='map'||q.panel==='vira'||q.panel==='receiving')&&<Panels pilotHelp={pilotHelp} spatial={spatial} onPause={devices.controls?.pause}/>}
    {ReviewDesk&&reviewOpen&&!spatialOnly&&localPilotTrial&&onReleaseTrial&&<Suspense fallback={null}>
     <ReviewDesk trial={localPilotTrial} paused={paused||Boolean(hud)} onTrial={onReleaseTrial} close={closeReview}/>
    </Suspense>}
    {machineFailed&&<aside className="rd-local" role="alert">Machine Explorer belum dapat dimuat.</aside>}
    {wave3LoadFailed&&<aside className="rd-local" role="alert">Stasiun Wave 3 gagal dimuat. Muat ulang preview untuk mencoba lagi.</aside>}
    {releaseLoadError&&<aside className="rd-local" role="alert">Stasiun latihan belum dapat dimuat.</aside>}
    {wave3&&selection&&q.panel==='wave3'&&<div className="rd-wave3-shade" hidden={!showWave3}>
     <section className="rd-wave3-dialog" data-testid="wave3-room-panel" role="dialog" aria-modal="true" aria-label="Stasiun latihan R&D">
      {selection.kind==='machine'
       ?<wave3.machines.Wave3StationPanel station={selection.id} close={closeWave3} paused={paused} learningOnly={releaseLearning}/>
       :wave3.activities&&<wave3.activities.Wave3ActivityPanel station={selection.id} close={closeWave3} paused={paused}/>}
     </section>
    </div>}
    {q.started&&!q.panel&&!paused&&!hud&&!spatial&&<PremiumMoveStick className="rd-stick" locked={!isLive()} onMove={v=>useAppStore.setState({joystickMove:rdCanInput()?{x:v.x,y:-v.y}:{x:0,y:0}})}/>}
   </div>
  </Html>
  {localPilot&&!restrictedMachine&&PilotWorkspace&&localPilotToken&&<Suspense fallback={null}><PilotWorkspace token={localPilotToken} initialTrial={localPilotTrial} spatial={spatial} live={isLive}/></Suspense>}
 </group></WetBayProvider>;
}
