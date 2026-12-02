import {useLayoutEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';

const rows=9,cols=5;
const positions:number[]=[],colors:number[]=[],triangles:number[]=[];
const leafEdge=new THREE.Color('#46662f');
const leafCore=new THREE.Color('#98a85a');
for(let row=0;row<rows;row++){
  const t=row/(rows-1);
  for(let column=0;column<cols;column++){
    const u=column/(cols-1)*2-1;
    const width=.24*Math.sin(Math.PI*t)**.78;
    positions.push(u*width,t,t*t*.28-Math.abs(u)**1.7*width*.39);
    const color=leafEdge.clone().lerp(leafCore,(1-Math.abs(u))**3*.63+t*.24);
    colors.push(color.r,color.g,color.b);
    if(row<rows-1&&column<cols-1){
      const i=row*cols+column;
      triangles.push(i,i+1,i+cols,i+1,i+cols+1,i+cols);
    }
  }
}
const leafPositions=new Float32Array(positions);
const leafColors=new Float32Array(colors);
const leafIndices=new Uint16Array(triangles);
const palette=['#8fa763','#677e54','#b6c18a','#80935d'];

export function AtriumPlant({at,scale=1,turn=0}:{at:[number,number,number];scale?:number;turn?:number}){
  const canopy=useRef<THREE.InstancedMesh>(null);
  const geometry=useRef<THREE.BufferGeometry>(null);
  const leaves=useMemo(()=>Array.from({length:18},(_,i)=>{
    const angle=i*2.399963;
    const stemLength=.40+.21*Math.sin(i*2.17)**2;
    const tilt=.34+(.92-(i%4)*.19);
    const origin=new THREE.Vector3(Math.sin(angle)*.06,.25+(i%5)*.073,Math.cos(angle)*.06);
    const rotation=new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,angle+turn,0,'YXZ'));
    return {
      matrix:new THREE.Matrix4().compose(origin,rotation,new THREE.Vector3(stemLength*.87,stemLength,stemLength)),
      color:new THREE.Color(palette[i%palette.length]),
    };
  }),[turn]);
  useLayoutEffect(()=>{
    if(!canopy.current||!geometry.current)return;
    geometry.current.computeVertexNormals();
    leaves.forEach(({matrix,color},index)=>{
      canopy.current!.setMatrixAt(index,matrix);
      canopy.current!.setColorAt(index,color);
    });
    canopy.current.instanceMatrix.needsUpdate=true;
    canopy.current.computeBoundingSphere();
  },[leaves]);
  return <group position={at} scale={scale}>
    <mesh position={[0,.175,0]}>
      <cylinderGeometry args={[.245,.175,.35,24]}/>
      <meshStandardMaterial color="#a69a82" metalness={.34} roughness={.38}/>
    </mesh>
    <mesh position={[0,.345,0]} rotation={[-Math.PI/2,0,0]}>
      <circleGeometry args={[.232,24]}/><meshStandardMaterial color="#473c2a" roughness={.85}/>
    </mesh>
    <instancedMesh ref={canopy} args={[undefined,undefined,leaves.length]}>
      <bufferGeometry ref={geometry}>
        <bufferAttribute attach="attributes-position" args={[leafPositions,3]}/>
        <bufferAttribute attach="attributes-color" args={[leafColors,3]}/>
        <bufferAttribute attach="index" args={[leafIndices,1]}/>
      </bufferGeometry>
      <meshStandardMaterial color="#e3efd0" vertexColors roughness={.49} side={THREE.DoubleSide}/>
    </instancedMesh>
  </group>;
}
