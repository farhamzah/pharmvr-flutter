import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';

/**
 * LobbyDoor - recessed cleanroom portal.
 * The door includes wall returns, shadow gaps, threshold, and access hardware
 * so it reads as an architectural opening instead of a flat sign on a wall.
 */
export const LobbyDoor: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  label: string;
  subLabel?: string;
  color?: string;
  width?: number;
  height?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  label,
  subLabel,
  color = PHARMA_COLORS.signageBlue,
  width = 1.45,
  height = 2.35,
}) => {
  const bayW = width + 0.72;
  const bayH = height + 0.9;
  const bayDepth = 0.36;
  const jambW = 0.14;
  const glassW = width - 0.24;
  const glassH = height * 0.46;

  return (
    <group position={position} rotation={rotation}>
      {/* Recessed wall bay */}
      <mesh position={[0, bayH / 2 - 0.03, -0.18]}>
        <boxGeometry args={[bayW, bayH, 0.12]} />
        <meshStandardMaterial color="#dfe7ee" roughness={0.68} metalness={0.04} />
      </mesh>
      <mesh position={[0, height / 2 + 0.02, -0.105]}>
        <boxGeometry args={[width + 0.18, height + 0.18, 0.045]} />
        <meshStandardMaterial color="#07111f" roughness={0.52} metalness={0.1} />
      </mesh>

      {/* Wall return surfaces: this gives the opening depth. */}
      <mesh position={[-width / 2 - jambW / 2, height / 2, 0.02]}>
        <boxGeometry args={[jambW, height + 0.34, bayDepth]} />
        <meshStandardMaterial color="#c7d2dd" roughness={0.34} metalness={0.38} />
      </mesh>
      <mesh position={[width / 2 + jambW / 2, height / 2, 0.02]}>
        <boxGeometry args={[jambW, height + 0.34, bayDepth]} />
        <meshStandardMaterial color="#c7d2dd" roughness={0.34} metalness={0.38} />
      </mesh>
      <mesh position={[0, height + 0.16, 0.02]}>
        <boxGeometry args={[width + jambW * 2, 0.26, bayDepth]} />
        <meshStandardMaterial color="#c7d2dd" roughness={0.34} metalness={0.38} />
      </mesh>

      {/* Inner black reveal line */}
      <mesh position={[-width / 2 - 0.015, height / 2, 0.205]}>
        <boxGeometry args={[0.03, height + 0.08, 0.018]} />
        <meshBasicMaterial color="#020617" />
      </mesh>
      <mesh position={[width / 2 + 0.015, height / 2, 0.205]}>
        <boxGeometry args={[0.03, height + 0.08, 0.018]} />
        <meshBasicMaterial color="#020617" />
      </mesh>
      <mesh position={[0, height + 0.015, 0.205]}>
        <boxGeometry args={[width + 0.03, 0.03, 0.018]} />
        <meshBasicMaterial color="#020617" />
      </mesh>

      {/* Door leaf, intentionally set back inside the bay */}
      <RoundedBox position={[0, height / 2, 0.145]} args={[width, height, 0.09]} radius={0.025} smoothness={3} castShadow>
        <meshPhysicalMaterial color="#edf4f8" roughness={0.24} metalness={0.08} clearcoat={0.5} clearcoatRoughness={0.18} />
      </RoundedBox>

      {/* Leaf edge trims and recessed face planes */}
      <mesh position={[-width / 2 + 0.045, height / 2, 0.207]}>
        <boxGeometry args={[0.035, height - 0.16, 0.018]} />
        <meshStandardMaterial color="#cbd5df" roughness={0.22} metalness={0.46} />
      </mesh>
      <mesh position={[width / 2 - 0.045, height / 2, 0.207]}>
        <boxGeometry args={[0.035, height - 0.16, 0.018]} />
        <meshStandardMaterial color="#cbd5df" roughness={0.22} metalness={0.46} />
      </mesh>
      <mesh position={[0, height - 0.09, 0.207]}>
        <boxGeometry args={[width - 0.12, 0.034, 0.018]} />
        <meshStandardMaterial color="#cbd5df" roughness={0.22} metalness={0.46} />
      </mesh>
      <mesh position={[0, height * 0.395, 0.208]}>
        <boxGeometry args={[width - 0.2, 0.026, 0.014]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.38} />
      </mesh>
      <mesh position={[0, height * 0.34, 0.211]}>
        <boxGeometry args={[width - 0.28, 0.014, 0.012]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.42} />
      </mesh>
      <RoundedBox position={[0, height * 0.285, 0.202]} args={[width - 0.32, 0.38, 0.016]} radius={0.018} smoothness={2}>
        <meshStandardMaterial color="#e2ebf2" roughness={0.3} metalness={0.08} />
      </RoundedBox>

      {/* Door face detail */}
      <mesh position={[0, height * 0.72, 0.197]}>
        <boxGeometry args={[glassW + 0.12, glassH + 0.12, 0.018]} />
        <meshStandardMaterial color="#334155" roughness={0.36} metalness={0.52} />
      </mesh>
      <mesh position={[0, height * 0.72, 0.204]}>
        <boxGeometry args={[glassW + 0.035, glassH + 0.035, 0.012]} />
        <meshStandardMaterial color="#d8e5ee" roughness={0.22} metalness={0.42} />
      </mesh>
      <mesh position={[0, height * 0.72, 0.21]}>
        <boxGeometry args={[glassW, glassH, 0.018]} />
        <meshPhysicalMaterial
          color="#dff7ff"
          transparent
          opacity={0.42}
          roughness={0.1}
          metalness={0.04}
          clearcoat={0.8}
          clearcoatRoughness={0.08}
          emissive="#0ea5e9"
          emissiveIntensity={0.05}
        />
      </mesh>
      <mesh position={[-glassW * 0.18, height * 0.82, 0.221]} rotation={[0, 0, -0.18]}>
        <planeGeometry args={[0.025, glassH * 0.62]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.18} />
      </mesh>
      <mesh position={[0, height * 0.1, 0.205]}>
        <boxGeometry args={[width - 0.18, 0.28, 0.02]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.22} metalness={0.55} />
      </mesh>
      <mesh position={[0, height * 0.025, 0.218]}>
        <boxGeometry args={[width - 0.28, 0.026, 0.014]} />
        <meshBasicMaterial color="#e0f2fe" transparent opacity={0.36} />
      </mesh>
      <mesh position={[0, height * 0.225, 0.215]}>
        <boxGeometry args={[width - 0.2, 0.035, 0.012]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Vertical smart light rails */}
      <mesh position={[-width / 2 + 0.08, height / 2, 0.218]}>
        <boxGeometry args={[0.018, height * 0.84, 0.012]} />
        <meshBasicMaterial color={color} transparent opacity={0.78} />
      </mesh>
      <mesh position={[width / 2 - 0.08, height / 2, 0.218]}>
        <boxGeometry args={[0.018, height * 0.84, 0.012]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.54} />
      </mesh>

      {/* Handle and access scanner are proud of the door plane. */}
      <group position={[width / 2 - 0.17, height * 0.48, 0.245]}>
        <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.035, 12]} />
          <meshStandardMaterial color="#475569" roughness={0.16} metalness={0.82} />
        </mesh>
        <mesh position={[0, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.035, 12]} />
          <meshStandardMaterial color="#475569" roughness={0.16} metalness={0.82} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.026, 0.3, 0.026]} />
          <meshStandardMaterial color="#334155" roughness={0.14} metalness={0.88} />
        </mesh>
      </group>

      <group position={[-width / 2 - 0.33, height * 0.48, 0.18]}>
        <RoundedBox args={[0.2, 0.44, 0.075]} radius={0.025}>
          <meshStandardMaterial color="#07111f" roughness={0.36} metalness={0.32} emissive="#082f49" emissiveIntensity={0.08} />
        </RoundedBox>
        <mesh position={[0, 0.12, 0.043]}>
          <circleGeometry args={[0.042, 16]} />
          <meshBasicMaterial color="#34d399" />
        </mesh>
        <mesh position={[0, -0.05, 0.043]}>
          <planeGeometry args={[0.12, 0.026]} />
          <meshBasicMaterial color={color} />
        </mesh>
        <Text position={[0, -0.16, 0.046]} fontSize={0.032} color="#bae6fd" anchorX="center">
          ACCESS
        </Text>
      </group>

      {/* Threshold ties the door to the floor plane. */}
      <mesh position={[0, 0.02, 0.34]}>
        <boxGeometry args={[width + 0.62, 0.04, 0.54]} />
        <meshStandardMaterial color="#64748b" roughness={0.22} metalness={0.62} />
      </mesh>
      <mesh position={[0, 0.045, 0.62]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width + 0.35, 0.42]} />
        <meshBasicMaterial color={color} transparent opacity={0.12} />
      </mesh>

      {/* Integrated overhead sign, nested into the bay header. */}
      <group position={[0, height + 0.48, 0.12]}>
        <RoundedBox args={[width + 0.76, 0.38, 0.075]} radius={0.03}>
          <meshStandardMaterial color="#07111f" roughness={0.38} metalness={0.22} emissive={color} emissiveIntensity={0.08} />
        </RoundedBox>
        <mesh position={[0, -0.17, 0.043]}>
          <planeGeometry args={[width + 0.48, 0.012]} />
          <meshBasicMaterial color={color} transparent opacity={0.86} />
        </mesh>
        <Text
          position={[0, subLabel ? 0.055 : 0, 0.046]}
          fontSize={0.088}
          color="#ffffff"
          fontWeight="bold"
          anchorX="center"
          anchorY="middle"
          maxWidth={width + 0.5}
          textAlign="center"
        >
          {label}
        </Text>
        {subLabel && (
          <Text
            position={[0, -0.08, 0.046]}
            fontSize={0.05}
            color="#bae6fd"
            anchorX="center"
            anchorY="middle"
            maxWidth={width + 0.48}
            textAlign="center"
          >
            {subLabel}
          </Text>
        )}
      </group>

      <pointLight position={[0, height * 0.62, 0.45]} color={color} intensity={0.12} distance={2.4} />
    </group>
  );
};
