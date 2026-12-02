import {useCallback,useEffect,useMemo,useRef,type MutableRefObject} from 'react';
import {useGLTF} from '@react-three/drei';
import type {ThreeEvent} from '@react-three/fiber';
import {Box3,Group,MathUtils,Vector3,type Object3D} from 'three';
import {cloneHeroScene} from '../../components/tabletting/hero/heroModels';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';
import {usePresentationFrame} from '../player-resume-r01/usePresentationFrame';
import {tabletPressDisplay,tabletPressPart,type PressPartView,type TabletPressPartId} from './tabletPressParts';
import modelUrl from './media/tablet-press-parts.glb?url';

export type TabletPressPartStageProps={
 partId:TabletPressPartId;
 view:MutableRefObject<PressPartView>;
 active:boolean;
};

type Capture={id:number;x:number;y:number;target:Element};

export default function TabletPressPartStage({partId,view,active}:TabletPressPartStageProps){
 const part=tabletPressPart(partId)!;
 const source=useGLTF(modelUrl,'/assets/draco/').scene;
 const {model,center,span}=useMemo(()=>{
  const semanticName='Tablet.Part.'+partId;
  let node:Object3D|undefined;
  source.traverse(item=>{if(item.userData.semanticName===semanticName)node=item;});
  if(!node)throw new Error('Missing tablet press component: '+partId);
  const model=cloneHeroScene(node),bounds=new Box3().setFromObject(model.root);
  const size=bounds.getSize(new Vector3());
  const span=Math.max(size.x,size.y,size.z);
  if(!(span>0)){
   model.dispose();
   throw new Error('Tablet press component has no visible geometry: '+partId);
  }
  const center=bounds.getCenter(new Vector3()).negate();
  return {model,span,center};
 },[partId,source]);
 useEffect(()=>()=>model.dispose(),[model]);

 const referenceHeight=partId==='pre'||partId==='main'?tabletPressDisplay.rollerReferenceHeight:span;
 const mesh=useRef<Group>(null),drag=useRef<Capture>();
 const release=useCallback(()=>{
  const current=drag.current;
  drag.current=undefined;
  if(current?.target.hasPointerCapture(current.id))current.target.releasePointerCapture(current.id);
 },[]);
 useEffect(()=>{if(!active)release();return release;},[active,partId,release]);

 usePresentationFrame((_,dt)=>{
  if(!mesh.current||!active||document.hidden)return;
  const obj=mesh.current;
  obj.rotation.x=MathUtils.damp(obj.rotation.x,part.angle[0]+view.current.pitch,18,dt);
  obj.rotation.y=MathUtils.damp(obj.rotation.y,part.angle[1]+view.current.yaw,18,dt);
 });

 const grip=(event:ThreeEvent<PointerEvent>)=>{
  if(!active||isPresentationPaused()||document.hidden||event.button!==0)return;
  const current=drag.current;
  if(current?.target.hasPointerCapture(current.id))return;
  event.stopPropagation();
  const target=event.target as unknown as Element;
  if(!target?.setPointerCapture)return;
  target.setPointerCapture(event.pointerId);
  drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,target};
 };
 const rotate=(event:ThreeEvent<PointerEvent>)=>{
  const current=drag.current;
  if(!current||current.id!==event.pointerId||!active||isPresentationPaused())return;
  event.stopPropagation();
  const dx=event.clientX-current.x,dy=event.clientY-current.y;
  current.x=event.clientX;current.y=event.clientY;
  view.current.yaw+=dx*.011;
  view.current.pitch=MathUtils.clamp(view.current.pitch+dy*.009,-.82,.72);
 };
 return <group name={'LGTC.Press.part.'+partId}>
  <mesh position={[0,1.85,-.92]} raycast={()=>{}}>
   <boxGeometry args={[3.56,2.96,.09]}/><meshStandardMaterial color="#153442" roughness={.76}/>
  </mesh>
  <mesh position={[0,.38,-.075]} raycast={()=>{}}>
   <boxGeometry args={[3.56,.12,1.83]}/><meshStandardMaterial color="#34545f" metalness={.58} roughness={.43}/>
  </mesh>
  <mesh position={[0,.512,.32]} raycast={()=>{}}>
   <cylinderGeometry args={[.88,.91,.14,44]}/><meshStandardMaterial color="#193741" roughness={.68} metalness={.45}/>
  </mesh>
  <mesh position={[0,.59,.32]} rotation={[Math.PI/2,0,0]} raycast={()=>{}}>
   <torusGeometry args={[.79,.009,7,62]}/><meshBasicMaterial color="#62c4cb"/>
  </mesh>
  <pointLight position={[-1.40,3.1,1.24]} intensity={12} color="#edfbff" distance={5} decay={2}/>
  <pointLight position={[1.16,1.91,.76]} intensity={5} color="#bde6ff" distance={4} decay={2}/>
  <group ref={mesh} name="LGTC.Press.isolated-mesh" position={tabletPressDisplay.center}
   rotation={[part.angle[0],part.angle[1],0,'YXZ']} scale={tabletPressDisplay.span/referenceHeight}>
   <group position={center}><primitive object={model.root} dispose={null}/></group>
  </group>
  <mesh name="LGTC.Press.drag" position={[0,1.96,1.63]}
   onPointerDown={grip} onPointerMove={rotate} onPointerUp={event=>{if(drag.current?.id===event.pointerId){event.stopPropagation();release();}}}
   onPointerCancel={event=>{if(drag.current?.id===event.pointerId)release();}}>
   <planeGeometry args={[2.62,2.54]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
  </mesh>
 </group>;
}
