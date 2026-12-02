import React, { useMemo } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { Vector3Tuple } from './types';

type AirflowMode = 'downflow' | 'crossflow';
type AirflowIntensity = 'subtle' | 'normal';

type CleanroomAirflowVisualizerProps = {
  from: Vector3Tuple;
  to: Vector3Tuple;
  mode?: AirflowMode;
  visible?: boolean;
  intensity?: AirflowIntensity;
};

const toVector = (value: Vector3Tuple) => new THREE.Vector3(value[0], value[1], value[2]);

export const CleanroomAirflowVisualizer: React.FC<CleanroomAirflowVisualizerProps> = ({
  from,
  to,
  mode = 'downflow',
  visible = false,
  intensity = 'subtle',
}) => {
  const points = useMemo(() => {
    const start = toVector(from);
    const end = toVector(to);
    const midY = mode === 'downflow' ? Math.max(end.y + 0.55, start.y - 1.45) : (start.y + end.y) / 2;
    const curve = new THREE.CatmullRomCurve3([
      start,
      new THREE.Vector3(start.x, midY, start.z),
      new THREE.Vector3((start.x + end.x) / 2, midY, (start.z + end.z) / 2),
      new THREE.Vector3(end.x, end.y + 0.12, end.z),
      end,
    ]);

    return curve.getPoints(18).map((point) => [point.x, point.y, point.z] as Vector3Tuple);
  }, [from, mode, to]);

  if (!visible) return null;

  const opacity = intensity === 'normal' ? 0.22 : 0.12;

  return (
    <group>
      <Line points={points} color="#7dd3fc" transparent opacity={opacity} lineWidth={1} />
      {[0.26, 0.5, 0.72, 0.88].map((fraction) => {
        const index = Math.min(points.length - 1, Math.round(fraction * (points.length - 1)));
        const point = points[index];
        const coneRotation: Vector3Tuple = fraction < 0.55 ? [Math.PI, 0, 0] : [0, 0, -Math.PI / 2];
        return (
          <group key={`airflow-arrow-${fraction}`} position={point}>
            <mesh rotation={coneRotation}>
              <coneGeometry args={[0.032, 0.08, 8]} />
              <meshBasicMaterial color="#7dd3fc" transparent opacity={opacity + 0.12} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export default CleanroomAirflowVisualizer;
