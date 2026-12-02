import { runtimeConfig } from '../../core/config/runtime';
import React, { useMemo, useRef, useState } from 'react';
import { Float, RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useSceneStore } from '../../stores/useSceneStore';
import { useAppStore } from '../../stores/useAppStore';
import { SCENE_ROUTES } from '../../data/sceneRoutes';
import { PRODUCTION_PATH_SCENES } from '../../utils/productionPathSummary';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';
import * as THREE from 'three';
import UnifiedInteractable from '../navigation/UnifiedInteractable';

const MAIN_APP_BASE_URL = String(runtimeConfig.mainAppBaseUrl).replace(/\/$/, '');

type LobbyActionState = {
  completedCount: number;
  total: number;
  nextSlug: string | null;
  nextLabel: string;
  isCompleted: boolean;
  isInstructorMode: boolean;
  ctaStatus: string;
  ctaButton: string;
  viraLine1: string;
  viraLine2: string;
};

const sceneLabel = (slug: string | null) => {
  if (!slug) return 'Hygiene';
  return SCENE_ROUTES[slug]?.title ?? slug.replace(/_/g, ' ');
};

const buildLobbyActionState = (
  completedCount: number,
  total: number,
  nextSlug: string | null,
  isInstructorMode: boolean
): LobbyActionState => {
  const nextLabel = sceneLabel(nextSlug);
  const isCompleted = completedCount >= total;

  if (isInstructorMode) {
    return {
      completedCount,
      total,
      nextSlug,
      nextLabel,
      isCompleted,
      isInstructorMode,
      ctaStatus: 'Instructor Mode Active',
      ctaButton: 'OPEN SCENE MAP',
      viraLine1: 'Instructor mode aktif.',
      viraLine2: 'Buka scene untuk demo dan monitoring.',
    };
  }

  if (isCompleted) {
    return {
      completedCount,
      total,
      nextSlug,
      nextLabel,
      isCompleted,
      isInstructorMode,
      ctaStatus: 'Production Path Completed',
      ctaButton: 'VIEW REPORT',
      viraLine1: 'Production Path selesai.',
      viraLine2: 'Lihat hasil resmi di aplikasi utama.',
    };
  }

  if (!nextSlug) return {completedCount,total,nextSlug,nextLabel:'Akses akun',isCompleted:false,isInstructorMode,ctaStatus:'Periksa akses akun di aplikasi utama',ctaButton:'PERIKSA AKSES',viraLine1:'Selamat datang.',viraLine2:'Status modul mengikuti akun Anda.'};

  if (completedCount === 0) {
    return {
      completedCount,
      total,
      nextSlug,
      nextLabel,
      isCompleted,
      isInstructorMode,
      ctaStatus: 'Mulai dari Hygiene',
      ctaButton: 'START PRODUCTION PATH',
      viraLine1: 'Selamat datang di PharmVR.',
      viraLine2: 'Mulai dari Pre-Test Hygiene, lalu masuk VR.',
    };
  }

  return {
    completedCount,
    total,
    nextSlug,
    nextLabel,
    isCompleted,
    isInstructorMode,
    ctaStatus: `Lanjutkan ke: ${nextLabel}`,
    ctaButton: 'CONTINUE TRAINING',
    viraLine1: `Progress Anda ${completedCount}/${total}.`,
    viraLine2: `Berikutnya: ${nextLabel}.`,
  };
};

const BrandHeader: React.FC = () => (
  <group position={[0, 4.34, -1.6]}>
    <RoundedBox args={[4.35, 0.62, 0.07]} radius={0.035}>
      <meshStandardMaterial color="#0f2a4d" roughness={0.42} emissive="#0ea5e9" emissiveIntensity={0.08} />
    </RoundedBox>
    <Text position={[0, 0.1, 0.045]} fontSize={0.25} color="#ffffff" fontWeight="bold" anchorX="center">
      PHARMVR
    </Text>
    <Text position={[0, -0.16, 0.045]} fontSize={0.082} color="#bae6fd" anchorX="center" maxWidth={4.0}>
      CPOB Non-Sterile Tablet Training Hub
    </Text>
    <group rotation={[0, Math.PI, 0]}>
      <Text position={[0, 0.1, 0.045]} fontSize={0.25} color="#ffffff" fontWeight="bold" anchorX="center">
        PHARMVR
      </Text>
      <Text position={[0, -0.16, 0.045]} fontSize={0.082} color="#bae6fd" anchorX="center" maxWidth={4.0}>
        CPOB Non-Sterile Tablet Training Hub
      </Text>
    </group>
  </group>
);

