import {Suspense,useEffect,useMemo,useRef,type MutableRefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {useGLTF,RoundedBox} from '@react-three/drei';
import {WarehouseText as Text} from './WarehouseText';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {useXR,Interactive} from '@react-three/xr';
import * as THREE from 'three';
import {RawMaterialWarehouseArchitecture} from './retained/RawMaterialWarehouseArchitecture';
import {WarehouseFinishedGoodsArchitecture} from './retained/WarehouseArchitecture';
import {RackRow} from './retained/WarehouseRacks';
import type {MaterialData} from '../../stores/useWarehouseStore';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {premiumFrame,type PremiumInput} from '../../components/navigation/premiumControlProfile';
import {useAppStore} from '../../stores/useAppStore';
import {XRTravelStop,useXRSnapTurn} from '../../components/xr/XRComfort';
import {nativeRigReady} from '../../components/xr/NativeRigTracking';
import {doors,spawn,move,canTeleport,stations,rackRows,updateDoor,type Room,type Pose,type Station} from './layout';
import {localPoint,leafCenter,type DoorFrame} from '../../components/lobby/factory/factoryLayout';
import type {WmsState,Lot} from './wms';
import {warehouseSurface,type WarehouseFinish} from './warehouseSurfaces';
import {WarehouseOperationsHub} from './WarehouseHub';
import {LogisticsDetails,Trim} from './WarehouseVisuals';
import {WarehouseEquipment,LotLabel} from './HandlingModels';
import {WarehouseRoomDetails,type readingExamples} from './WarehouseRoomDetails';
import type {WarehouseOperationsAdapter} from './WarehouseOperations';
import {equipmentFootprints,type EquipmentId} from './handling';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';

const ink='#0b3452',teal='#3cc7d0',font='/assets/fonts/Inter.woff';
export function Block({at,size,color,metal=0,rough=.6,finish}:{at:[number,number,number];size:[number,number,number];color:string;metal?:number;rough?:number;finish?:WarehouseFinish}){
 return <mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={rough} {...(finish?warehouseSurface(finish):{})}/></mesh>;
}
export function Sign({at,title,sub='',width=3.6,height=.8,color=ink,rotation=0}:{at:[number,number,number];title:string;sub?:string;width?:number;height?:number;color?:string;rotation?:number}){
 return <group position={at} rotation={[0,rotation,0]}>
  <Block at={[0,0,0]} size={[width,height,.08]} color={color} metal={.18}/>
  <Block at={[0,-height/2,.015]} size={[width,.025,.02]} color={teal}/>
  <Text font={font} position={[0,sub?height*.15:0,.06]} fontSize={Math.min(width*.055,height*.3)} maxWidth={width-.2} color="white" anchorX="center" textAlign="center">{title}</Text>
  {sub&&<Text font={font} position={[0,-height*.225,.06]} fontSize={Math.min(width*.026,height*.14)} color="#c8dce4" maxWidth={width-.2} textAlign="center">{sub}</Text>}
 </group>;
}
function Plant({at}:{at:[number,number,number]}){return <group position={at}>
 <mesh position={[0,.32,0]}><cylinderGeometry args={[.3,.22,.64,20]}/><meshStandardMaterial color="#d9ded7" roughness={.45}/></mesh>
 {Array.from({length:13},(_,i)=>{const angle=i*2.4,r=.18+i%3*.08;return <mesh key={i} position={[Math.cos(angle)*r,.8+i%5*.14,Math.sin(angle)*r]} rotation={[.2,angle,.35]} scale={[.11,.37,.07]}><sphereGeometry args={[1,7,5]}/><meshStandardMaterial color={i%2?'#486844':'#688459'} roughness={.8}/></mesh>;})}
 </group>;}
function ViraModel(){const {scene}=useGLTF('/assets/models/vira_hologram.glb');const model=useMemo(()=>{const clone=scene.clone(true),b=new THREE.Box3().setFromObject(clone),height=b.max.y-b.min.y,factor=1.55/Math.max(.01,height);clone.scale.setScalar(factor);clone.position.set(-(b.min.x+b.max.x)/2*factor,-b.min.y*factor,-(b.min.z+b.max.z)/2*factor);return clone;},[scene]);return <group position={[3.25,0,-3.6]}><primitive object={model}/></group>;}
function StudioEnvironment(){const {gl,scene}=useThree();useEffect(()=>{const generator=new THREE.PMREMGenerator(gl),room=new RoomEnvironment(),map=generator.fromScene(room,.04);scene.environment=map.texture;room.dispose();generator.dispose();return()=>{scene.environment=null;map.dispose();};},[gl,scene]);return null;}

function PersonnelDoor({id,frames}:{id:string;frames:MutableRefObject<Record<string,DoorFrame>>}){
 const data=doors.find(d=>d.id===id)!,left=useRef<THREE.Group>(null!),right=useRef<THREE.Group>(null!);
 useFrame(()=>{const phase=frames.current[id]?.phase||0,center=leafCenter(data.portal,phase);left.current.position.x=-center;right.current.position.x=center;});
 return <group position={[data.portal.x,0,data.portal.z]} rotation={[0,data.portal.yaw,0]} name={id}>
  <Block at={[-1.78,1.55,0]} size={[.22,3.1,.26]} color="#c6ced1" metal={.7}/><Block at={[1.78,1.55,0]} size={[.22,3.1,.26]} color="#c6ced1" metal={.7}/>
  <Block at={[0,3.12,0]} size={[3.8,.24,.28]} color="#c6ced1" metal={.7}/><Trim at={[0,3.26,.16]} size={[3.72,.025,.025]}/>
  <Sign at={[0,3.72,0]} title={id==='hub-rm'?'GUDANG RM & PM':id==='hub-fg'?'GUDANG FINISHED GOODS':data.portal.title} sub={id==='hub-rm'?'Raw Material & Packing Material':id==='hub-fg'?'Finished Goods / FG':'AKSES PERSONEL'} width={3.8}/>
  {[-1,1].map(side=><group key={side} ref={side===-1?left:right}>
   <mesh position={[0,1.5,0]}><boxGeometry args={[1.57,2.95,.09]}/><meshStandardMaterial color="#b6dde2" transparent opacity={.16} roughness={.13} metalness={.1} depthWrite={false}/></mesh>
   <Block at={[0,1.07,.06]} size={[1.57,.28,.02]} color="#b5c6cd" rough={.3}/>
   <Text font={font} position={[0,1.07,.09]} fontSize={.092} color={ink}>{side===-1?'PHARMVR':'AKSES PERSONEL'}</Text>
   <Block at={[0,.07,0]} size={[1.6,.1,.12]} color="#7f929e" metal={.7}/>
   <Block at={[0,2.94,0]} size={[1.6,.05,.12]} color="#7f929e" metal={.7}/>
   <Block at={[side===-1?.72:-.72,1.5,0]} size={[.04,2.92,.12]} color="#7f929e" metal={.7}/>
  </group>)}
 </group>;
}
function Hub({state,openWms}:{state:WmsState;openWms:()=>void}){
 return <WarehouseOperationsHub state={state} openWms={openWms}>
  <Plant at={[-7.6,0,-3]}/><Plant at={[7.6,0,-3]}/><Suspense fallback={null}><ViraModel/></Suspense>
 </WarehouseOperationsHub>;
}

function Barcode({id}:{id:string}){
 const bars=useMemo(()=>Array.from(id).flatMap(c=>Array.from({length:5},(_,n)=>(c.charCodeAt(0)>>(n%7))&1)),[id]);
 return <group position={[-.33,0,0]}>{bars.map((v,i)=>v?<Block key={i} at={[i*.013,0,0]} size={[.009,.12,.007]} color="#14212b"/>:null)}</group>;
}
function PalletStation({station,lot,open}:{station:Station;lot:Lot;open:(s:Station)=>void}){
 const color=lot.status.includes('RELEASED')?'#17836f':lot.status==='HOLD'||lot.status==='REJECTED'?'#b45a53':'#b38d30';
 return <group position={[station.x,0,station.z]} name={'Station-'+station.id}>
  <RoundedBox position={[0,.165,0]} args={[1.8,.065,1.1]} radius={.012} smoothness={2} castShadow receiveShadow><meshStandardMaterial color="#426d88" roughness={.83} {...warehouseSurface('plastic')}/></RoundedBox>
  {[-.72,0,.72].map(x=><Block key={x} at={[x,.07,0]} size={[.22,.12,1.04]} color="#345d76" finish="plastic" rough={.9}/>)}
  {[-.45,.45].map(x=><Block key={x} at={[0,.018,x]} size={[1.8,.035,.12]} color="#345d76" finish="plastic" rough={.9}/>)}
  {[0,1].map(y=>[-.45,.45].map((x,i)=><group key={x+':'+y} position={[x,.48+y*.58,0]}>
   <RoundedBox args={[.86,.55,.85]} radius={.008} smoothness={2} castShadow receiveShadow><meshStandardMaterial color={lot.kind==='RM'?'#9baeb3':i===0?'#bc996e':'#b28e63'} roughness={.96} metalness={0} {...warehouseSurface(lot.kind==='RM'?'plastic':'kraft')}/></RoundedBox>
   {lot.kind!=='RM'&&<><Block at={[0,.278,0]} size={[.11,.006,.855]} color="#c8ac7f" rough={.64}/><Block at={[0,0,.428]} size={[.11,.55,.006]} color="#c7ac80" rough={.7}/><Block at={[0,.277,0]} size={[.85,.004,.009]} color="#765c40" rough={.95}/></>}
  </group>))}
  <Sign at={[0,2.15,0]} title={station.title} sub={station.detail} width={1.85} height={.42} color={ink}/>
  <LotLabel lot={lot} at={[0,1.05,.58]} width={1.20} onSelect={()=>open(station)}/>
  <Block at={[1.45,.55,.2]} size={[.36,1.1,.36]} color={ink} metal={.3}/>
  <Block at={[1.45,1.13,.2]} size={[.48,.08,.42]} color="#c6d8dd" metal={.3}/>
  <Block at={[0,.012,1.15]} size={[2,.018,.05]} color={station.color}/>
 </group>;
}
function Racks({room,state}:{room:'rm'|'fg';state:WmsState}){
 const materials=useMemo(()=>state.lots.filter(x=>x.qty>0&&(x.kind!=='FG')===(room==='rm')).map((l):MaterialData=>({id:l.id,name:l.name,batchNo:l.id,status:l.status==='RELEASED'||l.status==='FG_RELEASED'?'Approved':l.status==='REJECTED'?'Rejected':l.status==='HOLD'?'Rejected':'Quarantine',expiry:l.expiry,condition:'SYNTHETIC FIXTURE',type:l.kind==='RM'?'drum':'box',locationCode:l.location})),[state,room]);
 return <group scale={[1,room==='fg'?.77:1,1]}>{rackRows[room].map(row=><RackRow key={row.id} id={row.id} position={[row.x,0,row.z]} bayCount={row.bays} materials={materials} optimized/>)}</group>;
}
function TransferWindow({room}:{room:Room}){
 const list=room==='rm'?[{x:-8,z:15.0,text:'RM - PENIMBANGAN',sub:'TRANSFER BARANG · BUKAN AKSES PERSONEL'},{x:19,z:-16.5,text:'PM PRIMER - UJUNG KORIDOR',sub:'TRANSFER TERKENDALI > PRIMARY PACKAGING'},{x:19,z:15,text:'PM SEKUNDER > SECONDARY',sub:'JALUR BARANG TERPISAH'}]:[{x:9,z:-9,text:'FG DARI SECONDARY',sub:'BARANG MASUK KARANTINA · MENUNGGU QA'},{x:9,z:8.7,text:'DISPATCH / LOAD OUT',sub:'HANYA FG RELEASED · DOKUMEN SESUAI'}];
 return <>{list.map(item=><group key={item.text} position={[item.x,0,item.z]} rotation={[0,item.z>0?Math.PI:0,0]}>
  <Block at={[0,1.4,0]} size={[3.5,2.8,.16]} color="#869da7" metal={.45}/>
  {Array.from({length:10},(_,i)=><Block key={i} at={[0,.15+i*.27,.1]} size={[3.4,.018,.03]} color="#cad2d2" metal={.5}/>)}
  <Sign at={[0,3.4,0]} title={item.text} sub={item.sub} width={4.7}/>
 </group>)}</>;
}
export function WarehouseWorld({operations,room,state,frames,open,openWms,openEquipment,openEnvironment,reading}:{
 room:Room;state:WmsState;frames:MutableRefObject<Record<string,DoorFrame>>;open:(station:Station)=>void;openWms:()=>void;
 openEquipment:(id:EquipmentId)=>void;openEnvironment:()=>void;reading?:(typeof readingExamples)[number];operations:WarehouseOperationsAdapter;
}){
 return <>
  <StudioEnvironment/><color attach="background" args={['#c3cfd4']}/><ambientLight intensity={.42}/><hemisphereLight args={['#f2f7f6','#b9c7cc',.85]}/><directionalLight position={[0,3.8,5.7]} intensity={.72} color="#dcebf7"/>
  {room==='hub'&&<><pointLight position={[-5,3.7,-3]} intensity={13} distance={13} color="#fff0d8"/><pointLight position={[5,3.7,-3]} intensity={13} distance={13} color="#e2f4fb"/></>}
  <directionalLight position={room==='hub'?[-6,4.15,5]:room==='rm'?[-12,7.6,9]:[-8,5.8,5]} intensity={2.25} color="#fff2dc" castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={room==='hub'?-12:-28} shadow-camera-right={room==='hub'?12:28} shadow-camera-top={room==='hub'?12:23} shadow-camera-bottom={room==='hub'?-12:-23} shadow-camera-near={.5} shadow-camera-far={65} shadow-normalBias={.035} shadow-bias={-.00008}/>
  {room==='hub'?<Hub state={state} openWms={openWms}/>:<>
   {room==='rm'?<RawMaterialWarehouseArchitecture complexMode/>:<WarehouseFinishedGoodsArchitecture complexMode/>}
   <Racks room={room} state={state}/>
   <WarehouseEquipment state={operations.state} read={operations.read} wms={state} room={room} onSelect={openEquipment}/>
   <LogisticsDetails room={room}/>
   <WarehouseRoomDetails room={room} state={state} open={open} onEnvironment={openEnvironment} reading={reading}/>
   <TransferWindow room={room}/>
   {stations.filter(s=>s.room===room).map(s=><PalletStation key={s.id} station={s} lot={state.lots.find(l=>l.id===s.lot)!} open={open}/>)}
   {room==='rm'&&<><Sign at={[-10,4.3,-15]} title="GUDANG RM & PM" sub="RECEIVING · KARANTINA · PENYIMPANAN · TRANSFER" width={8}/>
    <Sign at={[-15,3.5,-3.8]} title="KARANTINA TERKENDALI" sub="BELUM BOLEH DIGUNAKAN" color="#977326" width={5}/></>}
  </>}
  {doors.filter(d=>d.room===room).map(d=><PersonnelDoor key={d.id} id={d.id} frames={frames}/>)}
 </>;
}

export function WarehouseMotion({operations,live,room,input,pose,frames,blocked,transition,observe}:{operations:WarehouseOperationsAdapter;live:()=>boolean;room:Room;input:MutableRefObject<PremiumInput>;pose:MutableRefObject<Pose>;frames:MutableRefObject<Record<string,DoorFrame>>;blocked:boolean;transition:(room:Room|'factory')=>void;observe:(data:Pose)=>void}){
 const {camera}=useThree(),{isPresenting,player}=useXR(),platform=useAppStore(s=>s.platform);
 const head=useRef(new THREE.Vector3()),direction=useRef(new THREE.Vector3()),tick=useRef(0),lastXR=useRef(false),guard=useRef(false);
 const roomDoors=useMemo(()=>doors.filter(d=>d.room===room),[room]);
 const movementBlocked=()=>blocked||!live()||isPresentationPaused()||document.hidden;
 const dynamic=()=>equipmentFootprints(operations.read(),room);
 useEffect(()=>{useAppStore.getState().setVRActive(isPresenting);},[isPresenting]);
 useXRSnapTurn(()=>movementBlocked()||isPresenting&&!nativeRigReady(player));
 useEffect(()=>{input.current.yaw=pose.current.yaw;input.current.pitch=pose.current.pitch;guard.current=false;lastXR.current=false;},[room]);
 useFrame((_,dt)=>{
  const frozen=movementBlocked();
  const prior=pose.current,c=input.current;
  if(isPresenting&&!nativeRigReady(player)){c.keys.clear();c.stick={x:0,y:0};lastXR.current=false;return;}
  operations.advance(dt);
  if(frozen){c.keys.clear();c.stick={x:0,y:0};}
  if(isPresenting){
   camera.getWorldPosition(head.current);
   const next=!lastXR.current?prior:frozen?prior:{...prior,...move(room,prior,head.current.x-prior.x,head.current.z-prior.z,frames.current,dynamic())};
   player.position.x+=next.x-head.current.x;player.position.z+=next.z-head.current.z;pose.current=next;lastXR.current=true;
  }else{
   if(lastXR.current){player.position.set(0,0,0);player.quaternion.identity();lastXR.current=false;}
   if(platform==='cardboard'){camera.getWorldDirection(direction.current);c.yaw=Math.atan2(-direction.current.x,-direction.current.z);c.pitch=Math.asin(direction.current.y);}
   else{if(!frozen){const step=premiumFrame(c,dt);c.yaw=step.yaw;c.pitch=step.pitch;if(step.dx||step.dz)pose.current={...prior,...move(room,prior,step.dx,step.dz,frames.current,dynamic())};}camera.rotation.set(c.pitch,c.yaw,0,'YXZ');}
   camera.position.set(pose.current.x,1.67,pose.current.z);
  }
  pose.current.yaw=c.yaw;pose.current.pitch=c.pitch;
  if(guard.current&&roomDoors.every(d=>Math.abs(localPoint(d.portal,pose.current).v)>1.5))guard.current=false;
  for(const d of roomDoors){
   frames.current[d.id]=updateDoor(d.portal,frames.current[d.id]||{phase:0,hold:0,driving:0},pose.current,true,frozen?0:Math.min(dt,.05));
   const local=localPoint(d.portal,pose.current);
   if(!frozen&&!guard.current&&local.v<-.58&&Math.abs(local.u)<1.22&&frames.current[d.id].phase>.82){guard.current=true;transition(d.target);return;}
  }
  tick.current+=dt;if(tick.current>.15){tick.current=0;observe(pose.current);}
 },-2);
 const stops=room==='hub'?[[-5.5,3],[-5.5,-1],[-5.5,-4.6],[5.5,3],[5.5,-1],[5.5,-4.6],[0,4.6]]:room==='rm'?[[-18.5,11],[-20,6],[-20,1],[-20,-4],[-20,-9],[-15,-14],[-10,-14],[-5,-14],[0,-14],[5,-14],[10,-14],[15,-14],[20,-10],[20,-5],[20,0],[20,5],[20,10]]:[[-10,5],[-10,1],[-10,-4],[-10,-8],[-5,-8],[0,-8],[5,-8],[10,-8],[10,-3],[10,1],[10,6]];
 return <>{stops.map(([x,z])=><XRTravelStop key={room+':'+x+':'+z} id={'warehouse-travel-'+room+':'+x+':'+z} at={[x,z]} canActivate={()=>!movementBlocked()&&(!isPresenting||nativeRigReady(player))&&canTeleport(room,pose.current,{x,z},frames.current,dynamic())} activate={()=>{if(movementBlocked()||isPresenting&&!nativeRigReady(player)||!canTeleport(room,pose.current,{x,z},frames.current,dynamic()))return;if(isPresenting){camera.getWorldPosition(head.current);player.position.x+=x-head.current.x;player.position.z+=z-head.current.z;}pose.current={...pose.current,x,z};}}/>)}</>;
}

/** Native XR menu uses the same transaction callbacks as desktop. Hardware acceptance remains separate. */
export function WarehouseXRConsole({visible,lot,feedback,documents,onScan,onVerify,onNext,onClose,actions,readOnly=false}:{readOnly?:boolean;visible:boolean;lot:Lot;feedback:string;documents:boolean;onScan:()=>void;onVerify:()=>void;onNext:()=>void;onClose:()=>void;actions:{label:string;run:()=>void}[]}){
 const {isPresenting}=useXR(),group=useRef<THREE.Group>(null!),p=useRef(new THREE.Vector3()),q=useRef(new THREE.Quaternion());
 useFrame(({camera})=>{if(!group.current||!isPresenting||!visible)return;camera.getWorldPosition(p.current);camera.getWorldQuaternion(q.current);group.current.position.copy(p.current).add(new THREE.Vector3(0,-.02,-1.35).applyQuaternion(q.current));group.current.quaternion.copy(q.current);});
 if(!isPresenting||!visible)return null;
 const buttons=[{label:'SCAN LABEL',run:onScan},{label:'LOT BERIKUT',run:onNext},...(readOnly?[]:[{label:documents?'DOKUMEN LENGKAP':'VERIFIKASI DOKUMEN',run:onVerify}]),...actions,{label:'KEMBALI',run:onClose}];
 return <group ref={group}>
  <Block at={[0,0,0]} size={[1.55,1.25,.04]} color="#153b50"/>
  <Text font={font} position={[0,.52,.03]} fontSize={.06} color="white">{lot.id} / {lot.status}</Text>
  <Text font={font} position={[0,.41,.03]} fontSize={.029} color="#d0e4e3" maxWidth={1.4} textAlign="center">{lot.barcode} · {lot.qty} {lot.unit}</Text>
  {buttons.map((b,i)=><Interactive key={b.label} onSelect={b.run}><group position={[(i%2===0?-.36:.36),.24-Math.floor(i/2)*.17,.04]} onClick={e=>{e.stopPropagation();b.run();}}>
   <Block at={[0,0,0]} size={[.65,.13,.02]} color="#2d7577"/>
   <Text font={font} position={[0,0,.02]} fontSize={.025} maxWidth={.61} color="white" textAlign="center">{b.label}</Text>
  </group></Interactive>)}
  <Text font={font} position={[0,-.52,.04]} fontSize={.025} maxWidth={1.4} color="#d4e2dd" textAlign="center">{feedback}</Text>
 </group>;
}
