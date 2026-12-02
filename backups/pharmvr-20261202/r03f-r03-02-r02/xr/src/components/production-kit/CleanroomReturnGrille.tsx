import React from 'react';
import { RoundedBox } from '@react-three/drei';
import ReadableLabel from './ReadableLabel';
import type { Vector3Tuple } from './types';

type ReturnGrilleWall = 'front' | 'back' | 'left' | 'right';

type CleanroomReturnGrilleProps = {
  label?: string;
  width?: number;
  height?: number;
  bladeCount?: number;
  showAirflow?: boolean;
  wall?: ReturnGrilleWall;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  showHotspot?: boolean;
};

const WALL_ROTATION: Record<ReturnGrilleWall, Vector3Tuple> = {
  back: [0, 0, 0],
  front: [0, Math.PI, 0],
  left: [0, Math.PI / 2, 0],
  right: [0, -Math.PI / 2, 0],
};

export const CleanroomReturnGrille: React.FC<CleanroomReturnGrilleProps> = ({
  label = 'RETURN AIR',
  width = 0.72,
  height = 0.42,
  bladeCount = 9,
  showAirflow = false,
  wall = 'right',
  position = [3.99, 0.36, 0],
  rotation,
}) => {
  const safeBladeCount = Math.max(8, Math.min(10, Math.round(bladeCount)));
  const frameThickness = 0.055;
  const cavityWidth = width - frameThickness * 2.2;
  const cavityHeight = height - 0.17;
  const bladeSpacing = cavityHeight / Math.max(1, safeBladeCount - 1);
  const resolvedRotation = rotation ?? WALL_ROTATION[wall];

  return (
    <group position={position} rotation={resolvedRotation}>
      <RoundedBox args={[width, height, 0.056]} radius={0.018}>
        <meshStandardMaterial color="#c5cfd6" roughness={0.5} metalness={0.18} />
      </RoundedBox>

      <RoundedBox position={[0, -0.025, 0.045]} args={[cavityWidth, cavityHeight, 0.024]} radius={0.01}>
        <meshStandardMaterial color="#172536" roughness={0.7} metalness={0.04} />
      </RoundedBox>

      <RoundedBox position={[0, height / 2 - 0.046, 0.062]} args={[width - 0.11, 0.052, 0.014]} radius={0.009}>
        <meshStandardMaterial color="#1a2d42" roughness={0.52} />
      </RoundedBox>
      <ReadableLabel
        text={label}
        variant="small"
        position={[0, height / 2 - 0.046, 0.074]}
        fontSize={0.019}
        maxWidth={0.5}
        showBackground={false}
      />

      {Array.from({ length: safeBladeCount }).map((_, index) => {
        const y = -cavityHeight / 2 + index * bladeSpacing - 0.025;
        return (
          <mesh key={`return-blade-${index}`} position={[0, y, 0.073]} rotation={[0.16, 0, 0]}>
            <boxGeometry args={[cavityWidth - 0.035, 0.022, 0.036]} />
            <meshStandardMaterial color="#9aa9b3" roughness={0.5} metalness={0.22} />
          </mesh>
        );
      })}

      {[
        [-width / 2 + 0.05, height / 2 - 0.05],
        [width / 2 - 0.05, height / 2 - 0.05],
        [-width / 2 + 0.05, -height / 2 + 0.05],
        [width / 2 - 0.05, -height / 2 + 0.05],
      ].map(([x, y], index) => (
        <mesh key={`return-screw-${index}`} position={[x, y, 0.078]} rotation={[0, 0, 0]}>
          <circleGeometry args={[0.012, 16]} />
          <meshStandardMaterial color="#718392" roughness={0.42} metalness={0.36} />
        </mesh>
      ))}

      {showAirflow && [-0.22, 0, 0.22].map((x, index) => (
        <group key={`return-airflow-${index}`} position={[x, -0.025, 0.2]}>
          <mesh>
            <boxGeometry args={[0.01, 0.01, 0.15]} />
            <meshBasicMaterial color="#7dd3fc" transparent opacity={0.16} />
          </mesh>
          <mesh position={[0, 0, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.022, 0.052, 8]} />
            <meshBasicMaterial color="#7dd3fc" transparent opacity={0.22} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export default CleanroomReturnGrille;
