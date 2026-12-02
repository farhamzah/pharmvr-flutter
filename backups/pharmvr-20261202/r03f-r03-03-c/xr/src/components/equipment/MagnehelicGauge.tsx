/**
 * MagnehelicGauge - Pressure Differential Indicator
 * 
 * 3D representation of a magnehelic gauge used in GMP facilities
 * to monitor pressure cascade between rooms.
 * Clicking opens CPOB information about pressure cascade.
 * 
 * Usage:
 *   <MagnehelicGauge position={[2, 1.5, 0]} label="R.101 -> R.102" value={15} unit="Pa" status="normal" />
 */

import React, { useState } from 'react';
import { Text, RoundedBox } from '@react-three/drei';

interface MagnehelicGaugeProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  label: string;
  value: number;
  unit?: string;
  status: 'normal' | 'warning' | 'critical';
  onClick?: () => void;
  id?: string;
}

const STATUS_COLORS: Record<string, string> = {
  normal: '#22c55e',
  warning: '#f59e0b',
  critical: '#ef4444',
};

const MagnehelicGauge: React.FC<MagnehelicGaugeProps> = ({
  position,
  rotation = [0, 0, 0],
  label,
  value,
  unit = 'Pa',
  status,
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const statusColor = STATUS_COLORS[status];

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={onClick}
      onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
    >
      {/* Gauge housing */}
      <RoundedBox args={[0.2, 0.2, 0.04]} radius={0.02} castShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </RoundedBox>

      {/* Dial face */}
      <mesh position={[0, 0, 0.025]}>
        <circleGeometry args={[0.07, 32]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {/* Scale ring */}
      <mesh position={[0, 0, 0.026]}>
        <ringGeometry args={[0.055, 0.065, 32]} />
        <meshBasicMaterial color="#cbd5e1" />
      </mesh>

      {/* Value display */}
      <Text position={[0, -0.005, 0.03]} fontSize={0.025} color={statusColor} fontWeight="bold">
        {value}
      </Text>
      <Text position={[0, -0.03, 0.03]} fontSize={0.012} color="#64748b">
        {unit}
      </Text>

      {/* Status LED */}
      <mesh position={[0.065, 0.065, 0.03]}>
        <circleGeometry args={[0.008, 16]} />
        <meshBasicMaterial color={statusColor} />
      </mesh>

      {/* Label below */}
      <Text position={[0, -0.12, 0.01]} fontSize={0.015} color={hovered ? '#38bdf8' : '#475569'}>
        {label}
      </Text>

      {/* MAGNEHELIC brand text */}
      <Text position={[0, 0.025, 0.03]} fontSize={0.008} color="#94a3b8">
        MAGNEHELIC
      </Text>
    </group>
  );
};

export default MagnehelicGauge;
