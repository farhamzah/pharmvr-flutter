import { useMemo,useRef } from 'react';
import { extend,useFrame,useThree,type BufferGeometryNode } from '@react-three/fiber';
import * as THREE from 'three';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';
import { GowningViraUpperGeometry,GowningViraLegGeometry,GowningViraShoeGeometry } from './GowningViraGeometry';
import { useViraArt,ViraSurface,VIRA_FLOOR_OFFSET } from './ViraSurface';

extend({GowningViraUpperGeometry,GowningViraLegGeometry,GowningViraShoeGeometry});
declare module '@react-three/fiber' {
 interface ThreeElements {
  gowningViraUpperGeometry:BufferGeometryNode<GowningViraUpperGeometry,typeof GowningViraUpperGeometry>;
  gowningViraLegGeometry:BufferGeometryNode<GowningViraLegGeometry,typeof GowningViraLegGeometry>;
  gowningViraShoeGeometry:BufferGeometryNode<GowningViraShoeGeometry,typeof GowningViraShoeGeometry>;
 }
}
const poseGLSL = `
uniform vec4 viraPose;
uniform vec2 viraFace;
float viraOval(vec2 delta,vec2 radius){
  return 1.0-smoothstep(.26,1.0,dot(delta/radius,delta/radius));
}
vec3 viraOrient(vec3 p, float head) {
  float yaw=viraPose.x*head, pitch=viraPose.y*head;
  float a=cos(yaw), b=sin(yaw), c=cos(pitch), d=sin(pitch);
  p.xz=mat2(a,-b,b,a)*p.xz;
  p.yz=mat2(c,d,-d,c)*p.yz;
  return p;
}
float viraHead(float y) { return smoothstep(.51,.66,y); }
`;
const scale=.93,ground=VIRA_FLOOR_OFFSET*scale,coatHem=(.56-ground)/scale;
const headPivot=new THREE.Vector3(0,.56,.018);

/** Cloth stays grounded while gaze, neck and shoulders animate independently. */
export default function GowningVira({speaking=false,scale:roomScale=1}:{speaking?:boolean;scale?:number}){
 const art=useViraArt(),{camera}=useThree(),root=useRef<THREE.Group>(null);
 const point=useMemo(()=>new THREE.Vector3(),[]),pose=useMemo(()=>({value:new THREE.Vector4()}),[]);
 const expression=useMemo(()=>({value:new THREE.Vector2()}),[]);
 const motion=useMemo<THREE.MeshStandardMaterial['onBeforeCompile']>(()=>shader=>{
  shader.uniforms.viraPose=pose;shader.uniforms.viraFace=expression;
  shader.vertexShader=poseGLSL+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`
    #include <beginnormal_vertex>
    objectNormal=viraOrient(objectNormal,viraHead(position.y));
  `).replace('#include <begin_vertex>',`
    #include <begin_vertex>
    const vec3 neck=vec3(${headPivot.x.toFixed(3)},${headPivot.y.toFixed(3)},${headPivot.z.toFixed(3)});
    // Eyelid anchors sampled from the two eye centres of the original Vira asset.
    vec2 leftEye=vec2(-.049,.779), rightEye=vec2(.040,.781);
    float front=smoothstep(.105,.127,position.z);
    float lidL=viraOval(position.xy-leftEye,vec2(.030,.016));
    float lidR=viraOval(position.xy-rightEye,vec2(.030,.016));
    transformed.y+=viraFace.x*front*.92*(lidL*(leftEye.y-position.y)+lidR*(rightEye.y-position.y));
    float mouth=viraOval(position.xy-vec2(-.008,.710),vec2(.033,.014));
    transformed.y-=viraFace.y*front*mouth*.003;
    transformed=viraOrient(transformed-neck,viraHead(position.y))+neck;
    float torso=smoothstep(-.26,.43,position.y)*(1.0-smoothstep(.49,.58,position.y));
    transformed.z+=viraPose.z*torso*clamp((position.z+.09)*6.0,0.0,1.0);
    transformed.y+=viraPose.z*torso*.30;
    transformed.x+=viraPose.w*smoothstep(-.34,.60,position.y);
  `);
 },[pose,expression]);
 useFrame(({clock},dt)=>{
   if(!root.current||isPresentationPaused())return;
   camera.getWorldPosition(point);
   root.current.worldToLocal(point);
   const t=clock.elapsedTime,near=point.z>.28&&point.length()<3.3;
   const yaw=near?THREE.MathUtils.clamp(Math.atan2(point.x,point.z)*.73,-.39,.39):.036*Math.sin(t*.65);
   const tilt=near?THREE.MathUtils.clamp((1.59-point.y)*.18,-.067,.072):0;
   const headNod=speaking?.025*Math.sin(t*3.9)+.012*Math.sin(t*6.7):.011*Math.sin(t*.9);
   pose.value.x=THREE.MathUtils.damp(pose.value.x,yaw,5,dt);
   pose.value.y=THREE.MathUtils.damp(pose.value.y,tilt+headNod,5,dt);
   pose.value.z=.0045*Math.sin(t*2.0);
   pose.value.w=.012*Math.sin(t*.81);
   const blinkTime=(t+.17*Math.sin(t*.41))%4.65;
   expression.value.x=blinkTime<.17?Math.sin(blinkTime/.17*Math.PI):0;
   expression.value.y=speaking?Math.pow(.5+.5*Math.sin(t*11),2):0;
 });
 return <group ref={root} scale={roomScale} name="GowningR03.Vira-grounded">
  <mesh castShadow receiveShadow name="GowningR03.Vira-approved-upper" scale={scale} position={[0,ground,0]}>
   <gowningViraUpperGeometry args={[art.geometry,coatHem]}/><ViraSurface source={art.material} motion={motion}/>
  </mesh>
  <mesh castShadow receiveShadow name="GowningR03.Vira-tailored-trousers">
   <gowningViraLegGeometry/><meshStandardMaterial color="#2b4353" roughness={.88}/>
  </mesh>
  <mesh castShadow receiveShadow name="GowningR03.Vira-closed-shoes">
   <gowningViraShoeGeometry args={[false]}/><meshStandardMaterial color="#d9e0de" roughness={.66}/>
  </mesh>
  <mesh castShadow receiveShadow name="GowningR03.Vira-grounded-soles">
   <gowningViraShoeGeometry args={[true]}/><meshStandardMaterial color="#57676d" roughness={.89}/>
  </mesh>
 </group>;
}
