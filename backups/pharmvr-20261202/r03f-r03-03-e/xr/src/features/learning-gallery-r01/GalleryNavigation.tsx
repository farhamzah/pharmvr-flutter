import {usePresentationFrame as useFrame} from '../../features/player-resume-r01/usePresentationFrame';
import {XRTravelStop,useXRSnapTurn} from '../../components/xr/XRComfort';
import {alignSceneRig,controllerTravel} from '../../components/xr/sceneTravel';
import {nativeRigReady} from '../../components/xr/NativeRigTracking';
import {useAppStore} from '../../stores/useAppStore';
import {useEffect,useLayoutEffect,useRef,type MutableRefObject} from 'react';
import {useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {premiumControls,premiumFrame,premiumMovementKeys,type PremiumInput} from '../../components/navigation/premiumControlProfile';
import type {PlayerNavigationPolicy} from '../../components/navigation/PlayerController';
import {balanceKinds,type BalanceKind} from '../../components/weighing/balancePractice';
import {balanceFocusPose,benchOperatorPoint} from './weighingBenchLayout';
import {EXHIBITS,type ExhibitId} from './content';
import {mixingFocusPose,mixingOperatorPoint,type MixingKind} from './galleryMixing';

import {formulationExhibits,formulationFocusPose,formulationOperator,type FormulationId} from './formulation';
import {tabletPressPose,type TabletPressInspection} from './tabletPressParts';
import {equipmentPartPose} from './equipmentPart';
import {machinePracticePose} from './machinePractice';
import {granulationPose,type GranulationKind} from './granulationPractice';

const benchPosition=EXHIBITS.find(item=>item.id==='weighing')!.position;
const mixingPosition=EXHIBITS.find(item=>item.id==='mixing')!.position;
const benchStops=balanceKinds.map(kind=>{const point=benchOperatorPoint(benchPosition,kind);return [point.x,point.z] as const;});

/** The adjoining Gallery/Training uses Premium's input convention, with its own existing collision policy. */
export function GalleryNavigation({input,initialPosition,initialYaw,initialPitch=0,policy,blocked,onRelease,onExit,weighingFocus,operatorRequest,focusedMixer,mixingOperatorRequest,focusedFormulation,formulationRequest,pressInspection,focusedGranulation,focusedPractice,focusedPartStation}:{
 input:MutableRefObject<PremiumInput>;initialPosition:[number,number,number];initialYaw:number;initialPitch?:number;
 policy:PlayerNavigationPolicy;blocked:boolean;onRelease:()=>void;onExit?:()=>void;weighingFocus?:BalanceKind;operatorRequest:MutableRefObject<BalanceKind|undefined>;
 focusedMixer?:MixingKind;mixingOperatorRequest:MutableRefObject<MixingKind|undefined>;
 focusedFormulation?:FormulationId;formulationRequest:MutableRefObject<FormulationId|undefined>;pressInspection?:TabletPressInspection;
 focusedGranulation?:GranulationKind;focusedPractice?:ExhibitId;focusedPartStation?:ExhibitId;
}){
 const {camera,gl}=useThree(),{player,isPresenting,referenceSpace}=useXR();
 const platform=useAppStore(state=>state.platform);useXRSnapTurn(blocked);
 const compactLandscape=useThree(({size})=>size.height<=570&&size.width>size.height);
 const narrow=useThree(state=>state.size.width<=700)&&!compactLandscape;
 const focus=focusedPartStation?equipmentPartPose(focusedPartStation,narrow,compactLandscape):weighingFocus?balanceFocusPose(benchPosition,weighingFocus,narrow,compactLandscape):
  focusedMixer?mixingFocusPose(mixingPosition,focusedMixer,narrow,compactLandscape):
  focusedFormulation?formulationFocusPose(focusedFormulation,narrow,compactLandscape):
  pressInspection?tabletPressPose(pressInspection,narrow,compactLandscape):focusedGranulation?granulationPose(focusedGranulation,narrow,compactLandscape):
  focusedPractice?machinePracticePose(focusedPractice,narrow,compactLandscape):undefined;
 const focusLens=Boolean(focus)&&!isPresenting&&platform!=='cardboard';
 useLayoutEffect(()=>{
  if(!focusLens||!(camera instanceof THREE.PerspectiveCamera))return;
  const original=camera.zoom;
  camera.zoom=original*(focusedPartStation?narrow?.86:1:focusedPractice?narrow?.88:1:focusedGranulation?narrow?.69:1:pressInspection?narrow?.70:1:(focusedMixer||focusedFormulation)?narrow?.552:compactLandscape?1.17:1.08:narrow?.97:compactLandscape?1.30:1.26);camera.updateProjectionMatrix();
  return()=>{camera.zoom=original;camera.updateProjectionMatrix();};
 },[camera,focusLens,narrow,compactLandscape,focusedMixer,focusedFormulation,pressInspection,focusedGranulation,focusedPractice,focusedPartStation]);
 const position=useRef({x:initialPosition[0],z:initialPosition[2]}),enteredXR=useRef(false),allowEntry=useRef(true);
 const focusOrigin=useRef<{x:number;z:number}>();
 const latest=useRef({policy,blocked});latest.current={policy,blocked};
 const head=new THREE.Vector3(),direction=new THREE.Vector3();
 useLayoutEffect(()=>{
  position.current={x:initialPosition[0],z:initialPosition[2]};
  input.current.yaw=initialYaw;input.current.pitch=initialPitch;
  if(!isPresenting&&platform!=='cardboard'){camera.position.set(...initialPosition);camera.rotation.set(initialPitch,initialYaw,0,'YXZ');}else if(!isPresenting){camera.position.set(initialPosition[0],camera.position.y,initialPosition[2]);}
 },[camera,initialPosition,initialYaw,initialPitch,input]);
 useEffect(()=>{
  const canvas=gl.domElement;let look:{id:number;x:number;y:number}|null=null;
  const clear=()=>{const held=look;look=null;allowEntry.current=false;if(held&&canvas.hasPointerCapture(held.id))canvas.releasePointerCapture(held.id);input.current.keys.clear();input.current.stick={x:0,y:0};onRelease();};
  const editable=(target:EventTarget|null)=>target instanceof Element&&Boolean(target.closest('input,textarea,select,button,a,[contenteditable=true]'));
  const down=(e:KeyboardEvent)=>{const key=e.key.toLowerCase();if(latest.current.blocked||e.altKey||e.ctrlKey||e.metaKey||editable(e.target))return;if(premiumMovementKeys.includes(key)){e.preventDefault();input.current.keys.add(key);}};
  // Key release must work even after focus changes to a form or modal.
  const up=(e:KeyboardEvent)=>input.current.keys.delete(e.key.toLowerCase());
  const focus=(e:FocusEvent)=>{if(editable(e.target))clear();};
  const start=(e:PointerEvent)=>{if(latest.current.blocked||e.target!==canvas||e.button!==0||look)return;e.preventDefault();if(document.activeElement instanceof HTMLElement&&document.activeElement!==canvas)document.activeElement.blur();canvas.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY};};
  const move=(e:PointerEvent)=>{if(!look||look.id!==e.pointerId||latest.current.blocked)return;const c=input.current;c.yaw-=(e.clientX-look.x)*premiumControls.look;c.pitch=THREE.MathUtils.clamp(c.pitch-(e.clientY-look.y)*premiumControls.look,-premiumControls.pitchLimit,premiumControls.pitchLimit);look.x=e.clientX;look.y=e.clientY;};
  const end=(e:PointerEvent)=>{if(look?.id===e.pointerId)look=null;};
  const visibility=()=>{if(document.hidden)clear();};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',visibility);document.addEventListener('focusin',focus);
  canvas.addEventListener('pointerdown',start);window.addEventListener('pointermove',move);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  return()=>{clear();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('focusin',focus);canvas.removeEventListener('pointerdown',start);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);canvas.removeEventListener('lostpointercapture',end);};
 },[gl,input,onRelease]);
 useLayoutEffect(()=>{if(blocked){allowEntry.current=false;input.current.keys.clear();input.current.stick={x:0,y:0};onRelease();}},[blocked,input,onRelease]);
 useFrame((_,delta)=>{
  if(isPresenting&&!nativeRigReady(player))return;
  const c=input.current,before=position.current,{policy,blocked}=latest.current;let next=before;
  const constrain=(x:number,z:number)=>policy.constrainMove(next,{x,z});
  if(isPresenting){
   camera.getWorldPosition(head);
   if(!enteredXR.current){enteredXR.current=true;alignSceneRig(player,camera,{...before,yaw:initialYaw},referenceSpace);}
   else{
    camera.getWorldDirection(direction);
    const requested=operatorRequest.current,mixingRequest=mixingOperatorRequest.current,formulationStop=formulationRequest.current;
    operatorRequest.current=undefined;mixingOperatorRequest.current=undefined;formulationRequest.current=undefined;
    const operatorFocused=focusedMixer||focusedFormulation;
    if(operatorFocused&&!focusOrigin.current)focusOrigin.current={x:head.x,z:head.z};
    const restore=operatorFocused?undefined:focusOrigin.current;
    if(restore)focusOrigin.current=undefined;
    const operator=requested&&weighingFocus===requested?benchOperatorPoint(benchPosition,requested):
     mixingRequest&&mixingRequest===focusedMixer?mixingOperatorPoint(mixingPosition):
     formulationStop&&formulationStop===focusedFormulation?formulationOperator(formulationStop):restore;
    const stick=controllerTravel(gl.xr.getSession(),Math.atan2(-direction.x,-direction.z),delta,blocked);
    next=operator&&policy.canRelocate({x:head.x,z:head.z},operator)?operator:constrain(head.x+stick.dx,head.z+stick.dz);
    player.position.x+=next.x-head.x;player.position.z+=next.z-head.z;player.updateWorldMatrix(true,true);
   }
   camera.getWorldDirection(direction);c.yaw=Math.atan2(-direction.x,-direction.z);c.pitch=Math.asin(THREE.MathUtils.clamp(direction.y,-1,1));
  }else{
   if(enteredXR.current){player.position.set(0,0,0);player.quaternion.identity();focusOrigin.current=undefined;}enteredXR.current=false;
   if(focus&&platform!=='cardboard'){
    camera.position.set(...focus.position);camera.rotation.set(focus.pitch,focus.yaw,0,'YXZ');return;
   }
   if(platform==='cardboard'){camera.position.set(next.x,camera.position.y,next.z);}else{
   const inherited=allowEntry.current?policy.entryIntent?.():undefined;
   const held=inherited&&!c.keys.size&&!c.stick.x&&!c.stick.y?{...c,stick:{x:inherited.x,y:inherited.z}}:c;
   const frame=premiumFrame(held,blocked?0:delta);c.yaw=frame.yaw;c.pitch=frame.pitch;
   if(!blocked)next=constrain(before.x+frame.dx,before.z+frame.dz);
   camera.position.set(next.x,initialPosition[1],next.z);camera.rotation.set(c.pitch,c.yaw,0,'YXZ');
   }
  }
  position.current=next;
  if(!blocked&&Math.abs(next.x)<1.08&&next.z>14.3)onExit?.();
 });
 const stops:readonly (readonly [number,number])[]=[[0,10.4],[0,12.1],[0,14.5],...benchStops,[-6.5,9.5],[-10,9.5],[-13.0,9.5],[-16.7,9.5],[-20.4,9.5],...formulationExhibits.flatMap(item=>{
  const {x,z}=formulationOperator(item.id);return [[-20.4,z],[x,z]] as const;
 }),...[-4.1,4.1].flatMap(x=>[7,3,-2.5,-6,-10,-14].map(z=>[x,z] as [number,number])),[0,-14],[0,-18],[0,-20],[0,-24],...[-4.1,4.1].flatMap(x=>[-24,-28,-32,-36,-38].map(z=>[x,z] as [number,number])),[9.5,9.5],[12,9.5],[16,9.5],[20,9.5],[24,9.5],[28,9.5],[32,9.5],[31,5],[31,0],[31,-5],[26,-5],[21,-5],[16,-5]];
 const allowed=(x:number,z:number)=>!latest.current.blocked&&(isPresenting||platform==='cardboard')&&latest.current.policy.canRelocate(position.current,{x,z});
 const teleport=(x:number,z:number)=>{if(!allowed(x,z))return;if(isPresenting){camera.getWorldPosition(head);player.position.x+=x-head.x;player.position.z+=z-head.z;player.updateWorldMatrix(true,true);}else camera.position.set(x,camera.position.y,z);position.current={x,z};if(Math.abs(x)<1.08&&z>14.3)onExit?.();};
 return <>{stops.map(([x,z])=><XRTravelStop key={x+':'+z} id={'gallery-travel-'+x+':'+z} at={[x,z]} canActivate={()=>allowed(x,z)} activate={()=>teleport(x,z)}/>)}</>;
}
