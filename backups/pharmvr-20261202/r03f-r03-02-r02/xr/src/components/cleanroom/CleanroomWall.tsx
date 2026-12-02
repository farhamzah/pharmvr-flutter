/**
 * CleanroomWall — Reusable GMP Cleanroom Wall Panel
 * 
 * Standard pharmaceutical wall with optional accent strip and baseboard.
 * 
 * Usage:
 *   <CleanroomWall width={8} height={3.2} position={[0, 1.6, -3]} />
 */

import React from 'react';

interface CleanroomWallProps {
  width: number;
  height: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  showAccentStrip?: boolean;
  showBaseboard?: boolean;
}

const CleanroomWall: React.FC<CleanroomWallProps> = ({
  width,
  height,
  position,
  rotation = [0, 0, 0],
  color = '#f1f5f9',
  showAccentStrip = true,
  showBaseboard = true,
}) => (
  <group position={position} rotation={rotation}>
    {/* Main wall plane */}
    <mesh receiveShadow>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial color={color} roughness={0.8} metalness={0.01} />
    </mesh>

    {/* Accent strip (navy horizontal line at ~1m height) */}
    {showAccentStrip && (
      <mesh position={[0, -height / 2 + 1.05, 0.01]}>
        <boxGeometry args={[width, 0.06, 0.02]} />
        <meshStandardMaterial color="#1e3a8a" />
      </mesh>
    )}

    {/* Baseboard (grey skirting) */}
    {showBaseboard && (
      <mesh position={[0, -height / 2 + 0.06, 0.015]}>
        <boxGeometry args={[width, 0.12, 0.025]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
    )}
  </group>
);

export default CleanroomWall;
