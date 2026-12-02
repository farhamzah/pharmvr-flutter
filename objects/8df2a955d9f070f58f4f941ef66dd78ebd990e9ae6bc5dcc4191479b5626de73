import { useEffect, useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useTransferPreview } from './overbenchTransferStore';
/** Explicitly a small 3D illustration, not real equipment or a validated shoe/SOP asset. */
function Shoe({color}:{color:string}){
 const sole=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-.045,.10);s.bezierCurveTo(-.06,.02,-.065,-.13,0,-.145);s.bezierCurveTo(.065,-.13,.06,.02,.045,.10);s.quadraticCurveTo(0,.135,-.045,.10);const g=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.004,bevelThickness:.004,curveSegments:10});g.rotateX(Math.PI/2);g.translate(0,.024,0);return g;},[]);
 useEffect(()=>()=>sole.dispose(),[sole]);
 return <group><mesh geometry={sole}><meshStandardMaterial color="#273c3c" roughness={.85}/></mesh>
 <mesh position={[0,.053,.025]} scale={[.052,.038,.11]}><sphereGeometry args={[1,16,10]}/><meshStandardMaterial color={color} roughness={.72}/></mesh>
 <mesh position={[0,.073,-.075]} scale={[.043,.055,.05]}><sphereGeometry args={[1,16,10]}/><meshStandardMaterial color={color} roughness={.68}/></mesh>
 <mesh position={[0,.12,-.075]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.025,20]}/><meshStandardMaterial color="#243332" roughness={.9}/></mesh>
 <mesh position={[0,.12,-.075]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.027,.006,6,20]}/><meshStandardMaterial color={color} roughness={.8}/></mesh></group>;
}
function Pair({color}:{color:string}){return <group scale={.60}>{[-.073,.073].map(x=><group key={x} position={[x,0,0]}><Shoe color={color}/></group>)}</group>;}
export function FootwearIllustration({immersive}:{immersive:boolean}){
 const {size}=useThree();const scale=immersive?1:Math.min(1,Math.max(.64,size.width/size.height*1.5));
 const phase=useTransferPreview(s=>s.phase);const outdoor=useRef<THREE.Group>(null),production=useRef<THREE.Group>(null);
 const stored=['OUTDOOR_STORED','PRODUCTION_ON','CONFIRM'].includes(phase),worn=['PRODUCTION_ON','CONFIRM'].includes(phase);
 useFrame((_,dt)=>{const t=1-Math.exp(-5*Math.min(dt,.1));outdoor.current?.position.lerp(new THREE.Vector3(stored?-.25:0,stored?.22:.02,stored?0:.17),t);production.current?.position.lerp(new THREE.Vector3(worn?0:.25,worn?.02:.22,worn?.17:0),t);});
 return <group name="QA_FOOTWEAR_ILLUSTRATION" position={immersive?[2.03,.78,-.45]:[size.width>700&&size.height<500?1.71:2.03,size.width/size.height<.85?1.20:.78,-2.35]} rotation={[0,immersive?Math.PI:0,0]} scale={scale}>
 <RoundedBox args={[.83,.045,.43]} radius={.012} position={[0,-.027,.04]}><meshStandardMaterial color="#203e43" roughness={.8}/></RoundedBox>
 <Text position={[0,.45,0]} fontSize={.043} color="#f4f6ee" outlineWidth={.002} outlineColor="#193d3b">ILUSTRASI 3D · QA</Text>
 {[-.25,.25].map((x,i)=><group key={x} position={[x,0,0]}>
 <mesh position={[0,.2,-.085]}><boxGeometry args={[.21,.29,.018]}/><meshStandardMaterial color="#73928e"/></mesh>
 <mesh position={[0,.195,0]}><boxGeometry args={[.21,.018,.20]}/><meshStandardMaterial color="#9eb3aa"/></mesh>
 {[-.105,.105].map(dx=><mesh key={dx} position={[dx,.20,0]}><boxGeometry args={[.012,.29,.20]}/><meshStandardMaterial color="#79938e"/></mesh>)}
 <Text position={[0,.375,.02]} fontSize={.033} color="#f3f5ee" outlineWidth={.001} outlineColor="#183b3b">{i===0?'LUAR':'PRODUKSI'}</Text></group>)}
 <group ref={outdoor} position={[0,.02,.17]}><Pair color="#9c7651"/></group>
 <group ref={production} position={[.25,.22,0]}><Pair color="#d5e3de"/></group>
 <Text position={[0,.01,.265]} rotation={[-Math.PI/2,0,0]} fontSize={.03} color="#dbe9df">POSISI KAKI · DIAGRAM</Text>
 </group>;
}
