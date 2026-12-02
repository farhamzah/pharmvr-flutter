import {useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {resetSceneUIDwell} from '../scene-ui/sceneInputScope';

const readyRigs=new WeakSet<THREE.Object3D>();
export const nativeRigReady=(player:THREE.Object3D)=>readyRigs.has(player);

/** One vertical owner per native session/reference, before any scene mover. */
export class NativeRigPoseOwner{
 private session:XRSession|null=null;
 private reference:XRReferenceSpace|null=null;
 private mode:'local'|'local-floor'='local';
 private generation=0;
 private calibrated=false;
 private fallbackEye=0;
 private detach=()=>{};
 constructor(private readonly recover:()=>void=()=>{}){}
 clear(player:THREE.Object3D){
  ++this.generation;this.detach();this.detach=()=>{};
  this.session=null;this.reference=null;this.calibrated=false;readyRigs.delete(player);
 }
 private bind(space:XRReferenceSpace,mode:'local'|'local-floor',player:THREE.Object3D,camera:THREE.Camera){
  this.reference=space;this.mode=mode;
  const reset=()=>{
   // Rebase only a reset reference. Never add eye-height offsets every frame/route.
   this.fallbackEye=camera.getWorldPosition(new THREE.Vector3()).y;
   this.calibrated=false;readyRigs.delete(player);this.recover();
  };
  space.addEventListener('reset',reset);
  this.detach=()=>space.removeEventListener('reset',reset);
 }
 update(gl:THREE.WebGLRenderer,camera:THREE.Camera,player:THREE.Object3D,frame?:XRFrame){
  const session=gl.xr.getSession();
  if(!gl.xr.isPresenting||!session||!frame){readyRigs.delete(player);if(this.session&&!session)this.clear(player);return false;}
  if(this.session!==session){
   this.clear(player);this.session=session;
   // Preserve the configured pre-entry virtual eye level only for local-only devices.
   // It is not a measurement of a physical floor or the user's height.
   this.fallbackEye=camera.getWorldPosition(new THREE.Vector3()).y;
   const fallback=gl.xr.getReferenceSpace(),generation=this.generation;
   void session.requestReferenceSpace('local-floor').then(space=>{
    if(generation!==this.generation||gl.xr.getSession()!==session)return;
    gl.xr.setReferenceSpace(space);this.bind(space,'local-floor',player,camera);
   }).catch(()=>{
    if(generation!==this.generation||gl.xr.getSession()!==session||!fallback)return;
    this.bind(fallback,'local',player,camera);
   });
   return false;
  }
  if(!this.reference)return false;
  const pose=frame.getViewerPose(this.reference);
  if(!pose){readyRigs.delete(player);return false;}
  // Wait until Three has populated its native camera from this same reference.
  const native=gl.xr.getCamera(),view=pose.views[0];
  if(!view||Array.from(view.transform.matrix).some((value,index)=>Math.abs(value-native.matrix.elements[index])>1e-5)){
   readyRigs.delete(player);return false;
  }
  if(!this.calibrated){
   player.position.y=this.mode==='local-floor'?0:this.fallbackEye-pose.transform.position.y;
   this.calibrated=true;
  }
  player.updateWorldMatrix(true,true);
  // XR5 parents the app camera to player. Three has updated cameraXR from this
  // XRFrame, but normally copies it to the app camera only during render, AFTER
  // R3F movers. Commit the renderer's real pose now; never write a tracked head.
  if(!(camera instanceof THREE.PerspectiveCamera)){readyRigs.delete(player);return false;}
  gl.xr.updateCamera(camera);
  readyRigs.add(player);
  return true;
 }
}

export function NativeRigTracking(){
 const {gl,camera}=useThree(),{player}=useXR();
 const owner=useRef<NativeRigPoseOwner>();
 if(!owner.current)owner.current=new NativeRigPoseOwner(resetSceneUIDwell);
 const recovery=useMemo(()=>{
  const group=new THREE.Group();group.name='XRTrackingRecovery';group.userData.ignoreGaze=true;
  const cover=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({color:'#102e47',depthTest:false,depthWrite:false}));
  cover.renderOrder=31000;cover.raycast=()=>{};group.add(cover);
  const label=document.createElement('canvas');label.width=1024;label.height=256;
  const ctx=label.getContext('2d')!;ctx.fillStyle='#102e47';ctx.fillRect(0,0,1024,256);ctx.textAlign='center';ctx.fillStyle='#f1f9ff';
  ctx.font='bold 48px sans-serif';ctx.fillText('Menyiapkan posisi VR…',512,90);
  ctx.font='28px sans-serif';ctx.fillText('Pelacakan belum siap.',512,155);ctx.fillText('Gunakan menu headset untuk keluar bila tidak pulih.',512,204);
  const texture=new THREE.CanvasTexture(label);texture.colorSpace=THREE.SRGBColorSpace;
  const status=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false,depthWrite:false}));
  status.scale.set(.42,.105,1);status.position.z=.001;status.renderOrder=31001;status.raycast=()=>{};group.add(status);
  group.visible=false;return group;
 },[]);
 useLayoutEffect(()=>{camera.add(recovery);return()=>{camera.remove(recovery);};},[camera,recovery]);
 useEffect(()=>()=>owner.current?.clear(player),[player]);
 useEffect(()=>()=>{recovery.traverse(object=>{if(object instanceof THREE.Mesh)object.geometry.dispose();if(object instanceof THREE.Mesh||object instanceof THREE.Sprite){const material=object.material as THREE.MeshBasicMaterial;if(material.map)material.map.dispose();material.dispose();}});},[recovery]);
 useFrame((_,__,frame)=>{
  owner.current!.update(gl,camera,player,frame);
  // Camera child follows the renderer's current tracked pose even on the first
  // pending frame; no below-floor scene is exposed while a reference is chosen.
  recovery.visible=gl.xr.isPresenting&&!nativeRigReady(player);
  recovery.position.z=-Math.max(.24,camera.near*1.1);
 },-100);
 return null;
}
