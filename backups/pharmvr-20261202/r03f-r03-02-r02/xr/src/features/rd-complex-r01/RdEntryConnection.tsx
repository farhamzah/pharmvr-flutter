import {useRef} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import ConnectionShell from './ConnectionShell';
import RdFactoryContinuation from './RdFactoryContinuation';
import {rdEntryFrame,rdEntryZ,rdEntryOccupied,rdEntryCrossed,tickRdDoor} from './rdConnection';
import type {Point} from '../../components/lobby/factory/factoryLayout';
import {rdWorldActive} from './store';

export default function RdEntryConnection({onReturn,toggle}:{onReturn:(pose?:import('../../components/lobby/factory/factoryLayout').LobbyPose)=>void;toggle:()=>void}){
 const {camera}=useThree(),head=useRef(new THREE.Vector3()),prior=useRef<Point>();
 useFrame((_,dt)=>{camera.getWorldPosition(head.current);const p=head.current,previous=prior.current;prior.current={x:p.x,z:p.z};
  if(!previous||!rdWorldActive())return;
  const oldDriving=rdEntryFrame.driving;tickRdDoor(rdEntryFrame,rdEntryOccupied(p),dt);
  if(rdEntryFrame.driving!==0&&rdEntryFrame.driving!==oldDriving)window.dispatchEvent(new CustomEvent('rd-audio',{detail:'door'}));
  if(rdEntryFrame.phase>=.94&&rdEntryCrossed(previous,p)){const dir=camera.getWorldDirection(new THREE.Vector3());onReturn({x:p.x,z:p.z,yaw:Math.atan2(-dir.x,-dir.z),pitch:Math.asin(THREE.MathUtils.clamp(dir.y,-1,1))});}
 });
 return <><ConnectionShell phase={()=>rdEntryFrame.phase} canActivate={()=>rdWorldActive()&&camera.getWorldPosition(head.current).distanceTo(new THREE.Vector3(0,head.current.y,rdEntryZ))<2.65} onActivate={toggle}/><RdFactoryContinuation/></>;
}
