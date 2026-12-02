import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { Vector3Tuple } from './types';

export type CovedCornerType = 'floor-wall' | 'wall-ceiling' | 'wall-wall';

type CovedCornerProps = {
  length: number;
  type?: CovedCornerType;
  radius?: number;
  color?: string;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  scale?: Vector3Tuple;
  segments?: number;
  capStart?: boolean;
  capEnd?: boolean;
};

const DEFAULT_COVE_COLOR = '#e8f0f2';

export const COVED_CORNER_DEFAULT_RADIUS: Record<CovedCornerType, number> = {
  'floor-wall': 0.14,
  'wall-ceiling': 0.14,
  'wall-wall': 0.14,
};

const getCovePoint = (
  type: CovedCornerType,
  lengthPosition: number,
  radius: number,
  t: number,
  radiusScale = 1,
): [number, number, number] => {
  const easedT = type === 'floor-wall' ? t : t * t * (3 - 2 * t);
  const theta = easedT * (Math.PI / 2);
  const firstAxis = radius * radiusScale * (1 - Math.cos(theta));
  const secondAxis = radius * radiusScale * (1 - Math.sin(theta));

  if (type === 'wall-wall') {
    return [firstAxis, lengthPosition, secondAxis];
  }

  if (type === 'wall-ceiling') {
    return [lengthPosition, -firstAxis, secondAxis];
  }

  return [lengthPosition, firstAxis, secondAxis];
};

const createConcaveCoveGeometry = (
  type: CovedCornerType,
  length: number,
  radius: number,
  segments: number,
  capStart: boolean,
  capEnd: boolean,
) => {
  const vertices: number[] = [];
  const indices: number[] = [];
  const safeSegments = Math.max(6, Math.min(8, Math.round(segments)));
  const capDepth = Math.min(radius * 0.62, length * 0.28, 0.075);
  const rings: Array<{ position: number; radiusScale: number }> = [];

  if (capStart) {
    rings.push(
      { position: -length / 2, radiusScale: 0.12 },
      { position: -length / 2 + capDepth * 0.45, radiusScale: 0.72 },
    );
  }

  rings.push({ position: -length / 2 + (capStart ? capDepth : 0), radiusScale: 1 });
  rings.push({ position: length / 2 - (capEnd ? capDepth : 0), radiusScale: 1 });

  if (capEnd) {
    rings.push(
      { position: length / 2 - capDepth * 0.45, radiusScale: 0.72 },
      { position: length / 2, radiusScale: 0.12 },
    );
  }

  rings.forEach((ring) => {
    for (let i = 0; i <= safeSegments; i += 1) {
      const point = getCovePoint(type, ring.position, radius, i / safeSegments, ring.radiusScale);

      vertices.push(...point);
    }
  });

  for (let ringIndex = 0; ringIndex < rings.length - 1; ringIndex += 1) {
    for (let i = 0; i < safeSegments; i += 1) {
      const rowWidth = safeSegments + 1;
      const a = ringIndex * rowWidth + i;
      const b = a + 1;
      const c = (ringIndex + 1) * rowWidth + i;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
};

export const CovedCorner: React.FC<CovedCornerProps> = ({
  length,
  type = 'floor-wall',
  radius,
  color = DEFAULT_COVE_COLOR,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  segments = 8,
  capStart = false,
  capEnd = false,
}) => {
  const coveRadius = radius ?? COVED_CORNER_DEFAULT_RADIUS[type];
  const geometry = useMemo(
    () => createConcaveCoveGeometry(type, length, coveRadius, segments, capStart, capEnd),
    [capEnd, capStart, coveRadius, length, segments, type],
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={color} roughness={0.84} metalness={0.01} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export default CovedCorner;
