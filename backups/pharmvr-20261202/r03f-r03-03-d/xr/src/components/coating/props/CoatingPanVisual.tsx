import {useMemo,useRef} from 'react';
import {RoundedBox} from '@react-three/drei';
import {Color,DoubleSide,InstancedMesh,MathUtils,Object3D,Path,Shape} from 'three';
import {usePresentationFrame} from '../../../features/player-resume-r01/usePresentationFrame';

export type CoatingLessonVisual={
 loaded:boolean;guardClosed:boolean;powered:boolean;rpm:number;sprayRate:number;inlet:number;
 heat:number;coverage:number;soundEnabled:boolean;guard:()=>void;
};
const steel={color:'#c4cbd1',metalness:.79,roughness:.26};
const ivory=new Color('#fff4d8'),salut=new Color('#b63d57'),amber=new Color('#f2b2a1');
const tabletCount=104;
const tabletSeeds=Array.from({length:tabletCount},(_,i)=>({
 phase:((i*37)%tabletCount)/tabletCount,spread:Math.sin(i*2.39996),layer:(i%9)/8,depth:((i*13)%33)/32,
}));
const nozzleX=[-.30,-.12,.06];
const mistCount=84;
const mistSeeds=Array.from({length:mistCount},(_,i)=>({
 phase:((i*29)%mistCount)/mistCount,side:Math.sin(i*2.39996),depth:Math.cos(i*2.39996),
}));

export function CoatingCabinet(){
 const face=useMemo(()=>{
  const s=new Shape();
  s.moveTo(-1.21,-1.03);s.lineTo(1.21,-1.03);s.lineTo(1.21,1.03);s.lineTo(-1.21,1.03);s.closePath();
  const hole=new Path();
  hole.absarc(-.22,.08,.817,0,Math.PI*2,true);
  s.holes.push(hole);
  return s;
 },[]);
 return <>
  <RoundedBox args={[2.45,2.15,1.08]} position={[0,0,-.285]} radius={.12} smoothness={5} castShadow receiveShadow>
   <meshStandardMaterial {...steel}/>
  </RoundedBox>
  {[-1,1].map(side=><group key={side}>
   <mesh position={[side*1.19,0,.52]}><boxGeometry args={[.07,2.09,.59]}/><meshStandardMaterial {...steel}/></mesh>
   <mesh position={[0,side*1.046,.52]}><boxGeometry args={[2.39,.067,.59]}/><meshStandardMaterial {...steel}/></mesh>
  </group>)}
  <mesh position={[0,0,.818]} castShadow receiveShadow>
   <shapeGeometry args={[face,64]}/><meshStandardMaterial {...steel} side={DoubleSide}/>
  </mesh>
 </>;
}

export function CoatingTabletBed({loaded,active,spraying,complete,rpm,coverage}:{
 loaded:boolean;active:boolean;spraying:boolean;complete:boolean;rpm:number;coverage?:number;
}){
 const mesh=useRef<InstancedMesh>(null),phase=useRef(0),lift=useRef(0),colorProgress=useRef(0);
 const scratch=useMemo(()=>({piece:new Object3D(),color:new Color()}),[]);
 usePresentationFrame((_,dt)=>{
  const instance=mesh.current;
  if(!instance||!loaded)return;
  if(active)phase.current=(phase.current+dt*rpm*.072)%1;
  lift.current=MathUtils.damp(lift.current,active?1:0,7,dt);
  const progress=coverage??Math.min(1,colorProgress.current+dt*(complete ? .65 : spraying ? .10 : 0));
  colorProgress.current=MathUtils.damp(colorProgress.current,progress,8,dt);
  const {piece,color}=scratch;
  tabletSeeds.forEach((seed,i)=>{
   const t=(seed.phase+phase.current)%1,ascending=t<.63;
   const angle=MathUtils.lerp(5.22,3.04,t/.63);
   const fall=(t-.63)/.37;
   const radius=.31+seed.layer*.16;
   const x=ascending?Math.cos(angle)*radius:MathUtils.lerp(Math.cos(3.04)*radius,Math.cos(5.22)*radius,fall);
   const y=ascending?Math.sin(angle)*radius:MathUtils.lerp(Math.sin(3.04)*radius,Math.sin(5.22)*radius,fall*fall);
   const atRest=4.04+seed.phase*1.34;
   piece.position.set(MathUtils.lerp(Math.cos(atRest)*radius,x,lift.current),MathUtils.lerp(Math.sin(atRest)*radius,y,lift.current),-.18+.365*seed.depth);
   piece.rotation.set(i*.57+t*lift.current*8,i*.39+t*lift.current*3,seed.spread*3);
   const size=.78+seed.layer*.26;piece.scale.set(size,size,size);piece.updateMatrix();
   instance.setMatrixAt(i,piece.matrix);
   const shade=MathUtils.clamp(colorProgress.current*(.90+.17*seed.depth),0,1);
   color.copy(shade<.46?ivory:amber).lerp(shade<.46?amber:salut,shade<.46?shade/.46:(shade-.46)/.54);
   instance.setColorAt(i,color);
  });
  instance.instanceMatrix.needsUpdate=true;
  if(instance.instanceColor)instance.instanceColor.needsUpdate=true;
 });
 return <instancedMesh ref={mesh} visible={loaded} name="Coating.TabletBed" frustumCulled={false} args={[undefined,undefined,tabletCount]}>
  <cylinderGeometry args={[.028,.028,.018,14]} /><meshStandardMaterial roughness={.43}/>
 </instancedMesh>;
}

export function CoatingSpray({active,rate}:{active:boolean;rate:number}){
 const mesh=useRef<InstancedMesh>(null),phase=useRef(0);
 const drop=useMemo(()=>new Object3D(),[]);
 usePresentationFrame((_,dt)=>{
  const instance=mesh.current;
  if(!instance||!active)return;
  phase.current=(phase.current+dt*1.65)%1;
  mistSeeds.forEach((seed,i)=>{
   const pct=(phase.current+seed.phase)%1,path=pct*pct;
   const scale=(1-pct*.66)*MathUtils.clamp(rate/18,.58,1.5);
   drop.position.set(nozzleX[i%3]+seed.side*pct*.13+.115*path,.19-.61*pct,.12+seed.depth*pct*.092);
   drop.scale.set(scale,scale*(1.7+path*.59),scale);drop.updateMatrix();
   instance.setMatrixAt(i,drop.matrix);
  });
  instance.instanceMatrix.needsUpdate=true;
 });
 return <instancedMesh ref={mesh} args={[undefined,undefined,mistCount]} name="Coating.NozzleSpray"
  visible={active} renderOrder={6} frustumCulled={false}>
  <sphereGeometry args={[.008,6,4]}/><meshBasicMaterial color="#efadc1" opacity={.61} transparent depthWrite={false}/>
 </instancedMesh>;
}
