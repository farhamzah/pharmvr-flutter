import React from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

/** Reusable visual materials; appearance is a design treatment, not a facility specification. */
export const CLEANROOM_MATERIALS = Object.freeze({
  CLEANROOM_WALL: { color: '#e6edef', roughness: 0.78 },
  CLEANROOM_COVE: { color: '#c3d1d2', roughness: 0.7 },
  CLEANROOM_FLOOR: { color: '#a8bdc2', roughness: 0.74 },
  CLEANROOM_CEILING: { color: '#e0e9e9', roughness: 0.83 },
  STAINLESS_SATIN: { color: '#aebdc1', roughness: 0.43, metalness: 0.58 },
  CERAMIC_BASIN: { color: '#dce7e9', roughness: 0.34 },
  DISPENSER_WINDOW: { color: '#9cbbc0', roughness: 0.26, transparent: true, opacity: 0.72 },
});

export function CleanroomWallPanel({ position, size }: {
  position: [number, number, number]; size: [number, number, number];
}) {
  return <group position={position}>
    <mesh receiveShadow><boxGeometry args={size} /><meshStandardMaterial {...CLEANROOM_MATERIALS.CLEANROOM_WALL} /></mesh>
    <mesh position={[0, size[1] / 2 - 0.06, size[2] / 2 + 0.002]}>
      <boxGeometry args={[size[0], 0.035, 0.008]} /><meshStandardMaterial color="#a8bdc1" roughness={0.58} />
    </mesh>
  </group>;
}

/** Quarter-round approximation keeps the floor/wall joint readable at human scale. */
export function CovedFloorEdge({ length, position, rotation = [0, 0, 0] }: {
  length: number; position: [number, number, number]; rotation?: [number, number, number];
}) {
  const geometry = React.useMemo(() => {
    const profile = new THREE.Shape();
    profile.moveTo(0, 0);
    profile.lineTo(0, 0.15);
    profile.quadraticCurveTo(0.015, 0.025, 0.15, 0);
    profile.closePath();
    const extrusion = new THREE.ExtrudeGeometry(profile, { depth: length, bevelEnabled: false, curveSegments: 8 });
    extrusion.rotateY(Math.PI / 2);
    extrusion.translate(-length / 2, 0, 0);
    return extrusion;
  }, [length]);
  return <group position={position} rotation={rotation}>
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial {...CLEANROOM_MATERIALS.CLEANROOM_COVE} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.14, 0.005]}>
      <boxGeometry args={[length, 0.008, 0.008]} /><meshStandardMaterial color="#91aaae" roughness={0.6} />
    </mesh>
  </group>;
}

export function CeilingPanel({ position, size }: { position: [number, number, number]; size: [number, number] }) {
  return <mesh position={position} rotation={[Math.PI / 2, 0, 0]}>
    <planeGeometry args={size} /><meshStandardMaterial {...CLEANROOM_MATERIALS.CLEANROOM_CEILING} />
  </mesh>;
}

export function CleanroomLight({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh><boxGeometry args={[1.1, 0.025, 0.48]} /><meshStandardMaterial color="#b8c9cc" roughness={0.4} /></mesh>
    <mesh position={[0, -0.014, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.01, 0.39]} /><meshStandardMaterial color="#f7faf8" emissive="#f7faf8" emissiveIntensity={0.68} />
    </mesh>
  </group>;
}

export function DoorFrame({ position, width = 1.45, height = 2.35 }: {
  position: [number, number, number]; width?: number; height?: number;
}) {
  return <group position={position}>
    {([-1, 1] as const).map(side => <mesh key={side} position={[side * width / 2, height / 2, 0]}>
      <boxGeometry args={[0.07, height, 0.16]} /><meshStandardMaterial {...CLEANROOM_MATERIALS.STAINLESS_SATIN} />
    </mesh>)}
    <mesh position={[0, height, 0]}><boxGeometry args={[width + 0.14, 0.08, 0.16]} /><meshStandardMaterial {...CLEANROOM_MATERIALS.STAINLESS_SATIN} /></mesh>
  </group>;
}

export function RoomSign({ position, label }: { position: [number, number, number]; label: string }) {
  return <group position={position}>
    <mesh><boxGeometry args={[2.45, 0.3, 0.045]} /><meshStandardMaterial color="#315864" roughness={0.64} /></mesh>
    <Text position={[0, 0, 0.028]} fontSize={0.09} color="#eef8f6" anchorX="center">{label}</Text>
  </group>;
}

export function HVACSupplyCue({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh><boxGeometry args={[0.64, 0.024, 0.64]} /><meshStandardMaterial color="#bbcbce" roughness={0.66} /></mesh>
    {[-0.21, -0.07, 0.07, 0.21].map(offset => <mesh key={offset} position={[offset, -0.013, 0]}>
      <boxGeometry args={[0.014, 0.006, 0.49]} /><meshStandardMaterial color="#647d84" /></mesh>)}
  </group>;
}

export function HVACReturnCue({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh><boxGeometry args={[0.72, 0.52, 0.025]} /><meshStandardMaterial color="#c2d0d2" roughness={0.68} /></mesh>
    {[-0.18, -0.09, 0, 0.09, 0.18].map(offset => <mesh key={offset} position={[0, offset, 0.015]}>
      <boxGeometry args={[0.6, 0.012, 0.006]} /><meshStandardMaterial color="#648087" /></mesh>)}
  </group>;
}
