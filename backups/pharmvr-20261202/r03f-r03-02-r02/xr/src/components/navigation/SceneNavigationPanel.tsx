import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useNavigate } from 'react-router-dom';
import { SCENE_ROUTES, SceneRouteStatus } from '../../data/sceneRoutes';
import { resolveSceneSlug } from '../../data/sceneSlug';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';
import { useSceneStore } from '../../stores/useSceneStore';
import { preloadSceneById } from '../../core/navigation/scenePreloader';

export type SceneNavigationPanelProps = {
  currentSceneId: string;
  previousSceneId?: string;
  nextSceneId?: string;
  status?: SceneRouteStatus;
  position?: [number, number, number];
  rotation?: [number, number, number];
  onGoToScene?: (sceneId: string) => void;
  onBackToLobby?: () => void;
  onOpenMap?: () => void;
  onOpenHelp?: () => void;
  // Legacy props
  size?: string;
  layout?: string;
  showPrevious?: boolean;
  showNext?: boolean;
  showExit?: boolean;
  showBackground?: boolean;
};

// --- Helper Button Component ---
const PanelButton = ({
  position, width = 0.6, height = 0.15,
  label, subLabel, onClick, disabled = false,
  color = PHARMA_COLORS.signageBlue, icon = ''
}: any) => (
  <group position={position}>
    <Interactive onSelect={disabled ? undefined : onClick}>
      <group onClick={disabled ? undefined : onClick}>
        <RoundedBox args={[width, height, 0.02]} radius={0.02} position={[0, 0, 0]}>
          <meshStandardMaterial color={disabled ? PHARMA_COLORS.stainlessDark : color} roughness={0.5} />
        </RoundedBox>
        <Text
          position={[0, subLabel ? 0.02 : 0, 0.015]}
          fontSize={0.06}
          color={disabled ? '#94a3b8' : '#ffffff'}
          anchorX="center"
          anchorY="middle"
          maxWidth={width - 0.05}
          textAlign="center"
        >
          {icon ? `${icon} ${label}` : label}
        </Text>
        {subLabel && (
          <Text
            position={[0, -0.03, 0.015]}
            fontSize={0.04}
            color={disabled ? '#64748b' : '#e0f2fe'}
            anchorX="center"
            anchorY="middle"
            maxWidth={width - 0.05}
            textAlign="center"
          >
            {subLabel}
          </Text>
        )}
        {/* Hitbox */}
        <mesh position={[0, 0, 0.01]}>
          <boxGeometry args={[width, height, 0.04]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>
    </Interactive>
  </group>
);

const SceneNavigationPanel: React.FC<SceneNavigationPanelProps> = ({
  currentSceneId,
  previousSceneId,
  nextSceneId,
  status = 'current',
  position = [0, 1.2, -2],
  rotation = [0, 0, 0],
  onGoToScene,
  onBackToLobby,
  onOpenMap,
  onOpenHelp,
  showPrevious = true,
  showNext = true,
  showExit = true,
}) => {
  const navigate = useNavigate();
  const scenes = useSceneStore(state => state.scenes);

  // 1. Dapatkan Config Scene
  const canonicalCurrentSceneId = resolveSceneSlug(currentSceneId) ?? currentSceneId;
  const config = SCENE_ROUTES[canonicalCurrentSceneId] || { title: canonicalCurrentSceneId.toUpperCase() };

  // 2. Tentukan Previous & Next
  const pId = previousSceneId || (config as any).previousSceneId;
  const nId = nextSceneId || (config as any).nextSceneId;
  const canonicalPreviousId = pId ? resolveSceneSlug(pId) ?? pId : null;
  const canonicalNextId = nId ? resolveSceneSlug(nId) ?? nId : null;
  const pConfig = canonicalPreviousId ? SCENE_ROUTES[canonicalPreviousId] : null;
  const nConfig = canonicalNextId ? SCENE_ROUTES[canonicalNextId] : null;
  const isFinalProductionScene = canonicalCurrentSceneId === 'secondary_packing' && !canonicalNextId;
  const sceneBySlug = new Map(scenes.map(scene => [scene.slug, scene]));

  // 3. Preload next scene chunk in background (fire-and-forget, no blocking)
  React.useEffect(() => {
    if (canonicalNextId && !isFinalProductionScene) {
      preloadSceneById(canonicalNextId);
    }
  }, [canonicalNextId, isFinalProductionScene]);

  // 4. Handlers
  const handleNav = (targetId: string) => {
    const canonicalTargetId = resolveSceneSlug(targetId) ?? targetId;
    if (sceneBySlug.get(canonicalTargetId)?.is_locked) {
      alert('Scene terkunci. Selesaikan scene sebelumnya terlebih dahulu.');
      return;
    }
    if (onGoToScene) {
      onGoToScene(canonicalTargetId);
    } else {
      const route = SCENE_ROUTES[canonicalTargetId]?.route;
      if (route) navigate(route);
    }
  };

  const handleLobby = () => {
    if (onBackToLobby) onBackToLobby();
    else navigate('/lobby');
  };

  // 4. Status Badge Colors
  let statusColor: string = PHARMA_COLORS.signageBlue;
  let statusText = status.toUpperCase();
  if (status === 'completed') statusColor = PHARMA_COLORS.signageGreen;
  if (status === 'locked') statusColor = PHARMA_COLORS.stainlessDark;
  if (status === 'remedial') statusColor = PHARMA_COLORS.warningYellow;

  return (
    <group position={position} rotation={rotation}>
      {/* ── Background Panel ── */}
      <RoundedBox args={[1.5, 0.8, 0.04]} radius={0.03} castShadow>
        <meshStandardMaterial color={PHARMA_COLORS.panelDark} roughness={0.4} metalness={0.1} />
      </RoundedBox>

      {/* ── Header ── */}
      <group position={[0, 0.28, 0.021]}>
        {/* Title */}
        <Text position={[-0.65, 0, 0]} fontSize={0.08} color={PHARMA_COLORS.panelHeader} anchorX="left" fontWeight="bold">
          {config.title}
        </Text>
        {/* Status Badge */}
        <RoundedBox args={[0.3, 0.08, 0.01]} position={[0.55, 0, 0]} radius={0.01}>
          <meshBasicMaterial color={statusColor} />
        </RoundedBox>
        <Text position={[0.55, 0, 0.006]} fontSize={0.04} color="#ffffff" anchorX="center" anchorY="middle" fontWeight="bold">
          {statusText}
        </Text>
        {/* Divider Line */}
        <mesh position={[0, -0.08, 0]}><planeGeometry args={[1.35, 0.005]} /><meshBasicMaterial color={PHARMA_COLORS.accentStrip} /></mesh>
      </group>

      {/* ── Main Navigation Row (Previous & Next) ── */}
      <group position={[0, 0.05, 0.021]}>
        {showPrevious && (
          <PanelButton
            position={[-0.34, 0, 0]}
            width={0.65}
            height={0.18}
            label="← PREVIOUS"
            subLabel={pConfig?.title || 'None'}
            disabled={!pConfig}
            color={PHARMA_COLORS.stainless}
            onClick={() => pId && handleNav(pId)}
          />
        )}
        {showNext && (
          <PanelButton
            position={[0.34, 0, 0]}
            width={0.65}
            height={0.18}
            label={isFinalProductionScene ? 'COMPLETE' : 'NEXT →'}
            subLabel={isFinalProductionScene ? 'Production Path Complete' : nConfig?.title || 'Unknown'}
            disabled={isFinalProductionScene || !nConfig || status === 'locked' || Boolean(canonicalNextId && sceneBySlug.get(canonicalNextId)?.is_locked)}
            color={PHARMA_COLORS.signageGreen}
            onClick={() => nId && handleNav(nId)}
          />
        )}
      </group>

      {/* ── Action Row (Lobby, Map, Help) ── */}
      <group position={[0, -0.22, 0.021]}>
        {showExit && (
          <PanelButton
            position={[-0.45, 0, 0]}
            width={0.42}
            label="EXIT LOBBY"
            icon="🏠"
            color="#ef4444"
            onClick={handleLobby}
          />
        )}
        <PanelButton
          position={[0, 0, 0]}
          width={0.42}
          label="OPEN MAP"
          icon="🗺️"
          color={PHARMA_COLORS.stainless}
          onClick={() => onOpenMap ? onOpenMap() : alert('Map not initialized')}
        />
        <PanelButton
          position={[0.45, 0, 0]}
          width={0.42}
          label="ASK VIRA"
          icon="💡"
          color={PHARMA_COLORS.signageCyan}
          onClick={() => onOpenHelp ? onOpenHelp() : window.dispatchEvent(new CustomEvent('toggle-vira'))}
        />
      </group>
    </group>
  );
};

export default SceneNavigationPanel;
