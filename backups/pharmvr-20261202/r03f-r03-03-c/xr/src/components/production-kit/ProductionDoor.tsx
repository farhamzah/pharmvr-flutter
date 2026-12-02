import React, { useState } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import ReadableLabel from './ReadableLabel';
import StatusBadge from './StatusBadge';
import type { Vector3Tuple } from './types';
import { vrUiTokens } from './uiTokens';

type DoorStatus = 'ready' | 'locked' | 'review';

type ProductionDoorProps = {
  label?: string;
  subtitle?: string;
  statusLabel?: string;
  status?: DoorStatus;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  onClick?: () => void;
};

const STATUS_COPY: Record<DoorStatus, { label: string; color: string }> = {
  ready: { label: 'READY', color: vrUiTokens.colors.success },
  locked: { label: 'INTERLOCK', color: vrUiTokens.colors.warning },
  review: { label: 'SANDBOX', color: vrUiTokens.colors.cyanAccent },
};

export const ProductionDoor: React.FC<ProductionDoorProps> = ({
  label = 'PROCESS ENTRY',
  subtitle = 'AUTHORIZED PERSONNEL ONLY',
  statusLabel,
  status = 'review',
  position = [0, 1.05, 3.18],
  rotation = [0, Math.PI, 0],
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const statusCopy = STATUS_COPY[status];

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={onClick}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'default';
      }}
      userData={{ interactive: true, onClick }}
    >
      {/* Door frame */}
      <RoundedBox args={[1.25, 2.1, 0.08]} radius={0.035} castShadow>
        <meshStandardMaterial color={hovered ? '#e8f4fb' : '#d8e3ea'} roughness={0.56} metalness={0.05} />
      </RoundedBox>
      {/* Inner panel */}
      <RoundedBox position={[0, 0, 0.055]} args={[1.0, 1.78, 0.026]} radius={0.022}>
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </RoundedBox>
      {/* Hinge plates */}
      <RoundedBox position={[-0.655, -0.96, 0.074]} args={[0.07, 0.22, 0.052]} radius={0.014}>
        <meshStandardMaterial color="#edf5f7" roughness={0.68} />
      </RoundedBox>
      <RoundedBox position={[0.655, -0.96, 0.074]} args={[0.07, 0.22, 0.052]} radius={0.014}>
        <meshStandardMaterial color="#edf5f7" roughness={0.68} />
      </RoundedBox>
      {/* Handle */}
      <mesh position={[0.42, 0, 0.084]}>
        <boxGeometry args={[0.055, 0.32, 0.04]} />
        <meshStandardMaterial color="#64748b" roughness={0.35} metalness={0.5} />
      </mesh>
      {/* Window */}
      <mesh position={[-0.35, 0.28, 0.087]}>
        <planeGeometry args={[0.33, 0.42]} />
        <meshStandardMaterial color="#dff7ff" transparent opacity={0.38} roughness={0.18} />
      </mesh>
      {/* Name plate — dark backplate */}
      <RoundedBox position={[0, 0.78, 0.095]} args={[0.76, 0.28, 0.03]} radius={0.018}>
        <meshStandardMaterial color={vrUiTokens.colors.panelBg} roughness={0.45} />
      </RoundedBox>
      {/* Main label */}
      <ReadableLabel text={label} variant="door" position={[0, 0.81, 0.116]} maxWidth={0.68} />
      {/* Subtitle — authorized personnel */}
      <Text
        position={[0, 0.73, 0.116]}
        fontSize={0.018}
        color={vrUiTokens.colors.textSecondary}
        fontWeight="bold"
        maxWidth={0.68}
      >
        {subtitle}
      </Text>
      {/* Status indicator dot */}
      <mesh position={[0.47, 0.88, 0.115]}>
        <circleGeometry args={[0.035, 18]} />
        <meshBasicMaterial color={statusCopy.color} />
      </mesh>
      {/* Status badge */}
      <StatusBadge label={statusLabel ?? statusCopy.label} status={status === 'review' ? 'demo' : status === 'locked' ? 'locked' : 'ready'} size="md" position={[0, -0.94, 0.105]} />
    </group>
  );
};

export default ProductionDoor;
