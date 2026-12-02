import {useEffect,useMemo,useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Solid} from './visual/PremiumPrimitives.js';
import {WorldLabel,type Vec3} from './visual/Labels.js';
import type {EngineeringComponent} from './roomContract.js';

const STEEL='#afc1c9',NAVY='#173b55',CYAN='#53dbec';
export function Ribs({count=12,step=.05,size=[.018,.7,.25],at=[0,0,0],color='#b9bfb4',rotation=[0,0,0]}:{count?:number;step?:number;size?:Vec3;at?:Vec3;color?:string;rotation?:Vec3}){
 const g=useMemo(()=>{const parts=Array.from({length:count},(_,i)=>new THREE.BoxGeometry(...size).translate((i-(count-1)/2)*step,0,0));const merged=mergeGeometries(parts)!;parts.forEach(p=>p.dispose());return merged;},[count,step,...size]);useEffect(()=>()=>g.dispose(),[g]);return <mesh geometry={g} position={at} rotation={rotation} castShadow><meshStandardMaterial color={color} metalness={.48} roughness={.4}/></mesh>;
}
export function Pipe({points,radius=.07,color=STEEL}:{points:Vec3[];radius?:number;color?:string}){const geometry=useMemo(()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),Math.max(12,points.length*8),radius,10,false),[JSON.stringify(points),radius]);useEffect(()=>()=>geometry.dispose(),[geometry]);return <mesh geometry={geometry} castShadow><meshStandardMaterial color={color} metalness={.82} roughness={.24}/></mesh>;}
function Cylinder({at,r1,r2,h,color=STEEL,rotation=[0,0,0],metalness=.85}:{at:Vec3;r1:number;r2?:number;h:number;color?:string;rotation?:Vec3;metalness?:number}){return <mesh position={at} rotation={rotation} castShadow receiveShadow><cylinderGeometry args={[r1,r2??r1,h,28]}/><meshStandardMaterial color={color} metalness={metalness} roughness={.26}/></mesh>;}
function Gauge({at,good=false}:{at:Vec3;good?:boolean}){return <group position={at}><Cylinder at={[0,0,0]} r1={.105} h={.055} rotation={[Math.PI/2,0,0]}/><mesh position={[0,0,.031]}><circleGeometry args={[.087,32]}/><meshStandardMaterial color="#f1f3e9" roughness={.6}/></mesh><Solid at={[good?.025:-.025,.028,.041]} size={[.006,.09,.008]} color="#243c46" rotation={[0,0,good?-.5:.5]}/><WorldLabel lines={['bar']} at={[0,-.046,.043]} width={.09} height={.026} bg="transparent" color="#243c46" align="center"/></group>;}
function Fan({at,scale=1,running=false}:{at:Vec3;scale?:number;running?:boolean}){const rotor=useRef<THREE.Group>(null);useFrame((_,d)=>{if(rotor.current&&running)rotor.current.rotation.z-=d*1.5;});return <group position={at} scale={scale}><mesh><torusGeometry args={[.31,.027,8,32]}/><meshStandardMaterial color={STEEL} metalness={.8}/></mesh><group ref={rotor}>{Array.from({length:6},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/3]}><Solid at={[.13,0,0]} size={[.23,.09,.065]} color="#316d8b" rotation={[0,.4,.4]} radius={.035}/></group>)}<Cylinder at={[0,0,.01]} r1={.09} h={.1} color="#a5b5bf" rotation={[Math.PI/2,0,0]}/></group></group>;}

