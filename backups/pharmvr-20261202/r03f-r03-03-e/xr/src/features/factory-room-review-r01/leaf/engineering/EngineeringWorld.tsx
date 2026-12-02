import {Suspense,useMemo,useRef,type MutableRefObject} from 'react';
import {useThree} from '@react-three/fiber';
import {useGLTF} from '@react-three/drei';
import * as THREE from 'three';
import {EngineeringArchitecture,UtilityBayShell} from './EngineeringArchitecture.js';
import {AHUModel,CompressorModel,FBDModel,Pipe} from './EngineeringModels.js';
import {Solid,Plate,ScreenFrame,Chair,Plant} from './visual/PremiumPrimitives.js';
import {WorldLabel,Box,type Vec3} from './visual/Labels.js';
import {PharmVRLogo} from './visual/PremiumBrand.js';
import {DEFAULT_TWIN_VIEW,type EngineeringZone,type TargetProps,type TargetAdapter,type TwinView} from './roomContract.js';

export interface EngineeringWorldModel {machineStatus:string;ahuRunning?:boolean;woStatus:string;alarmActive:boolean;acknowledged:boolean;airflow:number;filterDrop:number;qualityStatus:string;maintenanceCompleted:boolean;ppicETA:number;ppicCommunicated:boolean;mode:string;inspectionCount:number;criticalCount:number}
export interface EngineeringWorldProps {model:EngineeringWorldModel;onOpen:(zone:EngineeringZone)=>void;onReturnFactory:()=>void;door:MutableRefObject<number>;Target?:TargetAdapter;twinView?:TwinView;compact?:boolean;assetsBase?:string;interactionDisabled?:boolean}

