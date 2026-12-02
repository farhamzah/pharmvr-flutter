import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Mesh, Vector2, type MeshStandardMaterial } from 'three';

export const VIRA_MODEL = '/assets/models/vira_hologram.glb';
export const VIRA_FLOOR_OFFSET = .9504541158676147;
const normalScale=new Vector2(.20,.20);

export function useViraArt(){
 const {scene}=useGLTF(VIRA_MODEL,false);
 return useMemo(()=>{
   let surface:Mesh|undefined;
   scene.traverse(node=>{if(!surface&&node instanceof Mesh)surface=node;});
   if(!surface)throw Error('Missing approved Vira surface');
   const material=(Array.isArray(surface.material)?surface.material[0]:surface.material) as MeshStandardMaterial;
   return {geometry:surface.geometry,material};
 },[scene]);
}

export function ViraSurface({source,motion}:{source:MeshStandardMaterial;motion?:MeshStandardMaterial['onBeforeCompile']}){
 return <meshStandardMaterial map={source.map} color={source.color} normalMap={source.normalMap}
   normalScale={normalScale} metalness={0} roughness={.80} onBeforeCompile={motion}
   customProgramCacheKey={motion?()=> 'pharmvr-vira-natural-movement-01':undefined}/>;
}

/** Subtle cloth weave with screen-space attenuation to prevent shimmer in the mirror. */
export const weaveCloth:MeshStandardMaterial['onBeforeCompile']=shader=>{
 shader.vertexShader='varying vec3 clothPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclothPoint=position;');
 shader.fragmentShader='varying vec3 clothPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 threadPoint=clothPoint*720.0;
   float detail=1.0-smoothstep(.70,2.55,length(fwidth(threadPoint)));
   float weave=(cos(threadPoint.y)*cos(threadPoint.x+.55*threadPoint.z))+.50*cos(threadPoint.y*2.3+threadPoint.z*.64);
   float folds=.025*sin(clothPoint.y*34.0+clothPoint.x*17.0);
   diffuseColor.rgb*=1.0+detail*.033*weave+folds;
 `);
};
