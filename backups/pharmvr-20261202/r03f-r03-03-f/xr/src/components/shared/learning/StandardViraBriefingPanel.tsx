import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import type { LearningPanelVariant, Vector3Tuple } from './types';

type StandardViraBriefingPanelProps = {
  title: string;
  body: string;
  buttonLabel?: string;
  onStart: () => void;
  consumeActivation?: boolean;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  variant?: LearningPanelVariant;
  accentColor?: string;
  enableGaze?: boolean;
  width?: number;
  height?: number;
  fontSize?: number;
  maxTextWidth?: number;
  actionFontSize?: number;
  actionWidth?: number;
  actionHeight?: number;
  headerHeight?: number;
};

const VARIANT_DEFAULTS: Record<LearningPanelVariant, {
  width: number;
  height: number;
  titleFontSize: number;
  bodyFontSize: number;
  buttonWidth: number;
  buttonHeight: number;
  buttonFontSize: number;
  maxTextWidth: number;
}> = {
  compact: {
    width: 0.86,
    height: 0.36,
    titleFontSize: 0.022,
    bodyFontSize: 0.0165,
    buttonWidth: 0.34,
    buttonHeight: 0.07,
    buttonFontSize: 0.019,
    maxTextWidth: 0.72,
  },
  standard: {
    width: 1.46,
    height: 0.68,
    titleFontSize: 0.031,
    bodyFontSize: 0.026,
    buttonWidth: 0.82,
    buttonHeight: 0.12,
    buttonFontSize: 0.028,
    maxTextWidth: 1.28,
  },
};

export const StandardViraBriefingPanel: React.FC<StandardViraBriefingPanelProps> = ({
  title,
  body,
  buttonLabel = 'MULAI',
  onStart: start,
  consumeActivation = false,
  position = [0, 1.62, 1.02],
  rotation = [-0.08, 0, 0],
  variant = 'compact',
  accentColor = '#0ea5e9',
  enableGaze = true,
  width,
  height,
  fontSize,
  maxTextWidth,
  actionFontSize,
  actionWidth,
  actionHeight,
  headerHeight,
}) => {
  // Opt-in ownership of this hit: stop farther intersections before state changes.
  // XR select and gaze may have no propagation method; each still invokes start.
  const onStart = consumeActivation ? (event?: unknown) => {
    if (event && typeof event === 'object' && 'stopPropagation' in event && typeof event.stopPropagation === 'function') {
      event.stopPropagation();
    }
    start();
  } : start;
  const defaults = VARIANT_DEFAULTS[variant];
  const panelWidth = width ?? defaults.width;
  const panelHeight = height ?? defaults.height;
  const titleFontSize = fontSize ?? defaults.titleFontSize;
  const bodyFontSize = fontSize ? fontSize * 0.75 : defaults.bodyFontSize;
  const textWidth = maxTextWidth ?? defaults.maxTextWidth;
  const buttonWidth = actionWidth ?? defaults.buttonWidth;
  const buttonHeight = actionHeight ?? defaults.buttonHeight;
  const buttonFontSize = actionFontSize ?? defaults.buttonFontSize;
  const headerY = panelHeight / 2 - (headerHeight === undefined ? 0.035 : headerHeight / 2 + 0.015);
  const bodyY = headerY - panelHeight * 0.2;
  const buttonY = -panelHeight / 2 + buttonHeight * 0.75;
  const interactiveUserData = enableGaze ? { interactive: true, onClick: onStart } : undefined;

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[panelWidth, panelHeight, 0.035]} radius={0.026}>
        <meshStandardMaterial color="#0f172a" transparent opacity={0.72} roughness={0.55} depthWrite={false} />
      </RoundedBox>
      <mesh position={[0, headerY, 0.027]}>
        <planeGeometry args={[panelWidth - 0.1, headerHeight ?? 0.052]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>
      <Text position={[-textWidth / 2, headerY, 0.04]} fontSize={titleFontSize} color="#ffffff" fontWeight="bold" anchorX="left">
        {title}
      </Text>
      <Text position={[-textWidth / 2, bodyY, 0.04]} fontSize={bodyFontSize} color="#e2e8f0" anchorX="left" anchorY="top" maxWidth={textWidth} lineHeight={1.05}>
        {body}
      </Text>
      <Interactive onSelect={onStart}>
        <group position={[0, buttonY, 0.043]} userData={interactiveUserData} onClick={onStart}>
          <RoundedBox args={[buttonWidth, buttonHeight, 0.026]} radius={0.016}>
            <meshStandardMaterial color="#16a34a" roughness={0.4} />
          </RoundedBox>
          <Text position={[0, 0, 0.023]} fontSize={buttonFontSize} color="#ffffff" fontWeight="bold">
            {buttonLabel}
          </Text>
        </group>
      </Interactive>
    </group>
  );
};

export default StandardViraBriefingPanel;
