import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import { SCENE_ROUTES } from '../../data/sceneRoutes';
import { resolveSceneSlug } from '../../data/sceneSlug';
import type { SceneData } from '../../stores/useSceneStore';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';
import UnifiedInteractable from '../navigation/UnifiedInteractable';

/**
 * LobbyModulePanel — Module access buttons: Training, Production, Support.
 * Reads routes from SCENE_ROUTES. No hardcoded paths.
 */

const MODULE_BUTTONS = [
  {
    label: 'Training & Safety Induction',
    subtitle: 'Teori CPOB, K3, SOP dasar',
    sceneId: 'training_room',
    color: PHARMA_COLORS.signageBlue,
  },
  {
    label: 'GMP Standard Room',
    subtitle: 'Ruang Standar CPOB - Foundation',
    sceneId: 'gmp_standard_room',
    color: PHARMA_COLORS.signageCyan,
  },
  {
    label: 'GMP Production Path',
    subtitle: 'Hygiene → Secondary Packing',
    sceneId: 'hygiene',
    color: PHARMA_COLORS.signageGreen,
  },
  {
    label: 'QC Laboratory',
    subtitle: 'Pengujian mutu bahan & produk',
    sceneId: 'qc_lab',
    color: PHARMA_COLORS.signageCyan,
  },
  {
    label: 'QA Office',
    subtitle: 'Keputusan release & batch review',
    sceneId: 'qa_office',
    color: PHARMA_COLORS.stainless,
  },
  {
    label: 'Warehouse',
    subtitle: 'Penyimpanan & distribusi',
    sceneId: 'warehouse',
    color: PHARMA_COLORS.stainless,
  },
];

export const LobbyModulePanel: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scenesBySlug?: Record<string, SceneData>;
  registrySource?: string;
  isLoadingScenes?: boolean;
  registryError?: string | null;
  onSelectScene?: (sceneId: string) => void;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scenesBySlug = {},
  registrySource = 'local',
  isLoadingScenes = false,
  registryError = null,
  onSelectScene,
}) => {
  const navigate = useNavigate();
  const handleSelect = (sceneId: string, route?: string) => {
    const scene = scenesBySlug[sceneId];
    if (scene?.is_locked) {
      alert('Scene terkunci. Selesaikan scene sebelumnya terlebih dahulu.');
      return;
    }
    if (onSelectScene) {
      onSelectScene(sceneId);
      return;
    }
    if (route) navigate(route);
  };

  return (
    <group position={position} rotation={rotation}>
      {/* Panel Background */}
      <RoundedBox args={[2.6, 3.2, 0.08]} radius={0.05}>
        <meshStandardMaterial color="#07111f" roughness={0.34} metalness={0.16} emissive="#082f49" emissiveIntensity={0.06} />
      </RoundedBox>

      {/* Title */}
      <Text position={[0, 1.35, 0.06]} fontSize={0.14} color={PHARMA_COLORS.panelHeader} fontWeight="bold">
        MODULE ACCESS
      </Text>
      <Text position={[0, 1.12, 0.05]} fontSize={0.045} color={registryError ? PHARMA_COLORS.warningYellow : '#94a3b8'} maxWidth={2.2} textAlign="center">
        {isLoadingScenes ? 'Registry: loading...' : `Source: ${registrySource}`}
        {registryError ? ` | ${registryError}` : ''}
      </Text>
      <mesh position={[0, 1.22, 0.06]}>
        <planeGeometry args={[2.3, 0.008]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} />
      </mesh>

      {/* Module Buttons */}
      <group position={[0, 0, 0.05]}>
        {MODULE_BUTTONS.map((btn, idx) => {
          const canonicalSceneId = resolveSceneSlug(btn.sceneId) ?? btn.sceneId;
          const route = SCENE_ROUTES[canonicalSceneId]?.route;
          const scene = scenesBySlug[canonicalSceneId];
          const progress = scene?.user_progress || scene?.progress;
          const isCompleted = Boolean(progress?.completed || progress?.latest_status === 'completed');
          const isInProgress = Boolean(progress?.latest_status === 'playing' || progress?.latest_status === 'starting' || (progress?.latest_progress_percentage ?? 0) > 0);
          const statusLabel = scene?.is_locked
            ? `Locked${scene.required_previous_scene_slug ? ` - Selesaikan: ${scene.required_previous_scene_slug}` : ''}`
            : isCompleted
              ? `Completed${scene?.best_score != null ? ` - Score ${scene.best_score}` : ''}`
              : isInProgress
                ? 'In Progress'
                : `Available${scene?.attempts ? ` - Attempts ${scene.attempts}` : ''}`;
          const color = scene?.is_locked ? PHARMA_COLORS.stainlessDark : btn.color;
          const y = 0.9 - idx * 0.42;

          return (
            <group key={idx} position={[0, y, 0]}>
              <UnifiedInteractable id={`module-access-${canonicalSceneId}`} label={btn.label} onSelect={() => handleSelect(canonicalSceneId, route)} dwellMs={3000}>
                <RoundedBox args={[2.3, 0.34, 0.02]} radius={0.02}>
                  <meshStandardMaterial color={color} roughness={0.5} />
                </RoundedBox>
                <Text position={[0, 0.04, 0.015]} fontSize={0.074} color="#ffffff" fontWeight="bold" maxWidth={2.1} textAlign="center">
                  {btn.label}
                </Text>
                <Text position={[0, -0.065, 0.015]} fontSize={0.042} color="#e0f2fe" maxWidth={2.1} textAlign="center">
                  {btn.subtitle}
                </Text>
                <Text position={[0, -0.14, 0.015]} fontSize={0.03} color={scene?.is_locked ? '#fca5a5' : '#bbf7d0'} maxWidth={2.1} textAlign="center">
                  {statusLabel}
                </Text>
              </UnifiedInteractable>
            </group>
          );
        })}
      </group>
    </group>
  );
};
