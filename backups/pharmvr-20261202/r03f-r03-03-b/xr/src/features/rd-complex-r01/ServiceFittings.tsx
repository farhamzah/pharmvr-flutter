import {useLayoutEffect,useRef} from 'react';
import {Object3D,type InstancedMesh,type MeshStandardMaterial} from 'three';

export type Fitting={at:[number,number,number];radius:number;length:number;axis?:'x'|'y'|'z'};

/** Static collars, caps and sleeves share one unit cylinder and one draw per finish. */
export function ServiceFittings({items,material,sides=18}:{items:Fitting[];material:MeshStandardMaterial;sides?:number}){
  const mesh=useRef<InstancedMesh>(null);
  useLayoutEffect(()=>{
    if(!mesh.current)return;
    const part=new Object3D();
    items.forEach(({at,radius,length,axis},index)=>{
      part.position.set(...at);
      part.scale.set(radius,length,radius);
      part.rotation.set(axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);
      part.updateMatrix();
      mesh.current!.setMatrixAt(index,part.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate=true;
    mesh.current.computeBoundingSphere();
  },[items]);
  return <instancedMesh ref={mesh} args={[undefined,undefined,items.length]} material={material}>
    <cylinderGeometry args={[1,1,1,sides]}/>
  </instancedMesh>;
}
