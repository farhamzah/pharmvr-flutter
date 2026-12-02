import React from 'react';
import { Text } from '@react-three/drei';
import UnifiedInteractable from '../../navigation/UnifiedInteractable';

/** One explicit action beside an existing station, using all existing input modes. */
export default function SceneActivityButton({ id, label, onSelect, position, rotation = [0, 0, 0] }: {
  id: string; label: string; onSelect: () => void;
  position: [number, number, number]; rotation?: [number, number, number];
}) {
  return <group position={position} rotation={rotation}>
    <UnifiedInteractable id={id} label={label} onSelect={onSelect}>
      {({ hovered }) => <group>
        <mesh><boxGeometry args={[0.85, 0.22, 0.025]} /><meshStandardMaterial color={hovered ? '#2563eb' : '#1e40af'} /></mesh>
        <Text position={[0, 0, 0.018]} fontSize={0.035} maxWidth={0.78} textAlign="center" color="white">{label}</Text>
      </group>}
    </UnifiedInteractable>
  </group>;
}