const PremiumReceptionDesk: React.FC = () => (
  <group position={[0, 0, -1.2]}>
    <RoundedBox args={[2.35, 0.95, 0.72]} radius={0.06} position={[0, 0.475, 0]} castShadow>
      <meshStandardMaterial color="#d0d8cd" roughness={0.7} metalness={0.12} />
    </RoundedBox>
    <RoundedBox args={[0.9, 0.84, 0.65]} radius={0.05} position={[-1.55, 0.42, 0.04]} castShadow>
      <meshStandardMaterial color="#d0d8cd" roughness={0.7} metalness={0.12} />
    </RoundedBox>
    <RoundedBox args={[0.9, 0.84, 0.65]} radius={0.05} position={[1.55, 0.42, 0.04]} castShadow>
      <meshStandardMaterial color="#d0d8cd" roughness={0.7} metalness={0.12} />
    </RoundedBox>
    <mesh position={[0, 0.96, 0]} castShadow>
      <boxGeometry args={[4.15, 0.04, 0.78]} />
      <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.2} />
    </mesh>
    <mesh position={[0, 0.475, 0.362]}>
      <boxGeometry args={[4.0, 0.9, 0.01]} />
      <meshStandardMaterial color="#315d62" roughness={0.65} metalness={0.1} />
    </mesh>
    <mesh position={[0, 0.72, 0.368]}>
      <boxGeometry args={[3.9, 0.018, 0.008]} />
      <meshBasicMaterial color="#d5e8dc" />
    </mesh>
    <Text position={[0, 0.47, 0.372]} fontSize={0.18} color="#d5e8dc" fontWeight="bold" anchorX="center">
      PHARMVR
    </Text>
    <Text position={[0, 0.18, 0.372]} fontSize={0.07} color="#64748b" anchorX="center" letterSpacing={0.08}>
      VR RECEPTION HUB
    </Text>
  </group>
);

const HeroScreen: React.FC<{
  state: LobbyActionState;
  onPrimaryAction?: () => void;
}> = ({ state, onPrimaryAction }) => {
  const scanRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (scanRef.current) {
      scanRef.current.position.y = -0.55 + ((clock.elapsedTime * 0.3) % 1.1);
    }
  });

  return (
    <group position={[0, 2.0, -2.25]} scale={.72}>
      <RoundedBox args={[4.25, 2.5, 0.1]} radius={0.055} castShadow>
        <meshStandardMaterial color="#030712" roughness={0.22} metalness={0.72} emissive="#082f49" emissiveIntensity={0.08} />
      </RoundedBox>
      <RoundedBox args={[4.02, 2.28, 0.06]} radius={0.045} position={[0, 0, 0.03]}>
        <meshStandardMaterial color="#07111f" roughness={0.42} metalness={0.16} />
      </RoundedBox>
      <mesh position={[0, 0, 0.06]}>
        <planeGeometry args={[3.82, 2.08]} />
        <meshBasicMaterial color="#08111f" />
      </mesh>
      <mesh position={[0, 0.98, 0.068]}>
        <planeGeometry args={[3.48, 0.012]} />
        <meshBasicMaterial color="#67e8f9" transparent opacity={0.7} />
      </mesh>
      <mesh ref={scanRef} position={[0, 0, 0.065]}>
        <planeGeometry args={[3.82, 0.04]} />
        <meshBasicMaterial color="#d5e8dc" transparent opacity={0.07} />
      </mesh>
      <mesh position={[0, 0.66, 0.066]}>
        <planeGeometry args={[3.62, 0.54]} />
        <meshBasicMaterial color="#0f2438" />
      </mesh>
      <Text position={[0, 0.72, 0.075]} fontSize={0.23} color="#d5e8dc" fontWeight="bold" anchorX="center">
        PHARMVR
      </Text>
      <Text position={[0, 0.39, 0.075]} fontSize={0.08} color="#bae6fd" anchorX="center" maxWidth={3.4}>
        Pusat belajar farmasi industri
      </Text>
      <Text position={[0, 0.11, 0.075]} fontSize={0.15} color="#ffffff" anchorX="center" fontWeight="bold">
        Production Path
      </Text>
      <Text position={[0, -0.12, 0.075]} fontSize={0.075} color="#cbd5e1" anchorX="center" maxWidth={3.4}>
        Jelajahi modul sesuai akses akun
      </Text>
      <Text position={[0, -0.37, 0.075]} fontSize={0.092} color="#e0f2fe" anchorX="center" maxWidth={3.45}>
        {state.ctaStatus}
      </Text>
      <group position={[0, -0.76, 0.082]}>
        <UnifiedInteractable id="lobby-production-path-hero" label={state.ctaButton} onSelect={() => onPrimaryAction?.()} dwellMs={3000}>
          <RoundedBox args={[2.92, 0.42, 0.04]} radius={0.045}>
            <meshStandardMaterial
              color={state.isCompleted ? '#0891b2' : '#0ea5e9'}
              emissive={state.isCompleted ? '#06b6d4' : '#38bdf8'}
              emissiveIntensity={0.22}
              roughness={0.32}
            />
          </RoundedBox>
          <Text position={[0, 0.012, 0.028]} fontSize={0.102} color="#03121c" fontWeight="bold" anchorX="center">
            {state.ctaButton}
          </Text>
        </UnifiedInteractable>
      </group>
      <mesh position={[0, -1.45, -0.02]}>
        <boxGeometry args={[0.1, 0.18, 0.1]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, -1.56, -0.02]}>
        <boxGeometry args={[0.9, 0.04, 0.35]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
      </mesh>
    </group>
  );
};

