import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import type { Vector3Tuple } from './types';
import { vrUiTokens } from './uiTokens';

type PressureStatus = 'normal' | 'warning' | 'critical';

type CleanroomDigitalPressureMonitorV2Props = {
  roomName?: string;
  pressurePa?: number;
  unit?: string;
  targetMin?: number;
  targetMax?: number;
  status?: PressureStatus;
  width?: number;
  height?: number;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
};

const getStatusLabel = (status: PressureStatus) => {
  if (status === 'critical') return 'CRITICAL';
  if (status === 'warning') return 'CHECK';
  return 'NORMAL';
};

const getStatusColor = (status: PressureStatus) => {
  if (status === 'critical') return vrUiTokens.colors.danger;
  if (status === 'warning') return vrUiTokens.colors.warning;
  return vrUiTokens.colors.success;
};

export const CleanroomDigitalPressureMonitorV2: React.FC<CleanroomDigitalPressureMonitorV2Props> = ({
  roomName = 'PROCESS ROOM',
  pressurePa = 15,
  unit = 'Pa',
  targetMin = 10,
  targetMax = 25,
  status = 'normal',
  width = 0.26,
  height = 0.115,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const valueText = `${pressurePa >= 0 ? '+' : ''}${pressurePa} ${unit}`;
  const statusColor = getStatusColor(status);
  const statusLabel = getStatusLabel(status);

  /* --- Vertical layout zones (3-row) ---
   * Top row:    roomName         y = height/2 - 0.018
   * Middle row: +15 Pa  NORMAL   y = 0.006
   * Bottom row: DP MONITOR  Tgt  y = -height/2 + 0.016
   */
  const padLeft = -width / 2 + 0.022;
  const topY = height / 2 - 0.018;
  const midY = 0.006;
  const botY = -height / 2 + 0.016;

  // Status chip dimensions and position
  const chipW = 0.068;
  const chipH = 0.024;
  const chipX = width / 2 - chipW / 2 - 0.012;

  return (
    <group position={position} rotation={rotation}>
      {/* Outer casing (light grey surround) */}
      <RoundedBox args={[width + 0.012, height + 0.012, 0.018]} radius={0.01} position={[0, 0, -0.006]}>
        <meshStandardMaterial color="#cfd8df" roughness={0.48} metalness={0.12} />
      </RoundedBox>
      {/* Dark navy panel face */}
      <RoundedBox args={[width, height, 0.016]} radius={0.009}>
        <meshStandardMaterial color="#0f172a" roughness={0.54} />
      </RoundedBox>
      {/* Left cyan accent stripe */}
      <mesh position={[padLeft - 0.006, 0, 0.012]}>
        <planeGeometry args={[0.005, height - 0.020]} />
        <meshBasicMaterial color={vrUiTokens.colors.cyanAccent} transparent opacity={0.85} />
      </mesh>

      {/* === TOP ROW: Room Name === */}
      <Text
        position={[padLeft + 0.008, topY, 0.016]}
        fontSize={0.013}
        color={vrUiTokens.colors.textSecondary}
        fontWeight="bold"
        anchorX="left"
        anchorY="middle"
        maxWidth={width * 0.7}
      >
        {roomName}
      </Text>

      {/* === MIDDLE ROW: Pressure Value (large, dominant) === */}
      <Text
        position={[padLeft + 0.008, midY, 0.017]}
        fontSize={0.034}
        color={vrUiTokens.colors.textPrimary}
        fontWeight="bold"
        anchorX="left"
        anchorY="middle"
        maxWidth={width * 0.52}
      >
        {valueText}
      </Text>

      {/* === MIDDLE-RIGHT: Status Chip === */}
      <RoundedBox position={[chipX, midY, 0.017]} args={[chipW, chipH, 0.006]} radius={0.006}>
        <meshStandardMaterial color="#102033" roughness={0.45} />
      </RoundedBox>
      {/* Status dot */}
      <mesh position={[chipX - chipW / 2 + 0.010, midY, 0.022]}>
        <circleGeometry args={[0.004, 12]} />
        <meshBasicMaterial color={statusColor} />
      </mesh>
      {/* Status label */}
      <Text
        position={[chipX + 0.006, midY, 0.023]}
        fontSize={0.011}
        color={statusColor}
        fontWeight="bold"
        anchorX="center"
        anchorY="middle"
        maxWidth={0.050}
      >
        {statusLabel}
      </Text>

      {/* === BOTTOM ROW LEFT: DP MONITOR === */}
      <Text
        position={[padLeft + 0.008, botY, 0.016]}
        fontSize={0.009}
        color={vrUiTokens.colors.textSecondary}
        anchorX="left"
        anchorY="middle"
        maxWidth={width * 0.40}
      >
        DP MONITOR
      </Text>

      {/* === BOTTOM ROW RIGHT: Target Range === */}
      <Text
        position={[width / 2 - 0.014, botY, 0.017]}
        fontSize={0.009}
        color="#93c5fd"
        anchorX="right"
        anchorY="middle"
        maxWidth={width * 0.45}
      >
        Target {targetMin}–{targetMax} {unit}
      </Text>
    </group>
  );
};

export default CleanroomDigitalPressureMonitorV2;
