import React, { useRef } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import StatusBadge from './StatusBadge';
import type { Vector3Tuple } from './types';

type MachineBaseProps = {
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  modeLabel?: string;
  stateLabel?: string;
  alarmLabel?: string;
};

const STAINLESS = { color: '#cbd5df', metalness: 0.55, roughness: 0.38 };
const DARK = { color: '#334155', metalness: 0.35, roughness: 0.45 };

export const MachineBase: React.FC<MachineBaseProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  modeLabel = 'DEMO',
  stateLabel = 'READY',
  alarmLabel = 'NONE',
}) => {
  const rollerRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!rollerRef.current) return;
    rollerRef.current.children.forEach((child) => {
      child.rotation.x += delta * 1.8;
    });
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Main body — stainless steel */}
      <RoundedBox position={[0, 0.45, 0]} args={[2.25, 0.9, 1.0]} radius={0.04} castShadow>
        <meshStandardMaterial {...STAINLESS} />
      </RoundedBox>
      {/* Top rail */}
      <mesh position={[0, 0.93, 0]}>
        <boxGeometry args={[2.38, 0.08, 1.08]} />
        <meshStandardMaterial {...DARK} />
      </mesh>
      {/* Front cabinet panels */}
      {[-0.68, 0, 0.68].map((x) => (
        <group key={x} position={[x, 0.46, 0.515]}>
          <mesh>
            <boxGeometry args={[0.5, 0.56, 0.025]} />
            <meshStandardMaterial color="#dbe4ea" roughness={0.55} metalness={0.2} />
          </mesh>
          <mesh position={[0.18, 0, 0.02]}>
            <boxGeometry args={[0.045, 0.18, 0.03]} />
            <meshStandardMaterial {...DARK} />
          </mesh>
        </group>
      ))}
      {/* Animated rollers */}
      <group ref={rollerRef} position={[0, 1.08, 0]}>
        {[-0.65, -0.22, 0.22, 0.65].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.82, 16]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.68} roughness={0.3} />
          </mesh>
        ))}
      </group>
      {/* HMI screen — expanded with data rows */}
      <group position={[0.76, 1.36, 0.57]} rotation={[-0.15, 0, 0]}>
        <RoundedBox args={[0.88, 0.5, 0.05]} radius={0.04}>
          <meshStandardMaterial color="#0b1220" roughness={0.42} metalness={0.18} />
        </RoundedBox>
        <RoundedBox position={[0, 0, 0.035]} args={[0.78, 0.41, 0.014]} radius={0.026}>
          <meshStandardMaterial color="#102033" emissive="#07111f" emissiveIntensity={0.22} roughness={0.36} />
        </RoundedBox>
        <mesh position={[0, 0.17, 0.046]}>
          <planeGeometry args={[0.64, 0.02]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.78} />
        </mesh>
        <Text position={[-0.34, 0.115, 0.055]} fontSize={0.033} color="#e5f6ff" fontWeight="bold" anchorX="left" maxWidth={0.52}>
          HMI LAYAR SENTUH
        </Text>
        <StatusBadge label="SIAP" status="ok" size="sm" position={[0.27, 0.11, 0.058]} />
        {[
          { label: 'Mode', value: modeLabel, y: 0.025 },
          { label: 'Status', value: stateLabel, y: -0.065 },
          { label: 'Alarm', value: alarmLabel, y: -0.155 },
        ].map((row) => (
          <group key={row.label} position={[0, row.y, 0.055]}>
            <Text position={[-0.34, 0, 0]} fontSize={0.024} color="#93c5fd" anchorX="left" fontWeight="bold" maxWidth={0.22}>
              {row.label}
            </Text>
            <Text position={[0.34, 0, 0]} fontSize={0.026} color="#f8fafc" anchorX="right" maxWidth={0.34}>
              {row.value}
            </Text>
          </group>
        ))}
        <RoundedBox position={[0, -0.225, 0.045]} args={[0.36, 0.052, 0.014]} radius={0.014}>
          <meshStandardMaterial color="#075985" emissive="#0ea5e9" emissiveIntensity={0.2} roughness={0.38} />
        </RoundedBox>
        <Text position={[0, -0.225, 0.058]} fontSize={0.02} color="#e0f2fe" fontWeight="bold">
          CEK STATUS
        </Text>
      </group>
      {/* Signal tower */}
      <group position={[-0.86, 1.42, 0]}>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.48, 10]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
        {[
          ['#22c55e', 0.08],
          ['#facc15', 0.0],
          ['#ef4444', -0.08],
        ].map(([color, y]) => (
          <mesh key={color} position={[0, y as number, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.06, 18]} />
            <meshStandardMaterial color={color as string} emissive={color as string} emissiveIntensity={color === '#22c55e' ? 0.8 : 0.08} roughness={0.35} />
          </mesh>
        ))}
      </group>
      {/* Machine feet */}
      {[-0.9, -0.3, 0.3, 0.9].map((x) => (
        <mesh key={`foot-${x}`} position={[x, 0.05, 0.38]}>
          <cylinderGeometry args={[0.055, 0.075, 0.1, 12]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
      ))}
    </group>
  );
};

export default MachineBase;
