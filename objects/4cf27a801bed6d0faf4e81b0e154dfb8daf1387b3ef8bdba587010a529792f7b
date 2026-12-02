import React from 'react';
import { Text } from '@react-three/drei';
import VRPanel from './VRPanel';
import type { Vector3Tuple } from './types';
import { vrUiTokens } from './uiTokens';

type InstrumentMetric = {
  label: string;
  value: string;
  status?: 'normal' | 'warning';
};

type CleanroomInstrumentPanelProps = {
  title?: string;
  subtitle?: string;
  footerText?: string;
  metrics?: InstrumentMetric[];
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
};

const DEFAULT_METRICS: InstrumentMetric[] = [
  { label: 'DP', value: '+15 Pa', status: 'normal' },
  { label: 'TEMP', value: '22.5 C', status: 'normal' },
  { label: 'RH', value: '45%', status: 'normal' },
  { label: 'PARTICLES', value: 'OK', status: 'normal' },
];

export const CleanroomInstrumentPanel: React.FC<CleanroomInstrumentPanelProps> = ({
  title = 'ENVIRONMENT MONITOR',
  subtitle = 'Local demo telemetry',
  footerText = 'Demo data only - no backend contract.',
  metrics = DEFAULT_METRICS,
  position = [-3.92, 1.55, -1.55],
  rotation = [0, Math.PI / 2, 0],
}) => (
  <VRPanel
    title={title}
    subtitle={subtitle}
    variant="monitor"
    accent="cyan"
    position={position}
    rotation={rotation}
    width={1.04}
    height={0.76}
  >
    {metrics.slice(0, 4).map((metric, index) => {
      const y = 0.04 - index * 0.12;
      const color = metric.status === 'warning' ? vrUiTokens.colors.warning : vrUiTokens.colors.success;
      return (
        <group key={metric.label} position={[0, y, 0]}>
          {/* Label — left aligned */}
          <Text position={[-0.44, 0, 0]} fontSize={0.027} color={vrUiTokens.colors.textSecondary} anchorX="left">
            {metric.label}
          </Text>
          {/* Value — right aligned, consistent style for all rows including OK */}
          <Text position={[0.36, 0, 0]} fontSize={0.032} color={color} fontWeight="bold" anchorX="right">
            {metric.value}
          </Text>
          {/* Status dot — consistent position for all rows */}
          <mesh position={[0.44, 0, 0.006]}>
            <circleGeometry args={[0.011, 12]} />
            <meshBasicMaterial color={color} />
          </mesh>
        </group>
      );
    })}
    <Text position={[0, -0.32, 0]} fontSize={0.02} color={vrUiTokens.colors.textMuted} maxWidth={0.86}>
      {footerText}
    </Text>
  </VRPanel>
);

export default CleanroomInstrumentPanel;
