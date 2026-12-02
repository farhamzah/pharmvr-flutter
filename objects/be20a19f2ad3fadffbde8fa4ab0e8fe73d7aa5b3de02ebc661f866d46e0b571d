import {Box3, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Object3D, Vector3} from 'three';
import {lessonFor, pressLessons, type PressPartId} from './pressLessons';

export type PressAssembly = ReturnType<typeof prepareInspection>['assemblies'][number];
const noPicking = () => {};

/** Keep every mesh in machine coordinates, including the transforms of nested bearings and punch instances. */
export function prepareInspection(root:Group) {
  root.updateWorldMatrix(true,true);
  const fromWorld = root.matrixWorld.clone().invert();
  const assemblies = [...pressLessons.map(p=>p.id), 'frame' as const].map(id=>({
    id, model:new Group(), representative:new Group(), point:new Vector3(), bounds:new Box3(),
  }));
  const local = new Matrix4(), instance = new Matrix4();
  root.traverse(object=>{
    if (!(object instanceof Mesh)) return;
    let part:PressPartId|'frame'|undefined, lid=false, example=true;
    for (let n:Object3D|null=object;n&&n!==root;n=n.parent) {
      if (n.name==='material'||n.name==='Tablet pada jalur ejeksi') return;
      if (n.name==='feed-cover') lid=true;
      if (n.userData.station!==undefined && n.userData.station!==0) example=false;
      part??=lessonFor(n.userData.pressPart??n.name)?.id;
    }
    const assembly=assemblies.find(a=>a.id===(part??'frame'))!;
    local.multiplyMatrices(fromWorld,object.matrixWorld);
    const instanced=object instanceof InstancedMesh;
    for(let i=0;i<(instanced?object.count:1);i++){
      const mesh=new Mesh(object.geometry,object.material);
      mesh.matrix.copy(local);
      if(instanced){object.getMatrixAt(i,instance);mesh.matrix.multiply(instance);}
      mesh.matrix.decompose(mesh.position,mesh.quaternion,mesh.scale);
      mesh.userData.cover=lid;
      mesh.userData.example=example&&i===0;
      mesh.userData.baseMaterial=object.material;
      assembly.model.add(mesh);
      if(example&&i===0&&!lid){
        const detail=new Mesh(mesh.geometry,mesh.material);
        detail.applyMatrix4(mesh.matrix);detail.raycast=noPicking;
        assembly.representative.add(detail);
      }
    }
  });
  for(const assembly of assemblies){
    assembly.bounds.setFromObject(assembly.representative);
    if(assembly.bounds.isEmpty())continue;
    const near=assembly.bounds.getCenter(new Vector3());
    near.z=assembly.bounds.max.z;
    let nearest=Infinity;
    const candidate=new Vector3();
    for(const child of assembly.representative.children){
      const mesh=child as Mesh, pos=mesh.geometry.getAttribute('position');
      for(let i=0;i<pos.count;i++){
        candidate.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrix);
        const distance=candidate.distanceToSquared(near);
        if(distance<nearest){assembly.point.copy(candidate);nearest=distance;}
      }
    }
  }
  return {assemblies};
}

/** Presentation materials are private to this inspection. Geometry and the operating model stay shared. */
export function inspectionFinishes(){
  const selected=new MeshStandardMaterial({color:'#ffc456',emissive:'#a64a08',emissiveIntensity:.22,metalness:.38,roughness:.33});
  const muted=new MeshStandardMaterial({color:'#929ca0',metalness:.28,roughness:.61});
  const guard=new MeshStandardMaterial({color:'#51aaa5',transparent:true,opacity:.065,depthWrite:false});
  return {selected,muted,guard};
}
