import {Group,Mesh,MeshStandardMaterial,type BufferGeometry} from 'three';
import {Kit,swatches,type V} from '../rd-complex-r01/DGeometry';
type Finish=keyof typeof swatches;
const materials=new Map<Finish,MeshStandardMaterial>();
export function kitPart(build:(k:Kit)=>void,classify:(mat:Finish,p:V)=>string){
 const batches=new Map<string,Kit>();
 class InspectionKit extends Kit{
   add(mat:Finish,geometry:BufferGeometry,p:V,rotation:V=[0,0,0]){
     const id=classify(mat,p);let batch=batches.get(id);
     if(!batch){batch=new Kit();batches.set(id,batch);}batch.add(mat,geometry,p,rotation);
   }
 }
 build(new InspectionKit());const root=new Group();
 for(const [id,batch] of batches){const part=new Group();if(id)part.name='Part.'+id;root.add(part);
   for(const {mat,geom} of batch.done()){
     let surface=materials.get(mat);if(!surface){const [color,metalness,roughness]=swatches[mat];surface=new MeshStandardMaterial({color,metalness,roughness,transparent:mat==='glass',opacity:mat==='glass'?.24:1});materials.set(mat,surface);}
     part.add(new Mesh(geom,surface));
   }
 }return root;
}
