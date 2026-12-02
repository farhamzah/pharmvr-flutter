import {Suspense,useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {useThree} from '@react-three/fiber';
import {Environment,Lightformer} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {OfficeSurface,type OfficeReviewProps} from './OfficeReviewWorld';
import {HostedMotion,type RoomProps} from './leaf';
import {EngineeringEngine,createFixture,EngineeringProvider,EngineeringModelBridge,useEngineering,EngineeringWorld,EngineeringPanel,DEFAULT_TWIN_VIEW,type TargetProps,type EngineeringWorldModel} from './leaf/engineering';
import {isPresentationPaused,subscribePresentationPause} from '../player-resume-r01/presentationPause';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import './engineering-host.css';

/** The existing Factory target owns controller/gaze/dwell selection. Reach is measured in host-world metres. */
function HostEngineeringTarget({id,label,at,width=1.1,height=.28,onActivate,disabled=false,accent=false}:TargetProps){
 const group=useRef<THREE.Group>(null),{camera}=useThree(),eye=useRef(new THREE.Vector3()),target=useRef(new THREE.Vector3()),last=useRef(-Infinity);
 const activate=()=>{if(isPresentationPaused()||disabled||!group.current||performance.now()-last.current<350)return;camera.getWorldPosition(eye.current);group.current.getWorldPosition(target.current);if(eye.current.distanceTo(target.current)>3.7)return;last.current=performance.now();onActivate();};
 return <group ref={group} position={at}><UnifiedInteractable id={id} label={label} disabled={disabled} onSelect={activate}>
  <CanvasSign text={label} width={width} height={height} bg={disabled?'#64727c':accent?'#167f8b':'#224e68'}/>
 </UnifiedInteractable></group>;
}
function EngineeringRoom(props:RoomProps&{view:typeof DEFAULT_TWIN_VIEW;live:()=>boolean;freePreview:boolean;ahuRunning:boolean;onToggleAhu:()=>void}){
 const {state:s,open,zone}=useEngineering(),fallbackDoor=useRef(0),door=props.doorRef??fallbackDoor;
 const {size}=useThree(),{isPresenting}=useXR(),compact=isPresenting||size.width<=1024;
 const paused=useSyncExternalStore(subscribePresentationPause,isPresentationPaused);
 const scenarioModel:EngineeringWorldModel={machineStatus:s.machine.status,woStatus:s.wo?.status??'Belum dibuat',alarmActive:s.alarm.active,acknowledged:s.alarm.acknowledged,airflow:s.machine.airflow,filterDrop:s.machine.filterDrop,qualityStatus:s.quality.status,maintenanceCompleted:s.maintenance.completed,ppicETA:s.ppic.etaHours??s.wo?.etaHours??0,ppicCommunicated:s.ppic.communicated,mode:s.context.mode,inspectionCount:s.inspections.length,criticalCount:s.events.filter(e=>e.critical).length};
 const model:EngineeringWorldModel=props.freePreview?{
  ...scenarioModel,ahuRunning:props.ahuRunning,machineStatus:'STOPPED',woStatus:'Tidak ada WO',
  alarmActive:false,acknowledged:false,maintenanceCompleted:false,ppicCommunicated:false,
  ppicETA:0,inspectionCount:0,criticalCount:0,qualityStatus:'Pratinjau',mode:'Jelajah bebas',
 }:scenarioModel;
 return <group name="FactoryEngineering.HostedRoom">
  <HostedMotion motion={props.motion} door={door} frozen={zone!==null||paused||!props.live()} onExit={props.onExit} audio={props.audio}/>
  <Environment files="/assets/environment/potsdamer_platz_1k.hdr" frames={1} resolution={128}><Lightformer form="rect" position={[0,4,0]} rotation={[Math.PI/2,0,0]} scale={[7,4,1]} intensity={2.6} color="#f7f3e8"/></Environment>
  <group position={[props.frame.x,0,props.frame.z]} rotation={[0,props.frame.yaw,0]}><EngineeringWorld model={paused?{...model,machineStatus:'PRESENTATION_PAUSED',ahuRunning:props.freePreview?false:undefined}:model} onOpen={zone=>{if(!props.freePreview&&props.live()&&!isPresentationPaused())open(zone);}} onReturnFactory={props.onExit} door={door} Target={HostEngineeringTarget} twinView={props.view} compact={compact} assetsBase="" interactionDisabled={zone!==null||paused||!props.live()}/>
   {props.freePreview&&<HostEngineeringTarget id="engineering.preview.ahu" label={props.ahuRunning?'Hentikan AHU':'Jalankan AHU'}
    at={[4.15,1.35,-2.62]} disabled={paused||!props.live()} onActivate={props.onToggleAhu} width={1.3}/>}
  </group>
 </group>;
}
function EngineeringContents(props:OfficeReviewProps&{freePreview:boolean}){
 const context=useEngineering(),{state,zone,open}=context,[view,setView]=useState({...DEFAULT_TWIN_VIEW});
 const [ahuRunning,setAhuRunning]=useState(false);
 const toggleAhu=()=>{if(props.live()&&!isPresentationPaused())setAhuRunning(v=>!v);};
 const panel={isOpen:zone!==null,close:()=>open(null)};
 const html=<EngineeringModelBridge value={context}><div className="engineering-host" data-engineering-host data-version={state.version} data-wo-status={state.wo?.status??'NONE'} data-batch-quality={state.batchQuality} data-production-authorized={String(state.machine.productionStartAuthorized)} data-ppic-status={state.ppic.status} data-machine-status={state.machine.status}>
  {props.freePreview?<nav className="engineering-stations" aria-label="Engineering jelajah bebas">
   <strong>Engineering · Jelajah bebas</strong>
   <span role="status">{ahuRunning?'Kipas AHU berputar.':'Kipas AHU berhenti.'}</span>
   <button aria-pressed={ahuRunning} onClick={toggleAhu}>{ahuRunning?'Hentikan AHU':'Jalankan AHU'}</button>
   <button onClick={props.onReturn}>Kembali ke Lobby Pabrik</button>
  </nav>:<>
   <nav className="engineering-stations" aria-label="Engineering simulasi"><strong>MANUAL_DEMO_LOCAL</strong><span>Belum tersimpan di Laravel</span><button onClick={()=>open('alarm')}>Gangguan FBD</button><button onClick={()=>open('workorder')}>Work Order</button><button onClick={()=>open('ppic')}>Dampak PPIC</button><button onClick={()=>open('learning')}>Vira & refleksi</button></nav>
   <EngineeringPanel view={view} setView={setView}/>
  </>}
 </div></EngineeringModelBridge>;
 return <OfficeSurface {...props} panel={panel} html={html} renderRoom={roomProps=><EngineeringRoom {...roomProps} view={view} live={props.live} freePreview={props.freePreview} ahuRunning={ahuRunning} onToggleAhu={toggleAhu}/>}/>;
}
/** Per-admission local fixture only. Auth/readiness and identity lifecycle belong to FactoryRoomReview. */
export default function EngineeringReviewWorld({freePreview=false,...props}:OfficeReviewProps&{freePreview?:boolean}){
 const [engine]=useState(()=>new EngineeringEngine(createFixture('TRAINING','SIM-ENG-HOST-'+crypto.randomUUID()))),generation=useRef(0);
 useEffect(()=>{const lease=++generation.current;return()=>{queueMicrotask(()=>{if(generation.current===lease)engine.revoke();});};},[engine]);
 return <EngineeringProvider engine={engine} canInteract={()=>props.live()&&!isPresentationPaused()} onChange={()=>{}} onPanel={()=>{}}><Suspense fallback={null}><EngineeringContents {...props} freePreview={freePreview}/></Suspense></EngineeringProvider>;
}
