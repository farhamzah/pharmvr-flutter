import React, { useMemo, useState } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import { SCENE_ROUTES } from '../../data/sceneRoutes';
import { useSceneStore } from '../../stores/useSceneStore';
import { PRODUCTION_PATH_SCENES } from '../../utils/productionPathSummary';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';
import {lobbyAccessDecision} from './lobbyAccess';
import UnifiedInteractable from '../navigation/UnifiedInteractable';

export const LobbyProgressPanel: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  onViewReport?: () => void;
  onContinue?: () => void;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], onViewReport, onContinue }) => {
  const navigate = useNavigate();
  const scenes = useSceneStore(state => state.backendScenes);
  const source = useSceneStore(state=>state.sceneRegistrySource);
  const [journeyHintVisible, setJourneyHintVisible] = useState(false);

  const progress = useMemo(() => {
    const sceneMap = new Map(scenes.map(scene => [scene.slug, scene]));
    const isCompleted = (slug: string) => {
      const scene = sceneMap.get(slug);
      const sceneProgress = scene?.user_progress ?? scene?.progress;
      return Boolean(sceneProgress?.completed || sceneProgress?.latest_status === 'completed');
    };

    const completedCount = PRODUCTION_PATH_SCENES.filter(slug => isCompleted(slug)).length;
    let nextSlug: string | null = null;

    for (const slug of PRODUCTION_PATH_SCENES) {
      if (!isCompleted(slug)) {
        const scene = sceneMap.get(slug);
        if (scene && lobbyAccessDecision(source,scene).allowed) {
          nextSlug = slug;
          break;
        }
      }
    }



    const total = PRODUCTION_PATH_SCENES.length;
    const complete = completedCount >= total;
    const pct = total > 0 ? completedCount / total : 0;
    const nextLabel = nextSlug
      ? (SCENE_ROUTES[nextSlug]?.title ?? nextSlug.replace(/_/g, ' '))
      : complete ? 'Lihat laporan' : 'Periksa akses akun';

    return {
      completedCount,
      total,
      nextSlug,
      nextLabel,
      complete,
      pct,
      certificateLabel: 'Ikuti aplikasi utama',
      primaryLabel: complete ? 'VIEW REPORT' : 'CONTINUE TRAINING',
    };
  }, [scenes,source]);

  const handleViewReport = () => {
    if (onViewReport) {
      onViewReport();
      return;
    }
    navigate('/report/production-path');
  };

  const handleContinue = () => {
    if (onContinue) {
      onContinue();
      return;
    }
    if (progress.complete) {
      navigate('/report/production-path');
      return;
    }
    // Scene entry is exclusively delegated to the parent's checked callback.
    setJourneyHintVisible(true);
  };

  const barWidth = 2.0;
  const filledWidth = Math.max(0.02, barWidth * progress.pct);

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[2.66, 2.44, 0.075]} radius={0.055}>
        <meshStandardMaterial color="#07111f" roughness={0.34} metalness={0.16} emissive="#082f49" emissiveIntensity={0.08} />
      </RoundedBox>
      <RoundedBox args={[2.5, 2.28, 0.025]} radius={0.045} position={[0, 0, 0.024]}>
        <meshStandardMaterial color="#0b1728" transparent opacity={0.72} roughness={0.42} metalness={0.08} />
      </RoundedBox>
      <mesh position={[0, 1.16, 0.065]}>
        <planeGeometry args={[2.22, 0.012]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.78} />
      </mesh>

      <Text position={[0, 0.98, 0.07]} fontSize={0.105} color={PHARMA_COLORS.panelHeader} fontWeight="bold" anchorX="center">
        PRODUCTION STATUS
      </Text>
      <Text position={[0, 0.78, 0.07]} fontSize={0.064} color="#93c5fd" anchorX="center">
        Production Path Readiness
      </Text>

      <group position={[0, 0.42, 0.045]}>
        <Text position={[-1.0, 0.14, 0]} fontSize={0.074} color="#cbd5e1" anchorX="left">
          Progress
        </Text>
        <Text position={[1.0, 0.14, 0]} fontSize={0.108} color="#ffffff" fontWeight="bold" anchorX="right">
          {progress.completedCount} / {progress.total}
        </Text>
        <mesh position={[0, -0.07, 0]}>
          <planeGeometry args={[barWidth, 0.095]} />
          <meshBasicMaterial color="#162033" />
        </mesh>
        <mesh position={[-barWidth / 2 + filledWidth / 2, -0.07, 0.002]}>
          <planeGeometry args={[filledWidth, 0.095]} />
          <meshBasicMaterial color={progress.complete ? '#22c55e' : '#38bdf8'} />
        </mesh>
        <Text position={[0, -0.25, 0]} fontSize={0.064} color="#cbd5e1" anchorX="center">
          {Math.round(progress.pct * 100)}% complete
        </Text>
      </group>

      <group position={[0, -0.12, 0.045]}>
        <Text position={[-1.0, 0.11, 0]} fontSize={0.07} color="#cbd5e1" anchorX="left">
          Next
        </Text>
        <Text position={[1.0, 0.11, 0]} fontSize={0.078} color="#f8fafc" anchorX="right" maxWidth={1.35}>
          {progress.complete ? 'Report Ready' : progress.nextLabel}
        </Text>
        <Text position={[-1.0, -0.13, 0]} fontSize={0.07} color="#cbd5e1" anchorX="left">
          Certificate
        </Text>
        <Text position={[1.0, -0.13, 0]} fontSize={0.078} color={progress.complete ? '#22c55e' : '#fbbf24'} anchorX="right" maxWidth={1.35}>
          {progress.certificateLabel}
        </Text>
      </group>

      {journeyHintVisible && (
        <Text position={[0, -0.5, 0.045]} fontSize={0.064} color="#bae6fd" maxWidth={2.05} textAlign="center">
          Journey Map ada di panel kiri.
        </Text>
      )}

      <group position={[0, -0.82, 0.05]}>
        <UnifiedInteractable id="lobby-progress-continue" label={progress.primaryLabel} onSelect={handleContinue} dwellMs={3000}>
          <RoundedBox args={[2.18, 0.34, 0.025]} radius={0.028}>
            <meshStandardMaterial
              color={progress.complete ? '#0891b2' : '#16a34a'}
              roughness={0.4}
              emissive={progress.complete ? '#06b6d4' : '#22c55e'}
              emissiveIntensity={0.12}
            />
          </RoundedBox>
          <Text position={[0, 0, 0.018]} fontSize={0.088} color="#ffffff" fontWeight="bold" anchorX="center">
            {progress.primaryLabel}
          </Text>
        </UnifiedInteractable>
      </group>

      <group position={[-0.58, -1.08, 0.05]}>
        <UnifiedInteractable id="lobby-progress-journey-map" label="View Journey Map" onSelect={() => setJourneyHintVisible(value => !value)} dwellMs={3000}>
          <RoundedBox args={[1.08, 0.25, 0.02]} radius={0.02}>
            <meshStandardMaterial color="#1e3a5f" roughness={0.5} />
          </RoundedBox>
          <Text position={[0, 0, 0.014]} fontSize={0.058} color="#bae6fd" fontWeight="bold" anchorX="center">
            VIEW JOURNEY MAP
          </Text>
        </UnifiedInteractable>
      </group>

      <group position={[0.68, -1.08, 0.05]}>
        <UnifiedInteractable id="lobby-progress-report" label="Report" onSelect={handleViewReport} dwellMs={3000}>
          <RoundedBox args={[0.9, 0.25, 0.02]} radius={0.02}>
            <meshStandardMaterial color="#132238" roughness={0.5} />
          </RoundedBox>
          <Text position={[0, 0, 0.014]} fontSize={0.06} color="#e0f2fe" fontWeight="bold" anchorX="center">
            REPORT
          </Text>
        </UnifiedInteractable>
      </group>
    </group>
  );
};
