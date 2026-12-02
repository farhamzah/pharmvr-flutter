import {useRef,type ReactNode,type SyntheticEvent} from 'react';
import {useFrame} from '@react-three/fiber';
import {Html} from '@react-three/drei';
import * as THREE from 'three';
const stopWorldInput=(event:SyntheticEvent)=>event.stopPropagation();
/** Screen UI anchor follows the view; never owns or changes the camera/world state. */
export function TablettingScreenOverlay({children,zIndex}:{children:ReactNode;zIndex:number}){
  const anchor=useRef<THREE.Group>(null),position=useRef(new THREE.Vector3()),direction=useRef(new THREE.Vector3());
  useFrame(({camera})=>{
    if(!anchor.current)return;
    camera.getWorldPosition(position.current);camera.getWorldDirection(direction.current);
    position.current.addScaledVector(direction.current,.5);
    anchor.current.parent?.worldToLocal(position.current);anchor.current.position.copy(position.current);
  });
  return <group ref={anchor}><Html fullscreen calculatePosition={()=>[0,0]} style={{top:0,left:0,pointerEvents:'none'}} zIndexRange={[zIndex,zIndex]}><div onPointerDown={stopWorldInput} onPointerUp={stopWorldInput} onClick={stopWorldInput} onDoubleClick={stopWorldInput} onWheel={stopWorldInput}>{children}</div></Html></group>;
}
