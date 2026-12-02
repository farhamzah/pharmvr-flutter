import {useRef,useState} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Blocks,CanvasSign} from '../../components/lobby/AtriumPrimitives';
import type {Portal} from '../../components/lobby/factory/factoryLayout';
import ConnectionShell from './ConnectionShell';
import {rdEntryZ,rdInnerV} from './rdConnection';
import {segments,rooms} from './layout';

/** Only the approached doorway's actual lightweight room meshes; no equipment/avatar fetch. */
export default function RdReceptionContinuation({portal}:{portal:Portal}){
 const {camera}=useThree(),head=useRef(new THREE.Vector3()),[near,setNear]=useState(false),prior=useRef(false);
 useFrame(()=>{camera.getWorldPosition(head.current);const show=Math.hypot(head.current.x-portal.x,head.current.z-portal.z)<5.1;if(show!==prior.current){prior.current=show;setNear(show);}});
 if(!near)return null;
 return <group name="RD-Factory-Reception-Continuation" position={[0,0,rdInnerV-rdEntryZ]}>
  <ConnectionShell door={false} phase={()=>1} canActivate={()=>false} onActivate={()=>{}}/>
  <mesh position={[0,0,2.4]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[4,7.2]}/><meshStandardMaterial color="#9db8c6" roughness={.35}/></mesh>
  <CanvasSign text="01 / FORMULATION DESIGN" width={2.7} height={.26} position={[0,3.15,2.5]} bg="#143b50"/>
  {segments.filter(s=>s.glass&&s.z>=-4&&s.z<=6).map((s,i)=><group key={i}>
   <mesh position={[s.x,1.98,s.z]}><boxGeometry args={[s.w,3.35,s.d*.3]}/><meshPhysicalMaterial color="#b4d5e1" transparent opacity={.18} metalness={.04} roughness={.13} depthWrite={false}/></mesh>
   <Blocks items={[{p:[s.x,.14,s.z],s:[s.w,.28,s.d]},{p:[s.x,1.27,s.z],s:[s.w,.17,s.d*.5]},{p:[s.x,3.79,s.z],s:[s.w,.20,s.d+.035]}]} color="#78939f" metalness={.5} roughness={.34}/>
  </group>)}
  {rooms.filter(r=>r.z===1).map(r=><group key={r.id}>
   <Blocks items={[{p:[r.x,.91,0],s:[r.admin?3.8:4.8,.09,1.25]},{p:[r.x-1.5,.45,0],s:[.1,.9,1.04]},{p:[r.x+1.5,.45,0],s:[.1,.9,1.04]}]} color={r.admin?'#9b7b56':'#c1cdd0'} metalness={r.admin?.1:.75} roughness={.29}/>
   <CanvasSign text={r.n+' / '+r.name} width={3.22} height={.18} position={[r.x,2.52,-3.58]} bg="#143b50"/>
  </group>)}
 </group>;
}
