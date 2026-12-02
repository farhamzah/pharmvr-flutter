import {usePresentationFrame as useFrame} from '../../../features/player-resume-r01/usePresentationFrame';
import { useRef } from 'react';
import {} from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { Blocks, type Block } from '../AtriumPrimitives';
import { doorway, isEntryDoor, passageWidth, type DoorId, type DoorState } from './arrivalLayout';

const doorFrame:Block[]=[
  {p:[-.705,1.44,0],s:[.075,2.88,.095]},
  {p:[.705,1.44,0],s:[.075,2.88,.095]},
  {p:[0,2.83,0],s:[1.38,.10,.095]},
  {p:[0,.39,0],s:[1.38,.065,.095]},
];
function DoorLeaf({side}:{side:number}){
  return <group position={[side*.76,0,0]}>
    <Blocks items={doorFrame} color="#b0bbc0" metalness={.69} roughness={.29}/>
    <RoundedBox args={[1.39,.356,.075]} position={[0,.18,0]} radius={.031} smoothness={3}>
      <meshStandardMaterial color="#738e9c" metalness={.58} roughness={.33}/>
    </RoundedBox>
    <mesh position={[0,1.61,-.007]}>
      <planeGeometry args={[1.36,2.44]}/>
      <meshPhysicalMaterial color="#aacbe1" metalness={.37} roughness={.2} clearcoat={.56}
        transparent opacity={.35} depthWrite={false} side={THREE.DoubleSide}/>
    </mesh>
    <mesh position={[0,1.21,.047]}><planeGeometry args={[1.35,.094]}/><meshBasicMaterial color="#dce5e4" transparent opacity={.68}/></mesh>
    <mesh position={[side*-.55,1.17,.105]}><capsuleGeometry args={[.028,.36,5,12]}/><meshStandardMaterial color="#c4d1d9" metalness={.7} roughness={.31}/></mesh>
  </group>;
}

export function ArrivalDoor({ id, requested, pass }: {
  id: DoorId;
  requested: { current: DoorState };
  pass: { current: DoorState };
}) {
  const leaves = useRef<THREE.Group>(null);
  const phase = useRef(0);
  const door = doorway(id);
  const slide = isEntryDoor(id) ? 1.69 : 1.43;
  useFrame((_, dt) => {
    const open = requested.current[id];
    phase.current = THREE.MathUtils.damp(phase.current, open ? 1 : 0, 7, dt);
    if (!open && phase.current < .004) phase.current = 0;
    pass.current[id] = open && phase.current > .92;
    leaves.current?.children.forEach((leaf, i) => {
      leaf.position.x = (i === 0 ? -1 : 1) * (.76 + slide * phase.current);
    });
  });
  return <group name={'ArrivalDoor:' + id} position={[door.x, 0, door.z]} scale={[door.width / passageWidth, 1, 1]}
    onClick={event => event.stopPropagation()}>
    <group name="DoorLeaves" ref={leaves}>{[-1, 1].map(side => <DoorLeaf key={side} side={side}/>)}</group>
  </group>;
}
