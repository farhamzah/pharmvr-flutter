import {InstancedMesh,Matrix4,Mesh,Vector3} from 'three';
import type {SpatialPlacement} from '../../components/scene-ui/SceneSpatialPanel';

// Reserve an angular gap between the visible specimen and its spatial controls.
// The specimen is re-framed at each measurement step, independently of the operator's head.
export const placeBesideSpecimen=(nodeName:string):SpatialPlacement=>(panel,eye,scene,fit,initial)=>{
  const specimen=scene.getObjectByName(nodeName);
  if(!specimen){if(initial)fit();return;}
  specimen.updateWorldMatrix(true,true);
  const forward=specimen.getWorldPosition(new Vector3()).sub(eye);forward.y=0;
  if(forward.lengthSq()<.0001){if(initial)fit();return;}
  forward.normalize();
  const right=forward.clone().cross(new Vector3(0,1,0)),point=new Vector3(),matrix=new Matrix4(),instance=new Matrix4();
  const origin=panel.getWorldPosition(new Vector3()),side=origin.clone().sub(eye).dot(right)<0?-1:1;
  const azimuth=(p:Vector3)=>Math.atan2(side*p.dot(right),p.dot(forward));
  let edge=0;
  specimen.traverseVisible(mesh=>{
    if(!(mesh instanceof Mesh))return;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    const b=mesh.geometry.boundingBox;
    if(!b||b.isEmpty())return;
    const count=mesh instanceof InstancedMesh?mesh.count:1;
    for(let n=0;n<count;n++){
      if(mesh instanceof InstancedMesh){
        mesh.getMatrixAt(n,instance);
        if(Math.abs(instance.determinant())<1e-12)continue;
        matrix.multiplyMatrices(mesh.matrixWorld,instance);
      }else matrix.copy(mesh.matrixWorld);
      for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
        point.set(x,y,z).applyMatrix4(matrix).sub(eye);
        if(point.dot(forward)>.05)edge=Math.max(edge,azimuth(point));
      }
    }
  });
  let innerEdge=Math.PI;
  for(const x of [-.98,.98])for(const y of [-1.06,.96]){
    panel.localToWorld(point.set(x,y,0)).sub(eye);
    innerEdge=Math.min(innerEdge,azimuth(point));
  }
  if(!initial&&innerEdge>edge+.13)return;
  const distance=1.95,angle=edge+Math.atan2(.98*.66,distance)+.19;
  const at=eye.clone().addScaledVector(forward,distance*Math.cos(angle)).addScaledVector(right,side*distance*Math.sin(angle));
  at.y=eye.y-.08;
  panel.position.copy(panel.parent?panel.parent.worldToLocal(at):at);
  panel.lookAt(eye);panel.scale.setScalar(.66);panel.updateWorldMatrix(true,true);
  fit();
};
