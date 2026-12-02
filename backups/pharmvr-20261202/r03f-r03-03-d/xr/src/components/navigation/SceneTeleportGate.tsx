import React, { useState } from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import { sceneNavigationService } from '../../core/navigation/sceneNavigationService';
import { trackEvent } from '../../core/events/trackingService';

export type SceneTeleportGateSize = 'mini' | 'compact' | 'medium';

type SceneTeleportGateStatus =
  | 'locked'
  | 'available'
  | 'completed'
  | 'remedial'
  | 'current'
  | 'next'
  | 'previous';

type SceneTeleportGateVariant = 'floor-ring' | 'door-gate' | 'panel-button';

interface SceneTeleportGateProps {
  label?: string;
  targetSceneId: string;
  currentSceneId: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  status?: SceneTeleportGateStatus;
  variant?: SceneTeleportGateVariant;
  size?: SceneTeleportGateSize;
  showArrow?: boolean;
}

const sizeConfig: Record<
  SceneTeleportGateSize,
  {
    width: number;
    height: number;
    depth: number;
    fontSize: number;
    ringInner: number;
    ringOuter: number;
  }
> = {
  mini: {
    width: 0.62,
    height: 0.18,
    depth: 0.035,
    fontSize: 0.043,
    ringInner: 0.28,
    ringOuter: 0.36,
  },
  compact: {
    width: 0.9,
    height: 0.24,
    depth: 0.04,
    fontSize: 0.058,
    ringInner: 0.42,
    ringOuter: 0.52,
  },
  medium: {
    width: 1.2,
    height: 0.32,
    depth: 0.05,
    fontSize: 0.074,
    ringInner: 0.62,
    ringOuter: 0.76,
  },
};

const getColor = (status: SceneTeleportGateStatus, locked: boolean) => {
  if (locked) {
    return {
      main: '#64748b',
      body: '#334155',
      text: '#e2e8f0',
    };
  }

  if (status === 'next') {
    return {
      main: '#10b981',
      body: '#047857',
      text: '#ffffff',
    };
  }

  if (status === 'previous') {
    return {
      main: '#3b82f6',
      body: '#1d4ed8',
      text: '#ffffff',
    };
  }

  return {
    main: '#0ea5e9',
    body: '#0369a1',
    text: '#ffffff',
  };
};

const SceneTeleportGate: React.FC<SceneTeleportGateProps> = ({
  label,
  targetSceneId,
  currentSceneId,
  position,
  rotation = [0, 0, 0],
  status,
  variant = 'floor-ring',
  size = 'mini',
  showArrow = false,
}) => {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);

  const targetScene = sceneNavigationService.getSceneRoute(targetSceneId);
  const unlocked = sceneNavigationService.canNavigateToScene(targetSceneId);

  const finalStatus: SceneTeleportGateStatus = status ?? (unlocked ? 'available' : 'locked');
  const locked = finalStatus === 'locked' || !unlocked;
  const displayLabel = label ?? targetScene?.title ?? targetSceneId;

  const cfg = sizeConfig[size];
  const color = getColor(finalStatus, locked);

  const handleNavigate = () => {
    if (locked || !targetScene) return;

    trackEvent('TELEPORT_USED' as any, currentSceneId, {
      fromSceneId: currentSceneId,
      targetSceneId,
      route: targetScene.route,
      timestamp: new Date().toISOString(),
      deviceType: navigator.userAgent,
    });

    navigate(targetScene.route);
  };

  const handlePointerOver = () => {
    if (locked) return;
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'default';
  };

  if (variant === 'panel-button') {
    return (
      <group
        position={position}
        rotation={rotation}
        onClick={handleNavigate}
        onPointerDown={handleNavigate}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <RoundedBox args={[cfg.width, cfg.height, cfg.depth]} radius={0.018} castShadow>
          <meshStandardMaterial
            color={hovered ? color.main : color.body}
            roughness={0.35}
            transparent
            opacity={locked ? 0.5 : 0.9}
          />
        </RoundedBox>

        <Text
          position={[0, 0, cfg.depth / 2 + 0.008]}
          fontSize={cfg.fontSize}
          color={color.text}
          anchorX="center"
          anchorY="middle"
        >
          {locked ? 'LOCKED' : displayLabel}
        </Text>
      </group>
    );
  }

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={handleNavigate}
      onPointerDown={handleNavigate}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[cfg.ringInner, cfg.ringOuter, 48]} />
        <meshBasicMaterial color={hovered ? color.main : color.body} transparent opacity={0.65} />
      </mesh>

      <Text
        position={[0, 0.45, 0]}
        fontSize={cfg.fontSize * 1.2}
        color={color.main}
        anchorX="center"
        anchorY="middle"
      >
        {locked ? 'LOCKED' : displayLabel}
      </Text>

      {showArrow && !locked && (
        <Text
          position={[0, 0.28, 0]}
          fontSize={cfg.fontSize}
          color={color.main}
          anchorX="center"
          anchorY="middle"
        >
          ▼
        </Text>
      )}
    </group>
  );
};

export default SceneTeleportGate;