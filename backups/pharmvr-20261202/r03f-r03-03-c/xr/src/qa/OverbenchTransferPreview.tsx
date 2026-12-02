import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Interactive, useXR } from '@react-three/xr';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { getLegacyRuntime } from '../interaction/legacyBridge';
import { hygieneWalkable } from '../components/hygiene/architecture/facilityLayout';
import { useAppStore } from '../stores/useAppStore';
import { isLiveWebglQa } from './liveWebglQaMode';
import { usePreview } from './HygieneBoundaryPreview';
import { FootwearIllustration } from './FootwearIllustration';
import { useTransferPreview as useTransfer } from './overbenchTransferStore';
import { TRANSFER_LAYOUT as L, TRANSFER_COPY, transferActive, transferApproach, transferLandingAllowed, transferNext, type TransferAction } from './overbenchTransferModel';
import './overbenchTransfer.css';

type Snapshot={position:THREE.Vector3;quaternion:THREE.Quaternion;head:THREE.Vector3;xr:boolean};
type Motion={kind:'sit'|'return'|'land';time:number;from:THREE.Vector3;to:THREE.Vector3;fromQ:THREE.Quaternion;toQ:THREE.Quaternion;committed:boolean};
/** QA presentation adapter. No store/session/evidence integration and no production import. */
export function OverbenchTransferPreview(){
 const {camera,scene,size}=useThree();const {isPresenting,player}=useXR();const enabled=usePreview(s=>s.enabled);
 const state=useTransfer();const saved=useRef<Snapshot|null>(null),token=useRef<number|null>(null),motion=useRef<Motion|null>(null),visualUntil=useRef(0);
 const available=import.meta.env.DEV&&isLiveWebglQa()&&enabled;
 const release=()=>{const ctx=getLegacyRuntime()?.engine.contexts;if(token.current!==null)ctx?.exit(token.current);token.current=null;useAppStore.setState({teleportTarget:null,teleportFacingDirection:null,joystickMove:{x:0,y:0}});};
 const restoreNow=()=>{const s=saved.current;if(s&&!isPresenting&&!s.xr){camera.position.copy(s.position);camera.quaternion.copy(s.quaternion);}motion.current=null;release();useTransfer.setState({phase:'CANCELLED',busy:false,relocating:false,error:''});};
 useEffect(()=>{
  useTransfer.setState({immersive:isPresenting});
  // Session mode changes cancel the presentation without writing a tracked head pose.
  if(saved.current&&saved.current.xr!==isPresenting){motion.current=null;release();saved.current=null;useTransfer.setState({phase:'IDLE',busy:false,relocating:false});}
 },[isPresenting]);
 useEffect(()=>{
  const act=(action:TransferAction)=>{
   if(!available)return;
   const s=useTransfer.getState();const ctx=getLegacyRuntime()?.engine.contexts;
   if(!ctx)return;
   if(s.busy&&action!=='CANCEL'&&action!=='RETURN')return;
   const next=transferNext(s.phase,action);if(next===s.phase)return;
   const head=camera.getWorldPosition(new THREE.Vector3());
   if(action==='SIT'||action==='ACCESS'){
    if(ctx.current!=='WORLD'||!transferApproach(head)){useTransfer.setState({error:'Dekati sisi luar bangku pada area berdiri yang bebas.'});return;}
    saved.current={position:camera.position.clone(),quaternion:camera.quaternion.clone(),head:head.clone(),xr:isPresenting};
    token.current=ctx.enter('MENU');useAppStore.setState({teleportTarget:null,teleportFacingDirection:null,joystickMove:{x:0,y:0}});
   }
   if(action==='CONFIRM_TRANSFER'&&!transferLandingAllowed(L.landing)){useTransfer.setState({error:'Titik berdiri belum bebas. Batalkan atau tinjau kembali.'});return;}
   if(action==='RETURN'&&(!saved.current||Math.hypot(head.x-L.landing.x,head.z-L.landing.z)>.8||ctx.current!=='WORLD')){useTransfer.setState({error:'Kembali hanya tersedia dekat titik landing; lanjutkan jelajah atau gunakan reset reviewer.'});return;}
   if(action==='SIT'&&!isPresenting){
    const to=new THREE.Vector3(...L.seat);const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(to,new THREE.Vector3(2.03,1.10,-2.35),new THREE.Vector3(0,1,0)));
    motion.current={kind:'sit',time:0,from:camera.position.clone(),to,fromQ:camera.quaternion.clone(),toQ:q,committed:false};
    useTransfer.setState({phase:next,busy:true,error:''});return;
   }
   if(action==='CONFIRM_TRANSFER'||action==='CANCEL'||action==='RETURN'){
    const snap=saved.current;if(!snap)return;

    const dest=action==='CONFIRM_TRANSFER'?L.landing:{x:snap.head.x,z:snap.head.z};
    if(!hygieneWalkable(dest.x,dest.z)){useTransfer.setState({error:'Titik pemulihan terhalang. Tetap di tempat dan gunakan reset reviewer.'});return;}
    if(action==='RETURN')token.current=ctx.enter('MENU');
    // XR cancel before landing ends the illustration in place; no simulated seated eye-height change.
    if(isPresenting&&action==='CANCEL'&&!motion.current?.committed){motion.current=null;release();useTransfer.setState({phase:next,busy:false,error:''});return;}
    motion.current={kind:action==='CONFIRM_TRANSFER'?'land':'return',time:0,from:camera.position.clone(),to:new THREE.Vector3(dest.x,snap.position.y,dest.z),fromQ:camera.quaternion.clone(),toQ:action==='CONFIRM_TRANSFER'&&!isPresenting?new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(dest.x,snap.position.y,dest.z),new THREE.Vector3(-2.7,1.2,0),new THREE.Vector3(0,1,0))):snap.quaternion.clone(),committed:false};
    useTransfer.setState({busy:true,relocating:true,error:''});return;
   }
   if(action==='STORE_OUTDOOR'||action==='DON_PRODUCTION'){visualUntil.current=performance.now()+1100;useTransfer.setState({phase:next,busy:true,error:''});return;}
   if(action==='CONTINUE'){release();saved.current=null;}
   useTransfer.setState({phase:next,busy:false,error:''});
  };
  useTransfer.setState({act});
  const cancel=(e:KeyboardEvent)=>{if(e.key==='Escape'&&transferActive(useTransfer.getState().phase)){e.preventDefault();e.stopImmediatePropagation();act('CANCEL');}};
  window.addEventListener('keydown',cancel,true);
  return ()=>{window.removeEventListener('keydown',cancel,true);useTransfer.setState({act:()=>{}});};
 },[available,isPresenting,player,camera]);
 useEffect(()=>{if(!available&&saved.current){restoreNow();saved.current=null;}},[available]);
 useEffect(()=>()=>{restoreNow();saved.current=null;delete document.body.dataset.qaTransfer;delete document.body.dataset.transferActive;},[]);
 useFrame((_,dt)=>{
  const s=useTransfer.getState(),ctx=getLegacyRuntime()?.engine.contexts;const head=camera.getWorldPosition(new THREE.Vector3());
  const near=available&&transferApproach(head)&&ctx?.current==='WORLD';if(near!==s.near)useTransfer.setState({near});
  if(token.current!==null&&!ctx?.snapshot.some(f=>f.token===token.current)){restoreNow();saved.current=null;}
  if(visualUntil.current&&performance.now()>=visualUntil.current){visualUntil.current=0;if(!motion.current)useTransfer.setState({busy:false});}
  const m=motion.current;
  if(m){
   m.time+=Math.min(dt,.1);
   if(m.kind==='sit'){
    if(!isPresenting){const t=Math.min(1,m.time/.65),ease=t*t*(3-2*t);camera.position.lerpVectors(m.from,m.to,ease);camera.quaternion.slerpQuaternions(m.fromQ,m.toQ,ease);}
    if(m.time>=.65){motion.current=null;useTransfer.setState({busy:false});}
   }else{
    // Explicit confirmation/cancel only. Brief screen fade avoids a visible flight through the bench.
    if(m.time>=.22&&!m.committed){
     const valid=m.kind==='land'?transferLandingAllowed(L.landing):hygieneWalkable(m.to.x,m.to.z);
     if(!valid){motion.current=null;useTransfer.setState({busy:false,relocating:false,error:'Tujuan berubah atau terhalang. Batalkan untuk pulih.'});return;}
     if(isPresenting&&player){const tracked=camera.getWorldPosition(new THREE.Vector3());player.position.x+=m.to.x-tracked.x;player.position.z+=m.to.z-tracked.z;}
     else if(!isPresenting){camera.position.copy(m.to);camera.quaternion.copy(m.toQ);}
     m.committed=true;
    }
    if(m.time>=.48){motion.current=null;release();useTransfer.setState({phase:m.kind==='land'?'LANDED':'CANCELLED',busy:false,relocating:false,error:''});}
   }
  }
  const current=useTransfer.getState();const active=transferActive(current.phase)||current.busy;
  const illustration=scene.getObjectByName('QA_FOOTWEAR_ILLUSTRATION');
  if(illustration){const box=new THREE.Box3().setFromObject(illustration),points:THREE.Vector3[]=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])points.push(new THREE.Vector3(x,y,z).project(camera));document.body.dataset.qaTransferIllustration=JSON.stringify({left:(Math.min(...points.map(p=>p.x))+1)*size.width/2,right:(Math.max(...points.map(p=>p.x))+1)*size.width/2,top:(1-Math.max(...points.map(p=>p.y)))*size.height/2,bottom:(1-Math.min(...points.map(p=>p.y)))*size.height/2});}else delete document.body.dataset.qaTransferIllustration;
  document.body.dataset.transferActive=String(active);document.body.dataset.qaTransfer=JSON.stringify({phase:current.phase,near:current.near,busy:current.busy,context:ctx?.current,head:[head.x,head.y,head.z],landing:L.landing,error:current.error,xr:isPresenting,official:false});
 });
 if(!available)return null;
 const illustration=['SEATED','OUTDOOR_STORED','PRODUCTION_ON','CONFIRM'].includes(state.phase);
 return <group name="FAC003B_QA_TRANSFER">
  {(state.near||illustration)&&<group position={[L.approach.x,.012,L.approach.z]} rotation={[-Math.PI/2,0,0]}><mesh><ringGeometry args={[.24,.255,36]}/><meshBasicMaterial color="#b99d61" transparent opacity={.65}/></mesh></group>}
  {['CONFIRM','LANDED'].includes(state.phase)&&<group position={[L.landing.x,.013,L.landing.z]} rotation={[-Math.PI/2,0,0]}><mesh><ringGeometry args={[.25,.28,36]}/><meshBasicMaterial color="#77b8a2" transparent opacity={.8}/></mesh></group>}
  {illustration&&<FootwearIllustration immersive={isPresenting}/>}
  {isPresenting&&(state.near||state.phase!=='IDLE')&&<SpatialTransferPanel/>}
 </group>;
}
function SpatialTransferPanel(){
 const s=useTransfer(),copy=TRANSFER_COPY[s.phase];const clean=s.phase==='LANDED';
 const actions:Array<[TransferAction,string]>=[...(copy.action?[[copy.action,copy.label!] as [TransferAction,string]]:[]),...(transferActive(s.phase)?[['CANCEL','Batalkan / kembali'] as [TransferAction,string]]:s.phase==='LANDED'?[['RETURN','Kembali · QA'] as [TransferAction,string]]:(s.phase==='IDLE'||s.phase==='CANCELLED')?[['ACCESS','Tinjau akses datar'] as [TransferAction,string]]:[])];
 return <group position={[2.03,1.65,clean?-1.5:-.6]} rotation={[0,clean?0:Math.PI,0]}>
 <RoundedBox args={[.92,.70,.018]} radius={.014}><meshStandardMaterial color="#173d3d" roughness={.85}/></RoundedBox>
 <Text position={[0,.25,.015]} fontSize={.032} maxWidth={.84} textAlign="center" color="#edf1e8">{copy.title}</Text>
 <Text position={[0,.14,.015]} fontSize={.022} maxWidth={.84} textAlign="center" color="#d2ddd5">{s.phase==='CONFIRM'?'Pindah sukarela. Kepala XR tidak diputar.':'PROTOTYPE QA · tanpa bukti resmi'}</Text>
 {actions.map(([a,label],i)=><Interactive key={a} onSelect={()=>s.act(a)}><group position={[0,-.015-i*.12,.025]}>
 <mesh><boxGeometry args={[.84,.095,.015]}/><meshStandardMaterial color={s.busy?'#657773':'#d3e2d5'}/></mesh>
 <Text position={[0,0,.014]} fontSize={.024} maxWidth={.80} color="#173b3b" textAlign="center">{label}</Text></group></Interactive>)}
 {s.error&&<Text position={[0,-.28,.016]} fontSize={.020} maxWidth={.84} textAlign="center" color="#f4d9a4">{s.error}</Text>}
 </group>;
}
export function TransferPanel(){
 const s=useTransfer(),enabled=usePreview(p=>p.enabled);const copy=TRANSFER_COPY[s.phase];
 if(!import.meta.env.DEV||!isLiveWebglQa()||!enabled||s.immersive)return null;
 if(!s.near&&s.phase==='IDLE')return null;
 const active=transferActive(s.phase);
 return <><aside className="transfer-panel" data-transfer-panel data-transfer-phase={s.phase} aria-label="Prototype transfer overbench">
 <header><span>QA · TRANSFER SUKARELA</span><small>Tidak menyimpan bukti, nilai, atau readiness</small></header>
 <h2>{copy.title}</h2><p>{copy.body}</p>
 {s.phase==='CONFIRM'&&<p className="transfer-destination">Titik berdiri: X {L.landing.x.toFixed(2)}, Z {L.landing.z.toFixed(2)} m · sisi bersih</p>}
 {s.error&&<p role="alert">{s.error}</p>}
 <div className="transfer-actions">
 {copy.action&&<button data-transfer-action={copy.action} disabled={s.busy||((copy.action==='SIT')&&!s.near)} onClick={()=>s.act(copy.action!)}>{s.busy?'Menampilkan…':copy.label}</button>}
 {active&&<button data-transfer-action="CANCEL" onClick={()=>s.act('CANCEL')}>Batalkan · kembali ke awal</button>}
 {s.phase==='LANDED'&&<button data-transfer-action="RETURN" disabled={s.busy} onClick={()=>s.act('RETURN')}>Kembali ke sisi luar · QA</button>}
 {(s.phase==='IDLE'||s.phase==='CANCELLED')&&<button data-transfer-action="ACCESS" disabled={!s.near} onClick={()=>s.act('ACCESS')}>Tinjau opsi akses datar</button>}
 </div><small>Metode dan urutan ini masih menunggu validasi SOP. Esc untuk membatalkan.</small>
 </aside>{s.relocating&&<div className="transfer-fade" aria-hidden="true"/>}</>;
}
