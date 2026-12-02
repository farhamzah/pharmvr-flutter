import {qaInteractionAllowed} from './hostBoundary';
import {useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBox,useTexture} from '@react-three/drei';
import {WorldLabel} from '../factory-room-review-r01/leaf/ppic/WorldUI';
import {Plate,CeilingRing,Plant} from '../factory-room-review-r01/leaf/ppic/PremiumPrimitives';
import JourneyTouchTarget from '../../components/navigation/PremiumTouchTarget';
import {doors,frames,segments,rooms,occupied,tickDoor,type Door} from './layout';
import {useQa} from './state';
export function Box({p,s,c='#e5e9e8',metal=.12,rough=.55}:{p:[number,number,number];s:[number,number,number];c?:string;metal?:number;rough?:number}){return <mesh position={p} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} metalness={metal} roughness={rough}/></mesh>;}
export function Label({lines,at,w=3,h=.45,color='#eaf8fc',bg='#0c2c43'}:{lines:string[];at:[number,number,number];w?:number;h?:number;color?:string;bg?:string}){return <WorldLabel lines={lines} at={at} width={w} height={h} color={color} bg={bg} align="center"/>;}
export function Brand({at=[0,0,0],scale=1}:{at?:[number,number,number];scale?:number}){
 const texture=useTexture('/assets/logo.png');return <group position={at} scale={scale}>
  <mesh position={[-1.22,0,.02]}><planeGeometry args={[.68,.68]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
  <Label at={[.4,0,.025]} lines={['PharmVR']} w={2.3} h={.55} bg="transparent"/>
 </group>;
}
export function DoorView({door:d}:{door:Door}){
 const {camera,gl}=useThree(),left=useRef<THREE.Group>(null),right=useRef<THREE.Group>(null),head=useMemo(()=>new THREE.Vector3(),[]);
 const toggle=()=>{if(!qaInteractionAllowed()||useQa.getState().paused)return;const f=frames[d.id];(gl.xr.isPresenting?gl.xr.getCamera():camera).getWorldPosition(head);if(occupied(d,head)&&f.target)return;f.target=!f.target;f.clear=0;window.dispatchEvent(new CustomEvent('qa-audio',{detail:'door'}));};
 useFrame((_,delta)=>{const f=frames[d.id];(gl.xr.isPresenting?gl.xr.getCamera():camera).getWorldPosition(head);if(qaInteractionAllowed()&&!useQa.getState().paused)tickDoor(f,occupied(d,head),delta);else f.clear=0;
  if(left.current)left.current.position.x=-d.width/4-f.progress*(d.width/2+.05);if(right.current)right.current.position.x=d.width/4+f.progress*(d.width/2+.05);
 });
 const near=()=>{(gl.xr.isPresenting?gl.xr.getCamera():camera).getWorldPosition(head);return qaInteractionAllowed()&&!useQa.getState().paused&&Math.hypot(head.x-d.x,head.z-d.z)<3&&!useQa.getState().activePanel;};
 return <group position={[d.x,0,d.z]} rotation={[0,d.vertical?Math.PI/2:0,0]} name={'QA-door-'+d.id}>
  <Box p={[0,3.18,0]} s={[d.width+.28,.25,.23]} c="#153449" metal={.5}/>
  <Label at={[0,3.18,.13]} lines={[d.label.toUpperCase()]} w={d.width+.15} h={.16}/>
  <group rotation={[0,Math.PI,0]}><Label at={[0,3.18,.13]} lines={[d.label.toUpperCase()]} w={d.width+.15} h={.16}/></group>
  {[-1,1].map(side=><Box key={side} p={[side*(d.width/2+.06),1.51,0]} s={[.10,3.1,.18]} c="#69818b" metal={.75}/>)}
  <JourneyTouchTarget id={'qa-door-'+d.id} label={'Buka / tutup '+d.label} onSelect={toggle} canActivate={near}>
   {[-1,1].map(side=><group key={side} ref={side<0?left:right} position={[side*d.width/4,0,0]}>
    <mesh position={[0,1.52,0]}><boxGeometry args={[d.width/2-.025,2.95,.045]}/><meshPhysicalMaterial color="#b2d2dd" transparent opacity={.23} metalness={.06} roughness={.18} depthWrite={false}/></mesh>
    {[-1,1].map(edge=><Box key={edge} p={[edge*(d.width/4-.02),1.5,0]} s={[.035,2.98,.055]} c="#718991" metal={.8}/>)}
    <Box p={[0,.08,0]} s={[d.width/2-.02,.12,.055]} c="#6f838b" metal={.75}/><Box p={[0,2.99,0]} s={[d.width/2-.02,.06,.055]} c="#6f838b" metal={.75}/>
    <Box p={[0,1.05,0]} s={[d.width/2-.02,.18,.06]} c="#36657a" rough={.4}/>
    <Box p={[-side*(d.width/4-.1),1.45,.07]} s={[.025,.48,.035]} c="#c5cfd1" metal={.9}/>
   </group>)}
  </JourneyTouchTarget>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.015,0]}><planeGeometry args={[d.width+.25,.18]}/><meshStandardMaterial color="#b7c3c6" metalness={.7} roughness={.4}/></mesh>
 </group>;
}
function Floor(){
 const normal=useMemo(()=>{const size=128,data=new Uint8Array(size*size*4);let seed=17;for(let i=0;i<size*size;i++){seed=(seed*1664525+1013904223)>>>0;const n=(seed%7)-3;data.set([128+n,128-n,255,255],i*4);}const t=new THREE.DataTexture(data,size,size);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(30,30);t.needsUpdate=true;return t;},[]);
 return <><mesh rotation={[-Math.PI/2,0,0]} receiveShadow position={[0,-.005,.5]}><planeGeometry args={[27,26]}/><meshStandardMaterial color="#c5cccd" roughness={.8} metalness={.025} normalMap={normal} normalScale={new THREE.Vector2(.08,.08)} envMapIntensity={.13}/></mesh>
  {Array.from({length:14},(_,i)=>-13+i*2).map(x=><Box key={'x'+x} p={[x,.002,.5]} s={[.008,.002,26]} c="#aab5b7" rough={1}/>)}
  {Array.from({length:13},(_,i)=>-12+i*2).map(z=><Box key={'z'+z} p={[0,.002,z]} s={[27,.002,.008]} c="#aab5b7" rough={1}/>)}
  <Box p={[4.75,.008,5.6]} s={[1.65,.012,15.4]} c="#b4c4ca" rough={.8}/><Box p={[0,.009,-2]} s={[26,.012,2.2]} c="#b4c4ca" rough={.8}/>
  {[-1,1].map(side=><Box key={side} p={[4.75+side*.9,.02,6]} s={[.025,.012,14]} c="#40a4b0"/>)}
 </>;
}
function Wall({x,z,w,d,glass}:{x:number;z:number;w:number;d:number;glass?:boolean}){
 return <group><Box p={[x,.18,z]} s={[w,.36,d]} c="#bec9cd"/>
  {glass?<><mesh position={[x,1.67,z]}><boxGeometry args={[w,2.65,d*.27]}/><meshPhysicalMaterial color="#cee3eb" transparent opacity={.19} roughness={.13} metalness={.08} depthWrite={false}/></mesh>
   <Box p={[x,1.12,z]} s={[w,.16,d*.4]} c="#88a7b7"/>
   {Array.from({length:Math.max(1,Math.ceil(Math.max(w,d)/2.6))},(_,i)=><Box key={i} p={[w>d?x-w/2+(i+.5)*w/Math.ceil(w/2.6):x,1.73,d>w?z-d/2+(i+.5)*d/Math.ceil(d/2.6):z]} s={[.045,2.95,.045]} c="#5d7887" metal={.7}/>)}
  </>:<Box p={[x,1.9,z]} s={[w,3.15,d]} c="#dfe4e2" rough={.7}/>}
  <Box p={[x,3.4,z]} s={[w,.17,d+.015]} c="#87989d" metal={.5}/><Box p={[x,3.64,z]} s={[w,.30,d+.05]} c="#f0f1e9"/>
 </group>;
}
export function Shell(){return <group name="QA-Complex-Physical-Shell">
 <Floor/>{segments.map((s,i)=><Wall key={i} {...s}/>)}{doors.map(d=><DoorView key={d.id} door={d}/>)}
 <Box p={[0,3.91,.5]} s={[27,.14,26]} c="#edf0e9" rough={.85}/>
 {rooms.map(r=>{const x=(r.bounds.x0+r.bounds.x1)/2,z=(r.bounds.z0+r.bounds.z1)/2,w=r.bounds.x1-r.bounds.x0,d=r.bounds.z1-r.bounds.z0;return <group key={r.id}>
  <CeilingRing at={[x,3.81,z]} size={[w-1,d-1]} inset={.045} radius={.4} color="#fff1d7"/>
  <Box p={[x,3.77,z]} s={[Math.min(w-2,5),.035,.35]} c="#f4faff"/>
  <pointLight position={[x,3.35,z]} intensity={13} distance={10} decay={2} color={r.id==='command'?'#c2e4f4':'#fff1d7'}/>
 </group>;})}
 <Box p={[4.75,3.73,4]} s={[.15,.04,17]} c="#e1f6ff"/>
 <Box p={[0,3.73,-2]} s={[25,.04,.15]} c="#e1f6ff"/>
 <group position={[4.75,2.95,-.3]}><Label lines={['← CHANGE / CAPA  |  VALIDATION / AUDIT / BATCH →']} at={[0,0,0]} w={5} h={.23}/></group>
 <group position={[9,0,13.15]} rotation={[0,Math.PI,0]}><Label lines={['← FACTORY LOBBY']} at={[0,2.65,0]} w={2.7} h={.4}/></group>
 </group>;}
