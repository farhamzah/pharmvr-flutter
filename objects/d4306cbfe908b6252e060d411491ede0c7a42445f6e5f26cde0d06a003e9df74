import React from 'react';
import CleanroomAnalogPressureGaugeV2 from './CleanroomAnalogPressureGaugeV2';
import CleanroomDigitalPressureMonitorV2 from './CleanroomDigitalPressureMonitorV2';
import ProductionHotspot from './ProductionHotspot';
import type { Vector3Tuple } from './types';

type PressureMonitorPlacement = 'left-of-door' | 'right-of-door' | 'custom';

type CleanroomPressureMonitorSetV2Props = {
  roomName?: string;
  pressurePa?: number;
  targetMin?: number;
  targetMax?: number;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  placement?: PressureMonitorPlacement;
  showHotspot?: boolean;
};

export const PRESSURE_MONITOR_STANDARD_V2 = {
  analogWidth: 0.16,
  analogHeight: 0.16,
  digitalWidth: 0.26,
  digitalHeight: 0.115,
  gap: 0.028,
  wallOffset: 0.02,
  analogCenterHeight: 1.5,
  digitalCenterHeight: 1.3,
  distanceFromDoorFrame: 0.42,
} as const;

export const getPressureMonitorSetV2DoorPosition = ({
  wall = 'front',
  placement = 'right-of-door',
  doorCenter = 0,
  doorWidth = 1.25,
}: {
  wall?: 'front' | 'back' | 'left' | 'right';
  placement?: PressureMonitorPlacement;
  doorCenter?: number;
  doorWidth?: number;
} = {}) => {
  const sideSign = placement === 'left-of-door' ? -1 : 1;
  const lateral = doorCenter + sideSign * (doorWidth / 2 + PRESSURE_MONITOR_STANDARD_V2.distanceFromDoorFrame);
  const y = PRESSURE_MONITOR_STANDARD_V2.analogCenterHeight;
  const zWall = 3.14 - PRESSURE_MONITOR_STANDARD_V2.wallOffset;
  const xWall = 3.98 - PRESSURE_MONITOR_STANDARD_V2.wallOffset;

  if (wall === 'back') {
    return {
      position: [lateral, y, -zWall] as Vector3Tuple,
      rotation: [0, 0, 0] as Vector3Tuple,
      hotspotPosition: [lateral + sideSign * 0.18, y - 0.09, -zWall + 0.1] as Vector3Tuple,
    };
  }

  if (wall === 'left') {
    return {
      position: [-xWall, y, lateral] as Vector3Tuple,
      rotation: [0, Math.PI / 2, 0] as Vector3Tuple,
      hotspotPosition: [-xWall + 0.1, y - 0.09, lateral + sideSign * 0.18] as Vector3Tuple,
    };
  }

  if (wall === 'right') {
    return {
      position: [xWall, y, -lateral] as Vector3Tuple,
      rotation: [0, -Math.PI / 2, 0] as Vector3Tuple,
      hotspotPosition: [xWall - 0.1, y - 0.09, -lateral - sideSign * 0.18] as Vector3Tuple,
    };
  }

  return {
    position: [lateral, y, zWall] as Vector3Tuple,
    rotation: [0, Math.PI, 0] as Vector3Tuple,
    hotspotPosition: [lateral + sideSign * 0.18, y - 0.09, zWall - 0.1] as Vector3Tuple,
  };
};

export const CleanroomPressureMonitorSetV2: React.FC<CleanroomPressureMonitorSetV2Props> = ({
  roomName = 'PROCESS ROOM',
  pressurePa = 15,
  targetMin = 10,
  targetMax = 25,
  position = [0, PRESSURE_MONITOR_STANDARD_V2.analogCenterHeight, 0],
  rotation = [0, 0, 0],
  showHotspot = true,
}) => {
  const digitalLocalY = -(
    PRESSURE_MONITOR_STANDARD_V2.analogHeight / 2
    + PRESSURE_MONITOR_STANDARD_V2.gap
    + PRESSURE_MONITOR_STANDARD_V2.digitalHeight / 2
  );

  return (
    <group position={position} rotation={rotation}>
      <CleanroomAnalogPressureGaugeV2
        roomName={roomName}
        pressurePa={pressurePa}
        targetMin={targetMin}
        targetMax={targetMax}
        width={PRESSURE_MONITOR_STANDARD_V2.analogWidth}
        height={PRESSURE_MONITOR_STANDARD_V2.analogHeight}
        position={[0, 0, 0.012]}
      />
      <CleanroomDigitalPressureMonitorV2
        roomName={roomName}
        pressurePa={pressurePa}
        targetMin={targetMin}
        targetMax={targetMax}
        width={PRESSURE_MONITOR_STANDARD_V2.digitalWidth}
        height={PRESSURE_MONITOR_STANDARD_V2.digitalHeight}
        position={[0, digitalLocalY, 0.012]}
      />
      {showHotspot && (
        <ProductionHotspot
          id="pressure-monitor-v2"
          sceneId="production_kit_demo"
          title="Differential Pressure Monitoring"
          cpobAspect="Bangunan dan Fasilitas"
          shortText="Tekanan diferensial dipantau untuk memastikan arah aliran udara tetap benar dan pressure cascade terjaga. Gauge analog memakai jarum, monitor digital menampilkan nilai aktual."
          riskText="Jika tekanan keluar dari target, pressure cascade dapat terganggu dan risiko kontaminasi silang meningkat."
          position={[0.19, -0.16, 0.10]}
          panelPlacement="wall"
          panelLayout="educational"
          markerScale={0.48}
          showConfirmBadge={false}
        />
      )}
    </group>
  );
};

export default CleanroomPressureMonitorSetV2;
