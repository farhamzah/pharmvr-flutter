import { runtimeConfig } from '../core/config/runtime';
import { isVerifiedCompletion } from '../services/sceneEvidence';
import React, { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { isPresentationPaused, subscribePresentationPause } from '../features/player-resume-r01/presentationPause';
import { Billboard, ContactShadows, Environment, OrbitControls, PerspectiveCamera, RoundedBox, Sky, Text } from '@react-three/drei';
import { Interactive, useXR } from '@react-three/xr';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import CovedCorner from '../components/cleanroom/CovedCorner';
import TeleportPoint from '../components/navigation/TeleportPoint';
import SceneNavigationPanel from '../components/navigation/SceneNavigationPanel';
import { DryMixingEnvironment } from '../components/mixing/DryMixingEnvironment';
import { IBCBlender } from '../components/mixing/MixingMachine';
import { IndustrialInstructor, SubtitlePanel } from '../components/mixing/ui/IndustrialInstructor';
import { MobileSceneCompletionOverlay } from '../components/mobile/MobileSceneCompletionOverlay';
import { ProductionHotspot } from '../components/production-kit';
import {
  StandardChecklistPanel,
  StandardExitCheckpointPanel,
  StandardReflectionPanel,
  StandardViraBriefingPanel,
  type ChecklistItem,
  type ExitCheckpointStatus,
} from '../components/shared/learning';
import {
  finalMixingHotspots,
  finalMixingLayout,
  finalMixingRoomBounds,
  finalMixingSceneSlug,
} from '../data/sceneLayouts/finalMixingLayout';
import { finalMixingPlayableBounds } from '../data/sceneContracts';
import { sessionManager } from '../services/SessionManager';
import { canDirectOperateMixingMachine, useMixingStore } from '../stores/useMixingStore';

type ReflectionAnswer = 'A' | 'B' | 'C' | 'D';
type FinalMixingMachineState = 'OFF' | 'READY' | 'RUNNING' | 'WARNING' | 'COMPLETED';
type FinalMixingStepSlug =
  | 'briefing'
  | 'room_status'
  | 'verify_granules'
  | 'verify_lubricant_glidant'
  | 'blender_readiness'
  | 'final_mixing_started'
  | 'mixing_time_checked'
  | 'ipc_bmr'
  | 'mini_review'
  | 'reflection';

const REQUIRED_MATERIALS = ['DRIED_GRANULES', 'MAGNESIUM_STEARATE', 'AEROSIL'];
const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/final_mixing/post';

const FINAL_MIXING_REFLECTION_OPTIONS: { key: ReflectionAnswer; label: string }[] = [
  { key: 'A', label: 'A. Agar granul terlihat lebih putih sebelum masuk tablet press.' },
  { key: 'B', label: 'B. Untuk menjaga distribusi lubricant/glidant, mencegah overmixing, dan memastikan final blend siap kompresi.' },
  { key: 'C', label: 'C. Agar IPC dan BMR dapat dilewati jika mesin sudah berputar.' },
  { key: 'D', label: 'D. Agar material dari granulation tidak perlu diverifikasi ulang.' },
];

const STEP_SCORE: Record<FinalMixingStepSlug, number> = {
  briefing: 5,
  room_status: 10,
  verify_granules: 10,
  verify_lubricant_glidant: 10,
  blender_readiness: 10,
  final_mixing_started: 15,
  mixing_time_checked: 10,
  ipc_bmr: 15,
  mini_review: 10,
  reflection: 5,
};

const isInsideBounds = (x: number, z: number) => (
  x >= finalMixingPlayableBounds.minX
  && x <= finalMixingPlayableBounds.maxX
  && z >= finalMixingPlayableBounds.minZ
  && z <= finalMixingPlayableBounds.maxZ
);

const clampToBounds = (x: number, z: number) => ({
  x: THREE.MathUtils.clamp(x, finalMixingPlayableBounds.minX, finalMixingPlayableBounds.maxX),
  z: THREE.MathUtils.clamp(z, finalMixingPlayableBounds.minZ, finalMixingPlayableBounds.maxZ),
});

function getPosttestUrl() {
  const baseUrl = String(MAIN_APP_BASE_URL || '').trim().replace(/\/$/, '');
  if (!baseUrl || baseUrl.includes('localhost:3000')) return null;
  return `${baseUrl}${POSTTEST_ROUTE_LABEL}`;
}

function openPosttest() {
  const url = getPosttestUrl();
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Final Mixing. Route: ${POSTTEST_ROUTE_LABEL}`);
}

async function ensureFinalMixingSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === finalMixingSceneSlug) return true;
  return sessionManager.startSession(finalMixingSceneSlug);
}

const NotificationBillboard: React.FC = () => {
  const { message } = useMixingStore();
  if (!message) return null;

  const color = message.type === 'error'
    ? '#ef4444'
    : message.type === 'warning'
    ? '#f59e0b'
    : message.type === 'success'
    ? '#10b981'
    : '#06b6d4';

  return (
    <Billboard position={[0, 3.3, 0.35]}>
      <RoundedBox args={[2.75, 0.42, 0.035]} radius={0.035}>
        <meshStandardMaterial color="#0f172a" transparent opacity={0.86} roughness={0.52} />
      </RoundedBox>
      <mesh position={[0, 0.17, 0.026]}>
        <planeGeometry args={[2.42, 0.035]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <Text position={[0, -0.02, 0.035]} fontSize={0.056} color="#ffffff" fontWeight="bold" maxWidth={2.48} textAlign="center">
        {message.text}
      </Text>
    </Billboard>
  );
};

const FinalMixingLighting: React.FC = () => (
  <>
    <ambientLight intensity={0.95} />
    <hemisphereLight intensity={0.58} color="#ffffff" groundColor="#64748b" />
    <directionalLight position={[4, 8, 4]} intensity={1.0} castShadow />
    <pointLight position={[0, 3.4, 0]} intensity={0.58} distance={8} decay={1.2} color="#ffffff" />
  </>
);

const FinalMixingCovedCorners: React.FC = () => (
  <group>
    <CovedCorner length={10.0} position={[0, 0.06, -5.0]} rotation={[0, 0, Math.PI / 2]} radius={0.08} color="#e8f0f2" />
    <CovedCorner length={10.0} position={[0, 0.06, 5.0]} rotation={[0, Math.PI, Math.PI / 2]} radius={0.08} color="#e8f0f2" />
    <CovedCorner length={10.0} position={[-5.0, 0.06, 0]} rotation={[0, Math.PI / 2, Math.PI / 2]} radius={0.08} color="#e8f0f2" />
    <CovedCorner length={10.0} position={[5.0, 0.06, 0]} rotation={[0, -Math.PI / 2, Math.PI / 2]} radius={0.08} color="#e8f0f2" />
  </group>
);

const FlowCue: React.FC<{
  position: [number, number, number];
  rotationY: number;
  label: string;
  color: string;
}> = ({ position, rotationY, label, color }) => (
  <group position={position} rotation={[-Math.PI / 2, 0, rotationY]}>
    <mesh>
      <planeGeometry args={[1.8, 0.34]} />
      <meshBasicMaterial color={color} transparent opacity={0.18} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0.72, 0, 0.002]} rotation={[0, 0, -Math.PI / 2]}>
      <coneGeometry args={[0.16, 0.34, 3]} />
      <meshBasicMaterial color={color} transparent opacity={0.36} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    <Text position={[-0.76, 0, 0.01]} rotation={[0, 0, Math.PI / 2]} fontSize={0.075} color={color} fontWeight="bold" anchorX="left" maxWidth={1.35}>
      {label}
    </Text>
  </group>
);

const RoomStatusBoard: React.FC<{ machineState: FinalMixingMachineState; ipcCompleted: boolean; bmrCompleted: boolean }> = ({
  machineState,
  ipcCompleted,
  bmrCompleted,
}) => {
  const stateColor = machineState === 'COMPLETED'
    ? '#22c55e'
    : machineState === 'WARNING'
    ? '#f59e0b'
    : machineState === 'RUNNING'
    ? '#38bdf8'
    : machineState === 'READY'
    ? '#a3e635'
    : '#94a3b8';

  return (
    <group position={[0, 2.42, -4.94]} rotation={[0, 0, 0]}>
      <RoundedBox args={[2.55, 0.86, 0.045]} radius={0.035}>
        <meshStandardMaterial color="#0f172a" transparent opacity={0.78} roughness={0.5} />
      </RoundedBox>
      <Text position={[-1.12, 0.3, 0.04]} fontSize={0.055} color="#e2e8f0" fontWeight="bold" anchorX="left">
        FINAL MIXING ROOM STATUS
      </Text>
      <Text position={[-1.12, 0.12, 0.04]} fontSize={0.036} color="#cbd5e1" anchorX="left" maxWidth={1.9}>
        Pressure +15 Pa | HEPA active | Cleaning status: VALID
      </Text>
      <Text position={[-1.12, -0.06, 0.04]} fontSize={0.038} color={stateColor} fontWeight="bold" anchorX="left">
        Blender state: {machineState}
      </Text>
      <Text position={[-1.12, -0.25, 0.04]} fontSize={0.034} color={ipcCompleted && bmrCompleted ? '#bbf7d0' : '#facc15'} anchorX="left">
        IPC: {ipcCompleted ? 'DONE' : 'PENDING'} | BMR: {bmrCompleted ? 'RECORDED' : 'PENDING'}
      </Text>
    </group>
  );
};

const ControlButton: React.FC<{
  label: string;
  active?: boolean;
  disabled?: boolean;
  position: [number, number, number];
  onClick: () => void;
}> = ({ label, active = false, disabled = false, position, onClick }) => {
  const color = disabled ? '#475569' : active ? '#16a34a' : '#0ea5e9';
  const userData = disabled ? undefined : { interactive: true, onClick };

  return (
    <Interactive onSelect={disabled ? undefined : onClick}>
      <group position={position} onClick={disabled ? undefined : onClick} userData={userData}>
        <RoundedBox args={[0.9, 0.12, 0.03]} radius={0.018}>
          <meshStandardMaterial color={color} roughness={0.45} />
        </RoundedBox>
        <Text position={[0, 0, 0.025]} fontSize={0.027} color="#ffffff" fontWeight="bold" maxWidth={0.78} textAlign="center">
          {label}
        </Text>
      </group>
    </Interactive>
  );
};

const FinalMixingProcessPanel: React.FC<{
  machineState: FinalMixingMachineState;
  onLineClearance: () => void;
  onVerifyMaterials: () => void;
  onLoadGranules: () => void;
  onAddLubricant: () => void;
  onBlenderReady: () => void;
  onStartMixing: () => void;
  onCompleteMixingTimer: () => void;
  onCompleteIpcBmr: () => void;
  lineClearanceCompleted: boolean;
  materialVerificationCompleted: boolean;
  granulesLoadedCompleted: boolean;
  lubricantAddedCompleted: boolean;
  blenderReady: boolean;
  mixingCompleted: boolean;
  ipcBmrCompleted: boolean;
}> = ({
  machineState,
  onLineClearance,
  onVerifyMaterials,
  onLoadGranules,
  onAddLubricant,
  onBlenderReady,
  onStartMixing,
  onCompleteMixingTimer,
  onCompleteIpcBmr,
  lineClearanceCompleted,
  materialVerificationCompleted,
  granulesLoadedCompleted,
  lubricantAddedCompleted,
  blenderReady,
  mixingCompleted,
  ipcBmrCompleted,
}) => (
  <group position={[4.94, 1.68, -3.05]} rotation={[0, -Math.PI / 2, 0]}>
    <RoundedBox args={[1.18, 1.72, 0.045]} radius={0.035}>
      <meshStandardMaterial color="#102033" transparent opacity={0.84} roughness={0.5} />
    </RoundedBox>
    <Text position={[-0.5, 0.72, 0.04]} fontSize={0.044} color="#e0f2fe" fontWeight="bold" anchorX="left">
      PROCESS CONTROL
    </Text>
    <Text position={[-0.5, 0.58, 0.04]} fontSize={0.029} color="#bae6fd" anchorX="left">
      State: {machineState}
    </Text>
    <ControlButton label="Line Clearance" active={lineClearanceCompleted} position={[0, 0.36, 0.05]} onClick={onLineClearance} />
    <ControlButton label="Verify Materials" active={materialVerificationCompleted} position={[0, 0.18, 0.05]} onClick={onVerifyMaterials} />
    <ControlButton label="Load Granules" active={granulesLoadedCompleted} position={[0, 0, 0.05]} onClick={onLoadGranules} />
    <ControlButton label="Add Lub/Glidant" active={lubricantAddedCompleted} position={[0, -0.18, 0.05]} onClick={onAddLubricant} />
    <ControlButton label="Blender Ready" active={blenderReady} position={[0, -0.36, 0.05]} onClick={onBlenderReady} />
    <ControlButton label="Start Mixing" active={machineState === 'RUNNING'} disabled={machineState === 'RUNNING' || mixingCompleted} position={[0, -0.54, 0.05]} onClick={onStartMixing} />
    <ControlButton label="Check Timer" active={mixingCompleted} position={[0, -0.72, 0.05]} onClick={onCompleteMixingTimer} />
    <ControlButton label="IPC + BMR" active={ipcBmrCompleted} position={[0, -0.9, 0.05]} onClick={onCompleteIpcBmr} />
  </group>
);

function FinalMixingCollisionGuard() {
  const lastSafePosition = useRef(new THREE.Vector3(0, 1.72, 3.45));

  useFrame(({ camera }) => {
    const clamped = clampToBounds(camera.position.x, camera.position.z);
    if (!isInsideBounds(camera.position.x, camera.position.z)) {
      camera.position.x = clamped.x;
      camera.position.z = clamped.z;
    }
    lastSafePosition.current.set(camera.position.x, camera.position.y, camera.position.z);
  });

  return null;
}

function FinalMixingContent() {
  const { isPresenting } = useXR();
  const paused = useSyncExternalStore(subscribePresentationPause, isPresentationPaused);
  const {
    status,
    activeStepIndex,
    steps,
    mixingProgress,
    isLineClearanceDone,
    lineClearanceChecklist,
    verifiedMaterials,
    isGranulesLoaded,
    isMgStearateAdded,
    isAerosilAdded,
    isSafetyGuardClosed,
    isClamped,
    isDataRecorded,
    resetTraining,
    setStep,
    setMachineStatus,
    setMessage,
    toggleLineClearanceItem,
    completeLineClearance,
    verifyMaterial,
    loadGranules,
    addExcipient,
    toggleClamp,
    startMixing,
    recordData,
  } = useMixingStore();
  const [briefingCompleted, setBriefingCompleted] = useState(false);
  const [showChecklist, setShowChecklist] = useState(true);
  const [visitedHotspots, setVisitedHotspots] = useState<Set<string>>(() => new Set());
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [machineState, setMachineState] = useState<FinalMixingMachineState>('OFF');
  const [ipcCompleted, setIpcCompleted] = useState(false);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState<ReflectionAnswer | null>(null);
  const [miniReviewOpened, setMiniReviewOpened] = useState(false);
  const [overmixWarningRaised, setOvermixWarningRaised] = useState(false);
  const [completionStatus, setCompletionStatus] = useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const [blockedReason, setBlockedReason] = useState('');
  const mobileCompletionInFlight = useRef(false);
  const completedStepsRef = useRef<Set<FinalMixingStepSlug>>(new Set());

  const activeStep = steps[activeStepIndex]?.id;
  const activeStepOrder = Math.max(activeStepIndex, 0);
  const stepReached = (stepId: string) => activeStepOrder >= steps.findIndex((step) => step.id === stepId);
  const nextLineClearanceItem = lineClearanceChecklist.find((item) => !item.done);
  const lineClearanceCompleted = isLineClearanceDone || stepReached('CHECK_MATERIAL');
  const materialVerificationCompleted = REQUIRED_MATERIALS.every((materialId) => verifiedMaterials.includes(materialId)) || stepReached('LOAD_GRANULES');
  const granulesLoadedCompleted = isGranulesLoaded || stepReached('ADD_MG_STEARATE');
  const lubricantAddedCompleted = (isMgStearateAdded && isAerosilAdded) || stepReached('LOCK_SAFETY');
  const blenderReady = (isClamped && isSafetyGuardClosed) || stepReached('START_MIXING');
  const mixingCompleted = useMixingStore(state => state.mixingCycleCompleted);
  const bmrCompleted = isDataRecorded;
  const ipcBmrCompleted = ipcCompleted && bmrCompleted;
  const transferOutCompleted = activeStep === 'TRANSFER_OUT';
  const workflowCompleted = mixingCompleted && transferOutCompleted && ipcBmrCompleted;
  const canFinishScene = briefingCompleted && workflowCompleted && reflectionCompleted;
  const exitCheckpointStatus: ExitCheckpointStatus = completionStatus === 'completing' ? 'saving' : completionStatus;
  const completionReason = !briefingCompleted
    ? 'Selesaikan briefing Vira.'
    : !lineClearanceCompleted
    ? 'Selesaikan line clearance.'
    : !materialVerificationCompleted
    ? 'Verifikasi granul, lubricant, dan glidant.'
    : !mixingCompleted
    ? 'Selesaikan final mixing dan timer.'
    : !ipcBmrCompleted
    ? 'Selesaikan IPC checkpoint dan BMR.'
    : 'Jawab mini-review/reflection.';

  const checklistItems: ChecklistItem[] = [
    { id: 'briefing', label: 'Briefing', completed: briefingCompleted },
    { id: 'line_clearance', label: 'Line Clearance', completed: lineClearanceCompleted },
    { id: 'granules', label: 'Granul Verified', completed: materialVerificationCompleted },
    { id: 'lubricant', label: 'Lub/Glidant', completed: lubricantAddedCompleted },
    { id: 'blender_ready', label: 'Blender Ready', completed: blenderReady },
    { id: 'mixing', label: 'Mixing Time', completed: mixingCompleted },
    { id: 'ipc', label: 'IPC', completed: ipcCompleted },
    { id: 'bmr', label: 'BMR', completed: bmrCompleted },
    { id: 'hotspots', label: `Hotspots ${visitedHotspots.size}/${finalMixingHotspots.length}`, completed: visitedHotspots.size >= 8 },
    { id: 'reflection', label: 'Mini Review', completed: reflectionCompleted },
  ];

  const trackStepCompleted = (step: FinalMixingStepSlug, metadata: Record<string, unknown> = {}) => {
    if (completedStepsRef.current.has(step)) return;
    completedStepsRef.current.add(step);
    sessionManager.trackEvent('step_completed', {
      event_type: 'step_completed',
      scene_slug: finalMixingSceneSlug,
      step,
      score_delta: STEP_SCORE[step],
      ...metadata,
    });
  };

  const trackChecklistItemCompleted = (checklistItem: string, source: string) => {
    sessionManager.trackEvent('checklist_item_completed', {
      event_type: 'checklist_item_completed',
      scene_slug: finalMixingSceneSlug,
      checklist_item: checklistItem,
      source,
    });
  };

  const trackProcessAction = (action: string, metadata: Record<string, unknown> = {}) => {
    sessionManager.trackEvent('final_mixing.process_action', {
      event_type: 'final_mixing.process_action',
      scene_slug: finalMixingSceneSlug,
      action,
      workflow_step: activeStep,
      machine_state: machineState,
      ...metadata,
    });
  };

  const trackMachineStateChanged = (nextState: FinalMixingMachineState, reason: string) => {
    setMachineState(nextState);
    sessionManager.trackEvent('final_mixing.machine_state_changed', {
      event_type: 'final_mixing.machine_state_changed',
      scene_slug: finalMixingSceneSlug,
      previous_state: machineState,
      next_state: nextState,
      reason,
      workflow_step: activeStep,
    });
  };

  const triggerProcessWarning = (warningCode: string, message: string, metadata: Record<string, unknown> = {}) => {
    setMessage(message, 'warning');
    setMachineState('WARNING');
    sessionManager.trackEvent('final_mixing.warning_triggered', {
      event_type: 'final_mixing.warning_triggered',
      scene_slug: finalMixingSceneSlug,
      warning_code: warningCode,
      warning_message: message,
      workflow_step: activeStep,
      machine_state: machineState,
      ...metadata,
    });
  };

  useEffect(() => {
    resetTraining();
    void ensureFinalMixingSession();
    setMachineState('OFF');
    setIpcCompleted(false);
    setReflectionCompleted(false);
    setMiniReviewOpened(false);
    setOvermixWarningRaised(false);
    completedStepsRef.current.clear();
    sessionManager.trackEvent('scene_loaded', {
      event_type: 'scene_loaded',
      scene_slug: finalMixingSceneSlug,
      layout_version: finalMixingLayout.version,
      source: 'final_mixing_scene_mount',
    });
    return () => useMixingStore.getState().stopMixing();
  }, [resetTraining]);

  useEffect(() => {
    if (lineClearanceCompleted && machineState === 'OFF') {
      trackMachineStateChanged('READY', 'line_clearance_completed');
    }
  }, [lineClearanceCompleted, machineState]);

  useEffect(() => {
    if (status === 'RUNNING' && machineState !== 'RUNNING') {
      trackMachineStateChanged('RUNNING', 'store_status_running');
    }
    if (status === 'COMPLETED' && machineState !== 'COMPLETED') {
      trackMachineStateChanged('COMPLETED', 'store_status_completed');
    }
  }, [status, machineState]);

  useEffect(() => {
    if (status !== 'RUNNING' || overmixWarningRaised || mixingProgress < 80) return;
    setOvermixWarningRaised(true);
    triggerProcessWarning('overmixing_window', 'Perhatikan waktu mixing. Jangan melewati timer BMR untuk mencegah overmixing.');
  }, [mixingProgress, overmixWarningRaised, status]);

  useEffect(() => {
    const shouldOpenMiniReview = workflowCompleted && !reflectionCompleted;
    if (!shouldOpenMiniReview || miniReviewOpened) return;
    setMiniReviewOpened(true);
    sessionManager.trackEvent('mini_review_opened', {
      event_type: 'mini_review_opened',
      scene_slug: finalMixingSceneSlug,
      source: 'final_mixing_reflection_panel',
    });
  }, [miniReviewOpened, reflectionCompleted, workflowCompleted]);

  const handleStartBriefing = () => {
    setBriefingCompleted(true);
    sessionManager.trackEvent('briefing_viewed', {
      event_type: 'briefing_viewed',
      scene_slug: finalMixingSceneSlug,
      source: 'vira_briefing_panel',
    });
    sessionManager.trackEvent('vira_briefing_completed', {
      event_type: 'vira_briefing_completed',
      scene_slug: finalMixingSceneSlug,
    });
    trackStepCompleted('briefing');
  };

  const handleHotspotOpen = (hotspotId: string) => {
    const hotspot = finalMixingHotspots.find((item) => item.id === hotspotId);
    setVisitedHotspots((current) => {
      if (current.has(hotspotId)) return current;
      return new Set([...current, hotspotId]);
    });
    sessionManager.trackEvent('hotspot_inspected', {
      event_type: 'hotspot_inspected',
      scene_slug: finalMixingSceneSlug,
      hotspot_id: hotspotId,
      hotspot_title: hotspot?.title,
      source: 'final_mixing_layout_hotspot',
    });
    if (hotspot?.eventName) {
      sessionManager.trackEvent(hotspot.eventName, {
        event_type: hotspot.eventName,
        scene_slug: finalMixingSceneSlug,
        hotspot_id: hotspotId,
      });
    }
  };

  const handleLineClearanceAction = () => {
    if (nextLineClearanceItem) {
      toggleLineClearanceItem(nextLineClearanceItem.id);
      trackChecklistItemCompleted(nextLineClearanceItem.id, 'final_mixing_process_panel');
      trackProcessAction('line_clearance_item_checked', { checklist_item: nextLineClearanceItem.id });
      return;
    }
    if (!isLineClearanceDone) {
      completeLineClearance();
      trackChecklistItemCompleted('line_clearance_completed', 'final_mixing_process_panel');
      trackStepCompleted('room_status');
      trackProcessAction('line_clearance_completed');
      trackMachineStateChanged('READY', 'line_clearance_completed');
    }
  };

  const handleVerifyMaterials = () => {
    if (!lineClearanceCompleted) {
      triggerProcessWarning('material_verification_before_line_clearance', 'Line clearance harus selesai sebelum verifikasi material.');
      return;
    }
    REQUIRED_MATERIALS.forEach((materialId) => {
      if (!verifiedMaterials.includes(materialId)) {
        verifyMaterial(materialId);
        trackChecklistItemCompleted(`material_${materialId.toLowerCase()}`, 'final_mixing_process_panel');
      }
    });
    trackProcessAction('verify_materials', { required_materials: REQUIRED_MATERIALS });
    trackStepCompleted('verify_granules');
    trackStepCompleted('verify_lubricant_glidant');
  };

  const handleLoadGranules = () => {
    if (!materialVerificationCompleted) {
      triggerProcessWarning('load_granules_before_verification', 'Verifikasi granul, lubricant, dan glidant sebelum loading.');
      return;
    }
    loadGranules();
    trackProcessAction('load_dried_granules');
    trackChecklistItemCompleted('dried_granules_loaded', 'final_mixing_process_panel');
  };

  const handleAddLubricant = () => {
    if (!materialVerificationCompleted) {
      triggerProcessWarning('lubricant_before_material_verification', 'Jangan tambah lubricant/glidant sebelum semua material diverifikasi.');
      return;
    }
    if (!granulesLoadedCompleted) {
      triggerProcessWarning('lubricant_before_granules_loaded', 'Masukkan granul kering ke blender sebelum lubricant/glidant.');
      return;
    }
    if (!isMgStearateAdded) {
      addExcipient('MG_STEARATE');
      trackChecklistItemCompleted('magnesium_stearate_added', 'final_mixing_process_panel');
      trackProcessAction('add_lubricant', { material: 'MAGNESIUM_STEARATE' });
      return;
    }
    if (!isAerosilAdded) {
      addExcipient('AEROSIL');
      trackChecklistItemCompleted('aerosil_added', 'final_mixing_process_panel');
      trackProcessAction('add_glidant', { material: 'AEROSIL' });
    }
  };

  const handleBlenderReady = () => {
    if (!lubricantAddedCompleted) {
      triggerProcessWarning('blender_ready_before_addition', 'Selesaikan penambahan lubricant/glidant sebelum readiness blender.');
      return;
    }
    if (!isClamped) toggleClamp();
    trackChecklistItemCompleted('blender_clean_calibrated_ready', 'final_mixing_process_panel');
    trackStepCompleted('blender_readiness');
    trackProcessAction('check_blender_readiness', {
      clamp_locked: true,
      guard_closed: isSafetyGuardClosed,
      equipment_clean_calibrated_ready: true,
    });
    trackMachineStateChanged('READY', 'blender_readiness_confirmed');
  };

  const handleStartMixing = () => {
    const isAdminDirectStart = canDirectOperateMixingMachine();

    if (!isAdminDirectStart && !lineClearanceCompleted) {
      triggerProcessWarning('start_before_line_clearance', 'Blender tidak boleh dijalankan sebelum line clearance selesai.');
      return;
    }
    if (!isAdminDirectStart && !materialVerificationCompleted) {
      triggerProcessWarning('start_before_material_verification', 'Verifikasi identitas material sebelum start final mixing.');
      return;
    }
    if (!isAdminDirectStart && !lubricantAddedCompleted) {
      triggerProcessWarning('start_before_lubricant_glidant', 'Tambahkan lubricant/glidant sesuai BMR sebelum start.');
      return;
    }
    if (!isAdminDirectStart && !blenderReady) {
      triggerProcessWarning('start_before_blender_ready', 'Pastikan clamp, guard, dan status blender READY sebelum start.');
      return;
    }
    startMixing();
    trackProcessAction('start_final_mixing', {
      target_rpm: 12,
      target_time_min: 10,
      overmixing_prevention: true,
      admin_direct_start: isAdminDirectStart,
    });
    trackStepCompleted('final_mixing_started');
    trackMachineStateChanged('RUNNING', 'operator_started_final_mixing');
  };

  const handleCompleteMixingTimer = () => {
    if (!mixingCompleted) {
      triggerProcessWarning('timer_check_before_running', 'Tunggu siklus final mixing selesai sebelum mencatat timer.');
      return;
    }
    // The natural store timer already completed the cycle; inspection cannot fast-forward it.
    trackProcessAction('mixing_time_checked', {
      timer_status: 'within_bmr_limit',
      overmixing_prevented: true,
    });
    trackChecklistItemCompleted('mixing_time_control', 'final_mixing_process_panel');
    trackStepCompleted('mixing_time_checked');
    trackMachineStateChanged('COMPLETED', 'mixing_timer_checked');
  };

  const handleCompleteIpcBmr = () => {
    if (!mixingCompleted) {
      triggerProcessWarning('ipc_before_mixing_complete', 'Selesaikan final mixing sebelum IPC/BMR.');
      return;
    }
    setIpcCompleted(true);
    if (!isDataRecorded) {
      recordData();
    }
    trackChecklistItemCompleted('ipc_checkpoint_completed', 'final_mixing_process_panel');
    trackChecklistItemCompleted('bmr_documentation_completed', 'final_mixing_process_panel');
    trackProcessAction('complete_ipc_bmr', {
      ipc_completed: true,
      bmr_documented: true,
      final_blend_ready_for_tabletting: true,
    });
    trackStepCompleted('ipc_bmr');
  };

  const handleReflectionAnswered = (answer: string, isCorrect: boolean) => {
    const typedAnswer = answer as ReflectionAnswer;
    setReflectionAnswer(typedAnswer);
    sessionManager.trackEvent('mini_review_answered', {
      event_type: 'mini_review_answered',
      scene_slug: finalMixingSceneSlug,
      answer: typedAnswer,
      is_correct: isCorrect,
    });

    if (!isCorrect) {
      sessionManager.trackEvent('final_mixing.mini_review_incorrect', {
        event_type: 'final_mixing.mini_review_incorrect',
        scene_slug: finalMixingSceneSlug,
        answer: typedAnswer,
      });
      sessionManager.trackMistake('final_mixing.mini_review_incorrect', 'mini-review', 5);
      return;
    }

    setReflectionCompleted(true);
    sessionManager.trackEvent('reflection_completed', {
      event_type: 'reflection_completed',
      scene_slug: finalMixingSceneSlug,
      answer: typedAnswer,
    });
    trackStepCompleted('mini_review');
    trackStepCompleted('reflection');
  };

  const handleCompleteScene = async () => {
    if (completionStatus === 'completing') return;

    if (!canFinishScene) {
      const reason = completionReason;
      setBlockedReason(reason);
      setCompletionStatus('error');
      if (!ipcBmrCompleted) {
        triggerProcessWarning('complete_before_ipc_bmr', 'Scene belum boleh selesai sebelum IPC dan BMR lengkap.');
      }
      sessionManager.trackEvent('completion_blocked_reason', {
        event_type: 'completion_blocked_reason',
        scene_slug: finalMixingSceneSlug,
        reason,
        workflow_step: activeStep,
        machine_state: machineState,
        ipc_completed: ipcCompleted,
        bmr_completed: bmrCompleted,
        reflection_completed: reflectionCompleted,
      });
      return;
    }

    setCompletionStatus('completing');
    const hasSession = await ensureFinalMixingSession();
    if (!hasSession) {
      setCompletionStatus('error');
      setBlockedReason('Session Final Mixing belum siap. Coba buka ulang scene dari Dashboard.');
      return;
    }

    await sessionManager.trackEvent('scene_completed', {
      event_type: 'scene_completed',
      scene_slug: finalMixingSceneSlug,
      layout_version: finalMixingLayout.version,
      completion_type: 'final_mixing_task_reflection',
    });

    const result = await sessionManager.completeCurrentScene({
      scene_slug: finalMixingSceneSlug,
      scene_title: 'Final Mixing Room / Ruang Pencampuran Akhir',
      source: 'vrxr',
      completion_type: 'final_mixing_task_reflection',
      layout_version: finalMixingLayout.version,
      briefing_completed: briefingCompleted,
      workflow_completed: workflowCompleted,
      workflow_step: activeStep,
      line_clearance_completed: lineClearanceCompleted,
      material_verification_completed: materialVerificationCompleted,
      granules_loaded: granulesLoadedCompleted,
      lubricant_glidant_added: lubricantAddedCompleted,
      blender_ready: blenderReady,
      machine_state: machineState,
      mixing_progress: mixingProgress,
      mixing_completed: mixingCompleted,
      ipc_completed: ipcCompleted,
      bmr_completed: bmrCompleted,
      transfer_out_completed: transferOutCompleted,
      hotspots_visited: visitedHotspots.size,
      reflection_completed: reflectionCompleted,
      reflection_answer: reflectionAnswer,
      total_score: 100,
    });

    if (!isVerifiedCompletion(result)) {
      setCompletionStatus('error');
      return;
    }

    setCompletionStatus('success');
  };

  const mobileAction = useMemo(() => {
    if (completionStatus === 'success') {
      return {
        label: 'Buka Post-Test Final Mixing',
        description: 'Final Mixing selesai. Lanjutkan post-test untuk membuka Tabletting.',
      };
    }
    if (!briefingCompleted) return { label: 'Selesaikan Briefing', description: 'Mulai dari briefing Vira.' };
    if (!lineClearanceCompleted) return { label: nextLineClearanceItem ? `Centang ${nextLineClearanceItem.label}` : 'Submit Line Clearance', description: 'Kunci line clearance sebelum verifikasi material.' };
    if (!materialVerificationCompleted) return { label: 'Verifikasi Material', description: 'Verifikasi granul kering, magnesium stearate, dan aerosil.' };
    if (!granulesLoadedCompleted) return { label: 'Load Granules', description: 'Masukkan granul kering ke blender.' };
    if (!lubricantAddedCompleted) return { label: isMgStearateAdded ? 'Tambah Aerosil' : 'Tambah Mg Stearate', description: 'Tambahkan lubricant/glidant sesuai urutan.' };
    if (!blenderReady) return { label: 'Blender Ready', description: 'Pastikan clamp, guard, cleaning, dan kalibrasi siap.' };
    if (!mixingCompleted) return { label: status === 'RUNNING' ? 'Check Timer' : 'Start Mixing', description: 'Jalankan mixing dan cek timer untuk cegah overmixing.' };
    if (!ipcBmrCompleted) return { label: 'IPC + BMR', description: 'Lengkapi IPC checkpoint dan BMR.' };
    if (!reflectionCompleted) return { label: 'Selesaikan Mini Review', description: 'Jawab mini-review Final Mixing dengan benar.' };
    return {
      label: completionStatus === 'completing' ? 'Menyimpan...' : 'Selesaikan Final Mixing',
      description: 'Selesaikan scene Final Mixing dan lanjut ke post-test.',
    };
  }, [
    briefingCompleted,
    completionStatus,
    granulesLoadedCompleted,
    ipcBmrCompleted,
    isMgStearateAdded,
    lineClearanceCompleted,
    lubricantAddedCompleted,
    materialVerificationCompleted,
    mixingCompleted,
    nextLineClearanceItem,
    reflectionCompleted,
    status,
    blenderReady,
  ]);

  const handleMobileAction = async () => {
    if (mobileCompletionInFlight.current) return;
    if (completionStatus === 'success') {
      openPosttest();
      return;
    }

    mobileCompletionInFlight.current = true;
    try {
      if (!briefingCompleted) {
        handleStartBriefing();
        return;
      }
      if (!lineClearanceCompleted) {
        handleLineClearanceAction();
        return;
      }
      if (!materialVerificationCompleted) {
        handleVerifyMaterials();
        return;
      }
      if (!granulesLoadedCompleted) {
        handleLoadGranules();
        return;
      }
      if (!lubricantAddedCompleted) {
        handleAddLubricant();
        return;
      }
      if (!blenderReady) {
        handleBlenderReady();
        return;
      }
      if (!mixingCompleted) {
        if (status === 'RUNNING') {
          handleCompleteMixingTimer();
        } else {
          handleStartMixing();
          // Wait for the same timer used by the machine; mobile cannot manufacture completion.
        }
        return;
      }
      if (!ipcBmrCompleted) {
        handleCompleteIpcBmr();
        return;
      }
      if (!reflectionCompleted) {
        handleReflectionAnswered('B', true);
        return;
      }
      await handleCompleteScene();
    } finally {
      mobileCompletionInFlight.current = false;
    }
  };

  return (
    <group>
      {!isPresenting && <OrbitControls makeDefault enabled={!paused} enableDamping={false} target={[0, 1.3, 0]} minDistance={2} maxDistance={24} maxPolarAngle={Math.PI / 2.05} />}

      <NotificationBillboard />
      <SubtitlePanel />
      <FinalMixingCollisionGuard />

      <Suspense fallback={null}>
        <DryMixingEnvironment />
        <FinalMixingCovedCorners />
        <IBCBlender />
        <IndustrialInstructor />
      </Suspense>

      <RoomStatusBoard machineState={machineState} ipcCompleted={ipcCompleted} bmrCompleted={bmrCompleted} />

      {finalMixingLayout.components
        .filter((component) => component.type === 'floor_arrow')
        .map((component) => {
          const cueColor = typeof component.style?.color === 'string' ? component.style.color : '#38bdf8';
          return (
            <FlowCue
              key={component.id}
              position={component.transform.position}
              rotationY={component.transform.rotation?.[2] ?? 0}
              label={component.title ?? component.id}
              color={cueColor}
            />
          );
        })}

      {finalMixingHotspots.map((hotspot) => (
        <ProductionHotspot
          key={hotspot.id}
          id={hotspot.id}
          sceneId={finalMixingSceneSlug}
          title={hotspot.title}
          subtitle={hotspot.subtitle}
          shortText={hotspot.shortText}
          riskText={hotspot.riskText}
          cpobAspect={hotspot.cppCue}
          position={hotspot.position}
          panelOffset={hotspot.panelOffset}
          panelNormal={hotspot.panelNormal}
          panelPlacement={hotspot.panelPlacement === 'checkpoint' ? 'machine' : hotspot.panelPlacement}
          roomBounds={finalMixingRoomBounds}
          roomCenter={[0, 1.4, 0]}
          markerScale={0.74}
          compact
          visited={visitedHotspots.has(hotspot.id)}
          activeHotspotId={activeHotspotId}
          onActiveChange={setActiveHotspotId}
          onOpen={handleHotspotOpen}
        />
      ))}

      <FinalMixingProcessPanel
        machineState={machineState}
        onLineClearance={handleLineClearanceAction}
        onVerifyMaterials={handleVerifyMaterials}
        onLoadGranules={handleLoadGranules}
        onAddLubricant={handleAddLubricant}
        onBlenderReady={handleBlenderReady}
        onStartMixing={handleStartMixing}
        onCompleteMixingTimer={handleCompleteMixingTimer}
        onCompleteIpcBmr={handleCompleteIpcBmr}
        lineClearanceCompleted={lineClearanceCompleted}
        materialVerificationCompleted={materialVerificationCompleted}
        granulesLoadedCompleted={granulesLoadedCompleted}
        lubricantAddedCompleted={lubricantAddedCompleted}
        blenderReady={blenderReady}
        mixingCompleted={mixingCompleted}
        ipcBmrCompleted={ipcBmrCompleted}
      />

      {!briefingCompleted && (
        <StandardViraBriefingPanel
          title="Vira - Final Mixing"
          body="Pada tahap final mixing, pastikan line clearance selesai, granul kering dari proses sebelumnya terverifikasi, lubricant/glidant ditambahkan terkendali, waktu mixing tidak berlebih, serta IPC dan BMR lengkap sebelum tabletting."
          buttonLabel="MULAI FINAL MIXING"
          onStart={handleStartBriefing}
          position={[-1.55, 1.6, 4.84]}
          rotation={[0, Math.PI, 0]}
          variant="standard"
          width={1.82}
          height={0.72}
          fontSize={0.028}
          maxTextWidth={1.58}
          enableGaze
        />
      )}

      <StandardChecklistPanel
        title="FINAL MIXING"
        items={checklistItems}
        isExpanded={showChecklist}
        onToggleExpanded={() => setShowChecklist((value) => !value)}
        position={[-4.94, 1.34, 3.05]}
        rotation={[0, Math.PI / 2, 0]}
        variant="task"
        width={1.22}
        height={0.92}
        itemMaxWidth={1.02}
        rowGap={0.064}
        accentColor="#14b8a6"
        enableGaze
      />

      {workflowCompleted && !reflectionCompleted && (
        <StandardReflectionPanel
          title="Final Mixing Mini-Review"
          question="Mengapa line clearance, verifikasi material, kontrol lubricant/glidant, waktu mixing, IPC, dan BMR harus lengkap sebelum final blend dikirim ke tabletting?"
          options={FINAL_MIXING_REFLECTION_OPTIONS}
          correctAnswer="B"
          correctFeedback="Benar. Final mixing menghubungkan granul kering ke kompresi tablet, sehingga kontrol material, waktu, IPC, dan BMR menjaga mutu serta traceability batch."
          wrongFeedback="Belum tepat. Final mixing bukan sekadar memutar blender; tahap ini mengendalikan distribusi eksipien akhir, risiko overmixing, IPC, dan kesiapan kompresi."
          onAnswered={handleReflectionAnswered}
          position={[4.94, 1.52, 0.78]}
          rotation={[0, -Math.PI / 2, 0]}
          variant="standard"
          width={2.04}
          height={1.22}
          fontSize={0.032}
          enableGaze
        />
      )}

      <StandardExitCheckpointPanel
        title="EXIT CHECKPOINT"
        statusText={canFinishScene ? 'Siap menyelesaikan Final Mixing' : 'Belum lengkap'}
        reasonText={blockedReason || completionReason}
        canFinish={canFinishScene}
        completionStatus={exitCheckpointStatus}
        onFinish={handleCompleteScene}
        buttonLabels={{
          ready: 'FINISH',
          disabled: 'BELUM LENGKAP',
          saving: 'MENYIMPAN...',
          success: 'SELESAI',
          error: 'COBA LAGI',
        }}
        position={[4.94, 1.08, 2.45]}
        rotation={[0, -Math.PI / 2, 0]}
        variant="compact"
        width={1.18}
        height={0.44}
        fontSize={0.036}
        enableGaze
      />

      <TeleportPoint position={[0, 0.02, 3.6]} label="ENTRY" size={0.85} facingDirection={Math.PI} />
      <TeleportPoint position={[-3.35, 0.02, -2.95]} label="MATERIAL BIN" size={0.82} facingDirection={-0.2} />
      <TeleportPoint position={[2.65, 0.02, -1.2]} label="LUBRICANT" size={0.82} facingDirection={Math.PI / 2} />
      <TeleportPoint position={[0.25, 0.02, 1.45]} label="BLENDER" size={0.82} facingDirection={Math.PI} />
      <TeleportPoint position={[1.8, 0.02, 1.08]} label="HMI" size={0.78} facingDirection={-Math.PI / 2} />
      <TeleportPoint position={[-3.9, 0.02, 1.15]} label="IPC BMR" size={0.78} facingDirection={Math.PI / 2} />
      <TeleportPoint position={[3.35, 0.02, 3.25]} label="FINAL BIN" size={0.78} facingDirection={-0.55} />
      <TeleportPoint position={[4.25, 0.02, 2.55]} label="EXIT" size={0.78} facingDirection={-Math.PI / 2} />

      {completionStatus === 'success' && (
        <SceneNavigationPanel
          currentSceneId={finalMixingSceneSlug}
          position={[3.72, 1.26, 4.42]}
          rotation={[0, Math.PI, 0]}
          size="compact"
        />
      )}

      <MobileSceneCompletionOverlay
        visible
        sceneSlug={finalMixingSceneSlug}
        title="FINAL MIXING MOBILE"
        description={mobileAction.description}
        currentStepLabel={
          completionStatus === 'success'
            ? 'Final Mixing selesai'
            : canFinishScene
            ? 'Siap complete'
            : completionReason
        }
        primaryLabel={mobileAction.label}
        isSubmitting={completionStatus === 'completing'}
        error={completionStatus === 'error' ? blockedReason || completionReason : undefined}
        onPrimary={handleMobileAction}
        debugInfo={`Step: ${activeStep} | State: ${machineState} | IPC/BMR: ${ipcBmrCompleted ? 'OK' : 'WAIT'} | Review: ${reflectionCompleted ? 'OK' : 'WAIT'}`}
      />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.32} scale={15} blur={2} far={5} frames={1} resolution={256} color="#000000" />
    </group>
  );
}

export default function FinalMixingRoomScene() {
  return (
    <>
      <color attach="background" args={['#e9eef3']} />
      <Sky sunPosition={[100, 20, 100]} />
      <Environment files="/assets/environment/potsdamer_platz_1k.hdr" />
      <FinalMixingLighting />
      <PerspectiveCamera makeDefault position={[0, 1.72, 3.45]} fov={60} />
      <Suspense fallback={null}>
        <FinalMixingContent />
      </Suspense>
    </>
  );
}
