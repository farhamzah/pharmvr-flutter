import React, { useState } from 'react';
import { Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';

export interface EnvironmentalMonitoringSetProps {
  position: [number, number, number];
  rotationY: number;
  dpValue: number;
  tempValue: number;
  rhValue: number;
  readingAvailable?: boolean;
}

/**
 * Environmental monitoring set with readable differential pressure,
 * temperature, and humidity displays for cleanroom walls.
 */
export const EnvironmentalMonitoringSet: React.FC<EnvironmentalMonitoringSetProps> = ({
  position,
  rotationY,
  dpValue,
  tempValue,
  rhValue,
  readingAvailable = true,
}) => {
  const [hovered, setHovered] = useState(false);
  const clampedPressure = Math.max(0, Math.min(30, dpValue));
  const needleAngle = (-115 + (clampedPressure / 30) * 230) * (Math.PI / 180);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Interactive onHover={() => setHovered(true)} onBlur={() => setHovered(false)}>
        <group>
          {/* Base Panel */}
          <mesh position={[0, 0, 0.005]}>
            <boxGeometry args={[0.2, 0.42, 0.01]} />
            <meshStandardMaterial color={hovered ? '#e2e8f0' : '#f1f5f9'} metalness={0.4} roughness={0.6} />
          </mesh>

          {/* Thermohygrometer Digital (Top) */}
          <group position={[0, 0.12, 0.012]}>
            <mesh>
              <boxGeometry args={[0.155, 0.095, 0.02]} />
              <meshStandardMaterial color="#ffffff" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.012]}>
              <planeGeometry args={[0.135, 0.072]} />
              <meshBasicMaterial color="#020617" />
            </mesh>
            <Text position={[-0.062, 0.016, 0.014]} fontSize={0.018} color="#10b981" fontWeight="bold" anchorX="left">
              {readingAvailable ? `T: ${tempValue.toFixed(1)} °C` : 'T: — °C'}
            </Text>
            <Text position={[-0.062, -0.017, 0.014]} fontSize={0.019} color="#38bdf8" fontWeight="bold" anchorX="left">
              {readingAvailable ? `RH: ${rhValue.toFixed(1)}%` : 'RH: — %'}
            </Text>
          </group>

          {/* Magnehelic Gauge (Bottom) */}
          <group position={[0, -0.09, 0.012]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.02, 40]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0, 0.011]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.062, 0.062, 0.005, 40]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.02} />
            </mesh>
            <mesh position={[0, -0.026, 0.02]}>
              <planeGeometry args={[0.084, 0.028]} />
              <meshBasicMaterial color="#020617" />
            </mesh>
            <mesh position={[0, 0, 0.022]} rotation={[0, 0, needleAngle]} visible={readingAvailable}>
              <boxGeometry args={[0.006, 0.049, 0.004]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
            <mesh position={[0, 0, 0.025]}>
              <circleGeometry args={[0.0065, 16]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
            <Text position={[0, 0.032, 0.026]} fontSize={0.01} color="#0f172a" fontWeight="bold">
              MAG
            </Text>
            <Text position={[-0.037, 0.008, 0.026]} fontSize={0.008} color="#475569">
              0
            </Text>
            <Text position={[0.037, 0.008, 0.026]} fontSize={0.008} color="#475569">
              30
            </Text>
            <Text position={[0, -0.028, 0.026]} fontSize={0.014} color="#22c55e" fontWeight="bold">
              {readingAvailable ? `+${dpValue} Pa` : '— Pa'}
            </Text>
          </group>
        </group>
      </Interactive>
    </group>
  );
};
