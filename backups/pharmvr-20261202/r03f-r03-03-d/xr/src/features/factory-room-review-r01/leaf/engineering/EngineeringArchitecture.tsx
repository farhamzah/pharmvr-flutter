import {useEffect,useRef,type MutableRefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {MeshReflectorMaterial} from '@react-three/drei';
import * as THREE from 'three';
import {Solid,Plant} from './visual/PremiumPrimitives.js';
import {WorldLabel,Box} from './visual/Labels.js';
import {PharmVRLogo} from './visual/PremiumBrand.js';
import {Ribs,Pipe} from './EngineeringModels.js';

export function EngineeringArchitecture({door,compact=false,assetsBase=''}:{door:MutableRefObject<number>;compact?:boolean;assetsBase?:string}){
 const leaves=useRef<THREE.Group>(null),{gl}=useThree(),frames=useRef(0);
 useEffect(()=>()=>{gl.shadowMap.autoUpdate=true;},[gl]);
 useFrame(()=>{if(frames.current++===3){gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;}if(leaves.current)leaves.current.children.forEach((v,i)=>v.position.x=(i===0?-1:1)*(.56+door.current*1.17));});
 return <group name="Engineering-Premium-Architecture">
  <directionalLight position={[-3,6,4]} color="#fff1df" intensity={1.6} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-.00015} shadow-normalBias={.03}/>
  <pointLight position={[-.6,3.3,-.4]} intensity={20} distance={13} color="#e6f5ff" decay={2}/>
  <Box at={[0,-.14,0]} size={[11.1,.28,11.3]} color="#a6b6bc"/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.007,0]} receiveShadow><planeGeometry args={[10.9,11.1]}/>{!compact?<MeshReflectorMaterial resolution={128} blur={[70,25]} mixBlur={.85} mixStrength={1.1} mirror={.22} color="#b5c1c6" roughness={.27} metalness={.28}/>:<meshStandardMaterial color="#b5c1c6" roughness={.3} metalness={.3}/>}</mesh>
  {[-4.6,-2.3,0,2.3,4.6].map(x=><Box key={x} at={[x,.012,0]} size={[.008,.002,11.1]} color="#d9dfdd"/>)}
  {[-4.3,-1.8,.7,3.2].map(z=><Box key={z} at={[0,.012,z]} size={[10.9,.002,.008]} color="#d9dfdd"/>)}
  <Box at={[0,3.96,0]} size={[11.1,.18,11.5]} color="#eeeae1" roughness={.65}/>
  <Ribs count={23} step={.31} size={[.075,.13,9.4]} at={[-.5,3.82,-.3]} color="#7e6b57"/>
  {[-1,1].map(side=><group key={side}>
   <Solid at={[side*5.13,3.72,0]} size={[.8,.26,11.2]} color="#f2eee5" radius={.09}/><Box at={[side*4.7,3.78,0]} size={[.035,.038,10.7]} color="#ffe5ba"/>
   <Box at={[side*5.5,1.9,0]} size={[.15,3.8,11.15]} color="#e1e6e3" roughness={.48}/><Solid at={[side*5.35,.24,0]} size={[.08,.4,11]} color="#849aa5" metalness={.8}/>
   <Box at={[side*5.3,.06,0]} size={[.018,.028,10.9]} color="#f9dcab"/>
   {[-4,-1.5,1,3.5].map(z=><group key={z} position={[side*5.08,3.57,z]} rotation={[Math.PI/2,0,0]}><mesh><ringGeometry args={[.065,.095,20]}/><meshStandardMaterial color="#87979b" metalness={.85}/></mesh><mesh position={[0,0,.003]}><circleGeometry args={[.065,20]}/><meshBasicMaterial color="#fff3d9"/></mesh></group>)}
   <Solid at={[side*1.2,1.37,5.5]} size={[.14,2.74,.24]} color="#91a9b8" metalness={.8}/><Box at={[side*3.34,1.9,5.5]} size={[4.27,3.8,.14]} color="#dce4e3"/><Box at={[side*1.18,1.33,6.34]} size={[.16,2.66,1.69]} color="#dce8e9"/>
  </group>)}
  <Box at={[0,1.9,-5.5]} size={[11.1,3.8,.16]} color="#ede9df" roughness={.6}/>
  {[-1,1].map(side=><group key={side}><Solid at={[side*4.83,2.0,-5.32]} size={[1.05,3.6,.25]} color="#153e59" metalness={.5} radius={.15}/><Box at={[side*4.24,2.03,-5.12]} size={[.025,3.16,.028]} color="#8cecf5"/></group>)}
  <group position={[-.4,3.53,-.6]} scale={.84}>
   <mesh rotation={[Math.PI/2,0,0]} scale={[1.5,1,1]}><torusGeometry args={[1.8,.16,12,80]}/><meshStandardMaterial color="#0b3552" metalness={.78} roughness={.23}/></mesh>
   <mesh position={[0,-.14,0]} rotation={[Math.PI/2,0,0]} scale={[1.5,1,1]}><torusGeometry args={[1.8,.035,8,80]}/><meshBasicMaterial color="#e1faff" toneMapped={false}/></mesh>
   <mesh position={[0,.07,0]} rotation={[Math.PI/2,0,0]} scale={[1.5,1,1]}><torusGeometry args={[1.8,.018,6,80]}/><meshBasicMaterial color="#4cc9e9" toneMapped={false}/></mesh>
   <group rotation={[Math.PI/2,0,0]}><PharmVRLogo at={[-.75,0,.02]} size={.5} assetsBase={assetsBase}/><WorldLabel lines={['PharmVR']} at={[.45,0,.02]} width={1.85} height={.42} align="center" bg="transparent"/></group>
  </group>
  <Solid at={[0,3.56,-5.0]} size={[8.5,.58,.25]} color="#11344e" radius={.17} metalness={.55}/>
  <WorldLabel lines={['ENGINEERING & UTILITIES']} width={7.8} height={.32} at={[0,3.66,-4.86]} bg="transparent" align="center"/>
  <WorldLabel lines={['Pemeliharaan · Keandalan mesin · Utilitas pabrik farmasi']} width={6.8} height={.15} at={[0,3.40,-4.86]} bg="transparent" align="center" color="#bad8e1"/>
  <group position={[-5.28,2.05,.9]} rotation={[0,Math.PI/2,0]}><Solid size={[2.5,2.3,.13]} color="#133b57" radius={.1}/><WorldLabel lines={['ENGINEERING','Pemeliharaan mesin','Utilitas & keandalan','Kalibrasi & verifikasi','Keselamatan · LOTO','Komunikasi dampak PPIC']} at={[0,0,.075]} width={2.22} height={1.85} bg="transparent"/></group>
  <Plant at={[-4.8,.1,-4.63]} scale={1.65}/><Plant at={[-5.0,.1,2.62]} scale={1.7}/>
  <Box at={[0,-.09,6.3]} size={[2.32,.18,1.7]} color="#bacacf"/><Solid at={[0,2.83,5.5]} size={[2.62,.18,.25]} color="#8ba4b3" metalness={.8}/>
  <WorldLabel lines={['FACTORY LOBBY · PINTU 07']} width={2.2} height={.25} at={[0,3.10,5.39]} bg="#133a57" align="center"/>
  <group ref={leaves}>{[-1,1].map(side=><group key={side} position={[side*.56,0,5.5]}><Solid at={[0,1.32,0]} size={[1.1,2.64,.07]} color="#7f9dad" metalness={.8}/><mesh position={[0,1.72,-.042]}><planeGeometry args={[.91,1.5]}/><meshPhysicalMaterial transparent opacity={.25} color="#82bdc9" roughness={.1} metalness={.2} side={THREE.DoubleSide}/></mesh><Solid at={[-side*.35,1.0,-.08]} size={[.035,.36,.06]} color="#d0dade" metalness={.9}/></group>)}</group>
 </group>;
}

