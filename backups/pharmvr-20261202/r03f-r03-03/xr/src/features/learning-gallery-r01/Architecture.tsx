import {usePresentationFrame as useFrame} from '../../features/player-resume-r01/usePresentationFrame';
import {useEffect,useMemo,useRef} from 'react';
import {useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {useAppStore} from '../../stores/useAppStore';
import {ContactShadows,Environment,MeshReflectorMaterial,RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {AtriumPlant} from '../../components/lobby/prototype/AtriumPlant';
import {DOORS,doorDemand} from './layout';

function rounded(path:THREE.Shape|THREE.Path,x:number,y:number,w:number,h:number,r:number){
 path.moveTo(x+r,y);path.lineTo(x+w-r,y);path.quadraticCurveTo(x+w,y,x+w,y+r);
 path.lineTo(x+w,y+h-r);path.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
 path.lineTo(x+r,y+h);path.quadraticCurveTo(x,y+h,x,y+h-r);
 path.lineTo(x,y+r);path.quadraticCurveTo(x,y,x+r,y);
}
export function PortalFrame({width=4.7,height=4.1,depth=.32,color='#093852'}:{width?:number;height?:number;depth?:number;color?:string}){
 const geometry=useMemo(()=>{const shape=new THREE.Shape();rounded(shape,-width/2,0,width,height,.72);
 const hole=new THREE.Path();rounded(hole,-width/2+.21,-.1,width-.42,height-.34,.55);shape.holes.push(hole);
 return new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.035,bevelThickness:.03,bevelSegments:3,curveSegments:16});},[width,height,depth]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh geometry={geometry} castShadow receiveShadow><meshPhysicalMaterial color={color} metalness={.55} roughness={.28} clearcoat={.5}/></mesh>;
}
function Beam({at,size,color='#d5dee1',metal=.45}:{at:[number,number,number];size:[number,number,number];color?:string;metal?:number}){
 return <mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={.35}/></mesh>;
}
export function LightRing({at,r=4,color='#fff1d4'}:{at:[number,number,number];r?:number;color?:string}){
 return <group position={at}><mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[r,.15,12,96]}/><meshStandardMaterial color="#174b68" metalness={.72} roughness={.23}/></mesh>
 <mesh position={[0,-.18,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[r,.045,8,96]}/><meshBasicMaterial color={color} toneMapped={false}/></mesh></group>;
}
// Keep the tuple stable: Drei uses its identity to own reflection/blur targets.
const reflectionBlur:[number,number]=[80,30];
export function Floor({width=48,depth=55,z=-13.5,x=12,reflective=true}:{width?:number;depth?:number;z?:number;x?:number;reflective?:boolean}){
 const tex=useMemo(()=>{const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d')!;
 x.fillStyle='#bfc7ca';x.fillRect(0,0,1024,1024);
 for(let i=0;i<70;i++){x.beginPath();x.moveTo(0,i*17);for(let k=0;k<=16;k++)x.lineTo(k*64,i*17+Math.sin(k*.7+i)*19);
 x.strokeStyle=i%3===0?'rgba(93,116,128,.07)':'rgba(247,251,253,.16)';x.lineWidth=1+(i%4);x.stroke();}
 x.strokeStyle='rgba(96,119,129,.16)';x.lineWidth=1.5;x.strokeRect(0,0,1024,1024);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(width/2.4,depth/2.4);t.anisotropy=4;return t;},[width,depth]);
 useEffect(()=>()=>tex.dispose(),[tex]);
 const {isPresenting}=useXR(),platform=useAppStore(state=>state.platform);
 const lightweight=!reflective||isPresenting||platform==='cardboard'||window.matchMedia('(pointer:coarse), (any-pointer:coarse)').matches;
 return <mesh name="LGTC.Gallery-floor" rotation={[-Math.PI/2,0,0]} position={[x,-.015,z]} receiveShadow><planeGeometry args={[width,depth]}/>
 {lightweight?<meshPhysicalMaterial map={tex} color="#e1e7e8" roughness={.27} metalness={.2} clearcoat={.35} envMapIntensity={.8}/>
 :<MeshReflectorMaterial map={tex} color="#e1e7e8" roughness={.27} metalness={.2} resolution={256}
 blur={reflectionBlur} mixBlur={.7} mixStrength={.8} mirror={.35} depthScale={.15} minDepthThreshold={.4} maxDepthThreshold={1.6}/>}</mesh>;
}
function Glass({at,size}:{at:[number,number,number];size:[number,number,number]}){
 return <mesh position={at}><boxGeometry args={size}/><meshPhysicalMaterial color="#c5e5ed" metalness={.05} roughness={.12} transparent opacity={.14} depthWrite={false} side={THREE.DoubleSide}/></mesh>;
}
export function Bay({number,title,sub,children}:{number:string;title:string;sub:string;children:React.ReactNode}){
 return <group>
 <group position={[0,0,-1.65]}><PortalFrame width={5.6} height={4.4} depth={.33}/>
 <group position={[0,.08,-.08]}><PortalFrame width={5.15} height={4.08} depth={.06} color="#d2e0e4"/></group>
 <CanvasSign text={number+' / '+title.toUpperCase()} sub={sub} width={4.6} height={.48} position={[0,3.71,.36]} bg="#0c3956"/></group>
 <RoundedBox args={[5.2,.22,3.9]} radius={.08} smoothness={4} position={[0,.11,-.05]} receiveShadow><meshStandardMaterial color="#c4cdd2" metalness={.75} roughness={.3}/></RoundedBox>
 <mesh position={[0,.15,1.85]}><boxGeometry args={[4.9,.035,.045]}/><meshBasicMaterial color="#67e3ee" toneMapped={false}/></mesh>
 <mesh position={[0,2.07,-1.62]}><boxGeometry args={[5.1,3.8,.06]}/><meshStandardMaterial color="#d6e2e6" roughness={.48} metalness={.18}/></mesh>
 <pointLight position={[0,3.3,.4]} intensity={13} distance={5.2} color="#d3ecff" decay={2}/>
 {children}
 </group>;
}
export function AutomaticDoor({id,x,z,width,label,yaw=0,openings,sound}:{id:string;x:number;z:number;width:number;label:string;yaw?:number;openings:{current:Record<string,number>};sound:()=>void}){
 const leaves=useRef<THREE.Group>(null),angle=useRef(0),wanted=useRef(false),world=useMemo(()=>new THREE.Vector3(),[]);
 const {camera,gl}=useThree();
 useFrame((_,dt)=>{
  const head=gl.xr.isPresenting?gl.xr.getCamera():camera;head.getWorldPosition(world);
  const dx=world.x-x,dz=world.z-z;const next=doorDemand({x:dx*Math.cos(yaw)-dz*Math.sin(yaw),z:dx*Math.sin(yaw)+dz*Math.cos(yaw)},0,width,wanted.current);
  if(next!==wanted.current){wanted.current=next;sound();}
  angle.current=THREE.MathUtils.damp(angle.current,next?1:0,4.7,Math.min(dt,.05));
  openings.current[id]=angle.current;
  if(leaves.current)leaves.current.children.forEach((leaf,i)=>{leaf.position.x=(i===0?-1:1)*(width/4+angle.current*width/2);});
 });
 return <group position={[x,0,z]} rotation={[0,yaw,0]} name={'LGTC.Door.'+id}>
 <PortalFrame width={width+.55} height={3.5} depth={.24} color="#294e63"/>
 <CanvasSign text={label.toUpperCase()} sub="Pintu otomatis / jalur dua arah" width={width-.12} height={.36} position={[0,3.09,.27]} bg="#123d59"/>
 <group ref={leaves}>{[-1,1].map(side=><group key={side} position={[side*width/4,0,0]}>
  <RoundedBox args={[width/2-.035,2.82,.09]} position={[0,1.43,0]} radius={.04} smoothness={3}><meshPhysicalMaterial color="#b2d5df" roughness={.1} metalness={.1} transparent opacity={.23} depthWrite={false}/></RoundedBox>
  {[-1,1].map(edge=><Beam key={edge} at={[edge*(width/4-.025),1.43,0]} size={[.045,2.82,.095]}/>)}
  {[.09,1.05,2.78].map(y=><Beam key={y} at={[0,y,0]} size={[width/2,.045,.1]}/>)}
  <Beam at={[0,1.4,.054]} size={[width/2,.09,.012]} color="#d8f1f3"/>
 </group>)}</group>
 <Beam at={[0,2.94,0]} size={[width+.1,.12,.21]} color="#5b7180"/>
 <mesh position={[0,2.93,.14]}><boxGeometry args={[.25,.035,.03]}/><meshBasicMaterial color="#63dcce" toneMapped={false}/></mesh>
 </group>;
}
export function Architecture({openings,sound}:{openings:{current:Record<string,number>};sound:()=>void}){
 return <>
 <color attach="background" args={['#b5d7eb']}/><fog attach="fog" args={['#c9e1ed',36,85]}/>
 <Environment files="/assets/tabletting-hero/cleanroom-reflections.hdr" environmentIntensity={.8}/>
 <hemisphereLight args={['#f1f8ff','#748b91',1.15]}/>
 <directionalLight position={[-7,12,7]} intensity={2.5} color="#fff3df"/>
 <directionalLight position={[7,8,-13]} intensity={1.1} color="#cee9ff"/>
 <Floor reflective={false}/>
 <ContactShadows position={[0,.002,-2]} scale={25} far={7} opacity={.28} blur={2.8} resolution={512} frames={1} color="#375664"/>
 <ContactShadows position={[0,.003,-31.2]} scale={17} far={6} opacity={.37} blur={2.5} resolution={512} frames={1} color="#345362"/>
 <GalleryAtriumShell formulation/>
 <mesh position={[0,-.018,-18.9]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[4.3,6.8]}/><meshStandardMaterial color="#cad8dc" metalness={.3} roughness={.3}/></mesh>
 {[-2.3,2.3].map(x=><Beam key={x} at={[x,2,-19]} size={[.3,4.1,6.3]} color="#d5e0e3" metal={.15}/>)}
 <Beam at={[0,4.1,-19]} size={[4.9,.2,6.3]} color="#e3e9e8"/>
 {[-17,-19,-21].map(z=><mesh key={z} position={[0,4,z]}><boxGeometry args={[3.6,.025,.065]}/><meshBasicMaterial color="#e4f6ff" toneMapped={false}/></mesh>)}
 <Beam at={[-10.75,2.7,-31.5]} size={[.4,5.4,19.2]} color="#dce5e8" metal={.14}/>
 <Beam at={[10.75,2.7,-31.5]} size={[.4,5.4,19.2]} color="#dce5e8" metal={.14}/>
 <Beam at={[0,2.7,-41.2]} size={[21.9,5.4,.4]} color="#dce5e8" metal={.14}/>
 {[-6.5,6.5].map(x=><Beam key={x} at={[x,2.7,-21.9]} size={[9,5.4,.3]} color="#dce5e8" metal={.14}/>)}
 <Beam at={[0,5.5,-31.5]} size={[22,.3,19.3]} color="#d7e2e7" metal={.22}/>
 <LightRing at={[0,5.15,-31.2]} r={4.3}/><LightRing at={[0,4.8,-31.2]} r={3.2} color="#6fe5f6"/>
 <CanvasSign text="TRAINING CENTER" sub="DEMONSTRASI / PRAKTIK / REFLEKSI" width={7} height={.8} position={[0,3.8,-40.94]} bg="#123e59"/>
 {DOORS.filter(d=>d.id!=='premium').map(d=><AutomaticDoor key={d.id} {...d} openings={openings} sound={sound}/>)}
 </>;
}

/** Actual production atrium architecture; no controls, environment owner or model preload. */
export function GalleryAtriumShell({formulation=false}:{formulation?:boolean}={}){return <group name="LGTC.SharedAtrium">
 {[-10.1,10.1].map(x=>[9.8,-6.1,-14.1].map(z=><AtriumPlant key={x+':'+z} at={[x,0,(x>0||formulation)&&z===9.8?12.3:z]} scale={.8}/>))}
 {[-7.5,7.5].map(x=>[7,-3,-13].map(z=><AtriumPlant key={x+':'+z} at={[x,4.58,z]} scale={.75}/>))}
 
 {formulation?<><Beam at={[-11.1,2.8,-4.25]} size={[.4,5.6,23.9]} color="#dde4e6" metal={.12}/>
 <Beam at={[-11.1,2.8,12.25]} size={[.4,5.6,1.9]} color="#dde4e6" metal={.12}/>
 <Beam at={[-11.1,4.55,9.5]} size={[.4,2.1,3.6]} color="#dde4e6" metal={.12}/></>:
 <Beam at={[-11.1,2.8,-1.5]} size={[.4,5.6,29.4]} color="#dde4e6" metal={.12}/>}
 <Beam at={[11.1,2.8,-4.25]} size={[.4,5.6,23.9]} color="#dde4e6" metal={.12}/><Beam at={[11.1,2.8,12.25]} size={[.4,5.6,1.9]} color="#dde4e6" metal={.12}/><Beam at={[11.1,4.55,9.5]} size={[.4,2.1,3.6]} color="#dde4e6" metal={.12}/>
 <Beam at={[-7.65,2.8,13.2]} size={[11,5.6,.36]} color="#dee4e5" metal={.08}/>
 <Beam at={[7.65,2.8,13.2]} size={[11,5.6,.36]} color="#dee4e5" metal={.08}/>
 {[-7.65,7.65].map(x=><Beam key={x} at={[x,2.8,-16.2]} size={[11,5.6,.36]} color="#dee4e5" metal={.08}/>)}
 {[5,-8.5].map(z=><group key={z}>
  <LightRing at={[0,5.1,z]} r={3.3}/><LightRing at={[0,5.6,z]} r={4.5} color="#b6edff"/>
 </group>)}
 {[-7.6,7.6].map(x=><group key={x}>
  <Beam at={[x,5.65,-1.5]} size={[6.5,.3,29]} color="#eff2ed" metal={.14}/>
  <Beam at={[x>0?4.45:-4.45,5.49,-1.5]} size={[.035,.035,29]} color="#fff0cf" metal={0}/>
  <Beam at={[x,4.48,-1.5]} size={[6.5,.18,29]} color="#f2f3ed" metal={.15}/>
  <Glass at={[x>0?4.39:-4.39,4.97,-1.5]} size={[.035,.84,29]}/>
  <Beam at={[x>0?4.39:-4.39,5.41,-1.5]} size={[.045,.045,29]}/>
  {[-13,-8,-3,2,7,11].map(z=><Beam key={z} at={[x>0?4.39:-4.39,4.96,z]} size={[.04,.9,.04]}/>)}
 </group>)}
 <Glass at={[0,5.82,-1.5]} size={[8.6,.04,29]}/>
 {[-3,0,3].map(x=><Beam key={x} at={[x,5.86,-1.5]} size={[.065,.11,29]}/>)}
 {[-14,-9,-4,1,6,11].map(z=><Beam key={z} at={[0,5.86,z]} size={[8.7,.11,.07]}/>)}
 {[-10.88,10.88].map(x=>[-13,-5,3,11].map(z=><group key={x+':'+z}>
 <Beam at={[x,2.2,z]} size={[.05,4.4,.09]} color="#a8bdc5"/>
 <mesh position={[x+(x>0?-.035:.035),2.2,z+.08]}><boxGeometry args={[.025,4.2,.025]}/><meshBasicMaterial color="#fff0d3" toneMapped={false}/></mesh>
 </group>))}
 <CanvasSign text="PharmVR" sub="LEARNING GALLERY / MUSEUM TEKNOLOGI FARMASI" width={6.5} height={.95} position={[0,4.17,-15.96]} bg="#0a3858"/>
 <CanvasSign text="Jelajahi proses. Temukan hubungan." sub="01 PENIMBANGAN / 07 KARANTINA PRODUK JADI" width={5.2} height={.48} position={[0,3.25,13.02]} rotation={[0,Math.PI,0]} bg="#1c4e68"/>
 {[-3.9,3.9].map(x=><mesh key={x} position={[x,.006,-1.2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.055,26.8]}/><meshBasicMaterial color="#12b7ca" toneMapped={false}/></mesh>)}
 </group>;}
