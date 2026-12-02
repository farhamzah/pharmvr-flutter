import {Component,Suspense,lazy,memo,useEffect,useLayoutEffect,useMemo,useRef,useState,type ReactNode,type ComponentProps} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Environment,useGLTF} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import PlayerController from '../../components/navigation/PlayerController';
import SharedTarget from '../../components/navigation/PremiumTouchTarget';
import {XRTravelStop,useXRSnapTurn} from '../../components/xr/XRComfort';
import {nativeRigReady} from '../../components/xr/NativeRigTracking';
import {alignSceneRig} from '../../components/xr/sceneTravel';
import {useAppStore} from '../../stores/useAppStore';
import {InteractionEngine} from '../../interaction/InteractionEngine';
import {activateLegacyRuntime,LEGACY_MOVEMENT_DEFAULTS} from '../../interaction/legacyBridge';
import {WorldLabel} from '../factory-room-review-r01/leaf/ppic/WorldUI';
import {Chair,Plate} from '../factory-room-review-r01/leaf/ppic/PremiumPrimitives';
import {Blocks,CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useRd,rdCanInput,rdWorldActive} from './store';
import SpatialForms from './SpatialForms';
import RdEntryConnection from './RdEntryConnection';
import RdFlatView from './RdFlatView';
import {rdEntryPosition,rdEntryFrame,rdEntryZ,rdEntryOccupied,isRdReceptionSegment,rdArrivalFromFactory} from './rdConnection';
import {machines} from './model';
import {areaAt,rooms,doors,doorName,segments,frames,tickDoor,occupied,navigationPolicy,clearPath,constrain,stops,type Area,type Door} from './layout';
import {ReceivingContainers} from './FacilityArchitecture';
import {atReceivingBench,receivingDoor,receivingStation} from './facilityPlan';

import {PilotKeyLight} from './PilotKeyLight';
import {PilotInterior,PilotReflections} from './PilotInterior';
import {WetBayArchitecture} from './WetBayArchitecture';
import {particleLayout,bayFixtures,isWetBayView,pilotEquipment,wetBayViews,type WetBayView} from './wetBayPlan';
import {b07Zones,type B07ZoneId} from './B07Zones';
import {blocked,roomWalls} from './layout';
import {analyticalLayout,labBenches,labZone,labZones,type LabZone} from './analyticalPlan';
import {AnalyticalRoom} from './AnalyticalRoom';
import {devArea,devZone,devView} from './developmentPlan';
import {DevelopmentRoom} from './DevelopmentRoom';
import {eView} from './eFacilityPlan';
import {StabilityArchive,TransferSuite} from './StabilityArchive';
import {useDevMotionBridge} from './DevelopmentInstruments';
const AnalyticalLab=lazy(()=>import('../analytical-c/AnalyticalLab'));
const ProjectDesk=lazy(()=>import('../pilot-b07/ProjectDesk'));
const WetBayFloorModels=lazy(()=>import('./WetBayFloorModels'));
type V=[number,number,number];
const ENTRY:V=rdEntryPosition;
/** Keep a desktop look-drag from selecting a room object on pointer release. Shared touch/XR semantics remain intact. */
function Target(props:ComponentProps<typeof SharedTarget>){return <SharedTarget {...props} canActivate={()=>rdWorldActive()&&(props.canActivate?.()??true)}><group onClick={e=>{if(e.delta>6)e.stopPropagation();}}>{props.children}</group></SharedTarget>;}
export function Box({p,s,c='#e7edec',metal=.12,rough=.48}:{p:V;s:V;c?:string;metal?:number;rough?:number}){return <mesh position={p} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} metalness={metal} roughness={rough}/></mesh>;}
function Label({text,p,w=2.8,h=.38,bg='#12384e',color='#eefbff'}:{text:string[];p:V;w?:number;h?:number;bg?:string;color?:string}){return <WorldLabel lines={text} at={p} width={w} height={h} bg={bg} color={color} align="center"/>;}
class AssetBoundary extends Component<{children:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return{failed:true};}render(){return this.state.failed?<Label text={['Aset belum tersedia','Coba muat ulang preview']} p={[0,1.5,0]} w={1.5} h={.45}/>:this.props.children;}}
function Asset({file,at,max=1.4,rotation=0}:{file:string;at:V;max?:number;rotation?:number}){
 const {scene}=useGLTF('/assets/'+file,'/assets/draco/');
 const model=useMemo(()=>{const g=scene.clone(true),b=new THREE.Box3().setFromObject(g),v=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),s=max/Math.max(v.x,v.y,v.z);g.scale.setScalar(s);g.position.set(-c.x*s,-b.min.y*s,-c.z*s);g.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;}});return g;},[scene,max]);
 return <group position={at} rotation={[0,rotation,0]}><primitive object={model}/></group>;
}
function Bench({at,width=4.8,admin=false}:{at:V;width?:number;admin?:boolean}){return <group position={at}>
 <Plate at={[0,.91,0]} size={[width,.09,1.25]} radius={.045} color={admin?'#9b7b56':'#c1cdd0'} metalness={admin?.1:.75} roughness={.29}/>
 {[-1,1].map(side=><group key={side}><Box p={[side*(width/2-.2),.45,0]} s={[.10,.9,1.04]} c="#8da1aa" metal={.8}/><Box p={[side*(width/2-.2),.04,0]} s={[.22,.06,1.05]} c="#586c78" metal={.8}/></group>)}
 <Box p={[0,.36,-.45]} s={[width-.3,.36,.05]} c="#bac7cb" metal={.65}/>
 <Box p={[0,.055,.58]} s={[width-.4,.025,.025]} c="#299fac"/>
 </group>;}
