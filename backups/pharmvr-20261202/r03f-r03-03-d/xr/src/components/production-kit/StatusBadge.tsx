import React from 'react';
import { Billboard, RoundedBox, Text } from '@react-three/drei';
import type { Vector3Tuple } from './types';
import { vrUiTokens } from './uiTokens';

type StatusBadgeStatus = 'ok' | 'ready' | 'warning' | 'critical' | 'locked' | 'demo';
type StatusBadgeSize = 'sm' | 'md' | 'lg';
type StatusBadgeOrientationMode = 'billboard' | 'manual';

type StatusBadgeProps = {
  label: string;
  status: StatusBadgeStatus;
  size?: StatusBadgeSize;
  orientationMode?: StatusBadgeOrientationMode;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
};

const STATUS_COLORS: Record<StatusBadgeStatus, { bg: string; text: string; dot: string }> = {
  ok: { bg: '#12362f', text: '#d1fae5', dot: vrUiTokens.colors.success },
  ready: { bg: '#12362f', text: '#d1fae5', dot: vrUiTokens.colors.success },
  warning: { bg: '#3a2c12', text: '#fef3c7', dot: vrUiTokens.colors.warning },
  critical: { bg: '#3b1620', text: '#fee2e2', dot: vrUiTokens.colors.danger },
  locked: { bg: '#253449', text: '#dbeafe', dot: '#93c5fd' },
  demo: { bg: '#12324b', text: '#e0f2fe', dot: vrUiTokens.colors.cyanAccent },
};

const SIZE_MAP: Record<StatusBadgeSize, { width: number; height: number; fontSize: number; dot: number }> = {
  sm: { width: 0.28, height: 0.078, fontSize: 0.02, dot: 0.014 },
  md: { width: 0.38, height: 0.096, fontSize: 0.024, dot: 0.017 },
  lg: { width: 0.5, height: 0.12, fontSize: 0.03, dot: 0.021 },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  status,
  size = 'md',
  orientationMode = 'manual',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const colors = STATUS_COLORS[status];
  const dimensions = SIZE_MAP[size];
  const badgeWidth = Math.max(dimensions.width, label.length * dimensions.fontSize * 0.45 + 0.14);
  const content = (
    <group>
      <RoundedBox args={[badgeWidth, dimensions.height, 0.02]} radius={0.018}>
        <meshStandardMaterial color={colors.bg} transparent opacity={0.9} roughness={0.48} />
      </RoundedBox>
      <mesh position={[-badgeWidth / 2 + 0.045, 0, 0.017]}>
        <circleGeometry args={[dimensions.dot, 14]} />
        <meshBasicMaterial color={colors.dot} />
      </mesh>
      <Text position={[0.025, 0, 0.021]} fontSize={dimensions.fontSize} color={colors.text} fontWeight="bold" maxWidth={badgeWidth - 0.11}>
        {label.toUpperCase()}
      </Text>
    </group>
  );

  return (
    <group position={position} rotation={rotation}>
      {orientationMode === 'billboard' ? <Billboard follow>{content}</Billboard> : content}
    </group>
  );
};

export default StatusBadge;
