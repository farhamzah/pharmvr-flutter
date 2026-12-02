/**
 * CleanroomDoor — Reusable GMP Cleanroom Door
 * 
 * Standard pharmaceutical cleanroom door component supporting
 * single, double, and sliding door types.
 * 
 * Usage:
 *   <CleanroomDoor position={[0, 0, -3]} label="WEIGHING" doorType="single" status="available" />
 *   <CleanroomDoor position={[2, 0, -3]} label="PRODUCTION" doorType="sliding" hasWindow status="open" />
 */

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox } from '@react-three/drei';

export type DoorType = 'single' | 'double' | 'sliding';
export type DoorStatus = 'locked' | 'available' | 'open' | 'restricted';

interface CleanroomDoorProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  label: string;
  subLabel?: string;
  width?: number;
  height?: number;
  doorType?: DoorType;
  hasWindow?: boolean;
  hasHandle?: boolean;
  status?: DoorStatus;
  onInteract?: () => void;
}

const STATUS_COLORS: Record<DoorStatus, string> = {
  locked: '#ef4444',
  available: '#22c55e',
  open: '#38bdf8',
  restricted: '#f59e0b',
};

const STATUS_LABELS: Record<DoorStatus, string> = {
  locked: 'LOCKED',
  available: 'AVAILABLE',
  open: 'OPEN',
  restricted: 'RESTRICTED',
};

const CleanroomDoor: React.FC<CleanroomDoorProps> = ({
  position,
  rotation = [0, 0, 0],
  label,
  subLabel,
  width = 1.2,
  height = 2.4,
  doorType = 'single',
  hasWindow = true,
  hasHandle = true,
  status = 'available',
  onInteract,
}) => {
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);

  // Sliding door animation
  useFrame(() => {
    if (doorType === 'sliding' && status === 'open') {
      const target = width * 0.4;
      if (leftRef.current) leftRef.current.position.x = THREE.MathUtils.lerp(leftRef.current.position.x, -target, 0.08);
      if (rightRef.current) rightRef.current.position.x = THREE.MathUtils.lerp(rightRef.current.position.x, target, 0.08);
    } else if (doorType === 'sliding') {
      if (leftRef.current) leftRef.current.position.x = THREE.MathUtils.lerp(leftRef.current.position.x, 0, 0.08);
      if (rightRef.current) rightRef.current.position.x = THREE.MathUtils.lerp(rightRef.current.position.x, 0, 0.08);
    }
  });

  const handleClick = () => {
    if (onInteract && status !== 'locked' && status !== 'restricted') {
      onInteract();
    }
  };

  const frameW = doorType === 'double' ? width * 2 + 0.12 : width + 0.1;
  const statusColor = STATUS_COLORS[status];

  return (
    <group position={position} rotation={rotation} onClick={handleClick}>
      {/* Door Frame — Clean stainless/powder-coated look */}
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[frameW + 0.08, height + 0.08, 0.12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* Door Panel(s) */}
      {doorType === 'sliding' ? (
        /* Sliding door: two panels */
        <group position={[0, height / 2, 0.04]}>
          <group ref={leftRef}>
            <mesh position={[-width / 4, 0, 0]}>
              <boxGeometry args={[width / 2, height - 0.1, 0.05]} />
              <meshStandardMaterial color="#f1f5f9" metalness={0.1} roughness={0.3} />
            </mesh>
            {hasWindow && (
              <mesh position={[-width / 4, 0.15, 0.03]}>
                <planeGeometry args={[width * 0.25, height * 0.5]} />
                <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.2} transmission={0.9} roughness={0.05} />
              </mesh>
            )}
          </group>
          <group ref={rightRef}>
            <mesh position={[width / 4, 0, 0]}>
              <boxGeometry args={[width / 2, height - 0.1, 0.05]} />
              <meshStandardMaterial color="#f1f5f9" metalness={0.1} roughness={0.3} />
            </mesh>
            {hasWindow && (
              <mesh position={[width / 4, 0.15, 0.03]}>
                <planeGeometry args={[width * 0.25, height * 0.5]} />
                <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.2} transmission={0.9} roughness={0.05} />
              </mesh>
            )}
          </group>
        </group>
      ) : doorType === 'double' ? (
        /* Double door: two single panels side by side */
        <group position={[0, height / 2, 0.04]}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * (width / 2 + 0.02), 0, 0]}>
              <mesh>
                <boxGeometry args={[width, height - 0.1, 0.05]} />
                <meshStandardMaterial color="#f1f5f9" metalness={0.1} roughness={0.3} />
              </mesh>
              {hasWindow && (
                <mesh position={[0, 0.2, 0.03]}>
                  <planeGeometry args={[width * 0.4, height * 0.5]} />
                  <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.2} transmission={0.9} roughness={0.05} />
                </mesh>
              )}
              {hasHandle && (
                <mesh position={[side * -0.35, -0.1, 0.04]}>
                  <cylinderGeometry args={[0.015, 0.015, 0.5, 16]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
                </mesh>
              )}
            </group>
          ))}
        </group>
      ) : (
        /* Single door */
        <group position={[0, height / 2, 0.04]}>
          <mesh castShadow>
            <boxGeometry args={[width, height - 0.1, 0.05]} />
            <meshStandardMaterial color="#f1f5f9" metalness={0.1} roughness={0.3} />
          </mesh>
          {hasWindow && (
            <mesh position={[0, 0.2, 0.03]}>
              <planeGeometry args={[width * 0.35, height * 0.55]} />
              <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.2} transmission={0.9} roughness={0.05} />
            </mesh>
          )}
          {hasHandle && (
            <group position={[width * 0.38, -0.15, 0.04]}>
              <mesh>
                <cylinderGeometry args={[0.015, 0.015, 0.5, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
              </mesh>
              {/* Handle brackets */}
              <mesh position={[0, 0.22, -0.03]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.06, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
              </mesh>
              <mesh position={[0, -0.22, -0.03]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.06, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
              </mesh>
            </group>
          )}
          {/* Kick plate */}
          <mesh position={[0, -height / 2 + 0.22, 0.03]}>
            <planeGeometry args={[width - 0.06, 0.25]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* Status LED */}
      <mesh position={[frameW / 2 + 0.05, height * 0.75, 0.08]}>
        <sphereGeometry args={[0.025, 16, 16]} />
        <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={1.5} />
      </mesh>

      {/* Signage above door */}
      <group position={[0, height + 0.22, 0.06]}>
        <RoundedBox args={[frameW, 0.28, 0.02]} radius={0.01}>
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, -0.12, 0.012]}>
          <planeGeometry args={[frameW - 0.04, 0.006]} />
          <meshBasicMaterial color="#0ea5e9" />
        </mesh>
        <Text position={[0, 0.03, 0.015]} fontSize={0.07} color="#ffffff" fontWeight="bold">
          {label}
        </Text>
        {subLabel && (
          <Text position={[0, -0.05, 0.015]} fontSize={0.035} color="#94a3b8">
            {subLabel}
          </Text>
        )}
      </group>
    </group>
  );
};

export default CleanroomDoor;