function Bottle({p,label,cyan=false,onSelect}:{p:V;label:string;cyan?:boolean;onSelect?:()=>void}){const body=<group position={p}><mesh position={[0,.18,0]}><cylinderGeometry args={[.12,.12,.32,20]}/><meshStandardMaterial color={cyan?'#50b9c3':'#d9e3e0'} roughness={.34} metalness={.13}/></mesh><mesh position={[0,.36,0]}><cylinderGeometry args={[.13,.13,.06,20]}/><meshStandardMaterial color="#183d53"/></mesh><Label text={[label]} p={[0,.18,.122]} w={.18} h={.11} bg="#f5f8f5" color="#214559"/></group>;return onSelect?<Target id={'rd-bottle-'+label} label={'Ambil sampel '+label} canActivate={()=>!useRd.getState().paused&&useRd.getState().area==='formulation'&&!useRd.getState().panel} onSelect={onSelect}>{body}</Target>:body;}
function Wall({s}:{s:typeof segments[number]}){return <group>
 <Box p={[s.x,.14,s.z]} s={[s.w,.28,s.d]} c="#aabfc6" rough={.34}/>
 {s.glass?<><mesh position={[s.x,1.98,s.z]}><boxGeometry args={[s.w,3.35,s.d*.3]}/><meshPhysicalMaterial color="#b4d5e1" transparent opacity={.18} metalness={.04} roughness={.13} depthWrite={false}/></mesh>
 <Box p={[s.x,1.27,s.z]} s={[s.w,.17,s.d*.5]} c="#6e93a7"/>
 {Array.from({length:Math.max(1,Math.ceil(Math.max(s.w,s.d)/2.1))},(_,i)=><Box key={i} p={[s.w>s.d?s.x-s.w/2+(i+.5)*s.w/Math.ceil(s.w/2.1):s.x,1.94,s.d>s.w?s.z-s.d/2+(i+.5)*s.d/Math.ceil(s.d/2.1):s.z]} s={[.045,3.55,.045]} c="#5d7b8b" metal={.8}/>)}
 </>:<Box p={[s.x,2,s.z]} s={[s.w,3.45,s.d]} c="#e4ecec" rough={.65}/>}
 <Box p={[s.x,3.79,s.z]} s={[s.w,.20,s.d+.035]} c="#173f57" metal={.3}/>
 </group>;}
function DoorView({d}:{d:Door}){const left=useRef<THREE.Group>(null),right=useRef<THREE.Group>(null),{camera}=useThree(),head=useRef(new THREE.Vector3());
 useFrame((_,dt)=>{const f=frames[d.id];camera.getWorldPosition(head.current);if(rdWorldActive())tickDoor(f,occupied(d,head.current),dt);if(left.current)left.current.position.x=-d.width/4-f.progress*(d.width/2+.04);if(right.current)right.current.position.x=d.width/4+f.progress*(d.width/2+.04);});
 const toggle=()=>{camera.getWorldPosition(head.current);if(!rdWorldActive()||head.current.distanceTo(new THREE.Vector3(d.x,head.current.y,d.z))>2.8)return;const f=frames[d.id];if(f.target&&occupied(d,head.current))return;f.target=!f.target;f.clear=0;window.dispatchEvent(new CustomEvent('rd-audio',{detail:'door'}));};
 return <group position={[d.x,0,d.z]} rotation={[0,d.vertical?Math.PI/2:0,0]} name={'RD-door-'+d.id}>
 <Box p={[0,3.03,0]} s={[d.width+.2,.28,.25]} c="#203f47"/>
 <Label text={[d.id===receivingDoor.id?doorName(d.id):rooms.find(r=>r.id===d.id)?.n+'  '+doorName(d.id)]} p={[0,3.03,.14]} w={d.width+.12} h={.19} bg="#203f47"/>
 <group rotation={[0,Math.PI,0]}><Label text={[doorName(d.id)]} p={[0,3.03,.14]} w={d.width+.12} h={.19} bg="#203f47"/></group>
 <Target id={'rd-door-'+d.id} label={'Buka pintu '+d.id} canActivate={()=>{camera.getWorldPosition(head.current);return !useRd.getState().paused&&!useRd.getState().panel&&Math.hypot(head.current.x-d.x,head.current.z-d.z)<2.8;}} onSelect={toggle}>
 {[-1,1].map(side=><group key={side} ref={side<0?left:right} position={[side*d.width/4,0,0]}><mesh position={[0,1.45,0]}><boxGeometry args={[d.width/2-.02,2.85,.06]}/><meshPhysicalMaterial color="#b8d6df" transparent opacity={.28} metalness={.12} roughness={.15} depthWrite={false}/></mesh>{[-1,1].map(edge=><Box key={edge} p={[edge*(d.width/4-.015),1.45,0]} s={[.04,2.9,.08]} c="#678595" metal={.8}/>)}<Box p={[0,.18,0]} s={[d.width/2-.01,.30,.07]} c="#183f55"/><Box p={[0,1.2,0]} s={[d.width/2-.01,.16,.08]} c="#58879b"/><Box p={[-side*(d.width/4-.12),1.52,.08]} s={[.025,.45,.03]} c="#e4ece9" metal={.9}/></group>)}
 </Target>
 {[-1,1].map(side=><Box key={side} p={[side*(d.width/2+.06),1.5,0]} s={[.09,3.05,.21]} c="#6b8c9b" metal={.75}/>)}
 </group>;}
