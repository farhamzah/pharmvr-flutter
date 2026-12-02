import {useEffect,useLayoutEffect,useMemo,useRef,type MutableRefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {useAppStore} from '../../stores/useAppStore';
import {premiumControls,premiumFrame,premiumMovementKeys,type PremiumInput} from '../../components/navigation/premiumControlProfile';
import {XRTravelStop,useXRSnapTurn} from '../../components/xr/XRComfort';
import {nativeRigReady} from '../../components/xr/NativeRigTracking';
import {alignSceneRig,controllerTravel} from '../../components/xr/sceneTravel';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';
import {SPAWN,ROOM_LOOK_AT,canStand,moveInSecondaryPacking,type Point} from './secondary/navigation';

export type SecondaryPose=Point&{yaw:number;pitch:number};
export const secondarySpawn:SecondaryPose={x:SPAWN[0],z:SPAWN[2],yaw:Math.atan2(SPAWN[0]-ROOM_LOOK_AT[0],SPAWN[2]-ROOM_LOOK_AT[2]),pitch:Math.atan2(ROOM_LOOK_AT[1]-SPAWN[1],Math.hypot(ROOM_LOOK_AT[0]-SPAWN[0],ROOM_LOOK_AT[2]-SPAWN[2]))};
const stops:readonly (readonly [number,number])[]=[[-3,7.6],[-6,7.6],[-7.1,5.5],[-6,3],[-9,2.8],[-9,-1.8],[-6,-3],[-3,-3],[0,-3],[3,-3],[6,-3],[9,-3],[9.6,6],[6,6.5],[3,6.8],[0,6.8],[-.5,6.2],[3.8,1.8],[11.6,6]];

/** The only room mover. Shared Premium tuning, pointer/stick component, native rig
 * entry, snap turn and travel targets bind to the unchanged R01 collision policy. */
export default function SecondaryHostNavigation({input,pose,door,live,blocked,onInteract}:{input:MutableRefObject<PremiumInput>;pose:MutableRefObject<SecondaryPose>;door:MutableRefObject<number>;live:()=>boolean;blocked:boolean;onInteract:()=>void}){
 const {camera,gl}=useThree(),{isPresenting,player}=useXR();
 const spatial=useAppStore(s=>s.isVRActive||s.platform==='cardboard');
 const latest=useRef({live,blocked,onInteract});latest.current={live,blocked,onInteract};
 const lastXR=useRef(false),head=useRef(new THREE.Vector3()),direction=useRef(new THREE.Vector3()),drag=useRef<{id:number;x:number;y:number}>();
 const cancel=useRef(()=>{}),nativeNeutral=useRef(true);
 const frozen=()=>latest.current.blocked||!latest.current.live()||isPresentationPaused();
 const screen=()=>!useAppStore.getState().isVRActive&&useAppStore.getState().platform!=='cardboard';
 const options=()=>({doorFraction:door.current,includeConnector:true});
 useXRSnapTurn(()=>frozen()||isPresenting&&!nativeRigReady(player));
 useLayoutEffect(()=>{if(frozen()||spatial)cancel.current();},[blocked,live,spatial]);
 useLayoutEffect(()=>{
  const previous=gl.domElement.dataset.movementOwner;
  if(previous&&previous!=='secondary-host-r01')throw Error('Secondary requires the preceding movement owner to be suspended.');
  gl.domElement.dataset.movementOwner='secondary-host-r01';
  if(!isPresenting){player.position.set(0,0,0);player.quaternion.identity();camera.position.set(pose.current.x,SPAWN[1],pose.current.z);camera.rotation.set(pose.current.pitch,pose.current.yaw,0,'YXZ');}
  return()=>{if(gl.domElement.dataset.movementOwner==='secondary-host-r01'){if(previous)gl.domElement.dataset.movementOwner=previous;else delete gl.domElement.dataset.movementOwner;}};
 },[]);
 useEffect(()=>{
  const canvas=gl.domElement;
  const clear=()=>{const id=drag.current?.id;drag.current=undefined;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);input.current.keys.clear();input.current.stick={x:0,y:0};};cancel.current=clear;
  const typing=(t:EventTarget|null)=>t instanceof HTMLElement&&Boolean(t.closest('button,input,textarea,select,[contenteditable=true]'));
  const down=(e:KeyboardEvent)=>{if(frozen()||!screen()||typing(e.target)||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();if(premiumMovementKeys.includes(k)){input.current.keys.add(k);e.preventDefault();}if(k==='e'&&!e.repeat){clear();latest.current.onInteract();}};
  const up=(e:KeyboardEvent)=>input.current.keys.delete(e.key.toLowerCase());
  const press=(e:PointerEvent)=>{if(e.button>0||frozen()||!screen())return;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
  const move=(e:PointerEvent)=>{const p=drag.current;if(!p||p.id!==e.pointerId)return;if(frozen()||!screen()){clear();return;}input.current.yaw-=(e.clientX-p.x)*premiumControls.look;input.current.pitch=THREE.MathUtils.clamp(input.current.pitch-(e.clientY-p.y)*premiumControls.look,-premiumControls.pitchLimit,premiumControls.pitchLimit);drag.current={id:p.id,x:e.clientX,y:e.clientY};};
  const hidden=()=>{if(document.hidden)clear();};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',hidden);
  canvas.addEventListener('pointerdown',press);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',clear);canvas.addEventListener('pointercancel',clear);canvas.addEventListener('lostpointercapture',clear);
  return()=>{clear();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',hidden);canvas.removeEventListener('pointerdown',press);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',clear);canvas.removeEventListener('pointercancel',clear);canvas.removeEventListener('lostpointercapture',clear);};
 },[gl,input]);
 useFrame((_,dt)=>{
  const c=input.current,prior=pose.current,stop=frozen();
  if(stop)nativeNeutral.current=true;
  if(isPresenting){
   if(!nativeRigReady(player)){cancel.current();lastXR.current=false;nativeNeutral.current=true;return;}
   camera.getWorldPosition(head.current);
   if(!lastXR.current){alignSceneRig(player,camera,prior,'local');lastXR.current=true;nativeNeutral.current=true;camera.getWorldPosition(head.current);}
   const axes=Array.from(gl.xr.getSession()?.inputSources??[]).find(s=>s.handedness==='left'&&s.targetRayMode==='tracked-pointer')?.gamepad?.axes;
   if(Math.abs(axes?.[2]??axes?.[0]??0)<.15&&Math.abs(axes?.[3]??axes?.[1]??0)<.15)nativeNeutral.current=false;
   camera.getWorldDirection(direction.current);c.yaw=Math.atan2(-direction.current.x,-direction.current.z);
   const physical=stop?prior:moveInSecondaryPacking(prior,{x:head.current.x,z:head.current.z},options());
   const step=controllerTravel(gl.xr.getSession(),c.yaw,dt,stop||nativeNeutral.current);
   const next=moveInSecondaryPacking(physical,{x:physical.x+step.dx,z:physical.z+step.dz},options());
   player.position.x+=next.x-head.current.x;player.position.z+=next.z-head.current.z;pose.current={...prior,...next,yaw:c.yaw};
  }else{
   if(lastXR.current){player.position.set(0,0,0);player.quaternion.identity();lastXR.current=false;}
   if(useAppStore.getState().platform==='cardboard'){camera.getWorldDirection(direction.current);c.yaw=Math.atan2(-direction.current.x,-direction.current.z);c.pitch=Math.asin(THREE.MathUtils.clamp(direction.current.y,-1,1));}
   else{const step=premiumFrame(c,dt);c.yaw=step.yaw;c.pitch=step.pitch;if(!stop)pose.current={...prior,...moveInSecondaryPacking(prior,{x:prior.x+step.dx,z:prior.z+step.dz},options())};camera.rotation.set(c.pitch,c.yaw,0,'YXZ');}
   pose.current={...pose.current,yaw:c.yaw,pitch:c.pitch};camera.position.set(pose.current.x,SPAWN[1],pose.current.z);
  }
  if(stop){c.keys.clear();c.stick={x:0,y:0};}
 },-2);
 const canTravel=(x:number,z:number)=>{
  if(frozen()||isPresenting&&!nativeRigReady(player)||Math.hypot(x-pose.current.x,z-pose.current.z)>6.8||!canStand(x,z,options()))return false;
  const safe=moveInSecondaryPacking(pose.current,{x,z},options());return Math.hypot(safe.x-x,safe.z-z)<.04;
 };
 const selectTravel=(x:number,z:number)=>{if(!canTravel(x,z))return;cancel.current();if(isPresenting){camera.getWorldPosition(head.current);player.position.x+=x-head.current.x;player.position.z+=z-head.current.z;}pose.current={...pose.current,x,z};};
 const targets=useMemo(()=>stops,[]);
 return <>{targets.map(([x,z])=><XRTravelStop key={x+':'+z} id={'secondary-travel-'+x+':'+z} at={[x,z]} canActivate={()=>canTravel(x,z)} activate={()=>selectTravel(x,z)}/>)}</>;
}
