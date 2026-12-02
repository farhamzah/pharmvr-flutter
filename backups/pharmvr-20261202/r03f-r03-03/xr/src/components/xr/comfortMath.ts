import * as THREE from 'three';

const discPlane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
const discCache=new WeakMap<THREE.Mesh,{inverse:THREE.Matrix4;ray:THREE.Ray;point:THREE.Vector3}>();
/** Filled .4m target: avoid fan-triangle precision gaps at the exact center. */
export function raycastTravelDisc(this:THREE.Mesh,raycaster:THREE.Raycaster,hits:THREE.Intersection[]){
 let scratch=discCache.get(this);if(!scratch){scratch={inverse:new THREE.Matrix4(),ray:new THREE.Ray(),point:new THREE.Vector3()};discCache.set(this,scratch);}
 scratch.inverse.copy(this.matrixWorld).invert();scratch.ray.copy(raycaster.ray).applyMatrix4(scratch.inverse);
 const point=scratch.ray.intersectPlane(discPlane,scratch.point);
 if(!point||!point.toArray().every(Number.isFinite)||point.x*point.x+point.y*point.y>.4*.4)return;
 point.applyMatrix4(this.matrixWorld);const distance=raycaster.ray.origin.distanceTo(point);
 if(distance<raycaster.near||distance>raycaster.far)return;
 hits.push({distance,point:point.clone(),object:this});
}

export function snapIntent(axis:number,held:boolean){
 if(!Number.isFinite(axis)||Math.abs(axis)<.25)return {held:false,angle:0};
 return !held&&Math.abs(axis)>.75?{held:true,angle:-Math.sign(axis)*Math.PI/6}:{held,angle:0};
}
/** Turn the rig around the head. Never write the headset camera's pose. */
export function snapRig(player:THREE.Object3D,head:THREE.Vector3,angle:number){
 if(!Number.isFinite(angle)||!head.toArray().every(Number.isFinite))return;
 const turn=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),angle);
 const p=player.getWorldPosition(new THREE.Vector3()).sub(head).applyQuaternion(turn).add(head);
 const q=turn.multiply(player.getWorldQuaternion(new THREE.Quaternion()));
 if(player.parent){player.parent.worldToLocal(p);q.premultiply(player.parent.getWorldQuaternion(new THREE.Quaternion()).invert());}
 player.position.copy(p);player.quaternion.copy(q);player.updateWorldMatrix(true,true);
}
