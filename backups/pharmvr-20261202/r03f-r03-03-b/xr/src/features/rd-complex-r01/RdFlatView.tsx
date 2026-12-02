import {useLayoutEffect,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {useAppStore} from '../../stores/useAppStore';

/** R&D seam only. The installed sensor writes its fresh raw quaternion at -1.
 * Apply a captured world-up offset at -.75, including during Pause, before gaze/render.
 * Tracked native XR never passes this branch; the shared sensor and rig are unchanged. */
export default function RdFlatView({yaw,seed}:{yaw:number;seed:string}){
 const {camera,controls}=useThree(),{isPresenting}=useXR(),platform=useAppStore(s=>s.platform),native=useAppStore(s=>s.isVRActive);
 const desired=useRef(yaw),offset=useRef<THREE.Quaternion>(),owner=useRef<unknown>();
 const mountRoll=useRef(new THREE.Quaternion()),lastAngle=useRef<number>(),cameraRight=useRef(new THREE.Vector3()),levelRight=useRef(new THREE.Vector3()),cross=useRef(new THREE.Vector3());
 const raw=useRef(new THREE.Quaternion()),parent=useRef(new THREE.Quaternion()),direction=useRef(new THREE.Vector3());
 useLayoutEffect(()=>{desired.current=yaw;offset.current=undefined;owner.current=undefined;},[seed]);
 useFrame(()=>{
  if(isPresenting||native){offset.current=undefined;owner.current=undefined;return;}
  if(platform!=='cardboard'){
   camera.getWorldDirection(direction.current);desired.current=Math.atan2(-direction.current.x,-direction.current.z);offset.current=undefined;owner.current=undefined;return;
  }
  const sensor=controls as unknown as {enabled?:boolean;deviceOrientation?:{type?:string;alpha?:number;beta?:number;gamma?:number}}|undefined;
  const d=sensor?.deviceOrientation;
  if(!sensor||sensor.enabled===false||d?.type!=='deviceorientation'||![d.alpha,d.beta,d.gamma].every(v=>typeof v==='number'&&Number.isFinite(v)))return;
  camera.getWorldQuaternion(raw.current);
  if(!raw.current.toArray().every(Number.isFinite))return;
  const angle=screen.orientation?.angle??Number((window as Window & {orientation?:number}).orientation??0);
  if(owner.current!==controls||!offset.current||angle!==lastAngle.current){
   direction.current.set(0,0,-1).applyQuaternion(raw.current);
   levelRight.current.crossVectors(direction.current,new THREE.Vector3(0,1,0));
   if(levelRight.current.lengthSq()<.0025)return;
   levelRight.current.normalize();cameraRight.current.set(1,0,0).applyQuaternion(raw.current);
   const twist=Math.atan2(direction.current.dot(cross.current.crossVectors(cameraRight.current,levelRight.current)),cameraRight.current.dot(levelRight.current));
   mountRoll.current.setFromAxisAngle(new THREE.Vector3(0,0,-1),twist);lastAngle.current=angle;
   const current=Math.atan2(-direction.current.x,-direction.current.z);
   offset.current=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),desired.current-current);owner.current=controls;
  }
  raw.current.premultiply(offset.current).multiply(mountRoll.current);
  if(camera.parent)raw.current.premultiply(camera.parent.getWorldQuaternion(parent.current).invert());
  camera.quaternion.copy(raw.current);camera.updateWorldMatrix(true,false);
 },-.75);
 return null;
}
