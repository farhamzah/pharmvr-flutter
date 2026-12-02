import {Suspense,useEffect,useRef,type MutableRefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {Environment,Lightformer} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import * as THREE from 'three';
import {useStation} from './stationModel.js';
import {WorldLabel} from './WorldUI.js';
import {WorldPRStation} from './WorldStation.js';
import {PremiumCommandWall as CommandWall} from './PremiumCommandWall.js';
import {PremiumArchitecture} from './PremiumArchitecture.js';
import {PremiumDigitalTwin,PremiumCapacityBoard,PremiumPlanningDesk,PremiumViraStation} from './PremiumStations.js';
import {PPIC_FRAME,PPIC_SPAWN,PPIC_DESK,movePPIC,roomToWorld,worldToRoom,type RoomPoint} from './roomMovement.js';

import {HostedMotion,type RoomProps} from '../host/HostMotion.js';
import {HostBoundary} from '../host/HostInteraction.js';
export type {RoomProps} from '../host/HostMotion.js';

/** Hosted visual leaf: caller owns Canvas, movement, camera and authorization. */
export function PPICRoom(props:RoomProps){
  const {assetsBase='',frame,ownsEnvironment=false}=props;const MotionAdapter=props.motionAdapter??HostedMotion;
  const m=useStation(),internalDoor=useRef(0),door=props.doorRef??internalDoor;
  return <HostBoundary onGestureLock={props.onGestureLock} dracoBase={props.dracoBase}>
    <MotionAdapter {...props} door={door} frozen={m.panel}/>
    {ownsEnvironment&&<Suspense fallback={null}><Environment files={assetsBase+'/assets/environment/potsdamer_platz_1k.hdr'} frames={1} resolution={128}>
      <Lightformer form="rect" intensity={3.0} color="#f4f7ef" position={[0,4,0]} rotation={[Math.PI/2,0,0]} scale={[7,3.2,1]}/>
      <Lightformer form="rect" intensity={2.3} color="#ffe8ca" position={[-5,2.5,0]} rotation={[0,Math.PI/2,0]} scale={[2.2,4,1]}/>
      <Lightformer form="rect" intensity={2.0} color="#d9edf4" position={[5,2.5,0]} rotation={[0,-Math.PI/2,0]} scale={[2.2,4,1]}/>
      <Lightformer form="rect" intensity={1.5} color="#fff6e7" position={[0,2.5,5]} rotation={[0,Math.PI,0]} scale={[6,2,1]}/>
    </Environment></Suspense>}
    <group position={[frame.x,0,frame.z]} rotation={[0,frame.yaw,0]} name="PPIC-R02-Room">
      <PremiumArchitecture door={door} assetsBase={assetsBase} doorNumber={props.doorNumber}/>
      <group position={[0,1.95,-5.065]} scale={.86}><CommandWall/></group>
      <group position={[-5.1,.18,-1.3]} rotation={[0,Math.PI/2,0]} scale={.8}><WorldPRStation/></group>
      <group position={[5.28,.20,-1.3]} rotation={[0,-Math.PI/2,0]} scale={.84}><PremiumCapacityBoard/></group>
      <group position={[0,0,-.8]}><PremiumDigitalTwin assetsBase={assetsBase}/></group>
      <group position={[PPIC_DESK.x,0,PPIC_DESK.z]} rotation={[0,PPIC_DESK.yaw,0]}><PremiumPlanningDesk/></group>
      <PremiumViraStation assetsBase={assetsBase}/>
      <group position={[-3.3,0,5.35]} rotation={[0,Math.PI,0]}><WorldLabel lines={['PharmVR / PPIC','Production Planning & Inventory Control','Office / control area · simulasi']} width={3.8} height={.78} at={[0,2.6,0]}/></group>
      <WorldLabel lines={['CPOB · PR bukan PO · material karantina tidak boleh dipakai']} width={6.2} height={.15} at={[0,.245,-4.995]} bg="transparent" color="#4f6b74" align="center"/>
    </group>
  </HostBoundary>;
}
