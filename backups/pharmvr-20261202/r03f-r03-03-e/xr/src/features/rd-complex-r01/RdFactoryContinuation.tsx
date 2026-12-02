import {useMemo,useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {FactoryEntryContext} from '../../components/lobby/factory/FactoryWorld';
import {portalPoint} from '../../components/lobby/factory/factoryLayout';
import {rdEntryZ,rdInnerV,rdPortal} from './rdConnection';
import {rdWorldActive} from './store';
import {receiving} from './facilityPlan';

/** Existing Factory structure, transformed rigidly to the far side of this door. No mover/UI. */
export default function RdFactoryContinuation(){
 const root=useRef<THREE.Group>(null),point=useRef({x:rdPortal.x,z:rdPortal.z}),head=useRef(new THREE.Vector3()),{camera}=useThree();
 const at=useMemo(()=>{const p=portalPoint(rdPortal,0,rdInnerV),v=new THREE.Vector3(p.x,0,p.z).applyAxisAngle(new THREE.Vector3(0,1,0),-rdPortal.yaw);return[-v.x,0,rdEntryZ-v.z] as [number,number,number];},[]);
 useFrame(({gl})=>{
  if(!root.current)return;
  const view=gl.xr.isPresenting?gl.xr.getCamera():camera;
  view.getWorldPosition(head.current);
  const {x,z}=head.current;
  // Room 00B shares the projected footprint of the adjoining Factory wings.
  // The Factory continuation is seen through the personnel door in Reception.
  root.current.visible=!(x>receiving.minX&&x<receiving.maxX&&z>receiving.minZ&&z<receiving.maxZ);
  root.current.worldToLocal(head.current);
  point.current.x=head.current.x;point.current.z=head.current.z;
 });
 return <group ref={root} name="RD-Factory-Actual-3D-Continuation" position={at} rotation={[0,-rdPortal.yaw,0]}><FactoryEntryContext point={point} canTick={rdWorldActive}/></group>;
}