const SecondaryActionButton: React.FC<{
  label: string;
  subtitle: string;
  y: number;
  color: string;
  onSelect: () => void;
}> = ({ label, subtitle, y, color, onSelect }) => (
  <group position={[0, y, 0.04]}>
    <UnifiedInteractable id={`lobby-action-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} label={label} onSelect={onSelect} dwellMs={3000}>
      <RoundedBox args={[2.0, 0.42, 0.028]} radius={0.026}>
        <meshStandardMaterial color="#132238" roughness={0.42} />
      </RoundedBox>
      <mesh position={[-0.85, 0.02, 0.02]}>
        <circleGeometry args={[0.055, 18]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <Text position={[-0.72, 0.06, 0.023]} fontSize={0.088} color="#ffffff" anchorX="left" fontWeight="bold" maxWidth={1.55}>
        {label}
      </Text>
      <Text position={[-0.72, -0.105, 0.023]} fontSize={0.058} color="#cbd5e1" anchorX="left" maxWidth={1.55}>
        {subtitle}
      </Text>
    </UnifiedInteractable>
  </group>
);

const SideActionZone: React.FC<{
  isInstructorMode: boolean;
  onViewReport?: () => void;
  onShowGuide: () => void;
}> = ({ isInstructorMode, onViewReport, onShowGuide }) => {
  const openEducation = () => {
    window.open(`${MAIN_APP_BASE_URL}/#/education`, '_blank', 'noopener,noreferrer');
  };

  return (
    <group position={[-3.45, 1.85, -2.25]} scale={.82}>
      <RoundedBox args={[2.25, 2.1, 0.06]} radius={0.035}>
        <meshStandardMaterial color="#07111f" transparent opacity={0.92} roughness={0.38} metalness={0.16} emissive="#082f49" emissiveIntensity={0.08} />
      </RoundedBox>
      <mesh position={[0, 0.72, 0.042]}>
        <planeGeometry args={[1.88, 0.01]} />
        <meshBasicMaterial color="#d5e8dc" transparent opacity={0.72} />
      </mesh>
      <Text position={[0, 0.86, 0.045]} fontSize={0.095} color="#d5e8dc" fontWeight="bold" anchorX="center">
        QUICK ACTIONS
      </Text>
      {isInstructorMode && (
        <group position={[0, 0.61, 0.045]}>
          <RoundedBox args={[1.68, 0.2, 0.018]} radius={0.02}>
            <meshStandardMaterial color="#115e59" emissive="#0f766e" emissiveIntensity={0.12} roughness={0.45} />
          </RoundedBox>
          <Text position={[0, 0, 0.013]} fontSize={0.054} color="#ccfbf1" fontWeight="bold" anchorX="center">
            INSTRUCTOR MODE ACTIVE
          </Text>
        </group>
      )}
      <SecondaryActionButton
        y={0.28}
        label="Education Center"
        subtitle="Learning modules"
        color="#d5e8dc"
        onSelect={openEducation}
      />
      <SecondaryActionButton
        y={-0.18}
        label="Report & Certificate"
        subtitle="Score + certificate"
        color="#22c55e"
        onSelect={() => onViewReport?.()}
      />
      <SecondaryActionButton
        y={-0.64}
        label="Device Guide"
        subtitle="How it works"
        color="#f59e0b"
        onSelect={onShowGuide}
      />
    </group>
  );
};

