import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import StatusBadge from './StatusBadge';
import VRPanel from './VRPanel';
import type { ProductionReviewStatus, Vector3Tuple } from './types';
import { vrUiTokens } from './uiTokens';

type ProductionCompletionPanelProps = {
  canFinish: boolean;
  status: ProductionReviewStatus;
  statusText: string;
  reasonText?: string;
  onFinish: () => void;
  title?: string;
  subtitle?: string;
  position?: Vector3Tuple;
  rotation?: Vector3Tuple;
  orientationMode?: 'manual' | 'billboard' | 'wall';
  labels?: {
    blocked?: string;
    success?: string;
    error?: string;
    idle?: string;
    readyBadge?: string;
    reviewBadge?: string;
  };
};

export const ProductionCompletionPanel: React.FC<ProductionCompletionPanelProps> = ({
  canFinish,
  status,
  statusText,
  reasonText,
  onFinish,
  title = 'SANDBOX REVIEW',
  subtitle = 'Local validation only',
  position = [1.85, 1.45, 3.05],
  rotation = [0, Math.PI, 0],
  orientationMode = 'manual',
  labels,
}) => {
  const buttonLabel = !canFinish
    ? labels?.blocked ?? 'NEED REVIEW'
    : status === 'success'
      ? labels?.success ?? 'REVIEWED'
      : status === 'error'
        ? labels?.error ?? 'CHECK ITEMS'
        : labels?.idle ?? 'MARK REVIEWED';
  const badgeStatus = status === 'success' ? 'ok' : status === 'error' ? 'warning' : canFinish ? 'ready' : 'demo';
  const buttonColor = canFinish ? vrUiTokens.colors.success : '#334155';
  const accentType = canFinish ? 'green' as const : 'yellow' as const;

  return (
    <VRPanel
      title={title}
      subtitle={subtitle}
      variant="compact"
      accent={accentType}
      position={position}
      rotation={rotation}
      orientationMode={orientationMode}
      width={0.92}
      height={0.46}
    >
      {/* Status badge — top right, clear of title */}
      <StatusBadge
        label={canFinish ? labels?.readyBadge ?? 'READY' : labels?.reviewBadge ?? 'REVIEW'}
        status={badgeStatus}
        size="sm"
        position={[0.28, 0.1, 0.014]}
      />

      {/* Message text — properly spaced below subtitle */}
      <Text
        position={[0, -0.05, 0.014]}
        fontSize={0.025}
        color={canFinish ? '#d1fae5' : '#fde68a'}
        maxWidth={0.72}
        textAlign="center"
        lineHeight={1.12}
      >
        {canFinish ? statusText : reasonText || statusText}
      </Text>

      {/* Compact action button */}
      <Interactive onSelect={onFinish}>
        <group position={[0, -0.16, 0.014]} onClick={onFinish} userData={{ interactive: true, onClick: onFinish }}>
          <RoundedBox args={[0.48, 0.078, 0.022]} radius={0.016}>
            <meshStandardMaterial color={buttonColor} roughness={0.4} />
          </RoundedBox>
          <Text position={[0, 0, 0.02]} fontSize={0.021} color={vrUiTokens.colors.textPrimary} fontWeight="bold">
            {buttonLabel}
          </Text>
        </group>
      </Interactive>
    </VRPanel>
  );
};

export default ProductionCompletionPanel;
