/**
 * CovedCorner — GMP Cleanroom Coved Junction
 * 
 * Visual component for the curved junction between wall-floor
 * or wall-ceiling in pharmaceutical cleanrooms (GMP requirement).
 * 
 * Uses a simple quarter-cylinder mesh for performance.
 * This replaces any inline coved corner code across scenes.
 * 
 * Usage:
 *   <CovedCorner length={8} position={[0, 0, -3]} rotation={[0, Math.PI/2, Math.PI/2]} />
 */

import React from 'react';

interface CovedCornerProps {
  length: number;
  position: [number, number, number];
  rotation: [number, number, number];
  radius?: number;
  color?: string;
  onClick?: () => void;
  id?: string;
}

const CovedCorner: React.FC<CovedCornerProps> = ({
  length,
  position,
  rotation,
  radius = 0.05,
  color = '#94a3b8',
  onClick,
}) => (
  <mesh position={position} rotation={rotation} onClick={onClick}>
    <cylinderGeometry args={[radius, radius, length, 10, 1, false, 0, Math.PI / 2]} />
    <meshStandardMaterial color={color} roughness={0.82} metalness={0} />
  </mesh>
);

export default CovedCorner;
