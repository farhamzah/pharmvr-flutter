import { useEffect, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import { RoundedBox, Text } from '@react-three/drei';
import { create } from 'zustand';
import { isLiveWebglQa } from './liveWebglQaMode';
import { registerHygieneNavigationExtension } from '../components/hygiene/architecture/facilityLayout';
import { BOUNDARY_PREVIEW as B, partitionFootprint, boundaryPermitsRelocation } from './boundaryLayout';
import './hygieneBoundaryPreview.css';
import VirtualJoystick from '../components/ui/VirtualJoystick';
import { useAppStore } from '../stores/useAppStore';

export const usePreview=create<{enabled:boolean;immersive:boolean}>(()=>({enabled:true,immersive:false}));
export function HygieneBoundaryPreview(){
 const enabled=usePreview(s=>s.enabled);const {isPresenting}=useXR();
 const available=import.meta.env.DEV && isLiveWebglQa();
 useLayoutEffect(()=>{usePreview.setState({immersive:isPresenting});},[isPresenting]);
 useLayoutEffect(()=>{
  if(!available||!enabled)return;
  return registerHygieneNavigationExtension({obstacles:[partitionFootprint],permitsRelocation:boundaryPermitsRelocation});
 },[available,enabled]);
 useFrame(()=>{document.body.dataset.qaBoundary=JSON.stringify({enabled:available&&enabled,status:B.status,footprint:partitionFootprint});});
 if(!available||!enabled)return null;
 const width=B.maxX-B.minX,center=(B.maxX+B.minX)/2;
 return <group name={B.name}>
  <RoundedBox name="PartitionBody" args={[width,B.height-.115,B.thickness]} radius={.012} smoothness={1} position={[center,.09+(B.height-.115)/2,B.z]} castShadow receiveShadow><meshStandardMaterial color="#a9bcb6" roughness={.6} metalness={.10}/></RoundedBox>
  <RoundedBox name="SealedBase" args={[width,.09,B.thickness]} radius={.006} smoothness={1} position={[center,.045,B.z]}><meshStandardMaterial color="#55736f" roughness={.68}/></RoundedBox>
  <RoundedBox name="RoundedCap" args={[width,.025,B.thickness]} radius={.010} smoothness={1} position={[center,B.height-.0125,B.z]}><meshStandardMaterial color="#839b98" roughness={.48} metalness={.35}/></RoundedBox>
  <mesh name="WallSeal" position={[B.minX+.006,.52,B.z]}><boxGeometry args={[.012,1.04,.122]}/><meshStandardMaterial color="#718d86" roughness={.7}/></mesh>
  <mesh name="BenchSeal" position={[B.maxX-.004,.236,B.z]}><boxGeometry args={[.012,.472,.122]}/><meshStandardMaterial color="#718d86" roughness={.7}/></mesh>
  {([-1,1] as const).map(side=><group key={side} position={[.65,.81,B.z+side*.061]} rotation={[0,side===-1?Math.PI:0,0]}>
   <mesh><boxGeometry args={[.85,.17,.004]}/><meshStandardMaterial color={side===-1?'#635d4e':'#285b54'} roughness={.72}/></mesh>
   <Text position={[0,0,.003]} fontSize={.047} color="#f3f4eb" maxWidth={.80}>{side===-1?'SISI LUAR':'SISI PERSIAPAN'}</Text>
  </group>)}
 </group>;
}
function reviewSpawn(side:'dirty'|'clean'){
 if(usePreview.getState().immersive)return;
 window.dispatchEvent(new CustomEvent('phvr-hygiene-qa',{detail:{inspectExit:true}}));
 window.dispatchEvent(new CustomEvent('phvr-hygiene-qa',{detail:{focusExit:true}}));
 // Explicit inspector spawn, not a learner transfer. Resets pending contexts first.
 window.setTimeout(()=>window.dispatchEvent(new CustomEvent('phvr-hygiene-qa',{detail:{pose:side==='dirty'
  ?{position:[.5,1.65,-2.6],target:[1.6,.8,-1]}
  :{position:[.5,1.65,.7],target:[1.6,.8,-1]}}})),500);
}
export function BoundaryReviewControls(){
 const {enabled,immersive}=usePreview();
 if(!import.meta.env.DEV||!isLiveWebglQa()||immersive)return null;
 return <aside className="boundary-review-controls" data-boundary-review="true">
  <strong>PREVIEW BOUNDARY Â· QA ONLY</strong>
  <span>Metode transfer belum disetujui. Rute antar-zona belum dapat digunakan.</span>
  <div><button onClick={()=>{usePreview.setState({enabled:!enabled});reviewSpawn('dirty');}}>{enabled?'Bandingkan tanpa partisi':'Tampilkan partisi'}</button>
  <button onClick={()=>reviewSpawn('dirty')}>Spawn reviewer: sisi luar</button>
  <button onClick={()=>reviewSpawn('clean')}>Spawn reviewer: sisi persiapan</button></div>
  <small>Spawn ini alat inspeksi Owner, bukan aksi peserta, transfer alas kaki, atau bukti resmi.</small>
 </aside>;
}

/** Mount the existing touch controller in this isolated fixture for real touch-input QA. */
export function BoundaryMobileControls(){
 const platform=useAppStore(s=>s.platform);const immersive=usePreview(s=>s.immersive);
 useEffect(()=>{if(import.meta.env.DEV&&isLiveWebglQa())useAppStore.setState({platform:navigator.maxTouchPoints>0?'mobile':'desktop'});},[]);
 if(!import.meta.env.DEV||!isLiveWebglQa()||immersive||platform!=='mobile')return null;
 return <div data-boundary-joystick="true"><VirtualJoystick type="move" position="left"/></div>;
}
