import React from 'react';
import CleanroomPressureGauge, {
  PRESSURE_MONITOR_STANDARD,
  getPressureMonitorWallMountPlacement,
  type PressureMonitorDoorSide,
} from './CleanroomPressureGauge';
import ProductionHotspot from './ProductionHotspot';
import RoomPressureStatusPanel from './RoomPressureStatusPanel';
import type { Vector3Tuple } from './types';

type CleanroomPressureMonitorSetProps = {
  roomName?: string;
  pressurePa?: number;
  targetMin?: number;
  targetMax?: number;
  placement?: PressureMonitorDoorSide | 'custom';
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  showHotspot?: boolean;
};

export const CleanroomPressureMonitorSet: React.FC<CleanroomPressureMonitorSetProps> = ({
  roomName = 'PROCESS ROOM',
  pressurePa = 15,
  targetMin = 10,
  targetMax = 25,
  placement = 'custom',
  position = [0, PRESSURE_MONITOR_STANDARD.analogCenterHeight, 0],
  rotation = [0, 0, 0],
  showHotspot = false,
}) => {
  const localDigitalY = PRESSURE_MONITOR_STANDARD.digitalCenterHeight - PRESSURE_MONITOR_STANDARD.analogCenterHeight;
  const hotspotSide = placement === 'left-of-door' ? -1 : 1;
  const hotspotLocalPosition: Vector3Tuple = [
    hotspotSide * (PRESSURE_MONITOR_STANDARD.digitalWidth / 2 + 0.16),
    localDigitalY / 2,
    0.04,
  ];

  return (
    <group position={position} rotation={rotation}>
      <CleanroomPressureGauge
        roomName={roomName}
        label="DIFFERENTIAL PRESSURE"
        valuePa={pressurePa}
        minPa={0}
        maxPa={30}
        targetMin={targetMin}
        targetMax={targetMax}
        size={PRESSURE_MONITOR_STANDARD.analogDiameter}
        depth={PRESSURE_MONITOR_STANDARD.analogDepth}
        position={[0, 0, 0.012]}
      />
      <RoomPressureStatusPanel
        roomName={roomName}
        pressurePa={pressurePa}
        targetMin={targetMin}
        targetMax={targetMax}
        width={PRESSURE_MONITOR_STANDARD.digitalWidth}
        height={PRESSURE_MONITOR_STANDARD.digitalHeight}
        position={[0, localDigitalY, 0.006]}
        message="Pressure within target range"
      />
      {showHotspot && (
        <ProductionHotspot
          id="pressure-monitor-set"
          sceneId="production_kit_demo"
          title="Differential Pressure Monitoring"
          cpobAspect="Bangunan dan Fasilitas"
          shortText="Tekanan diferensial dipantau untuk memastikan arah aliran udara tetap benar dan pressure cascade terjaga."
          riskText="Jika tekanan keluar dari target, pressure cascade dapat terganggu dan risiko kontaminasi silang meningkat."
          position={hotspotLocalPosition}
          panelPlacement="wall"
          panelLayout="educational"
          markerScale={0.82}
        />
      )}
    </group>
  );
};

export { PRESSURE_MONITOR_STANDARD, getPressureMonitorWallMountPlacement };

export default CleanroomPressureMonitorSet;
