import {useEffect,useMemo,useRef,type RefObject} from 'react';
import {useFrame} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {type Group,type XRGripSpace,Quaternion,Vector3} from 'three';
import {nativeRigReady} from '../../components/xr/NativeRigTracking';
import {balanceDoorOpen,canUseBalanceGesture,type BalanceSide} from '../../components/weighing/balancePractice';
import type {BalanceModelControls} from '../../components/weighing/props/BalancePracticeModel';
import {isPresentationPaused,subscribePresentationPause} from '../player-resume-r01/presentationPause';
import {passesBalanceShield,panRest,scoopInJar,scoopAboveVessel,spatulaHandle,spatulaRest,spatulaTip,vesselOnPan,vesselRest} from './balanceGrabGeometry';

type Tool='vessel'|'spatula';
type ToolRefs={station:RefObject<Group>;vessel:RefObject<Group>;spatula:RefObject<Group>;spoonPowder:RefObject<Group>};
type Held={tool:Tool;source:XRInputSource;offset:Vector3;rotation:Quaternion;filled:boolean};

export function useGalleryBalanceGrab(demo:BalanceModelControls,refs:ToolRefs){
 const {station,vessel,spatula,spoonPowder}=refs;
 const session=useXR(s=>s.session),player=useXR(s=>s.player),controllers=useXR(s=>s.controllers);
 const current=useRef(demo),held=useRef<Held>();
 current.current=demo;
 const pose=useMemo(()=>({
  position:new Vector3(),gripRotation:new Quaternion(),stationRotation:new Quaternion(),
  nextPosition:new Vector3(),nextRotation:new Quaternion(),previousPoint:new Vector3(),nextPoint:new Vector3(),toolOffset:new Vector3()
 }),[]);
 const controllerFor=(source:XRInputSource)=>controllers.find(c=>c.inputSource===source&&c.visible&&c.grip.visible);
 const usable=()=>current.current.active&&session?.visibilityState==='visible'&&!document.hidden&&!isPresentationPaused()&&nativeRigReady(player);
 const readGrip=(grip:XRGripSpace,root:Group)=>{
  root.worldToLocal(grip.getWorldPosition(pose.position));
  root.getWorldQuaternion(pose.stationRotation).invert();
  grip.getWorldQuaternion(pose.gripRotation).premultiply(pose.stationRotation);
 };
 const clear=(place=false)=>{
  const grab=held.current;
  if(!grab)return;
  held.current=undefined;
  const object=grab.tool==='vessel'?vessel.current:spatula.current;
  if(!object)return;
  delete object.userData.heldBy;
  if(grab.tool==='vessel'){
   object.position.fromArray(place||current.current.state.boatOnPan?panRest:vesselRest);
   object.rotation.set(0,0,0);
  }else{
   object.position.fromArray(spatulaRest);
   object.rotation.set(0,Math.PI/2,0);
  }
  if(spoonPowder.current)spoonPowder.current.visible=false;
 };
 const tryDose=(grab:Held,release:boolean)=>{
  const {kind,state,command}=current.current;
  if(!grab.filled||!scoopAboveVessel(pose.nextPoint)||
    (!release&&pose.nextPoint.y-pose.nextPosition.y>-.019)||!canUseBalanceGesture(state,kind,'manual-dose'))return;
  grab.filled=false;
  if(spoonPowder.current)spoonPowder.current.visible=false;
  command('manual-dose');
 };
 const move=(grab:Held)=>{
  const root=station.current,object=grab.tool==='vessel'?vessel.current:spatula.current;
  const controller=controllerFor(grab.source);
  if(!usable()||!root||!object||!controller||current.current.state.pendingMaterial!==undefined){clear();return false;}
  readGrip(controller.grip,root);
  pose.nextPosition.copy(grab.offset).applyQuaternion(pose.gripRotation).add(pose.position);
  pose.nextRotation.copy(pose.gripRotation).multiply(grab.rotation);
  pose.toolOffset.fromArray(grab.tool==='spatula'?spatulaTip:[0,0,0]);
  pose.previousPoint.copy(pose.toolOffset).applyQuaternion(object.quaternion).add(object.position);
  pose.nextPoint.copy(pose.toolOffset).applyQuaternion(pose.nextRotation).add(pose.nextPosition);
  const {kind,state}=current.current;
  const side:BalanceSide=grab.tool==='vessel'?'left':'right';
  // Wait for the corresponding handle to clear the opening as well as for the command state.
  const leaf=root.getObjectByName('LGTC.Weighing.GlassLeaf.'+side);
  const open=balanceDoorOpen(state,side)&&Boolean(leaf&&leaf.position.z<-.19);
  if(kind==='analytical'&&!passesBalanceShield(pose.previousPoint,pose.nextPoint,side,open))return false;
  object.position.copy(pose.nextPosition);
  object.quaternion.copy(pose.nextRotation);
  if(grab.tool==='spatula'){
   if(!grab.filled&&scoopInJar(pose.nextPoint)){
    grab.filled=true;
    if(spoonPowder.current)spoonPowder.current.visible=true;
   }
   tryDose(grab,false);
  }
  return true;
 };
 const handlers=useRef({controllerFor,usable,readGrip,clear,move,tryDose});
 handlers.current={controllerFor,usable,readGrip,clear,move,tryDose};

 useEffect(()=>{
  if(!session||!demo.active)return;
  const start=(event:XRInputSourceEvent)=>{
   const api=handlers.current,root=station.current,v=vessel.current,s=spatula.current;
   const controller=api.controllerFor(event.inputSource);
   if(held.current||!api.usable()||!controller||!root||!v||!s)return;
   const {kind,state,command}=current.current;
   if(state.pendingMaterial!==undefined)return;
   api.readGrip(controller.grip,root);
   const fromPan=state.boatOnPan;
   const left=root.getObjectByName('LGTC.Weighing.GlassLeaf.left');
   const vesselCanLift=!fromPan||(canUseBalanceGesture(state,kind,'lift-vessel')&&(kind==='precision'||Boolean(left&&left.position.z<-.19)));
   const vesselDistance=vesselCanLift?v.position.distanceTo(pose.position):Infinity;
   const spoonDistance=pose.toolOffset.fromArray(spatulaHandle).applyQuaternion(s.quaternion).add(s.position).distanceTo(pose.position);
   if(Math.min(vesselDistance,spoonDistance)>.142)return;
   const tool=vesselDistance<spoonDistance?'vessel':'spatula';
   const object=tool==='vessel'?v:s;
   const inverse=pose.gripRotation.clone().invert();
   held.current={tool,source:event.inputSource,offset:object.position.clone().sub(pose.position).applyQuaternion(inverse),
    rotation:inverse.multiply(object.quaternion),filled:false};
   object.userData.heldBy=event.inputSource.handedness;
   if(tool==='vessel'&&fromPan)command('lift-vessel');
  };
  const end=(event:XRInputSourceEvent)=>{
   const grab=held.current;
   if(!grab||grab.source!==event.inputSource)return;
   const api=handlers.current,valid=api.move(grab);
   if(!valid){api.clear();return;}
   const {kind,state,command}=current.current;
   const placed=grab.tool==='vessel'&&vesselOnPan(pose.nextPosition)&&canUseBalanceGesture(state,kind,'place-vessel');
   if(placed)command('place-vessel');
   if(grab.tool==='spatula')api.tryDose(grab,true);
   api.clear(placed);
  };
  const cancel=()=>handlers.current.clear();
  const sources=(event:XRInputSourcesChangeEvent)=>{if(held.current&&event.removed.includes(held.current.source))cancel();};
  const visibility=()=>{if(document.hidden||session.visibilityState!=='visible')cancel();};
  const resume=subscribePresentationPause(()=>{if(isPresentationPaused())cancel();});
  session.addEventListener('squeezestart',start);
  session.addEventListener('squeezeend',end);
  session.addEventListener('inputsourceschange',sources);
  session.addEventListener('visibilitychange',visibility);
  session.addEventListener('end',cancel);
  document.addEventListener('visibilitychange',visibility);
  return()=>{
   resume();cancel();
   session.removeEventListener('squeezestart',start);
   session.removeEventListener('squeezeend',end);
   session.removeEventListener('inputsourceschange',sources);
   session.removeEventListener('visibilitychange',visibility);
   session.removeEventListener('end',cancel);
   document.removeEventListener('visibilitychange',visibility);
  };
 },[session,demo.active,station,vessel,spatula,spoonPowder,pose]);
 useFrame(()=>{if(held.current)handlers.current.move(held.current);});
 return held;
}
