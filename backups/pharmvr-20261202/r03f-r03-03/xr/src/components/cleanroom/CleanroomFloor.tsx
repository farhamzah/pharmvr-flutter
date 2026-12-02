/**
 * CleanroomFloor — Reusable GMP Cleanroom Floor
 * 
 * Pharmaceutical-grade epoxy floor with optional safety lines.
 * 
 * Usage:
 *   <CleanroomFloor width={8} depth={6} />
 */

import React from 'react';

interface CleanroomFloorProps {
  width: number;
  depth: number;
  position?: [number, number, number];
  color?: string;
  showSafetyLines?: boolean;
}

const CleanroomFloor: React.FC<CleanroomFloorProps> = ({
  width,
  depth,
  position = [0, 0, 0],
  color = '#d7dde4',
  showSafetyLines = false,
}) => (
  <group position={position}>
    {/* Main floor */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial
        color={color}
        roughness={0.82}
        metalness={0}
      />
    </mesh>

    {/* Optional safety lines */}
    {showSafetyLines && (
      <>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-width / 4, 0.004, 0]}>
          <planeGeometry args={[0.08, depth]} />
          <meshBasicMaterial color="#d8a640" transparent opacity={0.42} depthWrite={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[width / 4, 0.004, 0]}>
          <planeGeometry args={[0.08, depth]} />
          <meshBasicMaterial color="#d8a640" transparent opacity={0.42} depthWrite={false} />
        </mesh>
      </>
    )}
  </group>
);

export default CleanroomFloor;
