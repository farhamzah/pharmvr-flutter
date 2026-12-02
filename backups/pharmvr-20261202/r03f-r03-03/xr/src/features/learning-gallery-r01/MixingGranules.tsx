import {useLayoutEffect,useMemo,useRef,type RefObject} from 'react';
import {Color,Group,InstancedMesh,Object3D,Vector3} from 'three';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import type {MixingKind,MixingParameters,MixingReadings} from './galleryMixing';
import {createMixingBed,mixingBedStep} from './mixingBed';

const arrowCount=10;
const blue=new Color('#258aab'),gold=new Color('#dfa751'),up=new Vector3(0,1,0);

export function MixingGranules({kind,rotor,visible,moving,parameters,turns,onRead}:{
 kind:MixingKind;rotor:RefObject<Group>;visible:boolean;moving:boolean;parameters:MixingParameters;
 turns:RefObject<number>;onRead:(readings:MixingReadings)=>void;
}){
 const mesh=useRef<InstancedMesh>(null),shafts=useRef<InstancedMesh>(null),heads=useRef<InstancedMesh>(null);
 const {fill,material}=parameters;
 // A loaded bed owns its particles. Changing the motor setpoint between runs keeps the same bed.
 const bed=useMemo(()=>createMixingBed(kind,{fill,material}),[kind,fill,material]);
 const render=useMemo(()=>({shape:new Object3D(),direction:new Vector3(),arrows:Array.from({length:arrowCount},()=>-1)}),[]);
 const motion=useRef({remainder:0,sinceRead:0,moved:false});
 const paintGrains=()=>{
  const instances=mesh.current;
  if(!instances)return;
  const {shape}=render;
  for(let i=0;i<bed.grains.length;i++){
   const {p,radius}=bed.grains[i];
   shape.position.copy(p);
   shape.rotation.set(i*1.63,i*.61,i*.92);
   shape.scale.set(radius,radius*.87,radius*.94);
   shape.updateMatrix();
   instances.setMatrixAt(i,shape.matrix);
  }
  instances.instanceMatrix.needsUpdate=true;
 };
 const paintArrows=(angle:number)=>{
  const lines=shafts.current,tips=heads.current;
  if(!lines||!tips)return;
  const {shape,direction,arrows}=render;
  const cos=Math.cos(angle),sin=Math.sin(angle);
  const count=bed.grains.length;
  for(let i=0;i<arrowCount;i++){
   let index=arrows[i],fast=0;
   // Mark visible, moving grains in several parts of the bed, not the stationary wall.
   if(index<0||bed.grains[index].v.lengthSq()<.035){
    index=-1;
    for(let j=0;j<37;j++){
     const n=(i*Math.floor(count/arrowCount)+j*59)%count;
     if(arrows.includes(n))continue;
     const grain=bed.grains[n],height=grain.p.y*cos-grain.p.z*sin,depth=grain.p.y*sin+grain.p.z*cos;
     const score=grain.v.lengthSq()*(1+Math.max(0,height+depth));
     if(score<.075||score<=fast)continue;
     index=n;fast=score;
    }
    arrows[i]=index;
   }
   if(index<0){
    shape.scale.setScalar(0);shape.updateMatrix();
    lines.setMatrixAt(i,shape.matrix);tips.setMatrixAt(i,shape.matrix);
    continue;
   }
   const grain=bed.grains[index],speed=grain.v.length();
   direction.copy(grain.v).multiplyScalar(1/speed);
   const length=Math.min(.238,.078+.083*speed)*(kind==='ibc'?1.2:1);
   shape.quaternion.setFromUnitVectors(up,direction);
   shape.scale.set(.009,length,.009);
   shape.position.copy(grain.p).addScaledVector(direction,grain.radius+length*.5);
   shape.updateMatrix();lines.setMatrixAt(i,shape.matrix);
   shape.position.addScaledVector(direction,length*.5+.016);
   shape.scale.set(.025,.055,.025);
   shape.updateMatrix();tips.setMatrixAt(i,shape.matrix);
  }
  lines.instanceMatrix.needsUpdate=true;tips.instanceMatrix.needsUpdate=true;
 };
 useLayoutEffect(()=>{
  if(!mesh.current)return;
  bed.grains.forEach((grain,i)=>mesh.current!.setColorAt(i,grain.blue?blue:gold));
  if(mesh.current.instanceColor)mesh.current.instanceColor.needsUpdate=true;
  paintGrains();
  onRead(bed.read(0,parameters.turns));
 },[bed,onRead]);
 useLayoutEffect(()=>{
  if(visible){
   paintGrains();
   if(moving)paintArrows(rotor.current?.rotation.x??0);
  }
 },[visible,moving]);
 usePresentationFrame((_,dt)=>{
  if(!rotor.current||document.hidden)return;
  const timer=motion.current;
  if(!moving){
   if(timer.moved){timer.moved=false;timer.remainder=0;timer.sinceRead=0;onRead(bed.read((turns.current??0)/(2*Math.PI),parameters.turns));}
   return;
  }
  timer.moved=true;
  const angle=rotor.current.rotation.x;
  timer.remainder+=dt;
  while(timer.remainder>=mixingBedStep){
   bed.step(angle);
   timer.remainder-=mixingBedStep;
  }
  timer.sinceRead+=dt;
  if(timer.sinceRead>=.48){
   timer.sinceRead=0;
   onRead(bed.read((turns.current??0)/(2*Math.PI),parameters.turns));
  }
  if(visible){paintGrains();paintArrows(angle);}
 });
 return <group visible={visible}>
  <instancedMesh ref={mesh} args={[undefined,undefined,bed.grains.length]} frustumCulled={false} raycast={()=>{}} name="LGTC.Mixing.Granules">
   <dodecahedronGeometry args={[1,0]}/><meshStandardMaterial color="#ffffff" roughness={.91}/>
  </instancedMesh>
  <group visible={moving} name="LGTC.Mixing.FlowArrows">
   <instancedMesh ref={shafts} args={[undefined,undefined,arrowCount]} frustumCulled={false} raycast={()=>{}}>
    <cylinderGeometry args={[1,1,1,6]}/><meshBasicMaterial color="#b7fff0"/>
   </instancedMesh>
   <instancedMesh ref={heads} args={[undefined,undefined,arrowCount]} frustumCulled={false} raycast={()=>{}}>
    <coneGeometry args={[1,1,7]}/><meshBasicMaterial color="#b7fff0"/>
   </instancedMesh>
  </group>
 </group>;
}
