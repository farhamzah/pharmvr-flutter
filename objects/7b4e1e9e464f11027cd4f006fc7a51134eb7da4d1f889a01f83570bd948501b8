/**
 * DoorStatusPanel — Small Status Indicator for Doors
 * 
 * Displays the current state of a door or access point.
 * 
 * Usage:
 *   <DoorStatusPanel position={[1.2, 1.5, 0]} status="available" />
 *   <DoorStatusPanel position={[-0.8, 1.5, 0]} status="interlocked" />
 */

import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';

export type PanelStatus = 'locked' | 'available' | 'open' | 'interlocked' | 'restricted';

interface DoorStatusPanelProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  status: PanelStatus;
  showLabel?: boolean;
}

const STATUS_CONFIG: Record<PanelStatus, { color: string; bg: string; label: string; icon: string }> = {
  locked: { color: '#ef4444', bg: '#1c1917', label: 'LOCKED', icon: '🔒' },
  available: { color: '#22c55e', bg: '#0f172a', label: 'AVAILABLE', icon: '🔓' },
  open: { color: '#38bdf8', bg: '#0f172a', label: 'OPEN', icon: '🚪' },
  interlocked: { color: '#ef4444', bg: '#1c1917', label: 'INTERLOCKED', icon: '⛔' },
  restricted: { color: '#f59e0b', bg: '#1c1917', label: 'RESTRICTED AREA', icon: '⚠️' },
};

const DoorStatusPanel: React.FC<DoorStatusPanelProps> = ({
  position,
  rotation = [0, 0, 0],
  status,
  showLabel = true,
}) => {
  const config = STATUS_CONFIG[status];

  return (
    <group position={position} rotation={rotation}>
      {/* Panel housing */}
      <RoundedBox args={[0.2, 0.12, 0.02]} radius={0.01} castShadow>
        <meshStandardMaterial color={config.bg} roughness={0.3} />
      </RoundedBox>

      {/* Status LED */}
      <mesh position={[-0.06, 0, 0.015]}>
        <circleGeometry args={[0.015, 16]} />
        <meshBasicMaterial color={config.color} />
      </mesh>

      {/* Status text */}
      {showLabel && (
        <Text
          position={[0.03, 0, 0.015]}
          fontSize={0.018}
          color={config.color}
          fontWeight="bold"
          anchorX="left"
        >
          {config.label}
        </Text>
      )}
    </group>
  );
};

export default DoorStatusPanel;
