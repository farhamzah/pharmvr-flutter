import React from 'react';

type Vec3 = [number, number, number];

type Transform = {
  contractVersion: 1;
  rotation?: Vec3;
};

export type StaticSignMountProps = Transform & ({
  shape: 'plane';
  size: [number, number];
  position: Vec3;
  finish: { model: 'basic'; color: string; toneMapped: boolean };
} | {
  shape: 'box';
  size: Vec3;
  position?: Vec3;
  finish: { model: 'standard'; color: string };
});

/** Passive backing only. R3F owns the same per-mount geometry/material lifecycle as inline JSX. */
export function StaticSignMount({ contractVersion, shape, size, position, rotation, finish }: StaticSignMountProps) {
  const plane = shape === 'plane' && finish.model === 'basic' && size.length === 2 && position !== undefined;
  const box = shape === 'box' && finish.model === 'standard' && size.length === 3;
  if (contractVersion !== 1 || (!plane && !box)
    || !size.every(value => Number.isFinite(value) && value > 0)
    || (position && (position.length !== 3 || !position.every(Number.isFinite)))
    || (rotation && (rotation.length !== 3 || !rotation.every(Number.isFinite)))) {
    throw new Error('Invalid StaticSignMount v1 geometry');
  }

  return (
    <mesh position={position} rotation={rotation}>
      {shape === 'plane' ? <planeGeometry args={size} /> : <boxGeometry args={size} />}
      {finish.model === 'basic'
        ? <meshBasicMaterial color={finish.color} toneMapped={finish.toneMapped} />
        : <meshStandardMaterial color={finish.color} />}
    </mesh>
  );
}
