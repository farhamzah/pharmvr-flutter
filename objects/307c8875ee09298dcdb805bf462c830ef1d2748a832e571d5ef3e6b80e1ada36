import {Box3,Group,InstancedMesh,Matrix4,Mesh,MeshStandardMaterial,Object3D,Vector3} from 'three';
import type {EquipmentLesson} from './types';

/** Take a static inspection copy. No callbacks, lights, lot material or process animations are copied. */
export function inspectAssembly(entry:EquipmentLesson,source:Object3D){
  source.updateWorldMatrix(true,true);
  const inverse=source.matrixWorld.clone().invert(),groups=new Map<string,Group>(),bounds=new Map<string,Box3>();
  const materials=new Map<MeshStandardMaterial,MeshStandardMaterial>();
  const whole=new Box3(),point=new Vector3(),valid=new Set(entry.parts.map(p=>p.id));
  source.traverseVisible(node=>{
    if(!(node instanceof Mesh)||(node instanceof InstancedMesh&&!entry.includeInstances)||Array.isArray(node.material)||!node.geometry.attributes.position)return;
    let id='',excluded=false;
    for(let parent:Object3D|null=node;parent&&parent!==source;parent=parent.parent){
      if(parent.name.startsWith('Part.'))id||=parent.name.slice(5);
      id||=entry.group?.[parent.name]??'';
      if(parent.userData.sceneUI||parent.name==='material'||parent.name==='Coupe pédagogique')excluded=true;
    }
    if(excluded&&!id)return;
    if(!valid.has(id))id='';
    let group=groups.get(id);
    if(!group){group=new Group();group.name=id?'Assembly.'+id:'Assembly.structure';groups.set(id,group);bounds.set(id,new Box3());}
    const original=node.material as MeshStandardMaterial;
    let material=materials.get(original);
    if(!material){
      material=new MeshStandardMaterial({color:original.color??'#c5d1d0',metalness:Math.min(.32,original.metalness??.1),roughness:.48,
        side:original.side,transparent:original.transparent,opacity:original.transparent?Math.max(.30,original.opacity):1,map:original.map??null});
      materials.set(original,material);
    }
    const transform=inverse.clone().multiply(node.matrixWorld);
    const instances=node instanceof InstancedMesh?node.count:1;
    const local=new Matrix4(),attribute=node.geometry.attributes.position,box=bounds.get(id)!;
    for(let instance=0;instance<instances;instance++){
      const mesh=new Mesh(node.geometry,material);
      if(node instanceof InstancedMesh){
        node.getMatrixAt(instance,local);
        mesh.applyMatrix4(local.premultiply(transform));
      }else mesh.applyMatrix4(transform);
      mesh.userData.finish=material;
      group.add(mesh);
      mesh.updateMatrix();
      for(let i=0;i<attribute.count;i++){
        point.fromBufferAttribute(attribute,i).applyMatrix4(mesh.matrix);
        box.expandByPoint(point);
      }
    }
  });
  for(const box of bounds.values())whole.union(box);
  const missing=entry.parts.filter(p=>!groups.has(p.id));
  if(missing.length)throw Error('Bagian belum terhubung: '+entry.key+' / '+missing.map(p=>p.id).join(', '));
  const focus=new MeshStandardMaterial({color:'#e8a037',metalness:.24,roughness:.38});
  const dim=new MeshStandardMaterial({color:'#839998',transparent:true,opacity:.14,depthWrite:false});
  function dispose(){for(const m of materials.values())m.dispose();focus.dispose();dim.dispose();
    if(entry.prepare){const geometries=new Set<Mesh['geometry']>();source.traverse(n=>{if(n instanceof Mesh)geometries.add(n.geometry);});geometries.forEach(g=>g.dispose());}}
  return {groups,bounds,whole,focus,dim,dispose};
}
export type Assembly=ReturnType<typeof inspectAssembly>;
