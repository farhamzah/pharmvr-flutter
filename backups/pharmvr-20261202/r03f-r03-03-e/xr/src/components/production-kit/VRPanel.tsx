import React from 'react';
import { Billboard, RoundedBox, Text } from '@react-three/drei';
import type { Vector3Tuple } from './types';
import { getAccentColor, vrUiTokens, type VrUiAccent } from './uiTokens';

type VRPanelVariant = 'primary' | 'secondary' | 'monitor' | 'checklist' | 'compact' | 'hmi' | 'micro' | 'signage';
type VRPanelSize = 'sm' | 'md' | 'lg';
type VRPanelOrientationMode = 'manual' | 'billboard' | 'wall';

type VRPanelProps = {
  title?: string;
  subtitle?: string;
  variant?: VRPanelVariant;
  size?: VRPanelSize;
  accent?: VrUiAccent;
  children?: React.ReactNode;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  orientationMode?: VRPanelOrientationMode;
  width?: number;
  height?: number;
  showGlow?: boolean;
};

const SIZE_SCALE: Record<VRPanelSize, number> = {
  sm: 0.86,
  md: 1,
  lg: 1.18,
};

const VARIANT_SIZE: Record<VRPanelVariant, keyof typeof vrUiTokens.panelSizes> = {
  primary: 'primary',
  secondary: 'secondary',
  monitor: 'monitor',
  checklist: 'checklist',
  compact: 'compact',
  hmi: 'hmi',
  micro: 'micro',
  signage: 'primary',
};

const getTitleFontSize = (variant: VRPanelVariant) => (
  variant === 'micro' ? vrUiTokens.typography.caption : vrUiTokens.typography.title
);

const getBgColor = (variant: VRPanelVariant) => {
  if (variant === 'micro') return vrUiTokens.colors.panelBgSoft;
  if (variant === 'hmi') return vrUiTokens.colors.panelElevated;
  return vrUiTokens.colors.panelBg;
};

export const VRPanel: React.FC<VRPanelProps> = ({
  title,
  subtitle,
  variant = 'secondary',
  size = 'md',
  accent = 'cyan',
  children,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  orientationMode = 'manual',
  width,
  height,
  showGlow = false,
}) => {
  const baseSize = vrUiTokens.panelSizes[VARIANT_SIZE[variant]];
  const scale = SIZE_SCALE[size];
  const panelWidth = width ?? baseSize.width * scale;
  const panelHeight = height ?? baseSize.height * scale;
  const accentColor = getAccentColor(accent);
  const hasHeader = Boolean(title || subtitle);
  const titleFontSize = getTitleFontSize(variant);
  const subtitleFontSize = variant === 'signage' ? 0.034 : vrUiTokens.typography.subtitle;

  const panel = (
    <group>
      {/* Subtle glow layer — very faint, pharmaceutical feel */}
      {showGlow && (
        <mesh position={[0, 0, -0.008]}>
          <planeGeometry args={[panelWidth + 0.06, panelHeight + 0.06]} />
          <meshBasicMaterial color={vrUiTokens.colors.panelGlow} transparent opacity={0.04} />
        </mesh>
      )}
      {/* Border layer */}
      <RoundedBox args={[panelWidth + 0.018, panelHeight + 0.018, 0.042]} radius={vrUiTokens.radius.lg}>
        <meshStandardMaterial color={vrUiTokens.colors.panelBorder} transparent opacity={0.64} roughness={0.54} />
      </RoundedBox>
      {/* Background layer */}
      <RoundedBox args={[panelWidth, panelHeight, 0.052]} radius={vrUiTokens.radius.lg} position={[0, 0, 0.006]}>
        <meshStandardMaterial color={getBgColor(variant)} transparent opacity={0.9} roughness={0.52} />
      </RoundedBox>
      {/* Accent stripe */}
      <mesh position={[0, panelHeight / 2 - 0.052, 0.042]}>
        <planeGeometry args={[panelWidth - 0.12, 0.018]} />
        <meshBasicMaterial color={accentColor} transparent opacity={accent === 'none' ? 0.34 : 0.72} />
      </mesh>
      {hasHeader && (
        <group position={[-panelWidth / 2 + 0.105, panelHeight / 2 - 0.12, 0.058]}>
          {title && (
            <Text
              fontSize={titleFontSize}
              color={vrUiTokens.colors.textPrimary}
              fontWeight="bold"
              anchorX="left"
              maxWidth={panelWidth - 0.22}
            >
              {title}
            </Text>
          )}
          {subtitle && (
            <Text
              position={[0, -0.075, 0]}
              fontSize={subtitleFontSize}
              color={vrUiTokens.colors.textSecondary}
              anchorX="left"
              anchorY="top"
              maxWidth={panelWidth - 0.22}
              lineHeight={1.08}
            >
              {subtitle}
            </Text>
          )}
        </group>
      )}
      <group position={[0, 0, 0.064]}>{children}</group>
    </group>
  );

  return (
    <group position={position} rotation={rotation}>
      {orientationMode === 'billboard' ? <Billboard follow>{panel}</Billboard> : panel}
    </group>
  );
};

export default VRPanel;
