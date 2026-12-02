/**
 * Thermohygrometer — Temperature & Humidity Display
 * 
 * 3D digital display showing temperature and humidity readings.
 * Standard equipment in GMP pharmaceutical facilities.
 * 
 * Usage:
 *   <Thermohygrometer position={[1, 1.5, 0]} temperature={22.5} humidity={45} status="normal" />
 */

import React, { useState } from 'react';
import { Text, RoundedBox } from '@react-three/drei';

interface ThermohygrometerProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  temperature: number;
  humidity: number;
  status: 'normal' | 'warning' | 'critical';
  onClick?: () => void;
  id?: string;
}

const STATUS_COLORS: Record<string, string> = {
  normal: '#22c55e',
  warning: '#f59e0b',
  critical: '#ef4444',
};

const Thermohygrometer: React.FC<ThermohygrometerProps> = ({
  position,
  rotation = [0, 0, 0],
  temperature,
  humidity,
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
      {/* Device housing */}
      <RoundedBox args={[0.22, 0.15, 0.03]} radius={0.015} castShadow>
        <meshStandardMaterial color="#1e293b" roughness={0.3} />
      </RoundedBox>

      {/* Screen */}
      <mesh position={[0, 0, 0.018]}>
        <planeGeometry args={[0.18, 0.1]} />
        <meshStandardMaterial color="#020617" />
      </mesh>

      {/* Temperature */}
      <Text position={[-0.04, 0.02, 0.02]} fontSize={0.025} color={statusColor} fontWeight="bold" anchorX="center">
        {temperature.toFixed(1)}°C
      </Text>
      <Text position={[-0.04, -0.01, 0.02]} fontSize={0.01} color="#64748b">
        TEMP
      </Text>

      {/* Humidity */}
      <Text position={[0.05, 0.02, 0.02]} fontSize={0.025} color="#38bdf8" fontWeight="bold" anchorX="center">
        {humidity.toFixed(0)}%
      </Text>
      <Text position={[0.05, -0.01, 0.02]} fontSize={0.01} color="#64748b">
        RH
      </Text>

      {/* Status indicator */}
      <mesh position={[0.08, 0.04, 0.02]}>
        <circleGeometry args={[0.006, 16]} />
        <meshBasicMaterial color={statusColor} />
      </mesh>

      {/* Label */}
      <Text position={[0, -0.09, 0.01]} fontSize={0.012} color={hovered ? '#38bdf8' : '#94a3b8'}>
        THERMOHYGROMETER
      </Text>
    </group>
  );
};

export default Thermohygrometer;