/** The shared host may replace this with its ray/gaze/controller target. No session or mover is created. */
export function EngineeringTarget({id,label,at,width=1.1,height=.28,onActivate,disabled=false,accent=false}:TargetProps){
 const group=useRef<THREE.Group>(null),last=useRef(-Infinity),{camera}=useThree();
 const activate=()=>{if(disabled||performance.now()-last.current<350||!group.current)return;if(camera.getWorldPosition(new THREE.Vector3()).distanceTo(group.current.getWorldPosition(new THREE.Vector3()))>3.7)return;last.current=performance.now();onActivate();};
 return <group ref={group} position={at} name={id} userData={{phvrInteraction:{id,label,activate,enabled:!disabled,maxDistance:3.7}}} onClick={e=>{e.stopPropagation();if(e.delta<6)activate();}}><Solid size={[width,height,.045]} color={disabled?'#64727c':accent?'#167f8b':'#224e68'} radius={.035}/><WorldLabel lines={[label]} at={[0,0,.026]} width={width-.035} height={height-.025} align="center" bg="transparent"/></group>;
}
function Vira({assetsBase=''}:{assetsBase?:string}){const {scene}=useGLTF(assetsBase+'/assets/models/vira_hologram.glb','/assets/draco/');const object=useMemo(()=>{const o=scene.clone(true),b=new THREE.Box3().setFromObject(o),size=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3()),scale=1.56/size.y;o.scale.setScalar(scale);o.position.set(-center.x*scale,.16-b.min.y*scale,-center.z*scale);return o;},[scene]);return <primitive object={object}/>;}
function CommandWall({model:m,onOpen,Target}:Pick<EngineeringWorldProps,'model'|'onOpen'>&{Target:TargetAdapter}){
 const machines=[['HSG-01','Normal'],['FBD-01',m.alarmActive?'GANGGUAN / '+m.machineStatus:m.machineStatus],['IBC-01','Normal'],['PRESS-01','Normal'],['COATER-01','Normal'],['BLISTER-01','Normal']];
 return <group position={[0,2.18,-5.13]} name="Engineering-Command-Wall">
  <Solid size={[8.15,2.11,.15]} color="#13617f" radius={.14} metalness={.7}/><Solid at={[0,0,.09]} size={[7.99,1.96,.055]} color="#102e46" radius={.1}/>
  <WorldLabel lines={['STATUS MESIN PRODUKSI']} at={[-2.55,.73,.128]} width={2.55} height={.2} bg="transparent" color="#a4ebee"/>
  <WorldLabel lines={machines.map(([id,status])=>id+'   '+status)} at={[-2.55,.02,.128]} width={2.55} height={1.03} bg="#12364f"/>
  <WorldLabel lines={['FBD / AIRFLOW']} at={[0,.73,.128]} width={2.23} height={.2} bg="transparent" color="#a4ebee"/>
  <WorldLabel lines={[m.airflow+' m³/h',m.filterDrop+' kPa / ΔP filter',m.alarmActive?'ALARM AKTIF':'ALARM TERVERIFIKASI',m.acknowledged?'Alarm ditinjau':'Belum ditinjau']} at={[0,.05,.128]} width={2.23} height={.96} bg="#133750" color={m.alarmActive?'#f2ca8a':'#9ee5cb'} align="center"/>
  <WorldLabel lines={['WO & DAMPAK RENCANA']} at={[2.57,.73,.128]} width={2.55} height={.2} bg="transparent" color="#a4ebee"/>
  <WorldLabel lines={['WO: '+m.woStatus,'ETA: '+m.ppicETA+' jam simulasi','Mutu: '+m.qualityStatus,'PPIC: HOLD / perlu otorisasi']} at={[2.57,.06,.128]} width={2.55} height={.94} bg="#133750"/>
  <Target id="engineering.alarm" label="Tinjau gangguan FBD" at={[0,-.77,.16]} width={2.25} height={.27} accent onActivate={()=>onOpen('alarm')}/>
  <Target id="engineering.ppic" label="Dampak ke PPIC" at={[2.57,-.77,.16]} width={2.4} height={.27} onActivate={()=>onOpen('ppic')}/>
  <WorldLabel lines={['SIM-TAB-001 · Nilai latihan sintetis · Bukan setpoint CPOB']} at={[-2.55,-.77,.15]} width={2.55} height={.26} bg="transparent" color="#a8c5cc"/>
 </group>;
}
function DigitalTwin({model:m,onOpen,Target,twinView:v,assetsBase=''}:Pick<EngineeringWorldProps,'model'|'onOpen'|'assetsBase'>&{Target:TargetAdapter;twinView:TwinView}){
 return <group position={[-.3,0,-1.05]} name="Factory-Utilities-Digital-Twin">
  <Plate at={[0,.1,0]} size={[4.35,.15,1.98]} radius={.3} color="#8da3af" metalness={.85}/><Solid at={[0,.58,0]} size={[3.65,.86,1.43]} color="#14364f" radius={.2} metalness={.55}/>
  {[-1,1].map(side=><Solid key={side} at={[side*1.91,.61,0]} size={[.19,.93,1.47]} rotation={[0,0,side*.22]} color="#d4dddc" metalness={.75} radius={.06}/>)}
  <Plate at={[0,1.035,0]} size={[4.26,.13,1.88]} radius={.22} color="#d3deda" metalness={.55}/><Solid at={[0,1.109,0]} size={[4.03,.02,1.64]} color="#184d65" radius={.14} roughness={.2}/>
  <group position={[0,1.13,0]} scale={v.zoom}>
   <group position={[-1.21,0,-.02]} rotation={[0,v.rotation,0]} scale={.43}><AHUModel cutaway={v.cutaway} exploded={v.exploded} focus={v.focus} running={m.ahuRunning??(m.machineStatus==='RUNNING')}/></group>
   <group position={[.2,0,.0]} rotation={[0,v.rotation,0]} scale={.36}><FBDModel exploded={v.exploded} ready={m.machineStatus==='TECHNICALLY_READY'} focus={v.focus}/></group>
   <group position={[1.34,.0,0]} rotation={[0,v.rotation,0]} scale={.36}><CompressorModel/></group>
   <Pipe points={[[-1.2,.07,.63],[-.9,.07,.63],[-.5,.07,.35],[.22,.07,.35],[.85,.07,.63],[1.6,.07,.63]]} radius={.022} color="#4ed9e6"/>
  </group>
  <PharmVRLogo at={[-1.48,.57,.739]} size={.43} assetsBase={assetsBase}/><WorldLabel lines={['Factory Utilities Digital Twin']} at={[.15,.65,.742]} width={2.5} height={.22} bg="transparent" align="center"/>
  <WorldLabel lines={['AHU / HVAC   ·   FBD-01   ·   Compressed air']} at={[.15,.43,.742]} width={2.54} height={.14} bg="transparent" align="center" color="#a9dce2"/>
  <Solid at={[0,.2,.75]} size={[3.47,.028,.032]} color="#ffe3b2" emissive="#ffe3b2"/>
  <Target id="engineering.twin" label="Tinjau digital twin" at={[0,.96,1.01]} width={1.9} height={.21} accent onActivate={()=>onOpen('diagnosis')}/>
 </group>;
}
function WorkOrderDesk({model:m,onOpen,Target}:Pick<EngineeringWorldProps,'model'|'onOpen'>&{Target:TargetAdapter}){return <group position={[-4.03,0,-2.55]} rotation={[0,.25,0]} name="Maintenance-Work-Order-Desk">
 <Plate at={[0,.84,0]} size={[2.45,.11,1.22]} radius={.17} color="#e3e6df" metalness={.3}/>
 {[-.9,.9].map(x=><Solid key={x} at={[x,.42,0]} size={[.42,.75,1.01]} color="#d7e1e0" radius={.04}/>)}
 <Solid at={[0,1.06,-.23]} size={[.08,.4,.08]} color="#91a7b6" metalness={.85}/>
 <ScreenFrame at={[0,1.4,-.32]} size={[1.88,1.0]}><WorldLabel lines={['WORK ORDER',m.woStatus,'FBD-01 / SIM-TAB-001']} at={[0,.07,.104]} width={1.7} height={.52} bg="#12354c"/><Target id="engineering.wo" label="Buka WO" at={[0,-.33,.125]} width={1.65} height={.22} onActivate={()=>onOpen('workorder')}/></ScreenFrame>
 <Solid at={[0,.918,.14]} size={[.8,.027,.25]} color="#1d3e52" radius={.025}/><Solid at={[.62,.925,.15]} size={[.1,.04,.16]} color="#76949f" radius={.035}/>
 <Chair at={[.3,0,1.35]} rotation={[0,Math.PI,0]}/>
 <group position={[-.2,0,-1.15]}><Solid at={[0,1.0,0]} size={[2.15,1.9,.36]} color="#bccacd" metalness={.4}/>{[.5,1.25].map(y=><Solid key={y} at={[0,y,.18]} size={[2.02,.045,.43]} color="#eef0e8"/>)}{Array.from({length:9},(_,i)=><Solid key={i} at={[-.8+i*.2,.82,.2]} size={[.14,.58,.26]} color={i%3?'#21475f':'#e1e5dc'} radius={.012}/>)}<Plant at={[.5,1.29,.1]} scale={.8}/></group>
 </group>;}
