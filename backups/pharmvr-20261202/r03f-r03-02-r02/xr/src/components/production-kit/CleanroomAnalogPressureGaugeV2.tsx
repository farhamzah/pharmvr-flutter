import React from 'react';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vector3Tuple } from './types';

type CleanroomAnalogPressureGaugeV2Props = {
  roomName?: string;
  pressurePa?: number;
  targetMin?: number;
  targetMax?: number;
  width?: number;
  height?: number;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
};

const GAUGE_TEXTURE_PATH = '/assets/production-kit/magnehelic-gauge-v2.svg';

export const CleanroomAnalogPressureGaugeV2: React.FC<CleanroomAnalogPressureGaugeV2Props> = ({
  width = 0.16,
  height = 0.16,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const texture = useLoader(THREE.TextureLoader, GAUGE_TEXTURE_PATH);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          transparent
          alphaTest={0.01}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

export default CleanroomAnalogPressureGaugeV2;