/** Detailed authored demonstration assembly, not a process or maintenance instruction. */
export function AHUModel({cutaway=true,exploded=false,focus=null,running=false}:{cutaway?:boolean;exploded?:boolean;focus?:EngineeringComponent|null;running?:boolean}){
 return <group name="AHU-01-Cutaway-Demonstration">
  <Solid at={[0,.12,0]} size={[2.18,.18,1.02]} color={NAVY} radius={.035}/>
  {[-.9,.9].flatMap(x=>[-.36,.36].map(z=><Solid key={x+':'+z} at={[x,.23,z]} size={[.09,.32,.09]} color={STEEL} metalness={.85}/>))}
  <Solid at={[0,.89,-.44]} size={[2.08,1.25,.09]} color="#d5dfdf" radius={.02}/>
  <Solid at={[0,.28,0]} size={[2.08,.07,.94]} color={STEEL} metalness={.8}/>
  <Solid at={[0,1.51,0]} size={[2.08,.07,.94]} color="#dce3e0" metalness={.5}/>
  {[-1,1].map(side=><group key={side}><Solid at={[side*1.04,.89,0]} size={[.07,1.3,.96]} color="#d9e2df" metalness={.55}/><Solid at={[side*.98,.89,.46]} size={[.04,1.22,.025]} color={STEEL} metalness={.9}/></group>)}
  <group position={[exploded?-.18:0,0,exploded?.42:0]}>
   <Solid at={[-.65,.89,.04]} size={[.055,1.11,.77]} color={focus==='filter'?'#e7b05c':'#8d9185'} metalness={.5}/>
   <Ribs count={16} step={.038} size={[.016,1.02,.64]} at={[-.64,.89,.03]} rotation={[0,0,Math.PI/2]} color={focus==='filter'?'#e9b76b':'#cbbf9e'}/>
   <WorldLabel lines={['FILTER']} at={[-.65,1.23,.42]} width={.46} height={.105} bg={focus==='filter'?'#a96c31':NAVY} align="center"/>
  </group>
  <Ribs count={12} step={.052} size={[.016,1.04,.7]} at={[-.09,.89,.03]} color="#9e6e4d"/>
  <Fan at={[.57,.91,.27]} running={running}/>
  {[-.25,.2].map(x=><Pipe key={x} points={[[x,.37,-.32],[x,.53,-.32],[x,1.3,-.32],[x,1.4,-.15]]} radius={.018} color="#a57e5d"/>)}
  <group position={[0,0,cutaway?.015:exploded?.55:0]}>
   <mesh position={[0,.9,.49]}><planeGeometry args={[2.02,1.18]}/><meshPhysicalMaterial color={cutaway?'#91cad7':'#d6e0de'} transparent opacity={cutaway?.11:.97} roughness={.16} metalness={.18} side={THREE.DoubleSide}/></mesh>
   {[-.31,.3].map(x=><Solid key={x} at={[x,.9,.51]} size={[.035,1.2,.035]} color={STEEL} metalness={.85}/>)}
  </group>
  <Pipe points={[[.65,1.54,0],[.65,1.85,0],[.84,2.02,0],[1.2,2.02,0]]} radius={.17}/>
  <Cylinder at={[1.16,2.02,0]} r1={.205} h={.045} rotation={[0,0,Math.PI/2]}/>
  <Gauge at={[.9,1.3,.55]} good={running}/>
  <Solid at={[-.95,1.58,.08]} size={[.12,.13,.12]} color={focus==='sensor'?'#dca756':'#1e719a'}/>
 </group>;
}

