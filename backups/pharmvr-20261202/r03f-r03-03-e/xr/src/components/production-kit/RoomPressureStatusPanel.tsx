import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { PRESSURE_MONITOR_STANDARD } from './CleanroomPressureGauge';
import type { Vector3Tuple } from './types';
import { vrUiTokens } from './uiTokens';

type PressureStatus = 'normal' | 'warning' | 'critical';

type RoomPressureStatusPanelProps = {
  roomName?: string;
  pressurePa?: number;
  unit?: string;
  targetMin?: number;
  targetMax?: number;
  status?: PressureStatus;
  message?: string;
  width?: number;
  height?: number;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
};

const STATUS_COPY: Record<PressureStatus, { label: string; color: string; accent: 'green' | 'yellow' | 'red' }> = {
  normal: { label: 'NORMAL', color: vrUiTokens.colors.success, accent: 'green' },
  warning: { label: 'CHECK', color: vrUiTokens.colors.warning, accent: 'yellow' },
  critical: { label: 'CRITICAL', color: vrUiTokens.colors.danger, accent: 'red' },
};

const formatPressure = (pressure: number, unit: string) => `${pressure > 0 ? '+' : ''}${pressure} ${unit}`;

export const RoomPressureStatusPanel: React.FC<RoomPressureStatusPanelProps> = ({
  roomName = 'PROCESS ROOM',
  pressurePa = 15,
  unit = 'Pa',
  targetMin = 10,
  targetMax = 25,
  status = 'normal',
  message = 'Pressure within target range',
  width = PRESSURE_MONITOR_STANDARD.digitalWidth,
  height = PRESSURE_MONITOR_STANDARD.digitalHeight,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const statusCopy = STATUS_COPY[status];
  const chipWidth = Math.min(width * 0.36, 0.062);
  const chipHeight = height * 0.28;

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[width + 0.018, height + 0.018, 0.026]} radius={0.008}>
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.18} />
      </RoundedBox>
      <RoundedBox args={[width, height, 0.032]} radius={0.006} position={[0, 0, 0.006]}>
        <meshStandardMaterial color="#071827" roughness={0.52} />
      </RoundedBox>
      <mesh position={[-width / 2 + 0.012, 0, 0.025]}>
        <planeGeometry args={[0.004, height * 0.72]} />
        <meshBasicMaterial color={statusCopy.color} transparent opacity={0.82} />
      </mesh>
      <Text position={[-width / 2 + 0.024, height * 0.25, 0.032]} fontSize={0.008} color={vrUiTokens.colors.textSecondary} fontWeight="bold" anchorX="left" maxWidth={width * 0.58}>
        {roomName}
      </Text>
      <Text position={[-width / 2 + 0.024, -height * 0.02, 0.033]} fontSize={0.019} color={statusCopy.color} fontWeight="bold" anchorX="left" maxWidth={width * 0.48}>
        {formatPressure(pressurePa, unit)}
      </Text>
      <Text position={[-width / 2 + 0.024, -height * 0.31, 0.032]} fontSize={0.0065} color="#bae6fd" fontWeight="bold" anchorX="left" maxWidth={width * 0.5}>
        DP MONITOR
      </Text>
      <Text position={[width * 0.1, -height * 0.31, 0.032]} fontSize={0.0065} color={vrUiTokens.colors.textMuted} anchorX="left" maxWidth={width * 0.34}>
        Target {targetMin}-{targetMax} {unit}
      </Text>
      <RoundedBox position={[width / 2 - chipWidth / 2 - 0.014, height * 0.12, 0.034]} args={[chipWidth, chipHeight, 0.008]} radius={0.004}>
        <meshStandardMaterial color={status === 'normal' ? '#12362f' : status === 'warning' ? '#3a2c12' : '#3b1620'} roughness={0.48} />
      </RoundedBox>
      <Text position={[width / 2 - chipWidth / 2 - 0.014, height * 0.12, 0.041]} fontSize={0.0065} color={status === 'normal' ? '#d1fae5' : status === 'warning' ? '#fef3c7' : '#fee2e2'} fontWeight="bold" maxWidth={chipWidth * 0.86}>
        {statusCopy.label}
      </Text>
      <mesh position={[width / 2 - 0.026, -height * 0.25, 0.035]} rotation={[0, 0, status === 'critical' ? -Math.PI / 2 : Math.PI / 2]}>
        <coneGeometry args={[0.006, 0.018, 10]} />
        <meshBasicMaterial color={statusCopy.color} transparent opacity={0.82} />
      </mesh>
      <Text position={[width / 2 - 0.02, -height * 0.25, 0.041]} fontSize={0.0055} color={vrUiTokens.colors.textMuted} anchorX="right" maxWidth={width * 0.36}>
        {message}
      </Text>
    </group>
  );
};

export default RoomPressureStatusPanel;
