import React from 'react';
import { Billboard, RoundedBox, Text } from '@react-three/drei';
import type { Vector3Tuple } from './types';

type ReadableLabelVariant = 'floor' | 'wall' | 'machine' | 'door' | 'status' | 'small';
type ReadableLabelOrientation = 'manual' | 'billboard' | 'floor' | 'wall' | 'machine';

type ReadableLabelProps = {
  text: string;
  variant?: ReadableLabelVariant;
  orientation?: ReadableLabelOrientation;
  alignToCamera?: boolean;
  rotation?: Vector3Tuple;
  position?: Vector3Tuple;
  fontSize?: number;
  maxWidth?: number;
  color?: string;
  backgroundColor?: string;
  backgroundOpacity?: number;
  showBackground?: boolean;
  showAnchorDot?: boolean;
  anchorColor?: string;
  uppercase?: boolean;
};

const VARIANT_DEFAULTS: Record<ReadableLabelVariant, {
  fontSize: number;
  maxWidth: number;
  color: string;
  backgroundColor: string;
  backgroundOpacity: number;
  showBackground: boolean;
  uppercase: boolean;
  rotation: Vector3Tuple;
}> = {
  floor: {
    fontSize: 0.1,
    maxWidth: 1.05,
    color: '#075985',
    backgroundColor: '#dff4f7',
    backgroundOpacity: 0.58,
    showBackground: true,
    uppercase: true,
    rotation: [-Math.PI / 2, 0, 0],
  },
  wall: {
    fontSize: 0.075,
    maxWidth: 1.7,
    color: '#f8fafc',
    backgroundColor: '#102033',
    backgroundOpacity: 0.9,
    showBackground: true,
    uppercase: false,
    rotation: [0, 0, 0],
  },
  machine: {
    fontSize: 0.044,
    maxWidth: 1.05,
    color: '#0f172a',
    backgroundColor: '#eef7fa',
    backgroundOpacity: 0.82,
    showBackground: true,
    uppercase: true,
    rotation: [0, 0, 0],
  },
  door: {
    fontSize: 0.052,
    maxWidth: 0.7,
    color: '#e2e8f0',
    backgroundColor: '#0f172a',
    backgroundOpacity: 0.92,
    showBackground: false,
    uppercase: true,
    rotation: [0, 0, 0],
  },
  status: {
    fontSize: 0.034,
    maxWidth: 0.72,
    color: '#bbf7d0',
    backgroundColor: '#0f172a',
    backgroundOpacity: 0.8,
    showBackground: false,
    uppercase: true,
    rotation: [0, 0, 0],
  },
  small: {
    fontSize: 0.036,
    maxWidth: 0.72,
    color: '#e2e8f0',
    backgroundColor: '#0d1929',
    backgroundOpacity: 0.88,
    showBackground: true,
    uppercase: false,
    rotation: [0, 0, 0],
  },
};

const ORIENTATION_ROTATION: Partial<Record<ReadableLabelOrientation, Vector3Tuple>> = {
  floor: [-Math.PI / 2, 0, 0],
  wall: [0, 0, 0],
  machine: [0, 0, 0],
};

export const ReadableLabel: React.FC<ReadableLabelProps> = ({
  text,
  variant = 'small',
  orientation = 'manual',
  alignToCamera = false,
  rotation,
  position = [0, 0, 0],
  fontSize,
  maxWidth,
  color,
  backgroundColor,
  backgroundOpacity,
  showBackground,
  showAnchorDot = false,
  anchorColor = '#22d3ee',
  uppercase,
}) => {
  const defaults = VARIANT_DEFAULTS[variant];
  const shouldUppercase = uppercase ?? defaults.uppercase;
  const resolvedText = shouldUppercase ? text.toUpperCase() : text;
  const resolvedFontSize = fontSize ?? defaults.fontSize;
  const resolvedMaxWidth = maxWidth ?? defaults.maxWidth;
  const resolvedColor = color ?? defaults.color;
  const resolvedBackgroundColor = backgroundColor ?? defaults.backgroundColor;
  const resolvedBackgroundOpacity = backgroundOpacity ?? defaults.backgroundOpacity;
  const resolvedShowBackground = showBackground ?? defaults.showBackground;
  const resolvedRotation = rotation ?? ORIENTATION_ROTATION[orientation] ?? defaults.rotation;
  const followsCamera = alignToCamera || orientation === 'billboard';
  const backgroundWidth = Math.max(0.34, Math.min(resolvedMaxWidth + 0.2, resolvedText.length * resolvedFontSize * 0.4 + 0.22));
  const backgroundHeight = resolvedFontSize * 2.3;

  const content = (
    <group>
      {resolvedShowBackground && (
        <RoundedBox args={[backgroundWidth, backgroundHeight, 0.018]} radius={0.016} position={[0, 0, -0.012]}>
          <meshStandardMaterial
            color={resolvedBackgroundColor}
            transparent={resolvedBackgroundOpacity < 1}
            opacity={resolvedBackgroundOpacity}
            roughness={0.62}
          />
        </RoundedBox>
      )}
      <Text
        position={[0, 0, 0.012]}
        fontSize={resolvedFontSize}
        color={resolvedColor}
        fontWeight="bold"
        maxWidth={resolvedMaxWidth}
        anchorX="center"
        anchorY="middle"
      >
        {resolvedText}
      </Text>
      {showAnchorDot && (
        <group position={[0, -backgroundHeight / 2 - 0.05, 0.012]}>
          <mesh position={[0, 0.032, -0.002]}>
            <planeGeometry args={[0.005, 0.062]} />
            <meshBasicMaterial color={anchorColor} transparent opacity={0.42} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.015, 14]} />
            <meshBasicMaterial color={anchorColor} transparent opacity={0.78} />
          </mesh>
        </group>
      )}
    </group>
  );

  return (
    <group position={position} rotation={resolvedRotation}>
      {followsCamera ? <Billboard follow>{content}</Billboard> : content}
    </group>
  );
};

export default ReadableLabel;
