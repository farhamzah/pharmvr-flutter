import {ArrivalRoomShell,LearningVestibule} from './LearningVestibule';
import {RoomContinuation} from '../RoomContinuation';
import UnifiedInteractable from '../../navigation/UnifiedInteractable';
import {XRTravelStop} from '../../xr/XRComfort';
import {useAppStore} from '../../../stores/useAppStore';
import {Suspense} from 'react';
import {Interactive,useXR} from '@react-three/xr';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {CanvasSign} from '../AtriumPrimitives';
import {ViraGLBInner} from '../ViraGLB';
import {TabletExhibit} from './TabletExhibit';
import {ArrivalDoor} from './ArrivalDoor';
import {ArrivalDestinationFrame, FactoryVestibule, ProgressRoom} from './ArrivalRooms';
import {allDoorIds, entryDoorIds, entryDoors, factoryThreshold, isEntryDoor, premiumViraDesk, premiumViraPosition,
  targets, trainingThreshold, xrStops,
  type DoorState, type Target} from './arrivalLayout';
import type {ProgressView} from './arrivalProgress';

export default function ArrivalWorld({requested, doorPass, act, teleport, canTeleport, guide, logo, progress}: {
  requested: {current: DoorState};
  doorPass: {current: DoorState};
  act: (target: Target, immersive?: boolean) => void;
  teleport: (x: number, z: number) => void;
  canTeleport: (x:number,z:number)=>boolean;
  guide: boolean;
  logo: THREE.Texture;
  progress: ProgressView;
}){
  const {isPresenting}=useXR();const platform=useAppStore(state=>state.platform),immersive=isPresenting||platform==='cardboard';
  const stops = [...xrStops];
  if (requested.current.factoryEntry) stops.push([entryDoors.factoryEntry.x, factoryThreshold - .055]);
  if (requested.current.trainingEntry) stops.push([entryDoors.trainingEntry.x, trainingThreshold - .055]);
  return <>
    <color attach="background" args={['#abc5d8']}/><fog attach="fog" args={['#b7c9d7',22,38]}/>
    <hemisphereLight args={['#edf7ff','#9d9180',1.05]}/>
    <directionalLight position={[-4,7,4]} color="#fff0d8" intensity={2.42}/>
    <directionalLight position={[5,5,-6]} color="#cbe6ff" intensity={.79}/>
    <ArrivalRoomShell logo={logo}/>
    <Suspense fallback={null}><TabletExhibit/></Suspense>
    {allDoorIds.map(id => <ArrivalDoor key={id} id={id} requested={requested} pass={doorPass}/>)}
    {entryDoorIds.map(id => <ArrivalDestinationFrame key={id} id={id}/>)}
    <FactoryVestibule connected/>
    <RoomContinuation room="factory"/>
    <RoomContinuation room="gallery"/>
    <ProgressRoom view={progress} select={() => act('monitor', isPresenting)}/>
    <LearningVestibule logo={logo}/>
    <group name="PremiumViraDesk" position={[premiumViraDesk.x,0,premiumViraDesk.z]}>
      <RoundedBox args={[1.15,.90,1.06]} position={[0,.44,0]} radius={.23} smoothness={5}>
        <meshPhysicalMaterial color="#b4b9b5" metalness={.62} roughness={.27} clearcoat={.48}/>
      </RoundedBox>
      <CanvasSign text="VIRA" sub="Panduan orientasi" width={1.02} height={.34} position={[0,.56,.542]} bg="#284d62"/>
      <RoundedBox args={[1.155,.03,1.065]} position={[0,.35,0]} radius={.014} smoothness={3}>
        <meshBasicMaterial color="#b8e7f8" toneMapped={false}/>
      </RoundedBox>
      <CanvasSign text="VIRA" width={.87} height={.26} position={[0,.62,-.542]} rotation={[0,Math.PI,0]} bg="#284d62"/>
      {guide&&<CanvasSign text="Galeri: pintu kiri. Pabrik: akses akun." width={2.9} height={.48} position={[0,2.24,.28]} bg="#254958"/>}
    </group>
    <UnifiedInteractable id="premium-vira" label="Vira" onSelect={()=>act('vira',immersive)}>
      <group name="PremiumVira" position={[premiumViraPosition.x, 0, premiumViraPosition.z]} rotation={[0, -.41, 0]}>
        <Suspense fallback={null}><ViraGLBInner scale={.92} runtimeState="idle" grounded/></Suspense>
      </group>
    </UnifiedInteractable>
    {Object.entries(targets).filter(([key])=>!isEntryDoor(key)).map(([key,item])=><UnifiedInteractable key={key} id={'premium-action-'+key} label={item.title} onSelect={()=>act(key as Target,immersive)}>
      <group position={[item.x,.14,item.z]}>
        <mesh rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.62,28]}/><meshBasicMaterial color="#315768" transparent opacity={.57}/></mesh>
        <CanvasSign text="AKSI" width={.54} height={.19} position={[0,.014,0]} rotation={[-Math.PI/2,0,0]} bg="#315768"/>
      </group>
    </UnifiedInteractable>)}
    {stops.map(([x,z])=><XRTravelStop key={x+':'+z} id={'premium-travel-'+x+':'+z} at={[x,z]} canActivate={()=>canTeleport(x,z)} activate={()=>teleport(x,z)}/>)}
  </>;
}
