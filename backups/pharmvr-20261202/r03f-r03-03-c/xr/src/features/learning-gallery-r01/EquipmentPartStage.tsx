import {useLayoutEffect,useRef,useState,type RefObject} from 'react';
import type {ThreeEvent} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import {Box3,Group,MathUtils,Matrix4,Mesh,Vector3} from 'three';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {neutralPartOrientation,type EquipmentPartOrientation} from './equipmentPart';

type DisplayMesh={geometry:Group;center:Vector3;scale:number};
type PointerDrag={id:number;x:number;y:number;target:Element};

function copyPart(root:Group,name:string):DisplayMesh|undefined{
 const part=root.getObjectByName(name);
 if(!part)return;
 root.updateWorldMatrix(true,true);
 const inverse=new Matrix4().copy(root.matrixWorld).invert();
 const geometry=new Group();
 // Use the same visible parts, geometry and materials as the operating model.
 part.traverse(node=>{
  if(!(node instanceof Mesh)||!node.geometry.getAttribute('position'))return;
  const mesh=new Mesh(node.geometry,node.material);
  mesh.matrix.multiplyMatrices(inverse,node.matrixWorld);
  mesh.matrixAutoUpdate=false;
  geometry.add(mesh);
 });
 const bounds=new Box3().setFromObject(geometry);
 const size=bounds.getSize(new Vector3());
 const max=Math.max(size.x,size.y,size.z);
 if(!Number.isFinite(max)||max<.00001)return;
 return {geometry,center:bounds.getCenter(new Vector3()).negate(),scale:2.26/max};
}

export function EquipmentPartStage({source,node,label,active,orientation=neutralPartOrientation}:{
 source:RefObject<Group>;node:string;label:string;active:boolean;orientation?:EquipmentPartOrientation;
}){
 const [display,setDisplay]=useState<DisplayMesh>();
 const model=useRef<Group>(null),drag=useRef<PointerDrag>(),turn=useRef({yaw:0,pitch:0});
 function release(){
  const pointer=drag.current;
  drag.current=undefined;
  if(pointer?.target.hasPointerCapture(pointer.id))pointer.target.releasePointerCapture(pointer.id);
 }
 useLayoutEffect(()=>{
  if(source.current)setDisplay(copyPart(source.current,node));
  return release;
 },[node,source]);
 usePresentationFrame((_,dt)=>{
  if(!model.current||!active)return;
  const pitch=MathUtils.clamp(.25+orientation.pitch+turn.current.pitch,-1.20,1.12);
  model.current.rotation.x=MathUtils.damp(model.current.rotation.x,pitch,14,dt);
  model.current.rotation.y=MathUtils.damp(model.current.rotation.y,.35+orientation.yaw+turn.current.yaw,14,dt);
 });
 function grip(event:ThreeEvent<PointerEvent>){
  if(!active||isPresentationPaused()||document.hidden||event.button!==0||drag.current)return;
  const target=event.target as unknown as Element;
  if(!target?.setPointerCapture)return;
  event.stopPropagation();target.setPointerCapture(event.pointerId);
  drag.current={target,id:event.pointerId,x:event.clientX,y:event.clientY};
 }
 function move(event:ThreeEvent<PointerEvent>){
  const pointer=drag.current;
  if(!pointer||pointer.id!==event.pointerId||!active||isPresentationPaused())return;
  event.stopPropagation();
  turn.current.yaw+=(event.clientX-pointer.x)*.009;
  turn.current.pitch=MathUtils.clamp(turn.current.pitch+(event.clientY-pointer.y)*.007,-.9,.9);
  pointer.x=event.clientX;pointer.y=event.clientY;
 }
 return <group name="LGTC.EquipmentPart.Stage" userData={{part:label,modelReady:!!display}}>
  <mesh position={[0,1.59,-.67]}><boxGeometry args={[3.65,2.85,.10]}/><meshStandardMaterial color="#163645" roughness={.57}/></mesh>
  <RoundedBox args={[3.42,.19,1.62]} radius={.065} smoothness={3} position={[0,.22,.13]}>
   <meshStandardMaterial color="#456571" metalness={.55} roughness={.38}/>
  </RoundedBox>
  <mesh position={[0,.38,.30]}><cylinderGeometry args={[.93,.90,.16,40]}/><meshStandardMaterial color="#1a3b46" metalness={.45} roughness={.36}/></mesh>
  <mesh position={[0,.468,.30]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.84,.009,8,48]}/><meshBasicMaterial color="#54d4da"/></mesh>
  <pointLight position={[-1.15,2.75,1.43]} intensity={12.5} distance={5.2} color="#eaf7ff"/>
  <pointLight position={[1.2,1.58,1.42]} intensity={6} distance={4.2} color="#e6f5ff"/>
  {display&&<group ref={model} position={[0,1.64,.34]} name="LGTC.EquipmentPart.Mesh" rotation={[.25,.35,0,'YXZ']} scale={display.scale}>
   <group position={display.center}><primitive object={display.geometry} dispose={null}/></group>
  </group>}
  <mesh name="LGTC.EquipmentPart.Drag" position={[0,1.62,1.93]} onPointerDown={grip} onPointerMove={move}
   onPointerUp={release} onPointerCancel={release}>
   <planeGeometry args={[2.67,2.50]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
  </mesh>
 </group>;
}
