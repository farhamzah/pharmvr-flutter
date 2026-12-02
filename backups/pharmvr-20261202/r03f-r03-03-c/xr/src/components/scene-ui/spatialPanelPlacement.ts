import * as THREE from 'three';

/** Keep the same angular layout in front of nearby opaque furniture, without
 * changing gaze occlusion or turning a panel after the user starts selecting it. */
export function fitSpatialPanel(panel:THREE.Group,head:THREE.Vector3,scene:THREE.Scene,bounds:{left:number;right:number;bottom:number;top:number},scale=1){
 panel.scale.setScalar(scale);panel.updateWorldMatrix(true,true);
 const points=[[0,0],[bounds.left,bounds.bottom],[bounds.right,bounds.bottom],[bounds.left,bounds.top],[bounds.right,bounds.top]],ray=new THREE.Raycaster(),target=new THREE.Vector3(),direction=new THREE.Vector3();
 let ratio=1;
 for(const[x,y]of points){
  target.set(x,y,0);panel.localToWorld(target);direction.copy(target).sub(head);const distance=direction.length();if(distance<.01)continue;
  ray.set(head,direction.divideScalar(distance));ray.near=.025;ray.far=distance;
  for(const hit of ray.intersectObjects(scene.children,true)){
   let ignore=false;for(let node:THREE.Object3D|null=hit.object;node&&node!==scene;node=node.parent){if(!node.visible||node.userData.sceneUI||node.userData.ignoreGaze){ignore=true;break;}}
   if(ignore||!(hit.object instanceof THREE.Mesh))continue;
   const materials=Array.isArray(hit.object.material)?hit.object.material:[hit.object.material];
   if(!materials.some(m=>!m.transparent||m.opacity>=.6))continue;
   ratio=Math.min(ratio,Math.max(.06,(hit.distance-.32)/distance));break;
  }
 }
 const world=panel.getWorldPosition(new THREE.Vector3()).sub(head).multiplyScalar(ratio).add(head);
 if(panel.parent)panel.parent.worldToLocal(world);panel.position.copy(world);panel.scale.setScalar(scale*ratio);panel.userData.spatialFitScale=ratio;
}
