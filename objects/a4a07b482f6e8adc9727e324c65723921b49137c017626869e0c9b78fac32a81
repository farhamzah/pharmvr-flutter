import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import StatusBadge from './StatusBadge';
import VRPanel from './VRPanel';
import type { Vector3Tuple } from './types';
import { vrUiTokens } from './uiTokens';

type PressureStatus = 'normal' | 'warning' | 'critical';
type CascadeDirection = 'left-to-right' | 'right-to-left' | 'top-to-bottom';

type PressureCascadeRoom = {
  id: string;
  name: string;
  pressurePa: number;
  status?: PressureStatus;
};

type PressureCascadeIndicatorProps = {
  rooms?: PressureCascadeRoom[];
  direction?: CascadeDirection;
  title?: string;
  showAirflowArrow?: boolean;
  compact?: boolean;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
};

const DEFAULT_ROOMS: PressureCascadeRoom[] = [
  { id: 'airlock', name: 'Airlock', pressurePa: 10, status: 'normal' },
  { id: 'corridor', name: 'Corridor', pressurePa: 15, status: 'normal' },
  { id: 'process', name: 'Process', pressurePa: 20, status: 'normal' },
];

const getStatusColor = (status: PressureStatus = 'normal') => {
  if (status === 'critical') return vrUiTokens.colors.danger;
  if (status === 'warning') return vrUiTokens.colors.warning;
  return vrUiTokens.colors.success;
};

const formatPressure = (pressure: number) => `${pressure > 0 ? '+' : ''}${pressure} Pa`;

export const PressureCascadeIndicator: React.FC<PressureCascadeIndicatorProps> = ({
  rooms = DEFAULT_ROOMS,
  direction = 'left-to-right',
  title = 'PRESSURE CASCADE',
  showAirflowArrow = true,
  compact = true,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const panelWidth = compact ? 1.34 : 1.58;
  const panelHeight = compact ? 0.58 : 0.72;
  const visibleRooms = rooms.slice(0, 3);
  const isVertical = direction === 'top-to-bottom';
  const arrowDirection = direction === 'right-to-left' ? -1 : 1;

  return (
    <VRPanel
      variant="secondary"
      accent="cyan"
      position={position}
      rotation={rotation}
      width={panelWidth}
      height={panelHeight}
    >
      <Text
        position={[-panelWidth / 2 + 0.1, panelHeight / 2 - 0.12, 0]}
        fontSize={0.041}
        color={vrUiTokens.colors.textPrimary}
        fontWeight="bold"
        anchorX="left"
        maxWidth={panelWidth - 0.2}
      >
        {title}
      </Text>
      <Text
        position={[-panelWidth / 2 + 0.1, panelHeight / 2 - 0.205, 0]}
        fontSize={0.021}
        color={vrUiTokens.colors.textSecondary}
        anchorX="left"
        maxWidth={panelWidth - 0.2}
      >
        Airflow follows controlled pressure differences
      </Text>

      <group position={[0, -0.045, 0.004]}>
        {visibleRooms.map((room, index) => {
          const x = isVertical ? 0 : -0.43 + index * 0.43;
          const y = isVertical ? 0.14 - index * 0.17 : 0;
          const statusColor = getStatusColor(room.status);

          return (
            <group key={room.id} position={[x, y, 0]}>
              <RoundedBox args={[0.34, 0.17, 0.022]} radius={0.02}>
                <meshStandardMaterial color="#132238" roughness={0.5} />
              </RoundedBox>
              <Text position={[0, 0.042, 0.018]} fontSize={0.021} color={vrUiTokens.colors.textSecondary} fontWeight="bold" maxWidth={0.28}>
                {room.name}
              </Text>
              <Text position={[0, -0.032, 0.018]} fontSize={0.03} color={statusColor} fontWeight="bold" maxWidth={0.28}>
                {formatPressure(room.pressurePa)}
              </Text>
              <mesh position={[0.13, 0.06, 0.02]}>
                <circleGeometry args={[0.012, 12]} />
                <meshBasicMaterial color={statusColor} />
              </mesh>
            </group>
          );
        })}

        {showAirflowArrow && visibleRooms.slice(0, -1).map((room, index) => {
          const x = direction === 'right-to-left' ? 0.215 - index * 0.43 : -0.215 + index * 0.43;
          const y = isVertical ? 0.055 - index * 0.17 : 0;

          if (isVertical) {
            return (
              <group key={`cascade-arrow-${room.id}`} position={[0, y, 0.03]} rotation={[0, 0, -Math.PI / 2]}>
                <mesh>
                  <boxGeometry args={[0.12, 0.009, 0.006]} />
                  <meshBasicMaterial color="#22d3ee" transparent opacity={0.76} />
                </mesh>
                <mesh position={[0.07, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                  <coneGeometry args={[0.025, 0.055, 12]} />
                  <meshBasicMaterial color="#22d3ee" transparent opacity={0.84} />
                </mesh>
              </group>
            );
          }

          return (
            <group key={`cascade-arrow-${room.id}`} position={[x, y, 0.03]} rotation={[0, 0, arrowDirection < 0 ? Math.PI : 0]}>
              <mesh>
                <boxGeometry args={[0.12, 0.009, 0.006]} />
                <meshBasicMaterial color="#22d3ee" transparent opacity={0.76} />
              </mesh>
              <mesh position={[0.07, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.025, 0.055, 12]} />
                <meshBasicMaterial color="#22d3ee" transparent opacity={0.84} />
              </mesh>
            </group>
          );
        })}
      </group>

      <StatusBadge label="LOCAL DEMO" status="demo" size="sm" position={[panelWidth / 2 - 0.23, -panelHeight / 2 + 0.075, 0.01]} />
    </VRPanel>
  );
};

export default PressureCascadeIndicator;
