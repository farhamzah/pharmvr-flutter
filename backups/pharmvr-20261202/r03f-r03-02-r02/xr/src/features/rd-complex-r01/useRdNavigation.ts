import {useCallback,useEffect,useLayoutEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {MathUtils,Vector3} from 'three';
import type {LobbyPose,Point} from '../../components/lobby/factory/factoryLayout';
import {premiumControls,premiumFrame,premiumMovementKeys,type PremiumInput} from '../../components/navigation/premiumControlProfile';
import {alignSceneRig,controllerTravel} from '../../components/xr/sceneTravel';
import {nativeRigReady} from '../../components/xr/NativeRigTracking';
import {useXRSnapTurn} from '../../components/xr/XRComfort';
import {useAppStore} from '../../stores/useAppStore';
import {subscribePresentationPause} from '../player-resume-r01/presentationPause';
import {navigationPolicy} from './layout';
import {rdWorldActive,useRd} from './store';

export type RdView={position:[number,number,number];yaw:number;pitch:number};

export const rdFormKeyTarget=(target:EventTarget|null)=>target instanceof Element &&
 Boolean(target.closest('input,textarea,select,a,[contenteditable]:not([contenteditable="false"])'));
const neutral={x:0,y:0};
const worldLocked=()=>!rdWorldActive();

/** R&D keeps its floor rules and uses the adjoining rooms' input and XR locomotion. */
export function useRdNavigation(entry:RdView){
 const {camera,gl}=useThree(),{isPresenting,player,referenceSpace}=useXR();
 const platform=useAppStore(state=>state.platform),native=useAppStore(state=>state.isVRActive);
 const policy=useRef(navigationPolicy(worldLocked));
 const position=useRef<Point>({x:entry.position[0],z:entry.position[2]});
 const eyeHeight=useRef(entry.position[1]);
 const input=useRef<PremiumInput>({keys:new Set(),stick:neutral,yaw:entry.yaw,pitch:entry.pitch});
 const drag=useRef<{id:number;x:number;y:number}>();
 const head=useRef(new Vector3()),direction=useRef(new Vector3());
 const enteredXR=useRef(false),leftNeedsNeutral=useRef(true);
 const blocked=()=>worldLocked()||(isPresenting&&!nativeRigReady(player));
 useXRSnapTurn(blocked);

 const clear=useCallback(()=>{
  const held=drag.current;
  drag.current=undefined;
  input.current.keys.clear();
  leftNeedsNeutral.current=true;
  if(held&&gl.domElement.hasPointerCapture(held.id))gl.domElement.releasePointerCapture(held.id);
  const state=useAppStore.getState();
  if(state.joystickMove.x||state.joystickMove.y||state.joystickLook.x||state.joystickLook.y||state.teleportTarget||state.teleportFacingDirection!==null){
   useAppStore.setState({joystickMove:neutral,joystickLook:neutral,teleportTarget:null,teleportFacingDirection:null});
  }
 },[gl]);
 useLayoutEffect(()=>{
  if(!isPresenting&&!native){
   const pose=position.current;
   camera.position.set(pose.x,eyeHeight.current,pose.z);
   if(platform!=='cardboard')camera.rotation.set(input.current.pitch,input.current.yaw,0,'YXZ');
   camera.updateWorldMatrix(true,false);
  }
  clear();
 },[camera,clear,isPresenting,native,platform]);

 useEffect(()=>{
  const canvas=gl.domElement;
  const previousTouchAction=canvas.style.touchAction;
  canvas.style.touchAction='none';
  const down=(event:KeyboardEvent)=>{
   if(worldLocked()||isPresenting||platform==='cardboard'||event.altKey||event.ctrlKey||event.metaKey||rdFormKeyTarget(event.target))return;
   const key=event.key.toLowerCase();
   if(!premiumMovementKeys.includes(key))return;
   // A key already held when a panel closed must be released before it becomes live again.
   if(event.repeat&&!input.current.keys.has(key))return;
   event.preventDefault();input.current.keys.add(key);
  };
  const up=(event:KeyboardEvent)=>{input.current.keys.delete(event.key.toLowerCase());};
  const start=(event:PointerEvent)=>{
   if(worldLocked()||isPresenting||platform==='cardboard'||event.target!==canvas||drag.current||event.button!==0)return;
   if(document.activeElement instanceof HTMLElement&&document.activeElement!==canvas)document.activeElement.blur();
   canvas.setPointerCapture(event.pointerId);
   drag.current={id:event.pointerId,x:event.clientX,y:event.clientY};
  };
  const move=(event:PointerEvent)=>{
   const held=drag.current;
   if(!held||held.id!==event.pointerId||worldLocked())return;
   const control=input.current;
   control.yaw-=(event.clientX-held.x)*premiumControls.look;
   control.pitch=MathUtils.clamp(control.pitch-(event.clientY-held.y)*premiumControls.look,-premiumControls.pitchLimit,premiumControls.pitchLimit);
   held.x=event.clientX;held.y=event.clientY;
  };
  const end=(event:PointerEvent)=>{
   if(drag.current?.id!==event.pointerId)return;
   drag.current=undefined;
   if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
  };
  const visibility=()=>{if(document.hidden)clear();};
  const focus=(event:FocusEvent)=>{if(rdFormKeyTarget(event.target)||event.target instanceof Element&&event.target.closest('button'))clear();};
  const off=useRd.subscribe((next,prior)=>{
   if(next.panel!==prior.panel||next.hudOpen!==prior.hudOpen||next.paused!==prior.paused||next.started!==prior.started)clear();
  });
  const stopPause=subscribePresentationPause(clear);
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',visibility);document.addEventListener('focusin',focus);
  canvas.addEventListener('pointerdown',start);canvas.addEventListener('lostpointercapture',end);
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
  return()=>{
   clear();off();stopPause();canvas.style.touchAction=previousTouchAction;
   window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);
   document.removeEventListener('visibilitychange',visibility);document.removeEventListener('focusin',focus);
   canvas.removeEventListener('pointerdown',start);canvas.removeEventListener('lostpointercapture',end);
   window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);
  };
 },[clear,gl,isPresenting,platform]);

 function floorPose():LobbyPose {
  // World-space facing includes the Cardboard correction and native tracked camera.
  camera.getWorldDirection(direction.current);
  const {x,z}=position.current;
  return {x,z,yaw:Math.atan2(-direction.current.x,-direction.current.z),
   pitch:MathUtils.clamp(Math.asin(MathUtils.clamp(direction.current.y,-1,1)),-1.25,1.25)};
 }

 function arrive(view:RdView){
  if(isPresenting&&!nativeRigReady(player))return false;
  const [x,y,z]=view.position;
  clear();
  position.current={x,z};eyeHeight.current=y;
  input.current.yaw=view.yaw;input.current.pitch=view.pitch;
  if(isPresenting)alignSceneRig(player,camera,{x,z,yaw:view.yaw},referenceSpace);
  else{
   camera.position.set(x,y,z);
   if(platform!=='cardboard')camera.rotation.set(view.pitch,view.yaw,0,'YXZ');
   camera.updateWorldMatrix(true,false);
  }
  return true;
 }

 function canTeleport(to:Point){
  return (isPresenting||platform==='cardboard')&&!blocked()&&Math.hypot(to.x-position.current.x,to.z-position.current.z)<10
   &&policy.current.canRelocate(position.current,to);
 }
 function teleport(to:Point){
  if(!canTeleport(to))return;
  clear();
  position.current=to;
  if(isPresenting){
   camera.getWorldPosition(head.current);
   player.position.x+=to.x-head.current.x;player.position.z+=to.z-head.current.z;
   player.updateWorldMatrix(true,true);
  }else{
   camera.position.set(to.x,eyeHeight.current,to.z);
   camera.updateWorldMatrix(true,false);
  }
 }

 useFrame((_,delta)=>{
  if(native&&!isPresenting)return;
  const previous=position.current,control=input.current;
  if(isPresenting){
   if(!nativeRigReady(player)){leftNeedsNeutral.current=true;return;}
   if(!enteredXR.current){
    enteredXR.current=true;alignSceneRig(player,camera,{...previous,yaw:control.yaw},referenceSpace);
   }
   camera.getWorldPosition(head.current);
   camera.getWorldDirection(direction.current);
   const yaw=Math.atan2(-direction.current.x,-direction.current.z);
   const session=gl.xr.getSession();
   const axes=Array.from(session?.inputSources??[]).find(source=>source.handedness==='left'&&source.targetRayMode==='tracked-pointer')?.gamepad?.axes;
   const resting=Math.hypot(axes?.[2]??axes?.[0]??0,axes?.[3]??axes?.[1]??0)<=.15;
   const locked=worldLocked();
   if(locked)leftNeedsNeutral.current=true;
   else if(resting)leftNeedsNeutral.current=false;
   const stick=controllerTravel(session,yaw,delta,locked||leftNeedsNeutral.current);
   // Physical head tracking remains live. Sweep against the same wall/door geometry as walk and teleport.
   const next=policy.current.constrainMove(previous,{x:head.current.x+stick.dx,z:head.current.z+stick.dz});
   player.position.x+=next.x-head.current.x;player.position.z+=next.z-head.current.z;
   player.updateWorldMatrix(true,true);
   position.current=next;control.yaw=yaw;control.pitch=floorPose().pitch;
   return;
  }
  if(enteredXR.current){
   enteredXR.current=false;player.position.set(0,0,0);player.quaternion.identity();player.updateWorldMatrix(true,true);
  }
  if(platform==='cardboard'){
   camera.position.set(previous.x,eyeHeight.current,previous.z);
   return;
  }
  const stick=useAppStore.getState().joystickMove;
  control.stick=worldLocked()?neutral:{x:stick.x,y:-stick.y};
  const next=premiumFrame(control,worldLocked()?0:delta);
  control.yaw=next.yaw;control.pitch=next.pitch;
  position.current=policy.current.constrainMove(previous,{x:previous.x+next.dx,z:previous.z+next.dz});
  camera.position.set(position.current.x,eyeHeight.current,position.current.z);
  camera.rotation.set(control.pitch,control.yaw,0,'YXZ');
 },-2);
 return {position,floorPose,arrive,canTeleport,teleport};
}
