import * as THREE from 'three';
import {premiumFrame} from '../navigation/premiumControlProfile';
import {useLobbyComfort} from '../lobby/lobbyComfort';
import {isPresentationPaused} from '../../features/player-resume-r01/presentationPause';

const emptyKeys=new Set<string>();
/** Same left-stick convention and comfort preference in adjoining rooms. */
export function controllerTravel(session:XRSession|null,yaw:number,delta:number,blocked=false){
 const comfort=useLobbyComfort.getState();
 const axes=Array.from(session?.inputSources??[]).find(s=>s.handedness==='left'&&s.targetRayMode==='tracked-pointer')?.gamepad?.axes;
 const axis=(v:number|undefined)=>Number.isFinite(v)&&Math.abs(v!)>.15?v!:0;
 const enabled=!blocked&&!isPresentationPaused()&&!comfort.teleportOnly;
 const step=premiumFrame({keys:emptyKeys,stick:enabled?{x:axis(axes?.[2]??axes?.[0]),y:axis(axes?.[3]??axes?.[1])}:{x:0,y:0},yaw,pitch:0},delta);
 const scale=comfort.slow?1.4/2.65:1;
 return {dx:step.dx*scale,dz:step.dz*scale};
}

/** Align only the rig on entry, retaining tracked head pitch and native session. */
export function alignSceneRig(player:THREE.Object3D,camera:THREE.Camera,pose:{x:number;z:number;yaw:number},referenceSpace:XRReferenceSpaceType){
 const head=camera.getWorldPosition(new THREE.Vector3());
 const facing=new THREE.Euler().setFromQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y;
 const angle=pose.yaw-facing,turn=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),angle);
 const p=player.getWorldPosition(new THREE.Vector3()).sub(head).applyQuaternion(turn).add(head);
 const q=turn.multiply(player.getWorldQuaternion(new THREE.Quaternion()));
 if(player.parent){player.parent.worldToLocal(p);q.premultiply(player.parent.getWorldQuaternion(new THREE.Quaternion()).invert());}
 player.position.copy(p);player.quaternion.copy(q);player.updateWorldMatrix(true,true);
 camera.getWorldPosition(head);player.position.x+=pose.x-head.x;player.position.z+=pose.z-head.z;
 // Vertical tracking is owned once per native reference by NativeRigTracking.
 // A scene transition changes only XZ/yaw; never infer floor from a desktop camera.
 player.updateWorldMatrix(true,true);
}
