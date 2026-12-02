import React from 'react';
import { RoundedBox } from '@react-three/drei';
import type { Vector3Tuple } from './types';

type SupplyDiffuserType = 'hepa' | 'diffuser' | 'perforated';
type AirflowIntensity = 'low' | 'medium' | 'high';

type CleanroomSupplyDiffuserProps = {
  label?: string;
  type?: SupplyDiffuserType;
  width?: number;
  depth?: number;
  showAirflow?: boolean;
  airflowIntensity?: AirflowIntensity;
  showHotspot?: boolean;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
};

const getAirflowConfig = (intensity: AirflowIntensity) => {
  if (intensity === 'high') return { count: 5, opacity: 0.16, length: 0.46 };
  if (intensity === 'medium') return { count: 4, opacity: 0.12, length: 0.4 };
  return { count: 3, opacity: 0.08, length: 0.32 };
};

export const CleanroomSupplyDiffuser: React.FC<CleanroomSupplyDiffuserProps> = ({
  label = 'HEPA',
  type = 'hepa',
  width = 0.6,
  depth = 0.6,
  showAirflow = false,
  airflowIntensity = 'low',
  position = [0, 3.78, 0],
  rotation = [0, 0, 0],
}) => {
  const airflow = getAirflowConfig(airflowIntensity);
  const frameWidth = 0.068;
  const faceSize = Math.min(width, depth) * 0.7;
  const perforationCount = type === 'perforated' ? 8 : 7;
  const perforationArea = faceSize - 0.08;
  const perforationStep = perforationArea / Math.max(1, perforationCount - 1);
  const screwOffsetX = width / 2 - frameWidth * 0.62;
  const screwOffsetZ = depth / 2 - frameWidth * 0.62;

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[width, 0.054, depth]} radius={0.012}>
        <meshStandardMaterial color="#d2dce3" roughness={0.56} metalness={0.05} />
      </RoundedBox>
      <RoundedBox position={[0, -0.033, 0]} args={[width - 0.026, 0.014, depth - 0.026]} radius={0.01}>
        <meshStandardMaterial color="#aebdc8" roughness={0.74} metalness={0.04} />
      </RoundedBox>

      <mesh position={[0, -0.049, depth / 2 - frameWidth / 2]}>
        <boxGeometry args={[width, 0.048, frameWidth]} />
        <meshStandardMaterial color="#f7fafb" roughness={0.48} metalness={0.04} />
      </mesh>
      <mesh position={[0, -0.049, -depth / 2 + frameWidth / 2]}>
        <boxGeometry args={[width, 0.048, frameWidth]} />
        <meshStandardMaterial color="#f7fafb" roughness={0.48} metalness={0.04} />
      </mesh>
      <mesh position={[-width / 2 + frameWidth / 2, -0.049, 0]}>
        <boxGeometry args={[frameWidth, 0.048, depth - frameWidth * 2]} />
        <meshStandardMaterial color="#f1f6f8" roughness={0.5} metalness={0.04} />
      </mesh>
      <mesh position={[width / 2 - frameWidth / 2, -0.049, 0]}>
        <boxGeometry args={[frameWidth, 0.048, depth - frameWidth * 2]} />
        <meshStandardMaterial color="#f1f6f8" roughness={0.5} metalness={0.04} />
      </mesh>

      <RoundedBox position={[0, -0.066, 0]} args={[faceSize + 0.045, 0.014, faceSize + 0.045]} radius={0.008}>
        <meshStandardMaterial color="#7f92a0" roughness={0.8} metalness={0.06} />
      </RoundedBox>
      <RoundedBox position={[0, -0.074, 0]} args={[faceSize, 0.016, faceSize]} radius={0.007}>
        <meshStandardMaterial color={type === 'hepa' ? '#cdd7de' : '#c5ced6'} roughness={0.82} metalness={0.03} />
      </RoundedBox>

      {Array.from({ length: perforationCount }).flatMap((_, row) => (
        Array.from({ length: perforationCount }).map((__, column) => {
          const x = -perforationArea / 2 + column * perforationStep;
          const z = -perforationArea / 2 + row * perforationStep;
          return (
            <mesh key={`hepa-perforation-${row}-${column}`} position={[x, -0.087, z]}>
              <cylinderGeometry args={[0.0085, 0.0085, 0.005, 10]} />
              <meshStandardMaterial color="#81909c" roughness={0.78} metalness={0.04} />
            </mesh>
          );
        })
      ))}

      {[
        [-screwOffsetX, -0.079, -screwOffsetZ],
        [screwOffsetX, -0.079, -screwOffsetZ],
        [-screwOffsetX, -0.079, screwOffsetZ],
        [screwOffsetX, -0.079, screwOffsetZ],
      ].map(([x, y, z], index) => (
        <mesh key={`hepa-screw-${index}`} position={[x, y, z]}>
          <cylinderGeometry args={[0.011, 0.011, 0.006, 12]} />
          <meshStandardMaterial color="#718291" roughness={0.5} metalness={0.32} />
        </mesh>
      ))}

      {showAirflow && Array.from({ length: airflow.count }).map((_, index) => {
        const x = -width / 2 + (width / (airflow.count + 1)) * (index + 1);
        return (
          <group key={`supply-airflow-${index}`} position={[x, -airflow.length / 2 - 0.12, 0]}>
            <mesh>
              <cylinderGeometry args={[0.004, 0.004, airflow.length, 8]} />
              <meshBasicMaterial color="#7dd3fc" transparent opacity={airflow.opacity} />
            </mesh>
            <mesh position={[0, -airflow.length / 2 - 0.035, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.02, 0.052, 8]} />
              <meshBasicMaterial color="#7dd3fc" transparent opacity={airflow.opacity + 0.08} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export default CleanroomSupplyDiffuser;