export function CompressorModel(){return <group name="Compressed-Air-Receiver-Demonstration">
 <Cylinder at={[0,.56,0]} r1={.33} h={1.45} rotation={[0,0,Math.PI/2]} color="#267391" metalness={.65}/>
 {[-.72,.72].map(x=><mesh key={x} position={[x,.56,0]} scale={[.14,.33,.33]}><sphereGeometry args={[1,20,12]}/><meshStandardMaterial color="#267391" metalness={.65} roughness={.27}/></mesh>)}
 {[-.53,.53].map(x=><Solid key={x} at={[x,.19,0]} size={[.17,.34,.45]} color={NAVY} metalness={.75}/>)}
 <Solid at={[0,.94,0]} size={[1.18,.1,.6]} color={STEEL} metalness={.85}/>
 <Cylinder at={[-.27,1.18,0]} r1={.22} h={.5} color="#37536a" rotation={[0,0,Math.PI/2]}/>
 <Ribs count={8} step={.06} size={[.025,.46,.46]} at={[-.28,1.18,0]} color="#385a70"/>
 <Solid at={[.35,1.16,0]} size={[.38,.36,.43]} color={STEEL} metalness={.85}/>
 <Ribs count={6} step={.055} size={[.017,.42,.47]} at={[.35,1.2,0]} color="#9aabb3"/>
 <Gauge at={[.42,.79,.32]} good/>
 <Pipe points={[[.53,1.28,0],[.76,1.41,0],[.88,1.31,0],[.88,.85,0],[.7,.65,0]]} radius={.024}/>
 <Solid at={[-.3,.52,.328]} size={[.54,.21,.015]} color="#e1eced" radius={.01}/><WorldLabel lines={['AIR-01']} at={[-.3,.52,.339]} width={.46} height={.13} bg="transparent" color={NAVY} align="center"/>
 </group>;}

export function FBDModel({exploded=false,ready=false,focus=null}:{exploded?:boolean;ready?:boolean;focus?:EngineeringComponent|null}){
 const profile=useMemo(()=>[new THREE.Vector2(.2,0),new THREE.Vector2(.29,.12),new THREE.Vector2(.38,.38),new THREE.Vector2(.4,.58),new THREE.Vector2(.42,.66),new THREE.Vector2(.42,1.15),new THREE.Vector2(.37,1.3),new THREE.Vector2(.37,1.5)],[]);
 return <group name="FBD-01-Technical-Demonstration">
  <Solid at={[0,.08,0]} size={[1.25,.12,1.05]} color={NAVY} metalness={.7} radius={.09}/>
  {[-.45,.45].map(x=><Solid key={x} at={[x,.6,.18]} size={[.07,1.09,.08]} color={STEEL} metalness={.9}/>)}
  <mesh position={[0,.15,0]} castShadow><latheGeometry args={[profile,40]}/><meshPhysicalMaterial color="#bac8cd" metalness={.9} roughness={.23} clearcoat={.2}/></mesh>
  {[.78,1.31,1.64].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.425,.025,8,40]}/><meshStandardMaterial color="#d3e1e3" metalness={.9} roughness={.18}/></mesh>)}
  {[-1,1].map(side=><Solid key={side} at={[side*.43,1.0,.02]} size={[.08,.18,.07]} color="#91a5af" metalness={.92}/>)}
  <group position={[0,exploded?.28:0,0]}><Cylinder at={[0,1.71,0]} r1={.44} h={.15}/><Cylinder at={[0,1.9,0]} r1={.17} h={.25}/><Ribs count={7} step={.09} size={[.035,.25,.54]} at={[0,1.75,0]} color={focus==='filter'?'#d7b17b':'#aebbb8'}/></group>
  <Pipe points={[[0,2.02,0],[0,2.14,0],[.28,2.25,0],[.7,2.25,0]]} radius={.115}/>
  <Pipe points={[[0,.24,0],[0,.2,.26],[.2,.2,.51],[.66,.2,.51]]} radius={.09}/>
  <Cylinder at={[0,.91,.411]} r1={.096} h={.045} rotation={[Math.PI/2,0,0]}/><mesh position={[0,.91,.436]}><circleGeometry args={[.072,20]}/><meshStandardMaterial color="#4b95a6" metalness={.3} roughness={.12}/></mesh>
  <Solid at={[-.77,1.04,0]} size={[.31,.56,.21]} color="#496476" metalness={.8}/><WorldLabel lines={['FBD-01',ready?'TECH READY':'AIRFLOW LOW']} at={[-.77,1.1,.114]} width={.27} height={.24} bg={ready?'#256659':'#8b5a32'} align="center"/>
  <Solid at={[-.77,.55,0]} size={[.045,.7,.045]} color={STEEL} metalness={.9}/>
 </group>;
}
