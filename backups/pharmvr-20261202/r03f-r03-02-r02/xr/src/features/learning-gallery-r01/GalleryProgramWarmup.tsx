import {usePresentationFrame as useFrame} from '../../features/player-resume-r01/usePresentationFrame';
import {Suspense,useEffect,useState} from 'react';
import {useThree} from '@react-three/fiber';
import {useGLTF} from '@react-three/drei';
import {MeshReflectorMaterial} from '@react-three/drei/materials/MeshReflectorMaterial';
import * as THREE from 'three';
import {galleryAssetFiles,galleryWarmupQueued} from './galleryAssetWarmup';
const urls=[...galleryAssetFiles.map(f=>'/assets/learning-gallery-r01/'+f+'.glb'),...['press-body','turret','process-train'].map(f=>'/assets/tabletting-hero/'+f+'.glb')];
/** Detached public visual material compilation, without a room runtime/controller. */
function CompileGalleryPrograms(){
 const {gl,scene,camera}=useThree(),assets=useGLTF(urls,false);
 useEffect(()=>{
  if(!scene.environment)return;
  const parallel=gl.extensions.has('KHR_parallel_shader_compile');
  if(!parallel)return;
  const work=new THREE.Scene();work.environment=scene.environment;work.fog=new THREE.Fog('#c9e1ed',36,85);
  work.add(new THREE.HemisphereLight('#f1f8ff','#748b91',1.15),new THREE.DirectionalLight('#fff3df',2.5),new THREE.DirectionalLight('#cee9ff',1.1));
  for(let i=0;i<8;i++)work.add(new THREE.PointLight('#d3ecff',13,5.2,2));
  const owned=new Set<THREE.Material>(),seen=new Set<string>();
  const add=(geometry:THREE.BufferGeometry,material:THREE.Material,instanced=false)=>{owned.add(material);const mesh=instanced?new THREE.InstancedMesh(geometry,material,1):new THREE.Mesh(geometry,material);mesh.receiveShadow=true;work.add(mesh);};
  for(const asset of assets)asset.scene.traverse(object=>{
   if(!(object instanceof THREE.Mesh))return;
   for(const original of Array.isArray(object.material)?object.material:[object.material]){
    const key=original.uuid+':'+Object.keys(object.geometry.attributes).sort().join(',');if(seen.has(key))continue;seen.add(key);
    const material=original.clone();material.side=THREE.FrontSide;if(material instanceof THREE.MeshStandardMaterial)material.envMapIntensity=.9;add(object.geometry,material);
    if(object.name.toLowerCase().includes('punch'))add(object.geometry,material.clone(),true);
   }
  });
  const geometry=new THREE.PlaneGeometry(1,1),texture=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
  add(geometry,new THREE.MeshPhysicalMaterial({clearcoat:.5,metalness:.7,roughness:.3}));
  add(geometry,new THREE.MeshPhysicalMaterial({transparent:true,opacity:.14,side:THREE.DoubleSide}));
  const floor=new MeshReflectorMaterial({map:texture,roughness:.27,metalness:.2});floor.defines={USE_BLUR:'',USE_DEPTH:''};floor.hasBlur=true;floor.depthScale=.15;floor.tDiffuse=texture;floor.tDiffuseBlur=texture;floor.tDepth=texture;floor.textureMatrix=new THREE.Matrix4();add(geometry,floor);
  let cancelled=false,finished=false;
  const reflectionTarget=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType});
  const dispose=()=>{owned.forEach(m=>m.dispose());geometry.dispose();texture.dispose();reflectionTarget.dispose();work.clear();};
  const reflectionPrograms=()=>{
   if(cancelled)return Promise.resolve(work);
   // The existing floor renders materials into a linear HDR target as well as the screen.
   // Both shader variants are needed; compiling only the screen pass leaves a cold reflection pass.
   const priorTarget=gl.getRenderTarget(),face=gl.getActiveCubeFace(),mip=gl.getActiveMipmapLevel();
   const viewport=gl.getViewport(new THREE.Vector4()),scissor=gl.getScissor(new THREE.Vector4()),test=gl.getScissorTest();
   try{gl.setRenderTarget(reflectionTarget);return gl.compileAsync(work,camera);}
   finally{gl.setRenderTarget(priorTarget,face,mip);gl.setViewport(viewport);gl.setScissor(scissor);gl.setScissorTest(test);}
  };
  void gl.compileAsync(work,camera).then(reflectionPrograms).then(()=>{finished=true;if(cancelled)dispose();},()=>{finished=true;if(cancelled)dispose();});
  return()=>{cancelled=true;if(finished)dispose();};
 },[assets,camera,gl,scene]);return null;
}
export function GalleryProgramWarmup(){
 const {scene}=useThree(),[enabled,setEnabled]=useState(false);
 useFrame(()=>{if(!enabled&&galleryWarmupQueued()&&scene.environment)setEnabled(true);});
 return enabled?<Suspense fallback={null}><CompileGalleryPrograms/></Suspense>:null;
}
