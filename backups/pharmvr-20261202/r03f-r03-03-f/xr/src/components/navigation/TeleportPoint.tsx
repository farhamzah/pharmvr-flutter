import React, { useRef, useState } from 'react';
import { Ring, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useAppStore } from '../../stores/useAppStore';
import * as THREE from 'three';
import UnifiedInteractable from './UnifiedInteractable';
import { ALL_LOBBY_INPUT_MODES, LobbyInputMode } from './useLobbyInputMode';

interface TeleportPointProps {
  id?: string;
  position: [number, number, number];
  label: string;
  size?: number;
  facingDirection?: number;
  allowedModes?: LobbyInputMode[];
}

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function TeleportPoint({
  id,
  position,
  label,
  size = 1,
  facingDirection,
  allowedModes = ALL_LOBBY_INPUT_MODES,
}: TeleportPointProps) {
  const [selected, setSelected] = useState(false);
  const setTeleportTarget = useAppStore(state => state.setTeleportTarget);
  const setTeleportDestination = useAppStore(state => state.setTeleportDestination);
  const ringRef = useRef<THREE.Group>(null);
  const targetId = id ?? `teleport-${slugify(label)}`;

  const handleTeleport = () => {
    if (typeof facingDirection === 'number') {
      setTeleportDestination([position[0], 1.6, position[2]], facingDirection);
    } else {
      setTeleportTarget([position[0], 1.6, position[2]]);
    }
    setSelected(true);
    window.setTimeout(() => setSelected(false), 220);
  };

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.getElapsedTime() * 0.5;
    }
  });

  return (
    <group position={position}>
      <UnifiedInteractable
        id={targetId}
        label={label}
        type="teleport"
        onSelect={handleTeleport}
        allowedModes={allowedModes}
        dwellMs={3000}
      >
        {({ hovered, gazeProgress }) => {
          const active = hovered || selected || gazeProgress > 0;

          return (
            <>
              <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} ref={ringRef}>
                <Ring args={[0.16 * size, 0.2 * size, 32]}>
                  <meshBasicMaterial
                    color={selected ? '#34d399' : '#06b6d4'}
                    transparent
                    opacity={active ? 0.72 : 0.24}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                  />
                </Ring>
                {active && (
                  <Ring args={[0.23 * size, 0.25 * size, 32]}>
                    <meshBasicMaterial color="#22d3ee" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
                  </Ring>
                )}
                {gazeProgress > 0 && (
                  <Ring args={[0.28 * size, 0.32 * size, 36, 1, 0, Math.PI * 2 * Math.max(0.001, gazeProgress)]}>
                    <meshBasicMaterial color="#facc15" transparent opacity={0.8} side={THREE.DoubleSide} depthWrite={false} />
                  </Ring>
                )}
              </group>

              <group position={[0, 0.45, 0]}>
                <Text
                  fontSize={active ? 0.11 * size : 0.07 * size}
                  color={active ? '#ffffff' : '#94a3b8'}
                  fontWeight="bold"
                  anchorY="bottom"
                  outlineWidth={0.005}
                  outlineColor="#000000"
                >
                  {label.toUpperCase()}
                </Text>
              </group>

              <mesh position={[0, 0.42, 0]}>
                <cylinderGeometry args={[0.45 * size, 0.45 * size, 0.75, 18]} />
                <meshBasicMaterial visible={false} />
              </mesh>
            </>
          );
        }}
      </UnifiedInteractable>
    </group>
  );
}