function SafetyStation({onOpen,Target}:Pick<EngineeringWorldProps,'onOpen'>&{Target:TargetAdapter}){return <group position={[4.4,0,3.2]} rotation={[0,-Math.PI/2,0]} name="Safety-LOTO-Instrument-Station">
 <Solid at={[0,.91,0]} size={[1.55,1.78,.45]} color="#b14039" radius={.07} metalness={.5}/><Solid at={[0,1.14,.24]} size={[1.36,1.1,.04]} color="#7e342e" radius={.035}/>
 <WorldLabel lines={['LOTO','SAFETY STATION']} at={[0,1.51,.273]} width={1.18} height={.28} bg="transparent" align="center"/>
 {[-.38,0,.38].map(x=><group key={x} position={[x,.96,.28]}><mesh position={[0,.065,0]}><torusGeometry args={[.055,.012,8,16,Math.PI]}/><meshStandardMaterial color="#c0c9c7" metalness={.9}/></mesh><Solid size={[.11,.15,.055]} color="#dfbc56" radius={.02}/><WorldLabel lines={['SIM']} at={[0,-.025,.03]} width={.09} height={.05} bg="transparent" color="#34414a" align="center"/></group>)}
 <Solid at={[0,.37,.34]} size={[1.74,.13,.76]} color="#c4d0d3" metalness={.88}/><Solid at={[0,.12,.18]} size={[1.47,.27,.69]} color="#23455c"/>
 <WorldLabel lines={['Keputusan virtual · bukan panduan kerja listrik']} at={[0,.55,.279]} width={1.25} height={.18} bg="transparent" align="center"/>
 <Target id="engineering.safety" label="Izin kerja & LOTO" at={[0,1.94,.17]} width={1.9} height={.29} accent onActivate={()=>onOpen('safety')}/>
 </group>;}

