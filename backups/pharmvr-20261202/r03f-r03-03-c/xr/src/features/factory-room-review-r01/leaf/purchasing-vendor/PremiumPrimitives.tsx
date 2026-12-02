import {useEffect,useMemo} from 'react';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type {Vec3} from './WorldUI.js';

export function Solid({at=[0,0,0],size,color='#edf0ec',radius=.035,metalness=.12,roughness=.32,emissive,rotation,clearcoat=.18}:{at?:Vec3;size:Vec3;color?:string;radius?:number;metalness?:number;roughness?:number;emissive?:string;rotation?:Vec3;clearcoat?:number}){
  return <RoundedBox position={at} rotation={rotation} args={size} radius={Math.min(radius,...size.map(v=>v*.45))} smoothness={1} castShadow={size[0]*size[1]*size[2]>.10} receiveShadow>
    <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} envMapIntensity={.65} emissive={emissive??'#000000'} emissiveIntensity={emissive?1.8:0}/>
  </RoundedBox>;
}

export function rectangle(w:number,h:number,r:number){
  const s=new THREE.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
}
export function Plate({at,size,radius=.18,color='#e2e8e3',metalness=.2,roughness=.3}:{at:Vec3;size:Vec3;radius?:number;color?:string;metalness?:number;roughness?:number}){
  const geometry=useMemo(()=>{const g=new THREE.ExtrudeGeometry(rectangle(size[0],size[2],radius),{depth:size[1],steps:1,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:12});g.translate(0,0,-size[1]/2);g.rotateX(-Math.PI/2);return g;},[size[0],size[1],size[2],radius]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh position={at} geometry={geometry} castShadow receiveShadow><meshStandardMaterial color={color} metalness={metalness} roughness={roughness} envMapIntensity={.65}/></mesh>;
}
export function Coffer({at,size,inset=.24,thickness=.17}:{at:Vec3;size:[number,number];inset?:number;thickness?:number}){
  const geometry=useMemo(()=>{const s=rectangle(size[0],size[1],.65),hole=rectangle(size[0]-inset*2,size[1]-inset*2,.65-inset);s.holes.push(new THREE.Path(hole.getPoints(12)));const g=new THREE.ExtrudeGeometry(s,{depth:thickness,steps:1,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:12});g.translate(0,0,-thickness/2);g.rotateX(-Math.PI/2);return g;},[size[0],size[1],inset,thickness]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh position={at} geometry={geometry} receiveShadow><meshStandardMaterial color="#edf0e7" roughness={.43} metalness={.14}/></mesh>;
}
export function CeilingRing({at,size,inset=.055,color='#f3f6f0',radius=.6}:{at:Vec3;size:[number,number];inset?:number;color?:string;radius?:number}){
  const geometry=useMemo(()=>{const s=rectangle(size[0],size[1],radius),hole=rectangle(size[0]-inset*2,size[1]-inset*2,Math.max(.01,radius-inset));s.holes.push(new THREE.Path(hole.getPoints(10)));return new THREE.ShapeGeometry(s,14);},[size[0],size[1],inset,radius]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh position={at} rotation={[Math.PI/2,0,0]} geometry={geometry}><meshBasicMaterial color={color} toneMapped={false} side={THREE.DoubleSide}/></mesh>;
}
export function ScreenFrame({at,size,children}:{at:Vec3;size:[number,number];children?:React.ReactNode}){
  return <group position={at}>
    <Solid size={[size[0]+.13,size[1]+.13,.105]} color="#88999f" metalness={.82} roughness={.24} radius={.055}/>
    <Solid at={[0,0,.057]} size={[size[0]+.075,size[1]+.075,.045]} color="#070e18" metalness={.3} radius={.036}/>
    <Solid at={[0,0,.086]} size={[size[0],size[1],.012]} color="#102433" radius={.018} roughness={.2}/>
    <mesh position={[0,-size[1]/2-.028,.086]}><circleGeometry args={[.009,12]}/><meshBasicMaterial color="#50dcc8" toneMapped={false}/></mesh>
    {children}
  </group>;
}
export function Canister({at=[0,0,0],scale=1}:{at?:Vec3;scale?:number}){
  const geometry=useMemo(()=>{const parts=[new THREE.CylinderGeometry(.087,.087,.28,20).translate(0,.15,0),new THREE.CylinderGeometry(.096,.096,.017,20).translate(0,.017,0),new THREE.CylinderGeometry(.096,.096,.017,20).translate(0,.29,0),new THREE.BoxGeometry(.08,.025,.026).translate(0,.312,0)];const g=mergeGeometries(parts)!;parts.forEach(p=>p.dispose());return g;},[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh position={at} scale={scale} geometry={geometry}><meshStandardMaterial color="#b9c4c8" metalness={.87} roughness={.24} envMapIntensity={.85}/></mesh>;
}
export function Plant({at=[0,0,0],scale=1}:{at?:Vec3;scale?:number}){
  const foliage=useMemo(()=>{const parts=[];for(let i=0;i<9;i++){const a=i*2.4,h=.38+(i%3)*.09,g=new THREE.SphereGeometry(1,10,6);g.scale(.1,.23,.037);g.rotateY(a);g.rotateZ(.32);g.translate(Math.sin(a)*.10,h+.12,Math.cos(a)*.10);const color=new THREE.Color(i%2?'#4a773b':'#6b9349'),colors=new Float32Array(g.getAttribute('position').count*3);for(let j=0;j<colors.length;j+=3){colors[j]=color.r;colors[j+1]=color.g;colors[j+2]=color.b;}g.setAttribute('color',new THREE.BufferAttribute(colors,3));parts.push(g);}const g=mergeGeometries(parts)!;parts.forEach(p=>p.dispose());return g;},[]);
  useEffect(()=>()=>foliage.dispose(),[foliage]);
  return <group position={at} scale={scale}>
    <mesh position={[0,.12,0]} castShadow><cylinderGeometry args={[.15,.115,.24,28]}/><meshPhysicalMaterial color="#e5e8e1" roughness={.32} metalness={.12} clearcoat={.25}/></mesh>
    <mesh position={[0,.243,0]}><cylinderGeometry args={[.14,.14,.012,24]}/><meshStandardMaterial color="#323b2c" roughness={1}/></mesh>
    <mesh geometry={foliage}><meshStandardMaterial vertexColors roughness={.62}/></mesh>
    <mesh position={[0,.37,0]}><cylinderGeometry args={[.009,.018,.33,7]}/><meshStandardMaterial color="#365f35" roughness={.8}/></mesh>
  </group>;
}
export function Chair({at=[0,0,0],rotation=[0,0,0],scale=1}:{at?:Vec3;rotation?:Vec3;scale?:number}){
  return <group position={at} rotation={rotation} scale={scale}>
    <Solid at={[0,.44,0]} size={[.56,.13,.53]} color="#dce4e4" radius={.07} metalness={.03} roughness={.65}/>
    <Solid at={[0,.83,-.22]} size={[.54,.69,.13]} color="#d6dfe0" radius={.07} metalness={.02} roughness={.68} rotation={[-.08,0,0]}/>
    {[.65,.79,.93,1.07].map(y=><Solid key={y} at={[0,y,-.146]} size={[.43,.008,.004]} color="#9caaad" radius={.001} roughness={.7}/>)}
    {[-1,1].map(side=><group key={side}><Solid at={[side*.3,.66,.04]} size={[.045,.045,.38]} color="#667b86" metalness={.8}/><Solid at={[side*.3,.55,.1]} size={[.025,.19,.025]} color="#9eaeb3" metalness={.9}/></group>)}
    <mesh position={[0,.24,0]}><cylinderGeometry args={[.035,.045,.34,16]}/><meshStandardMaterial color="#b7c0c3" metalness={.9} roughness={.2}/></mesh>
    {Array.from({length:5},(_,i)=><group key={i} rotation={[0,i*Math.PI*2/5,0]}><Solid at={[0,.075,.16]} size={[.035,.035,.35]} color="#a3b1b6" metalness={.85} radius={.015}/><mesh position={[0,.045,.3]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.04,.04,.055,12]}/><meshStandardMaterial color="#1a2731"/></mesh></group>)}
  </group>;
}
