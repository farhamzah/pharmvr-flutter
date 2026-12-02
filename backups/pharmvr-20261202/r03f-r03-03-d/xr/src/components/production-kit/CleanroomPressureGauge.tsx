import React from 'react';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vector3Tuple } from './types';

type PressureStatus = 'normal' | 'warning' | 'critical';

export const PRESSURE_MONITOR_STANDARD = {
  analogDiameter: 0.16,
  analogDepth: 0.004,
  analogCenterHeight: 1.5,
  digitalWidth: 0.21,
  digitalHeight: 0.085,
  digitalCenterHeight: 1.28,
  gap: 0.045,
  distanceFromDoorFrame: 0.42,
  clearanceFromDoorSignage: 0.2,
  wallOffset: 0.02,
} as const;

export type PressureMonitorWall = 'front' | 'back' | 'left' | 'right';
export type PressureMonitorDoorSide = 'left-of-door' | 'right-of-door';

export type PressureMonitorWallMountOptions = {
  wall: PressureMonitorWall;
  side?: PressureMonitorDoorSide;
  roomWidth?: number;
  roomDepth?: number;
  doorCenter?: number;
  doorWidth?: number;
  analogDiameter?: number;
  analogCenterHeight?: number;
  digitalWidth?: number;
  digitalHeight?: number;
  digitalCenterHeight?: number;
  distanceFromDoorFrame?: number;
  wallOffset?: number;
};

export type PressureMonitorWallMountPlacement = {
  analog: {
    position: Vector3Tuple;
    rotation: Vector3Tuple;
    size: number;
  };
  digital: {
    position: Vector3Tuple;
    rotation: Vector3Tuple;
    width: number;
    height: number;
  };
  hotspotPosition: Vector3Tuple;
};

type CleanroomPressureGaugeProps = {
  label?: string;
  valuePa?: number;
  unit?: string;
  minPa?: number;
  maxPa?: number;
  targetMin?: number;
  targetMax?: number;
  status?: PressureStatus;
  size?: number;
  depth?: number;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  showHotspot?: boolean;
  hotspotTitle?: string;
  roomName?: string;
};

const SVG_GAUGE_PATH = '/assets/production-kit/magnehelic-gauge-v1.svg';

export const getPressureMonitorWallMountPlacement = ({
  wall,
  side = 'left-of-door',
  roomWidth = 8,
  roomDepth = 6.4,
  doorCenter = 0,
  doorWidth = 1.25,
  analogDiameter = PRESSURE_MONITOR_STANDARD.analogDiameter,
  analogCenterHeight = PRESSURE_MONITOR_STANDARD.analogCenterHeight,
  digitalWidth = PRESSURE_MONITOR_STANDARD.digitalWidth,
  digitalHeight = PRESSURE_MONITOR_STANDARD.digitalHeight,
  digitalCenterHeight = PRESSURE_MONITOR_STANDARD.digitalCenterHeight,
  distanceFromDoorFrame = PRESSURE_MONITOR_STANDARD.distanceFromDoorFrame,
  wallOffset = PRESSURE_MONITOR_STANDARD.wallOffset,
}: PressureMonitorWallMountOptions): PressureMonitorWallMountPlacement => {
  const sideSign = side === 'left-of-door' ? -1 : 1;
  const alongWallCenter = doorCenter + sideSign * (doorWidth / 2 + distanceFromDoorFrame);
  const hotspotAlongWall = alongWallCenter + sideSign * (Math.max(analogDiameter, digitalWidth) / 2 + 0.16);
  const halfWidth = roomWidth / 2;
  const halfDepth = roomDepth / 2;

  const createWallPosition = (alongWall: number, y: number): Vector3Tuple => {
    switch (wall) {
      case 'back':
        return [alongWall, y, -halfDepth + wallOffset];
      case 'left':
        return [-halfWidth + wallOffset, y, alongWall];
      case 'right':
        return [halfWidth - wallOffset, y, alongWall];
      case 'front':
      default:
        return [alongWall, y, halfDepth - wallOffset];
    }
  };

  const rotation: Vector3Tuple = (() => {
    switch (wall) {
      case 'back':
        return [0, 0, 0];
      case 'left':
        return [0, Math.PI / 2, 0];
      case 'right':
        return [0, -Math.PI / 2, 0];
      case 'front':
      default:
        return [0, Math.PI, 0];
    }
  })();

  return {
    analog: {
      position: createWallPosition(alongWallCenter, analogCenterHeight),
      rotation,
      size: analogDiameter,
    },
    digital: {
      position: createWallPosition(alongWallCenter, digitalCenterHeight),
      rotation,
      width: digitalWidth,
      height: digitalHeight,
    },
    hotspotPosition: createWallPosition(hotspotAlongWall, (analogCenterHeight + digitalCenterHeight) / 2),
  };
};

export const CleanroomPressureGauge: React.FC<CleanroomPressureGaugeProps> = ({
  size = PRESSURE_MONITOR_STANDARD.analogDiameter,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const gaugeTexture = useLoader(THREE.TextureLoader, SVG_GAUGE_PATH);
  gaugeTexture.colorSpace = THREE.SRGBColorSpace;
  gaugeTexture.needsUpdate = true;

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.002]}>
        <planeGeometry args={[size * 1.04, size * 1.04]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.78} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial
          map={gaugeTexture}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

export default CleanroomPressureGauge;
