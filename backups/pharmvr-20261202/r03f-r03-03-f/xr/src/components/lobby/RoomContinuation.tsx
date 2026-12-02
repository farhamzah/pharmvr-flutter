import {lazy,Suspense,useMemo,useRef,useState} from 'react';
import {useFrame,useLoader,useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {CanvasSign} from './AtriumPrimitives';
import {ArrivalRoomShell,LearningVestibule} from './prototype/LearningVestibule';
import {ArrivalDoor} from './prototype/ArrivalDoor';
import {ArrivalDestinationFrame,FactoryVestibule} from './prototype/ArrivalRooms';
import {TabletExhibit} from './prototype/TabletExhibit';
import {allDoorIds,closedDoors,entryDoors,shouldOpenArrivalDoor,type DoorState} from './prototype/arrivalLayout';
import {factoryConnectionZ} from './factoryConnection';

// Defer the production model module until the Lobby chunk has initialized.
const GalleryRoom=lazy(()=>import('../../features/learning-gallery-r01/GalleryConnectionRoom'));
const FactoryRoom=lazy(()=>import('./factory/FactoryConnectionRoom'));
function GalleryApproach(){
 const {camera}=useThree(),head=useRef(new THREE.Vector3()),prior=useRef(false),[visible,setVisible]=useState(false);
 useFrame(()=>{
  camera.getWorldPosition(head.current);
  // Adjoining rooms use independent coordinates. Mount only the approached
  // portal's continuation; the wide Gallery shell must not cover the Factory view.
  const next=head.current.x<-2.5&&head.current.z<-3;
  if(next!==prior.current){prior.current=next;setVisible(next);}
 });
 return visible?<GalleryRoom/>:null;
}

// Align the actual learning vestibule with the Gallery entrance using one rigid translation.
// The active room retains its single movement and access owner.
export const learningConnection={x:5,z:13-entryDoors.trainingEntry.z} as const;

function LobbyRoom({openings,sound,factory=false}:{openings?:{current:Record<string,number>};sound?:()=>void;factory?:boolean}){
 const group=useRef<THREE.Group>(null),requested=useRef<DoorState>({...closedDoors}),pass=useRef<DoorState>({...closedDoors});
 const head=useMemo(()=>new THREE.Vector3(),[]),{camera,gl}=useThree();
 const logo=useLoader(THREE.TextureLoader,'/assets/logo.png');logo.colorSpace=THREE.SRGBColorSpace;
 useFrame(()=>{
  if(!group.current)return;
  (gl.xr.isPresenting?gl.xr.getCamera():camera).getWorldPosition(head);group.current.worldToLocal(head);
  for(const id of allDoorIds){
   const open=shouldOpenArrivalDoor(id,head.x,head.z,true,requested.current[id]);
   if(open!==requested.current[id])sound?.();requested.current[id]=open;
  }
  // Only a fully open real leaf grants passage in the already-authorized Gallery.
  if(openings)openings.current.premium=pass.current.trainingEntry?1:0;
 });
 return <group ref={group} name={factory?'FactoryConnection.Premium3D':'LearningConnection.Lobby3D'} position={factory?[0,0,factoryConnectionZ]:[learningConnection.x,0,learningConnection.z]}>
  <ArrivalRoomShell logo={logo} environment={false}/><LearningVestibule logo={logo}/><FactoryVestibule connected={factory}/>
  <Suspense fallback={null}><TabletExhibit/></Suspense>
  {allDoorIds.filter(id=>!factory||id!=='factoryEntry').map(id=><ArrivalDoor key={id} id={id} requested={requested} pass={pass}/>)}
  <ArrivalDestinationFrame id="trainingEntry"/>{!factory&&<ArrivalDestinationFrame id="factoryEntry"/>}
  <CanvasSign text="LOBBY PREMIUM" sub="Melalui ruang pengenalan sediaan" width={2.5} height={.23}
   position={[-5,3.036,entryDoors.trainingEntry.z-.13]} rotation={[0,Math.PI,0]} bg="#1c3b50"/>
 </group>;
}
/** Actual adjoining room meshes in the same Canvas. No photograph or secondary camera. */
export function RoomContinuation({room,openings,sound}:{room:'gallery'|'lobby'|'factory'|'premium-from-factory';openings?:{current:Record<string,number>};sound?:()=>void}){
 return <Suspense fallback={null}>{room==='factory'?<FactoryRoom/>:room==='premium-from-factory'?<LobbyRoom factory/>:room==='lobby'?<LobbyRoom openings={openings} sound={sound}/>:<GalleryApproach/>}</Suspense>;
}
