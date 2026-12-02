import React, { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import type { Vector3Tuple } from './types';

export type CleanroomRecessedLightFixture = {
  id: string;
  position: Vector3Tuple;
};

type CleanroomRecessedLightingProps = {
  fixtures?: CleanroomRecessedLightFixture[];
  roomWidth?: number;
  roomDepth?: number;
  roomHeight?: number;
  columns?: number;
  rows?: number;
};

const createFixtures = (
  roomWidth: number,
  roomDepth: number,
  roomHeight: number,
  columns: number,
  rows: number,
): CleanroomRecessedLightFixture[] => {
  const safeColumns = Math.max(2, Math.min(4, Math.round(columns)));
  const safeRows = Math.max(2, Math.min(3, Math.round(rows)));
  const marginX = Math.min(2.65, roomWidth * 0.29);
  const marginZ = Math.min(1.72, roomDepth * 0.22);

  return Array.from({ length: safeRows }).flatMap((_, row) => (
    Array.from({ length: safeColumns }).map((__, column) => {
      const x = safeColumns === 1
        ? 0
        : -marginX + (marginX * 2 * column) / (safeColumns - 1);
      const z = safeRows === 1
        ? 0
        : marginZ - (marginZ * 2 * row) / (safeRows - 1);

      return {
        id: `recessed-light-${row}-${column}`,
        position: [x, roomHeight - 0.052, z],
      };
    })
  ));
};

const CleanroomRecessedLighting: React.FC<CleanroomRecessedLightingProps> = ({
  fixtures,
  roomWidth = 9,
  roomDepth = 8,
  roomHeight = 4.1,
  columns = 3,
  rows = 2,
}) => {
  const resolvedFixtures = useMemo(
    () => fixtures ?? createFixtures(roomWidth, roomDepth, roomHeight, columns, rows),
    [columns, fixtures, roomDepth, roomHeight, roomWidth, rows],
  );

  return (
    <group>
      {resolvedFixtures.map((fixture) => (
        <group key={fixture.id} position={fixture.position}>
          <RoundedBox args={[1.24, 0.045, 0.52]} radius={0.035} smoothness={8}>
            <meshStandardMaterial color="#d9e3e7" roughness={0.3} metalness={0.18} />
          </RoundedBox>
          <RoundedBox position={[0, -0.028, 0]} args={[1.04, 0.014, 0.34]} radius={0.024} smoothness={8}>
            <meshStandardMaterial
              color="#f8fbff"
              emissive="#dff8ff"
              emissiveIntensity={0.78}
              roughness={0.22}
              metalness={0.02}
            />
          </RoundedBox>
          <mesh position={[0, -0.032, 0]}>
            <boxGeometry args={[1.12, 0.008, 0.025]} />
            <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={0.18} roughness={0.36} />
          </mesh>
          <mesh position={[0, -0.033, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.34, 0.008, 0.018]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.38} metalness={0.18} />
          </mesh>
          <mesh position={[0, -0.048, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.0, 0.32]} />
            <meshBasicMaterial color="#e0f7ff" transparent opacity={0.18} />
          </mesh>
          <pointLight position={[0, -0.32, 0]} intensity={0.22} distance={3.2} color="#f2fbff" />
        </group>
      ))}
    </group>
  );
};

export default CleanroomRecessedLighting;
