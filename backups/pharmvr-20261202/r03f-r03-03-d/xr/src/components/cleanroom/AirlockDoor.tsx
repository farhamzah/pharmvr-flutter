/**
 * AirlockDoor — Interlock-Aware Airlock Door
 * 
 * Specialized door component for airlock chambers.
 * Includes interlock status indicator and pressure-side awareness.
 * 
 * Usage:
 *   <AirlockDoor
 *     position={[0, 0, 2]}
 *     label="FROM HYGIENE"
 *     pressureSide="high"
 *     isInterlocked={true}
 *     canOpen={false}
 *     onInteract={() => openDoor()}
 *   />
 */

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';

interface AirlockDoorProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  label: string;
  pressureSide: 'high' | 'low' | 'equal';
  isInterlocked: boolean;
  canOpen: boolean;
  isOpen?: boolean;
  onInteract?: () => void;
  width?: number;
  height?: number;
}

const AirlockDoor: React.FC<AirlockDoorProps> = ({
  position,
  rotation = [0, 0, 0],
  label,
  pressureSide,
  isInterlocked,
  canOpen,
  isOpen = false,
  onInteract,
  width = 1.6,
  height = 2.5,
}) => {
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);

  // Sliding animation
  useFrame(() => {
    const target = isOpen ? width * 0.45 : 0;
    if (leftRef.current) {
      leftRef.current.position.x = THREE.MathUtils.lerp(leftRef.current.position.x, -target, 0.06);
    }
    if (rightRef.current) {
      rightRef.current.position.x = THREE.MathUtils.lerp(rightRef.current.position.x, target, 0.06);
    }
  });

  const handleClick = () => {
    if (onInteract && canOpen && !isInterlocked) {
      onInteract();
    }
  };

  // Status colors
  const ledColor = isInterlocked ? '#ef4444' : canOpen ? '#22c55e' : '#f59e0b';
  const pressureLabel = pressureSide === 'high' ? '▲ HIGH' : pressureSide === 'low' ? '▼ LOW' : '= EQUAL';
  const pressureColor = pressureSide === 'high' ? '#ef4444' : pressureSide === 'low' ? '#38bdf8' : '#22c55e';

  return (
    <group position={position} rotation={rotation} onClick={handleClick}>
      {/* Substantial metal frame */}
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[width + 0.2, height + 0.15, 0.2]} />
        <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Left sliding panel */}
      <group ref={leftRef} position={[0, height / 2, 0.06]}>
        <mesh position={[-width / 4, 0, 0]}>
          <boxGeometry args={[width / 2 - 0.02, height - 0.12, 0.06]} />
          <meshStandardMaterial color="#ffffff" roughness={0.15} />
        </mesh>
        {/* Window */}
        <mesh position={[-width / 4, 0.15, 0.035]}>
          <planeGeometry args={[width * 0.18, height * 0.35]} />
          <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.3} transmission={0.85} roughness={0} />
        </mesh>
      </group>

      {/* Right sliding panel */}
      <group ref={rightRef} position={[0, height / 2, 0.06]}>
        <mesh position={[width / 4, 0, 0]}>
          <boxGeometry args={[width / 2 - 0.02, height - 0.12, 0.06]} />
          <meshStandardMaterial color="#ffffff" roughness={0.15} />
        </mesh>
        {/* Window */}
        <mesh position={[width / 4, 0.15, 0.035]}>
          <planeGeometry args={[width * 0.18, height * 0.35]} />
          <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.3} transmission={0.85} roughness={0} />
        </mesh>
      </group>

      {/* Top sensor bar */}
      <mesh position={[0, height + 0.02, 0.12]} castShadow>
        <boxGeometry args={[width * 0.5, 0.04, 0.08]} />
        <meshStandardMaterial color="#4b5563" metalness={0.95} roughness={0.05} />
      </mesh>

      {/* Interlock Status LEDs (left and right) */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (width / 2 + 0.02), height * 0.8, 0.12]}>
          <sphereGeometry args={[0.02, 16, 16]} />
          <meshStandardMaterial color={ledColor} emissive={ledColor} emissiveIntensity={2} />
        </mesh>
      ))}

      {/* Header label */}
      <group position={[0, height + 0.15, 0.12]}>
        <Text fontSize={0.06} color="#0ea5e9" fontWeight="bold">
          {label}
        </Text>
      </group>

      {/* Interlock status text */}
      <group position={[0, height * 0.3, 0.15]}>
        <Text fontSize={0.04} color={ledColor} fontWeight="bold">
          {isInterlocked ? '🔒 INTERLOCKED' : canOpen ? '🔓 READY' : '⏳ STANDBY'}
        </Text>
      </group>

      {/* Pressure indicator */}
      <group position={[width / 2 + 0.15, height * 0.5, 0.05]}>
        <mesh>
          <boxGeometry args={[0.12, 0.08, 0.02]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <Text position={[0, 0, 0.015]} fontSize={0.02} color={pressureColor} fontWeight="bold">
          {pressureLabel}
        </Text>
      </group>
    </group>
  );
};

export default AirlockDoor;
