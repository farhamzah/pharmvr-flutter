import React from 'react';
import { Text } from '@react-three/drei';
import StatusBadge from './StatusBadge';
import type { Vector3Tuple } from './types';
import VRPanel from './VRPanel';
import { vrUiTokens } from './uiTokens';

type ProductionSignageProps = {
  title: string;
  subtitle?: string;
  tags?: string[];
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  width?: number;
};

export const ProductionSignage: React.FC<ProductionSignageProps> = ({
  title,
  subtitle,
  tags = [],
  position = [0, 2.4, -3.15],
  rotation = [0, 0, 0],
  width = 2.8,
}) => (
  <VRPanel variant="signage" accent="cyan" position={position} rotation={rotation} width={width} height={0.56}>
    <Text position={[-width / 2 + 0.16, 0.14, 0]} fontSize={0.082} color={vrUiTokens.colors.textPrimary} fontWeight="bold" anchorX="left" maxWidth={width - 0.32}>
      {title}
    </Text>
    {subtitle && (
      <Text position={[-width / 2 + 0.16, -0.02, 0]} fontSize={0.036} color={vrUiTokens.colors.textSecondary} anchorX="left" anchorY="top" maxWidth={width - 0.32} lineHeight={1.08}>
        {subtitle}
      </Text>
    )}
    {tags.slice(0, 3).map((tag, index) => (
      <StatusBadge key={tag} label={tag} status={tag.includes('LOW') || tag.includes('REVIEW') ? 'ready' : 'demo'} size="sm" position={[-width / 2 + 0.22 + index * 0.48, -0.19, 0]} />
    ))}
  </VRPanel>
);

export default ProductionSignage;