function Station({area}:{area:Area}){const r=rooms.find(x=>x.id===area)!,{camera}=useThree();
 if(area==='pilot')return <group position={[-6.45,1.8,-24.85]}>
   <Box p={[0,0,0]} s={[2.34,.62,.07]} c="#2d5054" rough={.47}/>
   <Target id="rd-station-pilot" label="Gunakan workstation Pilot Plant" canActivate={()=>{const q=useRd.getState();return q.started&&!q.paused&&!q.panel&&q.area==='pilot'&&Math.hypot(q.pose.x+6.5,q.pose.z+21.7)<3.8;}} onSelect={()=>useRd.getState().open('station')}>
    <CanvasSign text="04   PILOT PLANT" sub="DOKUMEN UJI  /  PENGENDALIAN PROSES" position={[0,0,.039]} width={2.27} height={.55} bg="#2d5054"/>
   </Target>
 </group>;
 return <group position={[r.x,0,r.id==='review'?-33:r.z-4.65]}>
 <Box p={[0,2.18,0]} s={[3.5,1.04,.08]} c="#143b50"/><Box p={[0,2.72,.02]} s={[3.62,.025,.03]} c="#42c4cf"/>
 <Label text={[r.n+' / '+r.name]} p={[0,2.52,.07]} w={3.22} h={.18} color="#9de7eb"/>
 <Target id={'rd-station-'+area} label={'Gunakan workstation '+r.name} canActivate={()=>{const q=useRd.getState();return q.started&&!q.paused&&!q.panel&&q.area===area&&camera.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(r.x,1.6,r.id==='review'?-31:r.z-2.7))<3.8;}} onSelect={()=>useRd.getState().open('station')}>
 <Label text={[area==='testing'?'Evaluasi prototipe':area==='stability'?'Kajian stabilitas / simulasi':area==='review'?'Draf rekomendasi / review':'Workstation RND-001','Dekati • E atau pilih']} p={[0,2.18,.075]} w={3.12} h={.32}/>
 <Box p={[0,1.82,.10]} s={[1.58,.24,.08]} c="#197e8a"/><Label text={['Buka workstation']} p={[0,1.82,.15]} w={1.43} h={.13}/>
 </Target>
 </group>;}
