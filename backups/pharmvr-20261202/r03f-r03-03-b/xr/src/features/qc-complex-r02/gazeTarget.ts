import * as THREE from 'three';

/** Resolve only the first visible target; an opaque wall/closed leaf occludes it. */
export function gazeTarget(hits:readonly THREE.Intersection[],scene:THREE.Scene,mode:string):THREE.Object3D|null{
 for(const hit of hits){
  let node:THREE.Object3D|null=hit.object,target:THREE.Object3D|null=null,ignore=false,blocked=false;
  while(node&&node!==scene){
   if(!node.visible||node.userData.ignoreGaze){ignore=true;break;}
   if(node.userData.interactive){
    const modes=node.userData.allowedModes as string[]|undefined;
    if(node.userData.disabled||modes&&!modes.includes(mode)){blocked=true;break;}
    target??=node;
   }
   node=node.parent;
  }
  if(ignore)continue;
  if(blocked)return null;
  if(target)return target;
  if(hit.object instanceof THREE.Mesh){const materials=Array.isArray(hit.object.material)?hit.object.material:[hit.object.material];
   if(materials.some(m=>!m.transparent||m.opacity>=.6))return null;
  }
 }
 return null;
}