export function UtilityBayShell(){return <group name="Protected-Utility-Demonstration-Bay">
 <Solid at={[4.22,.07,-1.3]} size={[2.47,.1,6.6]} color="#9baeb8" metalness={.55}/>
 <mesh position={[2.98,1.84,-1.3]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[6.6,3.5]}/><meshPhysicalMaterial color="#9bc3cc" transparent opacity={.1} roughness={.08} metalness={.18} side={THREE.DoubleSide}/></mesh>
 {[-4.6,-2.4,-.2,2].map(z=><Solid key={z} at={[2.975,1.83,z]} size={[.045,3.5,.055]} color="#7593a6" metalness={.88}/>)}
 {[.15,3.53].map(y=><Solid key={y} at={[2.98,y,-1.3]} size={[.05,.055,6.65]} color="#b7c7cb" metalness={.88}/>)}
 <Solid at={[3.13,.025,-1.3]} size={[.035,.012,6.5]} color="#e6c54f"/><Solid at={[4.23,.025,2.0]} size={[2.24,.012,.035]} color="#e6c54f"/>
 <group position={[2.9,3.18,-1.5]} rotation={[0,-Math.PI/2,0]}><Solid size={[4.8,.4,.14]} color="#185574" radius={.09}/><WorldLabel lines={['GALERI AHU · HVAC · UDARA BERTEKANAN']} width={4.5} height={.22} at={[0,0,.08]} bg="transparent" align="center"/></group>
 <Pipe points={[[4.65,2.6,-4.5],[4.65,2.83,-4.15],[4.65,2.83,1.5]]} radius={.2}/><Pipe points={[[4.25,1.45,.1],[4.6,1.7,.1],[4.6,2.45,.1],[4.75,2.75,.1]]} radius={.045} color="#65a2b8"/>
 {[-3.8,-1.3,1].map(z=><Solid key={z} at={[4.65,2.99,z]} size={[.035,.52,.035]} color="#8499a3" metalness={.85}/>)}
 </group>;}
