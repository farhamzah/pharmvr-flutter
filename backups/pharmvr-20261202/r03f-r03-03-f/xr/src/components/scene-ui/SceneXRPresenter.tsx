import {useLayoutEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import UnifiedInteractable from '../navigation/UnifiedInteractable';
import {CanvasSign} from '../lobby/AtriumPrimitives';
import type {SceneUIAction,SceneUIModel} from './sceneUI';
import {resetSceneUIDwell} from './sceneInputScope';
import {fitSpatialPanel} from './spatialPanelPlacement';

function XRAction({action,m,at,width=1.52}:{action:SceneUIAction;m:SceneUIModel;at:[number,number,number];width?:number}){
 return <UnifiedInteractable ui id={`ui:${m.page.id}:${action.id}`} label={action.label} disabled={action.disabled} onSelect={()=>m.dispatch(action.id)}>
  {({hovered,gazeProgress})=><group position={at} userData={{sceneUIAction:action.id}}>
   <CanvasSign text={action.label} width={width} height={.16} bg={action.disabled?'#5a7278':hovered||gazeProgress>0?'#287d87':action.primary?'#e6c68e':'#1b4e5b'} fg={action.primary?'#203c40':'#f7fcf8'}/>
  </group>}
 </UnifiedInteractable>;
}
/** A world-anchored panel can be reached by gaze. It does not chase head orientation. */
export function SceneXRPresenter({model:m,deviceOnly=false}:{model:SceneUIModel;deviceOnly?:boolean}){
 const {camera,scene}=useThree(),{isPresenting,player}=useXR(),group=useRef<THREE.Group>(null);
 const anchor=useRef(new THREE.Vector3()),fitHead=useRef(new THREE.Vector3()),fitClock=useRef(0);
 const lastHead=useRef(new THREE.Vector3()),head=useRef(new THREE.Vector3()),direction=useRef(new THREE.Vector3()),lastRig=useRef(new THREE.Quaternion());
 const showing=isPresenting||m.stereo;
 const place=()=>{
  const panel=group.current;if(!panel)return;panel.scale.setScalar(1);
  camera.getWorldPosition(head.current);
  if(m.modal){
   camera.getWorldQuaternion(panel.quaternion);
   const facing=new THREE.Euler().setFromQuaternion(panel.quaternion,'YXZ');
   // Keep the whole menu above the floor even if entry/sensor pose looks down.
   panel.rotation.set(THREE.MathUtils.clamp(facing.x,-.25,.25),facing.y,0,'YXZ');
   direction.current.set(0,0,-1).applyQuaternion(panel.quaternion);
  }else{
   camera.getWorldDirection(direction.current);direction.current.y=0;
   if(direction.current.lengthSq()<.01)direction.current.set(0,0,-1);direction.current.normalize();
   panel.rotation.set(0,Math.atan2(-direction.current.x,-direction.current.z),0);
  }
  const distance=m.stereo?(m.modal?1.95:1.75):(m.modal?1.65:1.55);
  panel.position.copy(head.current).addScaledVector(direction.current,distance);panel.position.y+=m.modal?0:-.38;
  if(deviceOnly&&!m.modal)panel.position.add(new THREE.Vector3(m.compactSpatial?0:1.18,m.compactSpatial?.38:.28,0).applyQuaternion(panel.quaternion));
  anchor.current.copy(panel.position).sub(head.current);fitHead.current.copy(head.current);fitClock.current=0;
  if(m.compactSpatial)fitSpatialPanel(panel,head.current,scene,m.modal?{left:-.94,right:.94,bottom:-1.12,top:.84}:{left:-.88,right:.88,bottom:-.74,top:-.27});
  lastHead.current.copy(head.current);lastRig.current.copy(player.quaternion);
 };
 useLayoutEffect(()=>{
  if(showing)place();
 },[camera,showing,m.id,m.page.id,m.modal,deviceOnly,m.compactSpatial]);
 useFrame((_,dt)=>{
  const panel=group.current;if(!showing||m.modal||!panel)return;
  camera.getWorldPosition(head.current);
  const jump=head.current.distanceTo(lastHead.current)>.65,turned=lastRig.current.angleTo(player.quaternion)>.02;
  if(jump||turned){place();resetSceneUIDwell();return;}
  // Translate the dock with the viewer while leaving its orientation stable for gaze.
  panel.position.add(head.current.sub(lastHead.current));camera.getWorldPosition(lastHead.current);
  fitClock.current+=dt;if(m.compactSpatial&&fitClock.current>=.2&&lastHead.current.distanceToSquared(fitHead.current)>.0001){panel.position.copy(lastHead.current).add(anchor.current);fitSpatialPanel(panel,lastHead.current,scene,{left:-.88,right:.88,bottom:-.74,top:-.27});fitHead.current.copy(lastHead.current);fitClock.current=0;}
 });
 if(!showing)return null;
 const {index:current,count:pages,actions,text}=m.xrPage;
 return <group ref={group} name={deviceOnly?'SceneUIDeviceActions':'SceneUIXR'} userData={{sceneUI:true,page:m.page.id,modal:m.modal,presenter:'3D',pageIndex:current,pages,deviceOnly}}>
  {deviceOnly&&!m.modal?m.toolbar.filter(a=>['menu','pause','resume',m.stereo?'stereo:exit':'vr:exit'].includes(a.id)).map((a,i)=><XRAction key={a.id} action={m.compactSpatial&&a.id==='stereo:exit'?{...a,label:'Keluar'}:a} m={m} at={m.compactSpatial?[i===0?-.68:.68,i===0?-.52:i===1?-.38:-.64,.01]:[0,-i*.20,.01]} width={m.compactSpatial?.36:.72}/>):m.modal?<>
   <UnifiedInteractable ui id="ui:backdrop" label="Fond panel" disabled onSelect={()=>{}}><mesh position={[0,-.1,-.025]}><planeGeometry args={[1.84,2]}/><meshBasicMaterial color="#f4f8ef"/></mesh></UnifiedInteractable>
   <CanvasSign text={m.page.title} sub={m.location} width={1.65} height={.21} position={[0,.70,0]} bg="#164b58"/>
   <CanvasSign text={text} wrap width={1.62} height={.38} position={[0,.37,0]} bg="#f4f8ef" fg="#234d56"/>
   {actions.filter(a=>!m.paused||a.id!=='resume').map((a,i)=><XRAction key={a.id} action={a} m={m} at={m.compactSpatial?[(i%2===0?-.43:.43),-.1-Math.floor(i/2)*.25,.01]:[0,-.1-i*.17,.01]} width={m.compactSpatial?.76:1.52}/>)}
   {pages>1&&<>
    <XRAction action={m.xrPage.previous} m={m} at={[-.43,-.8,.02]} width={.76}/>
    <XRAction action={m.xrPage.next} m={m} at={[.43,-.8,.02]} width={.76}/>
   </>}
   {!m.paused&&<XRAction action={{id:'back',label:'Kembali'}} m={m} at={[-.43,-1.02,.02]} width={.76}/>}
   <XRAction action={{id:m.paused?'resume':'close',label:m.paused?'Lanjutkan':'Tutup',disabled:m.paused&&m.toolbar.find(a=>a.id==='resume')?.disabled}} m={m} at={[.43,-1.02,.02]} width={.76}/>
  </>:<>
   <CanvasSign text={m.location} sub={m.stereo?'Pratinjau stereo · viewer belum divalidasi':m.mode} width={1.66} height={.18} position={[0,.24,0]}/>
   {m.toolbar.map((a,i)=><XRAction key={a.id} action={a} m={m} at={[(i%3-1)*.56,.02-Math.floor(i/3)*.20,.01]} width={.53}/>)}
   {m.context&&<XRAction action={m.context} m={m} at={[0,-.4,.01]}/>}
  </>}
 </group>;
}