const TrainingGuidePanel: React.FC<{ visible: boolean; onClose: () => void }> = ({ visible, onClose }) => {
  if (!visible) return null;

  const steps = ['Login', 'Pre-Test', 'WebXR Simulation', 'Post-Test', 'Unlock next scene', 'Report & Certificate'];

  return (
    <Float speed={1.2} floatIntensity={0.08}>
      <group position={[-3.25, 2.75, -1.25]}>
        <RoundedBox args={[2.35, 1.12, 0.04]} radius={0.03}>
          <meshStandardMaterial color="#0f172a" transparent opacity={0.96} roughness={0.45} />
        </RoundedBox>
        <Text position={[0, 0.39, 0.025]} fontSize={0.085} color="#d5e8dc" fontWeight="bold" anchorX="center">
          HOW IT WORKS
        </Text>
        {steps.map((step, index) => (
          <Text key={step} position={[-1.0, 0.18 - index * 0.145, 0.025]} fontSize={0.062} color="#e2e8f0" anchorX="left">
            {index + 1}. {step}
          </Text>
        ))}
        <group position={[0.88, -0.43, 0.028]}>
          <UnifiedInteractable id="lobby-guide-close" label="Close guide" onSelect={onClose} dwellMs={3000}>
            <RoundedBox args={[0.62, 0.22, 0.018]} radius={0.018}>
              <meshStandardMaterial color="#1e3a5f" roughness={0.45} />
            </RoundedBox>
            <Text position={[0, 0, 0.012]} fontSize={0.058} color="#e0f2fe" fontWeight="bold" anchorX="center">
              CLOSE
            </Text>
          </UnifiedInteractable>
        </group>
      </group>
    </Float>
  );
};

export const LobbyWelcomeArea: React.FC<{
  position?: [number, number, number];
  isInstructorMode?: boolean;
  onPrimaryAction?: () => void;
  onViewReport?: () => void;
}> = ({
  position = [0, 0, 0],
  isInstructorMode = false,
  onPrimaryAction,
  onViewReport,
}) => {
  const scenes = useSceneStore(state => state.backendScenes);
  const setViraChatOpen = useAppStore(state => state.setViraChatOpen);
  const [guideVisible, setGuideVisible] = useState(false);

  const { completedCount, nextSlug } = useMemo(() => {
    const sceneMap = new Map(scenes.map(s => [s.slug, s]));
    const isCompleted = (slug: string) => {
      const s = sceneMap.get(slug);
      const p = s?.user_progress ?? s?.progress;
      return Boolean(p?.completed || p?.latest_status === 'completed');
    };
    const completed = PRODUCTION_PATH_SCENES.filter(slug => isCompleted(slug)).length;
    let next: string | null = null;
    for (const slug of PRODUCTION_PATH_SCENES) {
      if (!isCompleted(slug)) {
        const s = sceneMap.get(slug);
        if (s && !s.is_locked) {
          next = slug;
          break;
        }
      }
    }

    return { completedCount: completed, nextSlug: next };
  }, [scenes]);

  const lobbyState = buildLobbyActionState(
    completedCount,
    PRODUCTION_PATH_SCENES.length,
    nextSlug,
    isInstructorMode
  );

  const handleAskVira = () => {
    setViraChatOpen(true);
    window.dispatchEvent(new CustomEvent('vira-lobby-ready'));
  };

  return (
    <group position={position}>

      <HeroScreen state={lobbyState} onPrimaryAction={onPrimaryAction} />
      <PremiumReceptionDesk />
      <SideActionZone
        isInstructorMode={isInstructorMode}
        onViewReport={onViewReport}
        onShowGuide={() => setGuideVisible(true)}
      />
      <TrainingGuidePanel visible={guideVisible} onClose={() => setGuideVisible(false)} />


    </group>
  );
};
