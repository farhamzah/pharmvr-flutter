import {usePresentationFrame as useFrame} from '../../features/player-resume-r01/usePresentationFrame';
import {Suspense,useMemo,useRef,useState} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {learningConnection} from '../../components/lobby/RoomContinuation';
import {GalleryAtriumShell,Floor,Bay} from './Architecture';
import {GalleryProcessCase} from './GalleryProcessCase';
import {EXHIBITS} from './content';
import {Machine} from './Machines';
export default function GalleryConnectionRoom(){
 const group=useRef<THREE.Group>(null),head=useMemo(()=>new THREE.Vector3(),[]),{camera,gl}=useThree();
 const [near,setNear]=useState(false),nearRef=useRef(false);
 useFrame(()=>{
  if(!group.current)return;
  (gl.xr.isPresenting?gl.xr.getCamera():camera).getWorldPosition(head);group.current.worldToLocal(head);
  const next=Math.abs(head.x)<5&&head.z<17.1;
  if(next!==nearRef.current){nearRef.current=next;setNear(next);}
 });
 return <group ref={group} name="LearningConnection.Gallery3D" position={[-learningConnection.x,0,-learningConnection.z]}>
  <Floor width={22.2} depth={29.3} x={0} z={-1.5} reflective={false}/><GalleryAtriumShell/><GalleryProcessCase/>
  {EXHIBITS.map(e=><group key={e.id} position={e.position} rotation={[0,e.yaw,0]}>
   <Bay number={e.number} title={e.title} sub={e.machine}>
    {near&&e.id==='weighing'&&<Suspense fallback={null}><group position={[0,.22,-.25]} scale={.8}><Machine id="weighing"/></group></Suspense>}
   </Bay>
  </group>)}
 </group>;
}

