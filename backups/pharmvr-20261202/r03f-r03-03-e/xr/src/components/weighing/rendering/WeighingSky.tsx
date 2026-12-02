import React, { forwardRef, useMemo } from 'react';
import { extend, Object3DNode } from '@react-three/fiber';
import { Vector3 } from 'three';
import { Sky as SkyObject } from 'three-stdlib';

// SkyObject owns one BoxGeometry but uses the module-shared SkyObject.material.
// Fiber disposes this intrinsic host on real removal, not effect replay.
// The shared material is deliberately not an owned child and is never disposed here.
class WeighingSkyOwner extends SkyObject {
  dispose() {
    this.geometry.dispose();
  }
}

extend({ WeighingSkyOwner });
declare global {
  namespace JSX {
    interface IntrinsicElements {
      weighingSkyOwner: Object3DNode<WeighingSkyOwner, typeof WeighingSkyOwner>;
    }
  }
}

type Props = {
  inclination?: number;
  azimuth?: number;
  distance?: number;
  mieCoefficient?: number;
  mieDirectionalG?: number;
  rayleigh?: number;
  turbidity?: number;
  sunPosition?: [number, number, number] | Vector3;
};

// The installed Drei 9.122 Sky defaults and uniform mappings are retained.
// Shader source and material identity come directly from installed three-stdlib.
function calcPosFromAngles(inclination: number, azimuth: number) {
  const theta = Math.PI * (inclination - 0.5);
  const phi = 2 * Math.PI * (azimuth - 0.5);
  return new Vector3(Math.cos(phi), Math.sin(theta), Math.sin(phi));
}

export const WeighingSky = forwardRef<WeighingSkyOwner, Props>(function WeighingSky({
  inclination = 0.6,
  azimuth = 0.1,
  distance = 1000,
  mieCoefficient = 0.005,
  mieDirectionalG = 0.8,
  rayleigh = 0.5,
  turbidity = 10,
  sunPosition = calcPosFromAngles(inclination, azimuth),
}, ref) {
  const scale = useMemo(() => new Vector3().setScalar(distance), [distance]);
  return <weighingSkyOwner
    ref={ref}
    material-uniforms-mieCoefficient-value={mieCoefficient}
    material-uniforms-mieDirectionalG-value={mieDirectionalG}
    material-uniforms-rayleigh-value={rayleigh}
    material-uniforms-sunPosition-value={sunPosition}
    material-uniforms-turbidity-value={turbidity}
    scale={scale}
  />;
});
