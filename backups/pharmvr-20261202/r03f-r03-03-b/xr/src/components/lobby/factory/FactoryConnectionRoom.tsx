import {useRef,useState} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {FactoryWorld} from './FactoryWorld';
import {closedFactoryDoors,portals,updateDoor,type Point} from './factoryLayout';
import {factoryConnectionZ} from '../factoryConnection';

/** Actual adjoining Factory meshes; the active Premium keeps the only mover. */
export default function FactoryConnectionRoom(){
 const {camera}=useThree(),head=useRef(new THREE.Vector3()),frames=useRef(closedFactoryDoors()),position=useRef<Point>({x:0,z:10.9});
 const [near,setNear]=useState(false),last=useRef(false);
 useFrame((_,delta)=>{
  camera.getWorldPosition(head.current);
  const visible=head.current.x>=-2.5&&head.current.x<3&&head.current.z<-3;
  if(visible!==last.current){last.current=visible;setNear(visible);}
  position.current={x:head.current.x,z:head.current.z+factoryConnectionZ};
  for(const portal of portals)frames.current[portal.id]=updateDoor(portal,frames.current[portal.id],position.current,true,Math.min(delta,.045));
 });
 if(!near)return null;
 return <group name="FactoryConnection.Factory3D" position={[0,0,-factoryConnectionZ]}>
  <FactoryWorld continuation frames={frames} position={position} permit={()=>true}
   screenReachable={()=>false} viraReachable={()=>false} openVira={()=>{}} activateScene={()=>{}}
   canActivate={()=>false} viraState="idle" immersiveVira={false}/>
 </group>;
}
