/**
 * TeleportPoint — Navigable Teleport Marker with Tracking
 * 
 * A floor-level ring marker that teleports the player or navigates to a new scene.
 * Fires TELEPORT_USED tracking event on activation.
 * 
 * Usage:
 *   <TeleportPoint position={[3, 0, -2]} label="Gudang" targetScene="/scene/gudang" sceneId="lobby" />
 *   <TeleportPoint position={[1, 0, 1]} label="Area Timbang" targetPosition={[5, 0, 3]} sceneId="corridor" />
 */

import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../stores/useAppStore';
import { TrackingEvents } from '../../core/events/trackingService';

interface TeleportPointProps {
  position: [number, number, number];
  sceneId: string;
  label: string;
  /** Navigate to a different route/scene */
  targetScene?: string;
  /** Teleport within current scene */
  targetPosition?: [number, number, number];
  /** Ring color */
  color?: string;
}

const TeleportPoint: React.FC<TeleportPointProps> = ({
  position,
  sceneId,
  label,
  targetScene,
  targetPosition,
  color = '#38bdf8',
}) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();
  const setTeleportTarget = useAppStore((s) => s.setTeleportTarget);

  useFrame(({ clock }) => {
    if (ringRef.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 2) * 0.1;
      ringRef.current.scale.set(s, s, s);
      ringRef.current.rotation.z = clock.elapsedTime * 0.3;
    }
  });

  const handleActivate = () => {
    TrackingEvents.teleportUsed(sceneId, targetScene || label);

    if (targetScene) {
      navigate(targetScene);
    } else if (targetPosition) {
      setTeleportTarget(targetPosition);
    }
  };

  return (
    <group position={position}>
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={handleActivate}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'default';
        }}
      >
        <ringGeometry args={[0.35, 0.42, 64]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={hovered ? 0.8 : 0.45}
        />
      </mesh>

      {/* Inner glow circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <circleGeometry args={[0.35, 32]} />
        <meshBasicMaterial color={color} transparent opacity={hovered ? 0.15 : 0.05} />
      </mesh>

      {/* Label */}
      <Billboard position={[0, 0.5, 0]}>
        <Text fontSize={0.08} color={hovered ? '#ffffff' : '#cbd5e1'} fontWeight="bold">
          {label}
        </Text>
      </Billboard>
    </group>
  );
};

export default TeleportPoint;