function RoomDetail({area,equipment,useMachineExplorer=false,hiddenEquipment,particle=false,expandedLab=false}:{area:Area;particle?:boolean;expandedLab?:boolean;equipment?:ReactNode;useMachineExplorer?:boolean;hiddenEquipment?:string}){const q=useRd(),r=rooms.find(x=>x.id===area)!,trial=q.study.trials[q.study.candidate];
 const development=expandedLab&&devArea(area);
 if(expandedLab&&area==='stability')return <group name="RD-room-stability"><StabilityArchive/>{equipment}</group>;
 if(development)return <group name={'RD-room-'+area}><DevelopmentRoom zone={development}/>{area==='review'&&<TransferSuite/>}{area==='formulation'&&<Bottle p={[-8.90,.93,-9.28]} label="SIM-001" cyan onSelect={()=>useRd.getState().dispatch({type:'load'})}/>} {equipment}</group>;
 if(area==='testing'&&expandedLab)return <group name="RD-room-testing"><AnalyticalRoom/>{q.localPilotEvidence?.received&&<Bottle p={[4.18,.941,-5.32]} label={q.localPilotEvidence.label} cyan={!q.localPilotEvidence.hold}/>}</group>;
 const assets=area==='pilot'?[['wet-sieve.glb',-17.5,-16.7],['dry-sieve.glb',-23.8,-16.5],['ibc-blender.glb',-28,-16.6]]:area==='testing'?[['hardness.glb',4.5,-10],['friability.glb',5.9,-10],['disintegration.glb',7.3,-10],['dissolution.glb',8.8,-10]]:[];
 const showSchematic=q.freePreview||Boolean(q.localPilotMotion)||!useMachineExplorer;
 return <group name={'RD-room-'+area}>
 <Station area={area}/>
 {area!=='pilot'&&<Bench at={[r.x,0,area==='review'?-30:r.z-1]} width={area==='review'?5:area==='design'?3.8:4.8} admin={r.admin}/>}
 {r.admin&&<><Chair at={[r.x-1.2,0,r.id==='review'?-28.6:2.1]} rotation={[0,Math.PI,0]}/><Chair at={[r.x+1.2,0,r.id==='review'?-28.6:2.1]} rotation={[0,Math.PI,0]}/><Box p={[r.x,1.3,r.z-1.3]} s={[1.1,.65,.055]} c="#0f293d"/><Label text={['PharmVR / R&D','QbD • Risk • Knowledge']} p={[r.x,1.3,r.z-1.265]} w={1} h={.4}/></>}
 {area==='pre'&&<><Box p={[5.1,1.03,0]} s={[1.1,.18,.7]} c="#a8bbc4" metal={.8}/><Label text={['SAMPLE SCANNER']} p={[5.1,1.17,.37]} w={.9} h={.18}/><Bottle p={[6.5,.98,0]} label="SIM-001"/><Bottle p={[7.2,.98,0]} label="UNVERIFIED"/><Box p={[8.1,1.22,0]} s={[.7,.5,.65]} c="#d9e2e3"/><Label text={['MOISTURE','SIMULASI']} p={[8.1,1.3,.34]} w={.6} h={.25}/></>}
 {area==='formulation'&&<><Bottle p={[-8.1,.97,-10]} label="SIM-001" cyan onSelect={()=>useRd.getState().dispatch({type:'load'})}/><Bottle p={[-8.5,.97,-10.2]} label="SIM-002"/><Box p={[-6.5,1.03,-10]} s={[1.35,.13,.8]} c="#a8bac3" metal={.8}/><mesh position={[-6.5,1.11,-10]}><cylinderGeometry args={[.35,.35,.035,40]}/><meshStandardMaterial color="#cbd6d8" metalness={.9} roughness={.2}/></mesh>{q.study.loaded&&<mesh position={[-6.5,1.15,-10]}><sphereGeometry args={[.16,20,12,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#ede5ce" roughness={.95}/></mesh>}<Label text={[q.study.loaded?'ALIQUOT LATIHAN':q.study.tare?'TARE / SIAP':'TARE DIPERLUKAN']} p={[-6.5,1.03,-9.58]} w={1.2} h={.10}/><Box p={[-4.9,1,-10]} s={[.8,.025,.45]} c="#e2ebe5"/><Label text={[q.study.labeled?q.study.candidate+'-R01':'LABEL DRAF']} p={[-4.9,1.3,-10]} w={.75} h={.22}/></>}
 {assets.map(([f,x,z],i)=>particle&&area==='pilot'||f===hiddenEquipment||useMachineExplorer&&f==='hsg.glb'?null:<AssetBoundary key={String(f)}><Suspense fallback={null}><group><Asset file={'learning-gallery-r01/'+f} at={[Number(x),area==='testing'?.98:0,Number(z)]} max={area==='testing'?1.05:f==='ibc-blender.glb'?1.6:1.8}/>{area==='testing'&&<Label text={[['HARDNESS','FRIABILITY','DISINTEGRATION','DISSOLUTION'][i]]} p={[Number(x),2.15,Number(z)]} w={1.15} h={.16}/>}</group></Suspense></AssetBoundary>)}
 {q.localPilotEvidence&&area===(q.localPilotEvidence.received?'testing':'pilot')&&<group name="RD-P1-Tracked-Aliquot">
  <Bottle p={[area==='testing'?4.45:-5.9,1.01,area==='testing'?-9.8:-19.8]} label={q.localPilotEvidence.label} cyan={!q.localPilotEvidence.hold}/>
 </group>}
 {area==='pilot'&&<><WetBayArchitecture particle={particle}/><Suspense fallback={null}>{!particle&&<WetBayFloorModels showHsg={!useMachineExplorer} showFbd={hiddenEquipment!=='fbd.glb'}/>}</Suspense>{!particle&&<><Bench at={[-6.5,0,-20]} width={2.2}/>{!particle&&hiddenEquipment!=='press-body.glb'&&<AssetBoundary><Suspense fallback={null}><Asset file="tabletting-hero/press-body.glb" at={[-28,0,-25.8]} max={1.9}/></Suspense></AssetBoundary>}<Box p={[-6.9,1.19,-20.36]} s={[.52,.36,.043]} c="#283a3c"/><Box p={[-6.9,1.02,-20.36]} s={[.12,.12,.18]} c="#576566" metal={.6}/>
 <CanvasSign text={trial?machines[Math.min(trial.machine,5)]:'PILOT   /   04'} sub={q.freePreview?(q.freePilotRunning?'Demo menyala':'Demo mati'):trial?.run==='running'?'Berjalan · guard terkunci':trial?.run==='hold'?'STOP / HOLD':'STASIUN DOKUMEN'} position={[-6.9,1.19,-20.334]} width={.475} height={.317} bg="#375958"/>
 {!showSchematic&&<Blocks color="#c6cebf" items={[{p:[-6.05,.985,-19.91],s:[.4,.035,.28]},{p:[-5.78,.977,-19.74],s:[.16,.017,.018]}]}/>}
 {showSchematic&&<><PilotAnimation/>
 <mesh position={[-6.5,1.45,-19.95]}><boxGeometry args={[1.65,.95,.7]}/><meshPhysicalMaterial color="#a7d4de" transparent opacity={trial?.guard?.27:.08} depthWrite={false} roughness={.15}/></mesh></>}
 </>}</>}
 {area==='stability'&&<>{[-1,1].map((side,i)=><group key={side} position={[8.9,0,-19.15+side*2.45]}><Box p={[0,1.3,0]} s={[2.5,2.6,1.5]} c="#b8c9ce" metal={.7}/><Box p={[0,1.45,.78]} s={[2.1,2,.07]} c="#183e53"/>{[.8,1.25,1.7,2.15].map(y=><group key={y}><Box p={[0,y,.84]} s={[2,.035,.2]} c="#dae6e5"/>{[-.7,0,.7].map(x=><Bottle key={x} p={[x,y,.85]} label={i?'ARCHIVE':'SIM'}/>)}</group>)}<Label text={[i?'R&D SAMPLE ARCHIVE':'STABILITY / SIMULASI']} p={[0,2.77,.5]} w={2.5} h={.21}/></group>)}</>}
 {equipment}
 </group>;}
function PilotAnimation(){
 const q=useRd(),trial=q.study.trials[q.study.candidate],machine=q.localPilotMotion?.machine??Math.min(trial?.machine??0,5),rotor=useRef<THREE.Group>(null),particles=useRef<THREE.Group>(null),clock=useRef(0);
 useFrame((_,dt)=>{const s=useRd.getState(),t=s.study.trials[s.study.candidate];const running=s.localPilotMotion?.running??(s.freePreview?s.freePilotRunning:t?.run==='running');if(!running||!rdWorldActive())return;const speed=s.localPilotMotion?.visualSpeed??1;clock.current+=dt*speed;
  if(rotor.current)rotor.current.rotation[machine===4?'z':'y']+=dt*speed*(machine===4?.42:1.4);
  particles.current?.children.forEach((p,i)=>{const phase=clock.current*(machine===2?1.1:.7)+i*.83;p.position.y=machine===2?.08+Math.sin(phase)*.12:machine===1||machine===3?.18-(phase%1)*.24:.04+Math.sin(phase)*.025;});
 });
 return <group name="RD-Pilot-Process-Schematic" position={[-6.5,1.2,-19.9]} userData={{processMachine:machine}}>
  <Label text={['Ilustrasi keadaan proses']} p={[0,-.17,.37]} w={1.15} h={.1}/>
  {machine===5?<group name="RD-Pilot-Process-Rotor" ref={rotor}>{Array.from({length:12},(_,i)=><mesh key={i} position={[Math.sin(i*Math.PI/6)*.35,.03,Math.cos(i*Math.PI/6)*.22]}><cylinderGeometry args={[.045,.045,.03,12]}/><meshStandardMaterial color="#e8dfc5" roughness={.9}/></mesh>)}</group>:<group name="RD-Pilot-Process-Rotor" ref={rotor}>
   {machine===4&&<mesh position={[0,.06,0]}><boxGeometry args={[.43,.32,.34]}/><meshPhysicalMaterial color="#b7cbd1" metalness={.65} roughness={.3} transparent opacity={.38}/></mesh>}
   <group ref={particles}>{Array.from({length:18},(_,i)=><mesh key={i} position={[Math.sin(i*2.4)*.23,.04,Math.cos(i*2.4)*.16]}><sphereGeometry args={[machine===3?.018:.026,8,6]}/><meshStandardMaterial color="#ddd2b9" roughness={.88}/></mesh>)}</group>
   {machine===0&&<mesh position={[0,-.03,0]}><boxGeometry args={[.55,.025,.05]}/><meshStandardMaterial color="#a6b7bd" metalness={.8} roughness={.25}/></mesh>}
  </group>}
  <mesh position={[0,-.1,0]}><cylinderGeometry args={[.45,.45,.04,32]}/><meshStandardMaterial color="#a6b7bd" metalness={.8} roughness={.25}/></mesh>
 </group>;
}
const CorridorShell = [-22,-12,-2,3].map(z=>({p:[0,3.72,z] as V,s:[.44,.08,4.35] as V}));
const Architecture=memo(function Architecture({expandedLab}:{expandedLab:boolean}){const pilot=useRd(s=>s.area==='pilot');return <group name="RD-Complex-Seven-Separate-Areas">
 <color attach="background" args={['#bdcbd2']}/><fog attach="fog" args={['#b9c9d2',30,63]}/><hemisphereLight args={[pilot?'#faf8f4':'#eef7fc',pilot?'#70665d':'#718896',pilot?.61:.85]}/>{pilot?<PilotKeyLight/>:<directionalLight position={[0,12,4]} intensity={1.35} color="#f5fbff"/>}
 {pilot?<><PilotReflections/><PilotInterior/></>:<AssetBoundary><Suspense fallback={null}><Environment files="/assets/tabletting-hero/cleanroom-reflections.hdr" resolution={64}/></Suspense></AssetBoundary>}
 <Box p={[0,-.08,-14]} s={[22,.16,40]} c="#cbd3d0" rough={.46} metal={.09}/>
 <Box p={[0,.005,-9.5]} s={[3.8,.012,31]} c="#acbfbc" rough={.48}/>
 <Blocks color="#337771" roughness={.56} items={[-1,1].map(side=>({p:[side*.76,.02,-9.5],s:[.07,.012,31]}))}/>
 {segments.filter(s=>!isRdReceptionSegment(s)&&!(pilot&&s.z===-29&&s.x===-21&&s.w===20)).map((s,i)=><Wall key={i} s={s}/>)}{roomWalls(expandedLab).map((s,i)=><Wall key={'05-'+i} s={s}/>)}{doors.map(d=><DoorView key={d.id} d={d}/>)}
 <Box p={[0,3.97,-14]} s={[22,.16,40]} c="#e3e9e4" rough={.85}/>
 {rooms.filter(r=>r.id!=='pilot'&&(!expandedLab||r.id!=='testing')).map(r=><group key={r.id}>
 <Box p={[r.x,.012,r.z]} s={[r.id==='review'?21:8.65,.01,9.6]} c={r.admin?'#a59b8a':'#d4dedf'} rough={r.admin?.85:.35}/>
 {[r.z-2.5,r.z+2.5].map(z=><group key={z}><mesh position={[r.x,3.86,z]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[r.id==='review'?9:5.5,.65]}/><meshBasicMaterial color="#f2faff"/></mesh><Box p={[r.x+2.9,3.83,z]} s={[.6,.025,.7]} c="#829aa5" rough={.7}/>{[-.2,0,.2].map(dx=><Box key={dx} p={[r.x+2.9+dx,3.8,z]} s={[.02,.015,.6]} c="#284b60"/>)}</group>)}
 </group>)}
 <Blocks color="#edf7ee" roughness={.35} items={CorridorShell}/>
 <Blocks color="#899f9d" metalness={.42} roughness={.48} items={[-1,1].flatMap(side=>[-21.25,-11.25,-1.25].flatMap(z=>[
  {p:[side*1.88,.76,z] as V,s:[.10,.085,4.55] as V},{p:[side*1.90,.17,z] as V,s:[.065,.067,4.65] as V},
 ]))}/>
 <Blocks color="#9aa9a8" metalness={.47} roughness={.38} items={[-21,-15,-9,-3,3].map(z=>({p:[0,3.82,z] as V,s:[3.82,.065,.055] as V}))}/>
 <CanvasSign text="RECEPTION 00" sub="Factory Lobby  ·  arah keluar" position={[0,3.17,5.927]} rotation={[0,Math.PI,0]} width={3.9} height={.32} bg="#203f47"/>
 {rooms.filter(r=>r.x<0).map(r=><group key={r.id} position={[-1.908,2.28,r.z+3.35]} rotation={[0,Math.PI/2,0]}>
   <Box p={[0,0,0]} s={[1.6,.35,.05]} c="#23454c"/>
   <CanvasSign position={[0,0,.029]} text={r.n+'  '+r.name} width={1.53} height={.28} bg="#23454c"/>
 </group>)}
 </group>;});
export default function RdWorld({onReturn,onAction,initialPose,localPilotStart,renderRoomEquipment,useMachineExplorer,hiddenEquipment,onInspectWetMachine,onStudyBench,particle=false,integratedProjects=false,pilotHelp}:{pilotHelp?:{mode:string;hint:string};integratedProjects?:boolean;particle?:boolean;onReturn:(pose?:import('../../components/lobby/factory/factoryLayout').LobbyPose)=>void;onAction:(action:()=>void)=>void;initialPose?:import('../../components/lobby/factory/factoryLayout').LobbyPose;localPilotStart?:Area|'reception'|'corridor'|'receiving'|WetBayView;renderRoomEquipment?:(area:Area)=>ReactNode;useMachineExplorer?:boolean;hiddenEquipment?:string;onInspectWetMachine?:(id:'hsg'|'fbd')=>void;onStudyBench?:()=>void}){
 useDevMotionBridge();
 useLayoutEffect(()=>{particleLayout.active=particle;analyticalLayout.active=integratedProjects;return ()=>{particleLayout.active=false;analyticalLayout.active=false;};},[particle,integratedProjects]);
 const entry=useMemo(()=>{
  const id=integratedProjects?new URLSearchParams(location.search).get('zone'):null;
  const query=new URLSearchParams(location.search);
  const landing=(integratedProjects&&(eView(query.get('dev'),query.get('part'))??devView(query.get('dev'),query.get('part'))??labZone(query.get('lab'))))||b07Zones.find(z=>z.id===id);
  if(landing)return landing;
  if(!localPilotStart)return rdArrivalFromFactory(initialPose);
  if(isWetBayView(localPilotStart))return wetBayViews[localPilotStart];
  if(localPilotStart==='reception')return {position:[.27,1.65,rdEntryZ-.48] as V,yaw:.43,pitch:0};
  if(localPilotStart==='corridor')return {position:[0,1.65,4.2] as V,yaw:0,pitch:0};
  if(localPilotStart==='receiving')return {position:[receivingStation.x,1.65,9.05] as V,yaw:.12,pitch:0};
  const room=rooms.find(candidate=>candidate.id===localPilotStart);
  const position:[number,number,number]=localPilotStart==='testing'?[6,1.65,-8.2]:localPilotStart==='pilot'?[-6,1.65,-18.4]
   :room?[room.station[0],1.65,room.station[1]+1.3]:[0,1.65,8];
  return {position,yaw:0,pitch:0};
 },[]);
 const {camera,gl,scene}=useThree(),{isPresenting,player}=useXR(),q=useRd(),last=useRef({x:entry.position[0],z:entry.position[2]}),head=useRef(new THREE.Vector3()),publish=useRef(0),ticks=useRef(0),[engine]=useMemo(()=>[new InteractionEngine({sceneSlug:'rd_formulation',sessionId:()=>null,runtimeIdentityRef:null})],[]);
 const frozen=()=>{const s=useRd.getState();return !rdCanInput()||!s.started||s.hudOpen||Boolean(s.panel);};
 const toggleEntry=()=>{camera.getWorldPosition(head.current);if(frozen()||Math.hypot(head.current.x,head.current.z-rdEntryZ)>2.65)return;const open=rdEntryFrame.target||rdEntryFrame.hold>0&&rdEntryFrame.driving>=0;rdEntryFrame.target=!open;rdEntryFrame.hold=rdEntryFrame.target?.9:0;window.dispatchEvent(new CustomEvent('rd-audio',{detail:'door'}));};
 const [facing,setFacing]=useState({yaw:entry.yaw,arrival:0});
 function visit(id:B07ZoneId|'reception',lab?:Pick<LabZone,'position'|'yaw'|'pitch'>,keepPanel=false){
  const s=useRd.getState();
  if(!rdCanInput()||s.paused||s.hudOpen||(s.panel&&s.panel!=='pilot-project'&&!(lab&&['analytical-lab','development-d','stability-e'].includes(s.panel))))return false;
  const dest=lab??(id==='reception'?{position:[.27,1.65,rdEntryZ-.48],yaw:.43,pitch:0}:b07Zones.find(z=>z.id===id));
  if(!dest)return false;
  const [x,y,z]=dest.position;
  if(blocked({x,z}))return false;
  if(isPresenting){if(!nativeRigReady(player))return false;alignSceneRig(player,camera,{x,z,yaw:dest.yaw},'local');}
  else{camera.position.set(x,y,z);camera.rotation.set(dest.pitch,dest.yaw,0,'YXZ');camera.updateWorldMatrix(true,false);}
  last.current={x,z};setFacing(prev=>({yaw:dest.yaw,arrival:prev.arrival+1}));
  useAppStore.setState({joystickMove:{x:0,y:0},joystickLook:{x:0,y:0},teleportTarget:null});
  useRd.setState({area:areaAt({x,z}),pose:{x,z,yaw:dest.yaw},panel:keepPanel?s.panel:null});
  return true;
 }
 const labVisit=useRef<(z:Pick<LabZone,'position'|'yaw'|'pitch'>,keep?:boolean)=>void>(()=>{});
 labVisit.current=(z,keep)=>{visit('reception',z,keep);};
 useEffect(()=>{
  if(!integratedProjects)return;
  const zone=(event:Event)=>{const z=labZone((event as CustomEvent).detail);if(z)labVisit.current(z);};
  const focus=(event:Event)=>{
    if(useRd.getState().area!=='testing')return;
    const detail=(event as CustomEvent).detail;
    if(!detail||typeof detail.x!=='number'||typeof detail.z!=='number')return;
    const bench=labBenches.find(b=>Math.abs(detail.x-b.x)<=b.w/2&&Math.abs(detail.z-b.z)<=b.d/2);
    if(!bench)return;
    const side=bench.side==='north'?-1:1;
    labVisit.current({position:[detail.x,1.49,detail.z+1.32*side],yaw:side<0?Math.PI:0,pitch:-.105},true);
  };
  const devTravel=(e:Event)=>{const id=(e as CustomEvent).detail,destination=eView(id)??devZone(id);if(destination)labVisit.current(destination);};
  window.addEventListener('pharmvr:c-zone',zone);window.addEventListener('pharmvr:c-focus',focus);window.addEventListener('pharmvr:d-zone',devTravel);
  return()=>{window.removeEventListener('pharmvr:c-zone',zone);window.removeEventListener('pharmvr:c-focus',focus);window.removeEventListener('pharmvr:d-zone',devTravel);};
 },[integratedProjects]);
 const policy=useMemo(()=>navigationPolicy(frozen),[]),enteredXR=useRef(false);useXRSnapTurn(frozen);
 useLayoutEffect(()=>{if(!isPresenting){camera.rotation.order='YXZ';camera.rotation.set(entry.pitch,entry.yaw,0);}},[camera,entry]);
 useLayoutEffect(()=>{const release=activateLegacyRuntime(engine,{...LEGACY_MOVEMENT_DEFAULTS,speed:2.65,xrSpeed:1.4,runMultiplier:1});let menu:number|undefined;const sync=()=>{if(frozen()&&menu===undefined)menu=engine.contexts.enter('MENU');else if(!frozen()&&menu!==undefined){engine.contexts.exit(menu);menu=undefined;}if(frozen())useAppStore.setState({joystickMove:{x:0,y:0},joystickLook:{x:0,y:0},teleportTarget:null});};sync();const off=useRd.subscribe(sync);document.addEventListener('visibilitychange',sync);return()=>{off();document.removeEventListener('visibilitychange',sync);if(menu!==undefined)engine.contexts.exit(menu);release();};},[engine]);
 useFrame((_,dt)=>{if(isPresenting&&!nativeRigReady(player))return;if(isPresenting&&!enteredXR.current){alignSceneRig(player,camera,{x:last.current.x,z:last.current.z,yaw:entry.yaw},'local');enteredXR.current=true;}else if(!isPresenting)enteredXR.current=false;camera.getWorldPosition(head.current);if(isPresenting){const safe=constrain(last.current,head.current);player.position.x+=safe.x-head.current.x;player.position.z+=safe.z-head.current.z;head.current.x=safe.x;head.current.z=safe.z;}last.current={x:head.current.x,z:head.current.z};ticks.current++;if(ticks.current>=8&&!useRd.getState().ready)useRd.setState({ready:true});publish.current+=dt;if(publish.current<.16)return;publish.current=0;
 const area=areaAt(head.current);let cue='Jelajahi koridor R&D',action=()=>{};const dir=camera.getWorldDirection(new THREE.Vector3());let distance=3.1;
 for(const d of doors){const v={x:d.x-head.current.x,z:d.z-head.current.z},dist=Math.hypot(v.x,v.z);if(dist<distance&&v.x*dir.x+v.z*dir.z>.1){distance=dist;cue=(frames[d.id].target?'Tutup':'Buka')+' pintu '+doorName(d.id);action=()=>{if(frozen())return;if(frames[d.id].target&&occupied(d,head.current))return;frames[d.id].target=!frames[d.id].target;window.dispatchEvent(new CustomEvent('rd-audio',{detail:'door'}));};}}
 const r=rooms.find(r=>r.id===area);if(r&&Math.hypot(head.current.x-r.x,head.current.z-(r.id==='review'?-31:r.z-2.7))<3.8){cue='Gunakan workstation '+r.name;action=()=>{if(!frozen())useRd.getState().open('station');};}
 if(onInspectWetMachine&&area==='pilot'&&distance===3.1){
  for(const id of ['hsg','fbd'] as const){
   const target=pilotEquipment[id],dx=target.x-head.current.x,dz=target.z-head.current.z,reach=Math.hypot(dx,dz);
   if(reach>4.1||reach<.5||(dx*dir.x+dz*dir.z)/reach<.87)continue;
   cue='Jelajahi bagian '+id.toUpperCase();
   action=()=>{if(!frozen())onInspectWetMachine(id);};
   break;
  }
 }
 if(area==='receiving'&&dir.z<-.55&&useRd.getState().receivingEnabled&&atReceivingBench(head.current)){
  cue='Periksa bahan dan sampel';
  action=()=>{if(!frozen())useRd.getState().open('receiving');};
 }
 if(onStudyBench&&area==='pilot'&&distance===3.1){
  const dx=bayFixtures.sample.x-head.current.x,dz=bayFixtures.sample.z-head.current.z,reach=Math.hypot(dx,dz);
  if(reach<=2.5&&dz<-.55&&(dx*dir.x+dz*dir.z)/reach>.78){
   cue='Buka meja studi formulasi';action=()=>{if(!frozen())onStudyBench();};
  }
 }
 if(Math.hypot(head.current.x,head.current.z-rdEntryZ)<2.65&&dir.z>.1){cue=rdEntryFrame.target||rdEntryFrame.hold>0&&rdEntryFrame.driving>=0?'Tutup pintu ke Factory Lobby':'Buka pintu ke Factory Lobby';action=toggleEntry;}
 const previous=useRd.getState(),x=head.current.x,z=head.current.z,yaw=camera.rotation.y;
 if(previous.area!==area||previous.cue!==cue||previous.pose.x!==x||previous.pose.z!==z||previous.pose.yaw!==yaw){
  useRd.setState({area,cue,pose:{x,z,yaw}});
 }
 onAction(action);
 if(import.meta.env.DEV){
  const runtime={camera,gl,scene,THREE};(window as unknown as {rdRuntime:unknown}).rdRuntime=runtime;
  document.body.dataset.rdProbe=JSON.stringify({area,cue,pose:last.current,yaw:camera.rotation.y,doors:Object.fromEntries(Object.entries(frames).map(([id,f])=>[id,{progress:f.progress,target:f.target}])),calls:gl.info.render.calls,triangles:gl.info.render.triangles,canvas:document.querySelectorAll('canvas').length});
 }
 });
 // The particle bays have opaque separation from reception and the other academic rooms.
 // Restore their detailed furniture before the operator approaches the connecting corridor.
 const insideParticleWing=particle&&q.area==='pilot'&&q.pose.x < -12;
 const loaded=rooms.filter(r=>q.area===r.id||!insideParticleWing&&Math.hypot(q.pose.x-r.x,q.pose.z-r.z)<14);
 return <><RdFlatView yaw={facing.yaw} seed={q.study.id+facing.arrival}/><PlayerController premium preserveFullscreen initialPosition={entry.position} navigationPolicy={policy}/><Architecture expandedLab={integratedProjects}/>
 {integratedProjects&&<Suspense fallback={null}><ProjectDesk travel={visit}/></Suspense>}
 {integratedProjects&&(q.area==='testing'||q.area==='pilot')&&<Suspense fallback={null}><AnalyticalLab/></Suspense>}
 {!insideParticleWing&&<><RdEntryConnection onReturn={onReturn} toggle={toggleEntry}/><ReceivingContainers/></>}{loaded.map(r=><RoomDetail key={r.id} area={r.id} expandedLab={integratedProjects} particle={particle} equipment={renderRoomEquipment?.(r.id)} useMachineExplorer={useMachineExplorer} hiddenEquipment={hiddenEquipment}/>)}{(!localPilotStart||q.panel==='map'||q.panel==='receiving'||integratedProjects&&q.panel==='vira')&&<SpatialForms pilotHelp={pilotHelp}/>}
 {integratedProjects&&q.area==='testing'&&labZones.map(z=><XRTravelStop key={z.id} id={'rd-lab-'+z.id} at={[z.position[0],z.position[2]]} label={z.name} canActivate={()=>!frozen()&&Math.hypot(head.current.x-z.position[0],head.current.z-z.position[2])<10&&clearPath(head.current,{x:z.position[0],z:z.position[2]})} activate={()=>useAppStore.setState({teleportTarget:[z.position[0],0,z.position[2]],teleportFacingDirection:null})}/>)}
 {stops.map((at,i)=><XRTravelStop key={i} id={'rd-teleport-'+i} at={at} label="Teleport ke lantai R&D" canActivate={()=>!frozen()&&Math.hypot(head.current.x-at[0],head.current.z-at[1])<10&&clearPath(head.current,{x:at[0],z:at[1]})} activate={()=>useAppStore.setState({teleportTarget:[at[0],0,at[1]],teleportFacingDirection:null})}/>)}
 </>;
}