/** Local coordinates only: mount beneath the host's current Factory transform in its one Canvas. */
export function EngineeringWorld({model,onOpen,onReturnFactory,door,Target=EngineeringTarget,twinView=DEFAULT_TWIN_VIEW,compact=false,assetsBase='',interactionDisabled=false}:EngineeringWorldProps){
 const SafeTarget:TargetAdapter=p=><Target {...p} disabled={interactionDisabled||p.disabled}/>;
 return <group name="PHVR-ENGINEERING-R01-World-Leaf">
  <EngineeringArchitecture door={door} compact={compact} assetsBase={assetsBase}/>
  <CommandWall model={model} onOpen={onOpen} Target={SafeTarget}/>
  <DigitalTwin model={model} onOpen={onOpen} Target={SafeTarget} twinView={twinView} assetsBase={assetsBase}/>
  <WorkOrderDesk model={model} onOpen={onOpen} Target={SafeTarget}/>
  <UtilityBayShell/>
  <group position={[4.15,.16,-3.2]} rotation={[0,-Math.PI/2,0]} scale={.9}><AHUModel cutaway={twinView.cutaway} focus={twinView.focus} running={model.ahuRunning??(model.machineStatus==='RUNNING')}/></group>
  <group position={[4.15,.1,.05]} rotation={[0,-Math.PI/2,0]} scale={1.0}><CompressorModel/></group>
  <group position={[2.88,1.55,-1.2]} rotation={[0,-Math.PI/2,0]}><SafeTarget id="engineering.utilities" label="Demo AHU & kompresor" at={[0,0,0]} width={2.4} height={.3} onActivate={()=>onOpen('utilities')}/></group>
  <SafetyStation onOpen={onOpen} Target={SafeTarget}/>
  <group position={[-4.55,0,3.7]} rotation={[0,.45,0]}><mesh position={[0,.08,0]}><cylinderGeometry args={[.55,.6,.16,36]}/><meshStandardMaterial color="#8ca3b4" metalness={.8}/></mesh><Suspense fallback={null}><Vira assetsBase={assetsBase}/></Suspense><SafeTarget id="engineering.vira" label={model.mode==='ASSESSMENT'?'Instruksi tugas':'Panduan Vira'} at={[0,.56,.6]} width={1.55} height={.28} onActivate={()=>onOpen('learning')}/></group>
  <group position={[0,1.45,5.32]} rotation={[0,Math.PI,0]}><SafeTarget id="engineering.return" label="Kembali ke Factory" at={[0,0,0]} width={1.9} height={.3} onActivate={onReturnFactory}/></group>
 </group>;
}
