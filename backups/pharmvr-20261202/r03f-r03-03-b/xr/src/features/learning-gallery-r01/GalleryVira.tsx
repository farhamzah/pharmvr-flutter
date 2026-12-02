import {usePresentationFrame as useFrame} from '../../features/player-resume-r01/usePresentationFrame';
import{useMemo,useRef}from'react';import{useGLTF}from'@react-three/drei';import{extend,type BufferGeometryNode}from'@react-three/fiber';import*as THREE from'three';
import{GowningViraUpperGeometry,GowningViraLegGeometry,GowningViraShoeGeometry}from'./GalleryViraGeometry';
extend({GowningViraUpperGeometry,GowningViraLegGeometry,GowningViraShoeGeometry});
declare module'@react-three/fiber'{interface ThreeElements{
 gowningViraUpperGeometry:BufferGeometryNode<GowningViraUpperGeometry,typeof GowningViraUpperGeometry>;
 gowningViraLegGeometry:BufferGeometryNode<GowningViraLegGeometry,typeof GowningViraLegGeometry>;
 gowningViraShoeGeometry:BufferGeometryNode<GowningViraShoeGeometry,typeof GowningViraShoeGeometry>;
}}
/** Scene-local repair. Original GLB and every other Vira caller stay byte-identical. */
export default function GowningVira({speaking=false}:{speaking?:boolean}){
 const{scene}=useGLTF(import.meta.env.BASE_URL+'assets/models/vira_hologram.glb',false),root=useRef<THREE.Group>(null);
 const art=useMemo(()=>{let mesh:THREE.Mesh|undefined;scene.traverse(o=>{if(!mesh&&o instanceof THREE.Mesh)mesh=o;});if(!mesh)throw Error('Missing Vira mesh');const m=(Array.isArray(mesh.material)?mesh.material[0]:mesh.material)as THREE.MeshStandardMaterial;return{geometry:mesh.geometry,material:m};},[scene]);
 const scale=.91,ground=.9504541158676147*scale,cutY=(.56-ground)/scale;
 useFrame(({clock})=>{if(root.current)root.current.rotation.y=Math.sin(clock.elapsedTime*(speaking?1.6:.75))*(speaking?.035:.012);});
 return<group ref={root} name="GowningR03.Vira-grounded">
  <mesh castShadow receiveShadow name="GowningR03.Vira-approved-upper" scale={scale} position={[0,ground,0]}><gowningViraUpperGeometry args={[art.geometry,cutY]}/><meshStandardMaterial map={art.material.map} color={art.material.color} metalness={0} roughness={.78} emissive="#123c45" emissiveIntensity={.04} side={THREE.DoubleSide}/></mesh>
  <mesh castShadow receiveShadow name="GowningR03.Vira-tailored-trousers"><gowningViraLegGeometry/><meshStandardMaterial color="#263f50" roughness={.86} metalness={0}/></mesh>
  <mesh castShadow receiveShadow name="GowningR03.Vira-closed-shoes"><gowningViraShoeGeometry args={[false]}/><meshStandardMaterial color="#d9e2e4" roughness={.57} metalness={.02}/></mesh>
  <mesh castShadow receiveShadow name="GowningR03.Vira-grounded-soles"><gowningViraShoeGeometry args={[true]}/><meshStandardMaterial color="#586e78" roughness={.86} metalness={0}/></mesh>
 </group>;
}

