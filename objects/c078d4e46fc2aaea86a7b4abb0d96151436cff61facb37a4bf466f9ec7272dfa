import * as THREE from 'three';
export type GuardDoorState = 'CLOSED' | 'OPENING' | 'OPEN' | 'CLOSING';
export const GUARD_OPEN_ANGLE = Math.PI * 0.43;
export function advanceGuardAngle(angle:number,state:GuardDoorState,delta:number) {
  const current=Number.isFinite(angle)?Math.max(0,Math.min(GUARD_OPEN_ANGLE,angle)):0;
  const step=Number.isFinite(delta)?Math.max(0,Math.min(.05,delta))*1.15:0;
  return state==='OPENING'?Math.min(GUARD_OPEN_ANGLE,current+step)
    :state==='CLOSING'?Math.max(0,current-step):state==='CLOSED'?0:GUARD_OPEN_ANGLE;
}
/** Authored doors retain cached buffers/materials and exact closed child transforms. */
export function mountGuardHinges(root:THREE.Object3D) {
  root.updateWorldMatrix(true,true);
  const doors:THREE.Object3D[]=[];
  root.traverse(node=>{if(node.userData.semanticName==='Front safety door')doors.push(node);});
  if(doors.length!==2)throw Error('Expected two authored safety doors');
  return doors.map(door=>{
    const bounds=new THREE.Box3().setFromObject(door),center=bounds.getCenter(new THREE.Vector3());
    const side=center.x<0?-1:1;
    const pivot=new THREE.Group();pivot.name=side<0?'Guard left hinge':'Guard right hinge';
    pivot.position.set(side*1.012,1.84,.95);
    root.add(pivot);pivot.attach(door);
    return {pivot,side,door};
  });
}
