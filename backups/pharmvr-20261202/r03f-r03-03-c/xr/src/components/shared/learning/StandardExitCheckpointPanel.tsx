import React from 'react';
import { Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import type { LearningPanelVariant, Vector3Tuple } from './types';

export type ExitCheckpointStatus = 'idle' | 'saving' | 'success' | 'error';

type ExitCheckpointButtonLabels = {
  ready?: string;
  disabled?: string;
  saving?: string;
  success?: string;
  error?: string;
};

type StandardExitCheckpointPanelProps = {
  title: string;
  statusText: string;
  reasonText?: string;
  canFinish: boolean;
  completionStatus: ExitCheckpointStatus;
  onFinish: () => void;
  buttonLabels?: ExitCheckpointButtonLabels;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  variant?: LearningPanelVariant;
  accentColor?: string;
  enableGaze?: boolean;
  width?: number;
  height?: number;
  fontSize?: number;
};

const VARIANT_DEFAULTS: Record<LearningPanelVariant, {
  width: number;
  height: number;
  titleFontSize: number;
  statusFontSize: number;
  buttonWidth: number;
  buttonHeight: number;
  buttonFontSize: number;
}> = {
  compact: {
    width: 1.08,
    height: 0.42,
    titleFontSize: 0.038,
    statusFontSize: 0.02,
    buttonWidth: 0.86,
    buttonHeight: 0.13,
    buttonFontSize: 0.026,
  },
  standard: {
    width: 1.45,
    height: 0.58,
    titleFontSize: 0.05,
    statusFontSize: 0.028,
    buttonWidth: 1.05,
    buttonHeight: 0.16,
    buttonFontSize: 0.034,
  },
};

const DEFAULT_BUTTON_LABELS: Required<ExitCheckpointButtonLabels> = {
  ready: 'FINISH',
  disabled: 'BELUM LENGKAP',
  saving: 'MENYIMPAN...',
  success: 'SELESAI',
  error: 'COBA LAGI',
};

export const StandardExitCheckpointPanel: React.FC<StandardExitCheckpointPanelProps> = ({
  title,
  statusText,
  reasonText,
  canFinish,
  completionStatus,
  onFinish,
  buttonLabels,
  position = [2.92, 1.1, -1.78],
  rotation = [0, -Math.PI / 2, 0],
  variant = 'compact',
  accentColor = '#22c55e',
  enableGaze = true,
  width,
  height,
  fontSize,
}) => {
  const defaults = VARIANT_DEFAULTS[variant];
  const labels = { ...DEFAULT_BUTTON_LABELS, ...buttonLabels };
  const panelWidth = width ?? defaults.width;
  const panelHeight = height ?? defaults.height;
  const titleFontSize = fontSize ?? defaults.titleFontSize;
  const statusFontSize = fontSize ? fontSize * 0.54 : defaults.statusFontSize;
  const buttonFontSize = fontSize ? fontSize * 0.68 : defaults.buttonFontSize;
  const isSaving = completionStatus === 'saving';
  const buttonLabel = !canFinish
    ? labels.disabled
    : completionStatus === 'saving'
      ? labels.saving
      : completionStatus === 'success'
        ? labels.success
        : completionStatus === 'error'
          ? labels.error
          : labels.ready;
  const statusColor = canFinish ? '#bbf7d0' : '#facc15';
  const buttonColor = !canFinish
    ? '#64748b'
    : isSaving
      ? '#64748b'
      : completionStatus === 'error'
        ? '#f97316'
        : completionStatus === 'success'
          ? '#0ea5e9'
          : accentColor;
  const interactiveUserData = enableGaze ? { interactive: true, onClick: onFinish } : undefined;

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[panelWidth, panelHeight, 0.055]} />
        <meshStandardMaterial color="#102033" transparent opacity={0.78} roughness={0.5} />
      </mesh>
      <Text position={[0, panelHeight * 0.31, 0.04]} fontSize={titleFontSize} color="#e2e8f0" fontWeight="bold">
        {title}
      </Text>
      <Text position={[0, panelHeight * 0.05, 0.04]} fontSize={statusFontSize} color={statusColor} maxWidth={panelWidth - 0.16} textAlign="center">
        {canFinish ? statusText : reasonText || statusText}
      </Text>
      <Interactive onSelect={onFinish}>
        <group position={[0, -panelHeight * 0.28, 0.045]} userData={interactiveUserData} onClick={onFinish}>
          <mesh>
            <boxGeometry args={[defaults.buttonWidth, defaults.buttonHeight, 0.045]} />
            <meshStandardMaterial color={buttonColor} roughness={0.35} />
          </mesh>
          <Text position={[0, 0, 0.037]} fontSize={buttonFontSize} color="white" fontWeight="bold">
            {buttonLabel}
          </Text>
        </group>
      </Interactive>
    </group>
  );
};

export default StandardExitCheckpointPanel;
