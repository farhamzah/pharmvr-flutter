import { runtimeConfig } from '../core/config/runtime';
import SceneActivityButton from '../components/shared/learning/SceneActivityButton';
import { isVerifiedCompletion } from '../services/sceneEvidence';
import React, { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { isPresentationPaused, subscribePresentationPause } from '../features/player-resume-r01/presentationPause';
import { useXR } from '@react-three/xr';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, ContactShadows, Environment, Sky } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import CleanroomLabel from '../components/cleanroom/CleanroomLabel';


import TeleportPoint from '../components/navigation/TeleportPoint';
import SceneNavigationPanel from '../components/navigation/SceneNavigationPanel';
import { MobileSceneCompletionOverlay } from '../components/mobile/MobileSceneCompletionOverlay';
import { CoatingArchitecture } from '../components/coating/architecture/CoatingArchitecture';
import { COATING_HOTSPOTS, CoatingKnowledgeHotspots, type CoatingHotspot } from '../components/coating/CoatingKnowledgeHotspots';
import {
  TabletCoatingMachine,
  CoatingSolutionLine,
  SolutionTank,
  StainlessTable,
  ProductionBin,
  PumpStation,
  BmrSopStation
} from '../components/coating/props/CoatingMachines';
import { RoomStatusPanel, LineClearanceChecklist, CoatingFlowPanel, SafetySignage, QualityParameters } from '../components/coating/ui/CoatingPanels';
import { EnvironmentalMonitoringSet } from '../components/common/architecture/EnvironmentalMonitoringSet';
import { useCoatingStore } from '../stores/useCoatingStore';
import { sessionManager } from '../services/SessionManager';
import {
  StandardChecklistPanel,
  StandardExitCheckpointPanel,
  StandardReflectionPanel,
  StandardViraBriefingPanel,
  type ChecklistItem,
  type ExitCheckpointStatus,
} from '../components/shared/learning';
import {
  coatingLayout,
  coatingSceneSlug,
} from '../data/sceneLayouts/coatingLayout';
import { coatingPlayableBounds } from '../data/sceneContracts';

type ReflectionAnswer = 'A' | 'B' | 'C' | 'D';

const COATING_REFLECTION_OPTIONS: { key: ReflectionAnswer; label: string }[] = [
  { key: 'A', label: 'A. Agar coating terlihat lebih cepat selesai tanpa perlu dokumentasi.' },
  { key: 'B', label: 'B. Untuk memastikan lapisan coating merata, mencegah defect seperti sticking/twinning, dan menjaga mutu tablet sebelum proses packaging.' },
  { key: 'C', label: 'C. Agar tablet tidak perlu melalui QC sampling.' },
  { key: 'D', label: 'D. Agar proses coating dapat dilakukan tanpa pengaturan suhu dan udara.' },
];

const COATING_STEP_ORDER = [
  'idle',
  'room_status_check',
  'line_clearance',
  'material_check',
  'preheating',
  'coating_process',
  'drying',
  'qc_sampling',
  'completed',
] as const;

const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/coating/post';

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
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Coating. Route: ${POSTTEST_ROUTE_LABEL}`);
}

async function ensureCoatingSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === coatingSceneSlug) return true;
  return sessionManager.startSession(coatingSceneSlug);
}

type CollisionBox = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

const COATING_ROOM_BOUNDS: CollisionBox = {
  minX: coatingPlayableBounds.minX,
  maxX: coatingPlayableBounds.maxX,
  minZ: coatingPlayableBounds.minZ,
  maxZ: coatingPlayableBounds.maxZ,
};
const COATING_COLLISION_BOXES: CollisionBox[] = [
  { minX: -1.7, maxX: 1.75, minZ: -1.65, maxZ: 1.25 },
  { minX: -2.85, maxX: -2.15, minZ: -1.4, maxZ: -0.55 },
  { minX: -2.05, maxX: -1.35, minZ: -0.95, maxZ: -0.2 },
  { minX: 1.95, maxX: 3.15, minZ: -0.45, maxZ: 0.55 },
  { minX: -2.15, maxX: -1.45, minZ: 1.45, maxZ: 2.25 },
  { minX: 1.45, maxX: 2.15, minZ: 1.45, maxZ: 2.25 },
];

const COATING_SPAWN_POSITION: [number, number, number] = [-3.1, 1.65, 2.65];

const isInsideBox = (x: number, z: number, box: CollisionBox) =>
  x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;

function CoatingCollisionGuard() {
  const lastSafePosition = useRef(new THREE.Vector3(...COATING_SPAWN_POSITION));

  useFrame(({ camera }) => {
    const clampedX = THREE.MathUtils.clamp(camera.position.x, COATING_ROOM_BOUNDS.minX, COATING_ROOM_BOUNDS.maxX);
    const clampedZ = THREE.MathUtils.clamp(camera.position.z, COATING_ROOM_BOUNDS.minZ, COATING_ROOM_BOUNDS.maxZ);
    const hitsObstacle = COATING_COLLISION_BOXES.some((box) => isInsideBox(clampedX, clampedZ, box));

    if (hitsObstacle) {
      camera.position.x = lastSafePosition.current.x;
      camera.position.z = lastSafePosition.current.z;
      return;
    }

    camera.position.x = clampedX;
    camera.position.z = clampedZ;
    lastSafePosition.current.set(clampedX, camera.position.y, clampedZ);
  });

  return null;
}

const CoatingFeedbackUI: React.FC = () => {
  const { message, errorFeedback } = useCoatingStore();

  return (
    <group position={[0, 2.5, -2]} rotation={[0.2, 0, 0]}>
      {/* Instruction Board */}
      <mesh>
        <planeGeometry args={[2.5, 0.4]} />
        <meshStandardMaterial color="#0f172a" transparent opacity={0.8} />
      </mesh>
      <CleanroomLabel
        text={message}
        position={[0, 0, 0.01]}
        fontSize={0.06}
        color="#38bdf8"
        width={2.2}
      />

      {/* Error Feedback */}
      {errorFeedback && (
        <group position={[0, -0.3, 0]}>
          <mesh>
            <planeGeometry args={[2.5, 0.15]} />
            <meshStandardMaterial color="#ef4444" transparent opacity={0.9} />
          </mesh>
          <CleanroomLabel
            text={errorFeedback}
            position={[0, 0, 0.01]}
            fontSize={0.04}
            color="white"
          />
        </group>
      )}
    </group>
  );
};

const CoatingEnvironment: React.FC = () => (
  <group>
    <ambientLight intensity={0.95} />
    <hemisphereLight intensity={0.55} color="#ffffff" groundColor="#64748b" />
    <directionalLight position={[4, 8, 4]} intensity={1.0} castShadow />
    <pointLight position={[0, 3.4, 0]} intensity={0.65} distance={8} decay={1.2} color="#ffffff" />
  </group>
);

function CoatingContent() {
  const navigate = useNavigate();
  const { isPresenting } = useXR();
  const paused = useSyncExternalStore(subscribePresentationPause, isPresentationPaused);
  const {
    step,
    status,
    checklist,
    panRotation,
    sprayActive,
    dryingActive,
    preheatActive,
    qcResults,
    score,
    errorFeedback,
    setStep,
    completeRoomCheck,
    updateChecklist,
    completeLineClearance,
    startAll,
    toggleDrying,
    performQC,
    prepareSolution, loadTablets, tabletsLoaded, coatingRunPerformed, qcPerformed, lineClearanceConfirmed,
    solutionPrepared,
  } = useCoatingStore();
  const mobileCompletionInFlight = useRef(false);
  const mobileCompletionCompleted = useRef(false);
  const [completionStatus, setCompletionStatus] = useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const [briefingCompleted, setBriefingCompleted] = useState(false);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState<ReflectionAnswer | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);
  const [blockedReason, setBlockedReason] = useState('');
  const [visitedHotspots, setVisitedHotspots] = useState<string[]>([]);
  const [showHotspots, setShowHotspots] = useState(true);
  const trackedEvents = useRef(new Set<string>());
  const previousChecklistRef = useRef(checklist);
  const previousStatusRef = useRef(status);
  const previousWarningRef = useRef<string | null>(null);
  const currentStepIndex = COATING_STEP_ORDER.indexOf(step);
  const stepReached = (targetStep: typeof COATING_STEP_ORDER[number]) => (
    currentStepIndex >= COATING_STEP_ORDER.indexOf(targetStep)
  );
  const workflowCompleted = qcPerformed;
  const lineClearanceCompleted = lineClearanceConfirmed;
  const machineCleanedOrCalibrated = checklist.equipmentCleaned || lineClearanceCompleted;
  const tankPumpSprayChecked = solutionPrepared && (sprayActive || stepReached('coating_process'));
  const panRotationChecked = panRotation || stepReached('coating_process') || stepReached('drying');
  const sprayRateChecked = sprayActive || stepReached('coating_process');
  const inletAirChecked = preheatActive || stepReached('preheating') || stepReached('drying');
  const exhaustAirChecked = dryingActive || stepReached('drying') || workflowCompleted;
  const dryingChecked = dryingActive || stepReached('qc_sampling');
  const qcSamplingChecked = workflowCompleted;
  const visualCoatingChecked = qcResults.appearance !== 'Pending' || workflowCompleted;
  const documentationCompleted = workflowCompleted;
  const canFinishScene = briefingCompleted && workflowCompleted && qcSamplingChecked && documentationCompleted && reflectionCompleted;
  const exitCheckpointStatus: ExitCheckpointStatus = completionStatus === 'completing' ? 'saving' : completionStatus;
  const completionReason = !briefingCompleted
    ? 'Selesaikan briefing Vira.'
    : !workflowCompleted
      ? 'Selesaikan workflow Coating.'
      : !qcSamplingChecked || !visualCoatingChecked
        ? 'Selesaikan QC sampling / visual coating check.'
        : !documentationCompleted
          ? 'Lengkapi dokumentasi coating.'
          : 'Jawab reflection question.';
  const checklistItems: ChecklistItem[] = [
    { id: 'briefing', label: 'Briefing Vira', completed: briefingCompleted },
    { id: 'line_clearance', label: 'Line clearance', completed: lineClearanceCompleted },
    { id: 'cleaned_calibrated', label: 'Cleaned/calibrated', completed: machineCleanedOrCalibrated },
    { id: 'solution', label: 'Solution prepared', completed: solutionPrepared },
    { id: 'spray_line', label: 'Tank-pump-spray', completed: tankPumpSprayChecked },
    { id: 'pan_rotation', label: 'Pan rotation', completed: panRotationChecked },
    { id: 'spray_rate', label: 'Spray rate', completed: sprayRateChecked },
    { id: 'air', label: 'Inlet/exhaust air', completed: inletAirChecked && exhaustAirChecked },
    { id: 'drying', label: 'Drying phase', completed: dryingChecked },
    { id: 'qc', label: 'QC/visual coating', completed: qcSamplingChecked && visualCoatingChecked },
    { id: 'documentation', label: 'Documentation', completed: documentationCompleted },
    { id: 'reflection', label: 'Reflection', completed: reflectionCompleted },
  ];
  const totalHotspots = COATING_HOTSPOTS.length;
  const missingHotspots = COATING_HOTSPOTS
    .filter((hotspot) => !visitedHotspots.includes(hotspot.id))
    .map((hotspot) => hotspot.id);
  const hotspotChecklistCompleted = visitedHotspots.length >= 8;
  const nextLineClearanceItem = Object.entries(checklist).find(([, done]) => !done)?.[0] as keyof typeof checklist | undefined;
  const mobileAction = useMemo(() => {
    if (completionStatus === 'success') {
      return {
        label: 'Buka Post-Test Coating',
        description: 'Coating selesai. Lanjutkan post-test untuk membuka Blistering.',
      };
    }
    if (!briefingCompleted) return { label: 'Selesaikan Briefing', description: 'Selesaikan briefing Vira.' };
    if (!stepReached('line_clearance')) return { label: 'Verifikasi Ruangan', description: 'Verifikasi status ruang Coating sebelum line clearance.' };
    if (nextLineClearanceItem) return { label: 'Centang Line Clearance', description: 'Selesaikan checklist line clearance Coating.' };
    if (!lineClearanceCompleted) return { label: 'Submit Line Clearance', description: 'Kunci status line clearance sebelum setup coating.' };
    if (!solutionPrepared) return { label: 'Siapkan Larutan', description: 'Siapkan larutan penyalut pada tangki.' };
    if (!tabletsLoaded) return { label: 'Muat Tablet Inti', description: 'Muat tablet inti ke pan saat mesin berhenti.' };
    if (!coatingRunPerformed || !tankPumpSprayChecked || !panRotationChecked || !sprayRateChecked) {
      return { label: 'Jalankan Coating', description: 'Aktifkan setup coating, pan rotation, spray, dan parameter proses.' };
    }
    if (!dryingChecked) return { label: 'Selesaikan Drying', description: 'Lanjutkan fase drying sebelum QC sampling.' };
    if (!qcSamplingChecked || !visualCoatingChecked) return { label: 'Selesaikan IPC/QC', description: 'Catat QC visual coating dan weight gain.' };
    if (!documentationCompleted) return { label: 'Lengkapi Batch Record', description: 'Lengkapi dokumentasi batch record Coating.' };
    if (!reflectionCompleted) return { label: 'Selesaikan Reflection', description: 'Jawab reflection Coating dengan pilihan benar.' };
    return {
      label: completionStatus === 'completing' ? 'Menyimpan...' : 'Selesaikan Coating',
      description: 'Selesaikan setup coating, parameter proses, IPC/checkpoint, batch record, dan reflection sebelum Post-Test Coating.',
    };
  }, [
    briefingCompleted,
    completionStatus,
    documentationCompleted,
    dryingChecked,
    lineClearanceCompleted,
    nextLineClearanceItem,
    panRotationChecked,
    qcSamplingChecked,
    reflectionCompleted,
    sprayRateChecked,
    tankPumpSprayChecked,
    solutionPrepared, tabletsLoaded, coatingRunPerformed,
    visualCoatingChecked,
    stepReached,
  ]);

  const trackOnce = (id: string, payload: Record<string, unknown>) => {
    if (trackedEvents.current.has(id)) return;
    trackedEvents.current.add(id);
    sessionManager.trackEvent(id, payload);
  };

  const trackStepCompleted = (completedStep: string, metadata: Record<string, unknown> = {}) => {
    trackOnce(`step_completed:${completedStep}`, {
      event_type: 'step_completed',
      scene_slug: coatingSceneSlug,
      step: completedStep,
      workflow_step: step,
      ...metadata,
    });
  };

  const trackChecklistItemCompleted = (itemId: string, source: string) => {
    trackOnce(`checklist_item_completed:${itemId}`, {
      event_type: 'checklist_item_completed',
      scene_slug: coatingSceneSlug,
      checklist_item_id: itemId,
      workflow_step: step,
      source,
    });
  };

  const mappedMachineState = () => {
    if (step === 'completed') return 'COMPLETED';
    if (status === 'WARNING' || errorFeedback) return 'WARNING';
    if (dryingActive && !sprayActive) return 'DRYING';
    if (sprayActive) return 'SPRAYING';
    if (panRotation) return 'PAN_ROTATING';
    if (status === 'READY' || preheatActive || stepReached('material_check')) return 'READY';
    return 'OFF';
  };

  useEffect(() => {
    useCoatingStore.getState().reset();
    ensureCoatingSession().then((hasSession) => {
      if (!hasSession) return;
      trackOnce('scene_loaded', {
        event_type: 'scene_loaded',
        scene_slug: coatingSceneSlug,
        layout_version: coatingLayout.version,
        source: 'coating_scene_mount',
      });
    });
    return () => useCoatingStore.getState().stopAll();
  }, []);

  useEffect(() => {
    if (previousStatusRef.current === status) return;
    previousStatusRef.current = status;
    sessionManager.trackEvent('coating.machine_state_changed', {
      event_type: 'coating.machine_state_changed',
      scene_slug: coatingSceneSlug,
      machine_state: mappedMachineState(),
      raw_status: status,
      workflow_step: step,
    });
  }, [status, step, panRotation, sprayActive, dryingActive, preheatActive, errorFeedback]);

  useEffect(() => {
    Object.entries(checklist).forEach(([itemId, done]) => {
      const previous = previousChecklistRef.current[itemId as keyof typeof checklist];
      if (done && !previous) {
        trackChecklistItemCompleted(`line_clearance_${itemId}`, 'coating_line_clearance_checklist');
      }
    });
    previousChecklistRef.current = checklist;
  }, [checklist, step]);

  useEffect(() => {
    if (lineClearanceCompleted) {
      trackChecklistItemCompleted('line_clearance_completed', 'coating_line_clearance_checklist');
    }
    if (documentationCompleted) {
      trackChecklistItemCompleted('bmr_documentation_completed', 'coating_exit_checkpoint');
    }
  }, [lineClearanceCompleted, documentationCompleted, step]);

  useEffect(() => {
    if (!errorFeedback || previousWarningRef.current === errorFeedback) return;
    previousWarningRef.current = errorFeedback;
    sessionManager.trackEvent('coating.warning_triggered', {
      event_type: 'coating.warning_triggered',
      scene_slug: coatingSceneSlug,
      warning: errorFeedback,
      workflow_step: step,
      machine_state: mappedMachineState(),
    });
  }, [errorFeedback, step, status, panRotation, sprayActive, dryingActive, preheatActive]);

  useEffect(() => {
    trackStepCompleted(step, {
      machine_state: mappedMachineState(),
      status,
    });
    sessionManager.trackEvent('coating.process_action', {
      event_type: 'coating.process_action',
      scene_slug: coatingSceneSlug,
      action: `entered_${step}`,
      workflow_step: step,
      machine_state: mappedMachineState(),
    });
  }, [step]);

  useEffect(() => {
    if (solutionPrepared) {
      trackOnce('coating.process_action:solution_checked', {
        event_type: 'coating.process_action',
        scene_slug: coatingSceneSlug,
        action: 'solution_identity_verified',
        workflow_step: step,
      });
    }
    if (tankPumpSprayChecked) {
      trackOnce('coating.process_action:spray_line_checked', {
        event_type: 'coating.process_action',
        scene_slug: coatingSceneSlug,
        action: 'pump_transfer_line_checked',
        workflow_step: step,
      });
    }
    if (panRotationChecked) {
      trackOnce('coating.machine_state_changed:PAN_ROTATING', {
        event_type: 'coating.machine_state_changed',
        scene_slug: coatingSceneSlug,
        machine_state: 'PAN_ROTATING',
        workflow_step: step,
        pan_rotation: panRotation,
      });
    }
    if (sprayRateChecked) {
      trackOnce('coating.spray_started', {
        event_type: 'coating.spray_started',
        scene_slug: coatingSceneSlug,
        workflow_step: step,
        spray_active: sprayActive,
      });
    }
    if (dryingChecked) {
      trackOnce('coating.drying_checked', {
        event_type: 'coating.drying_checked',
        scene_slug: coatingSceneSlug,
        workflow_step: step,
        drying_active: dryingActive,
        inlet_air_checked: inletAirChecked,
        exhaust_air_checked: exhaustAirChecked,
      });
    }
    if (qcSamplingChecked) {
      trackOnce('coating.ipc_checked', {
        event_type: 'coating.ipc_checked',
        scene_slug: coatingSceneSlug,
        workflow_step: step,
        qc_appearance: qcResults.appearance,
        weight_gain: qcResults.weightGain,
        uniformity: qcResults.uniformity,
      });
      trackChecklistItemCompleted('ipc_visual_inspection_completed', 'coating_quality_parameters_panel');
    }
  }, [solutionPrepared, tankPumpSprayChecked, panRotationChecked, sprayRateChecked, dryingChecked, qcSamplingChecked, step, panRotation, sprayActive, dryingActive, inletAirChecked, exhaustAirChecked, qcResults.appearance, qcResults.weightGain, qcResults.uniformity]);

  useEffect(() => {
    if (!workflowCompleted || reflectionCompleted) return;
    trackOnce('mini_review_opened', {
      event_type: 'mini_review_opened',
      scene_slug: coatingSceneSlug,
      workflow_step: step,
      source: 'coating_reflection_panel',
    });
  }, [workflowCompleted, reflectionCompleted, step]);

  const handleStartCoating = () => {
    setBriefingCompleted(true);
    sessionManager.trackEvent('briefing_viewed', {
      event_type: 'briefing_viewed',
      scene_slug: coatingSceneSlug,
      source: 'coating_vira_briefing',
    });
    sessionManager.trackEvent('vira_briefing_completed', {
      event_type: 'vira_briefing_completed',
      scene_slug: coatingSceneSlug,
    });
    trackStepCompleted('briefing');
  };

  const handleReflectionAnswered = (answer: string, isCorrect: boolean) => {
    const typedAnswer = answer as ReflectionAnswer;
    setReflectionAnswer(typedAnswer);
    sessionManager.trackEvent('mini_review_answered', {
      event_type: 'mini_review_answered',
      scene_slug: coatingSceneSlug,
      answer: typedAnswer,
      is_correct: isCorrect,
      source: 'coating_reflection_panel',
    });

    if (!isCorrect) {
      sessionManager.trackEvent('coating.mini_review_incorrect', {
        event_type: 'coating.mini_review_incorrect',
        scene_slug: coatingSceneSlug,
        answer: typedAnswer,
      });
      sessionManager.trackMistake('coating.mini_review_incorrect', undefined, 5);
      return;
    }

    setReflectionCompleted(true);
    sessionManager.trackEvent('reflection_completed', {
      event_type: 'reflection_completed',
      scene_slug: coatingSceneSlug,
      answer: typedAnswer,
    });
    trackStepCompleted('mini_review');
    trackStepCompleted('reflection');
  };

  const handleOpenHotspot = (hotspot: CoatingHotspot) => {
    if (import.meta.env.DEV) {
      console.info('[Coating Hotspot] clicked', hotspot.id);
    }
    setVisitedHotspots((current) => (
      current.includes(hotspot.id) ? current : [...current, hotspot.id]
    ));
    sessionManager.trackEvent('hotspot_inspected', {
      event_type: 'hotspot_inspected',
      scene_slug: coatingSceneSlug,
      hotspot_id: hotspot.id,
      hotspot_title: hotspot.title,
      category: hotspot.category,
      source: 'coating_layout_hotspot',
    });
    sessionManager.trackEvent(`coating.${hotspot.id}_inspected`, {
      event_type: `coating.${hotspot.id}_inspected`,
      scene_slug: coatingSceneSlug,
      hotspot_id: hotspot.id,
      hotspot_title: hotspot.title,
    });
  };

  const handleCompleteScene = async () => {
    if (completionStatus === 'completing') {
      return;
    }

    if (!canFinishScene) {
      const reason = completionReason;
      setBlockedReason(reason);
      setCompletionStatus('error');
      sessionManager.trackEvent('completion_blocked_reason', {
        event_type: 'completion_blocked_reason',
        scene_slug: coatingSceneSlug,
        reason,
        workflow_step: step,
        workflow_status: status,
        briefing_completed: briefingCompleted,
        workflow_completed: workflowCompleted,
        qc_sampling_checked: qcSamplingChecked,
        documentation_completed: documentationCompleted,
        reflection_completed: reflectionCompleted,
      });
      return;
    }

    setCompletionStatus('completing');

    try {
      await sessionManager.trackEvent('scene_completed', {
        event_type: 'scene_completed',
        scene_slug: coatingSceneSlug,
        layout_version: coatingLayout.version,
        source: 'coating_exit_checkpoint',
        completion_type: 'coating_task_reflection',
      });
      const result = await sessionManager.completeCurrentScene({
        scene_slug: coatingSceneSlug,
        source: 'vrxr',
        completion_type: 'coating_task_reflection',
        briefing_completed: briefingCompleted,
        workflow_step: step,
        workflow_status: status,
        workflow_completed: workflowCompleted,
        line_clearance_completed: lineClearanceCompleted,
        machine_cleaned_or_calibrated: machineCleanedOrCalibrated,
        solution_prepared: solutionPrepared,
        tank_pump_spray_checked: tankPumpSprayChecked,
        pan_rotation_checked: panRotationChecked,
        spray_rate_checked: sprayRateChecked,
        inlet_air_checked: inletAirChecked,
        exhaust_air_checked: exhaustAirChecked,
        drying_checked: dryingChecked,
        qc_sampling_checked: qcSamplingChecked,
        visual_coating_checked: visualCoatingChecked,
        documentation_completed: documentationCompleted,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        visited_hotspots: visitedHotspots,
        total_hotspots: totalHotspots,
        missing_hotspots: missingHotspots,
        hotspot_checklist_completed: hotspotChecklistCompleted,
        coating_step: step,
        coating_status: status,
        pan_rotation: panRotation,
        spray_active: sprayActive,
        drying_active: dryingActive,
        preheat_active: preheatActive,
        qc_appearance: qcResults.appearance,
        weight_gain: qcResults.weightGain,
        qc_uniformity: qcResults.uniformity,
        visual_defects: qcResults.defects,
        score,
      });
      if (!isVerifiedCompletion(result)) throw new Error('Backend has not verified VR completion.');
      setCompletionStatus('success');
      setTimeout(() => navigate('/lobby'), 900);
    } catch (error) {
      console.error('Failed to complete coating scene', error);
      setCompletionStatus('error');
    }
  };

  const handleMobileAction = async () => {
    if (mobileCompletionInFlight.current) return;

    if (mobileCompletionCompleted.current || completionStatus === 'success') {
      openPosttest();
      return;
    }

    mobileCompletionInFlight.current = true;
    try {
      if (!briefingCompleted) {
        handleStartCoating();
        return;
      }
      if (!stepReached('line_clearance')) {
        completeRoomCheck();
        sessionManager.trackEvent('coating_room_status_verified', {
          event_type: 'coating_room_status_verified',
          scene_slug: coatingSceneSlug,
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (nextLineClearanceItem) {
        updateChecklist(nextLineClearanceItem, true);
        sessionManager.trackEvent('coating_line_clearance_item_checked', {
          event_type: 'coating_line_clearance_item_checked',
          scene_slug: coatingSceneSlug,
          checklist_item: nextLineClearanceItem,
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!lineClearanceCompleted) {
        completeLineClearance();
        sessionManager.trackEvent('coating_line_clearance_completed', {
          event_type: 'coating_line_clearance_completed',
          scene_slug: coatingSceneSlug,
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!solutionPrepared) { prepareSolution(); return; }
      if (!tabletsLoaded) { loadTablets(); return; }
      if (!coatingRunPerformed || !tankPumpSprayChecked || !panRotationChecked || !sprayRateChecked) {
        startAll();
        sessionManager.trackEvent('coating_process_guided_started', {
          event_type: 'coating_process_guided_started',
          scene_slug: coatingSceneSlug,
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!dryingChecked) {
        toggleDrying();
        sessionManager.trackEvent('coating_drying_guided_completed', {
          event_type: 'coating_drying_guided_completed',
          scene_slug: coatingSceneSlug,
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!qcSamplingChecked || !visualCoatingChecked) {
        performQC();
        sessionManager.trackEvent('coating_ipc_checkpoint_completed', {
          event_type: 'coating_ipc_checkpoint_completed',
          scene_slug: coatingSceneSlug,
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!documentationCompleted) {
        setStep('completed');
        sessionManager.trackEvent('coating_batch_record_completed', {
          event_type: 'coating_batch_record_completed',
          scene_slug: coatingSceneSlug,
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!reflectionCompleted) {
        handleReflectionAnswered('B', true);
        return;
      }

      setCompletionStatus('completing');
      const hasSession = await ensureCoatingSession();
      if (!hasSession) {
        setCompletionStatus('error');
        setBlockedReason('Session Coating belum siap. Coba buka ulang scene dari Dashboard.');
        return;
      }

      await sessionManager.trackEvent('scene_completed', {
        event_type: 'scene_completed',
        scene_slug: coatingSceneSlug,
        layout_version: coatingLayout.version,
        source: 'coating_mobile_overlay',
        completion_type: 'android_mobile_completion',
      });
      const result = await sessionManager.completeCurrentScene({
        scene_slug: coatingSceneSlug,
        scene_title: 'Coating Room / Ruang Penyalutan Tablet',
        completion_type: 'android_mobile_completion',
        source: 'dom_mobile_completion_overlay',
        total_score: 100,
        briefing_completed: briefingCompleted,
        setup_completed: lineClearanceCompleted && solutionPrepared,
        coating_process_completed: tankPumpSprayChecked && panRotationChecked && sprayRateChecked,
        ipc_checkpoint_completed: qcSamplingChecked && visualCoatingChecked,
        batch_record_completed: documentationCompleted,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        workflow_completed: workflowCompleted,
        workflow_step: step,
        coating_status: status,
        line_clearance_completed: lineClearanceCompleted,
        machine_cleaned_or_calibrated: machineCleanedOrCalibrated,
        solution_prepared: solutionPrepared,
        tank_pump_spray_checked: tankPumpSprayChecked,
        pan_rotation_checked: panRotationChecked,
        spray_rate_checked: sprayRateChecked,
        inlet_air_checked: inletAirChecked,
        exhaust_air_checked: exhaustAirChecked,
        drying_checked: dryingChecked,
        qc_sampling_checked: qcSamplingChecked,
        visual_coating_checked: visualCoatingChecked,
        documentation_completed: documentationCompleted,
        pan_rotation: panRotation,
        spray_active: sprayActive,
        drying_active: dryingActive,
        preheat_active: preheatActive,
        qc_appearance: qcResults.appearance,
        weight_gain: qcResults.weightGain,
        qc_uniformity: qcResults.uniformity,
        visual_defects: qcResults.defects,
        visited_hotspots: visitedHotspots,
        visited_hotspot_count: visitedHotspots.length,
        total_hotspots: totalHotspots,
        mobile_completion_mode: 'guided_shortcut',
        hotspot_completion_source: 'mobile_overlay',
      });

      if (!isVerifiedCompletion(result)) {
        setCompletionStatus('error');
        return;
      }

      mobileCompletionCompleted.current = true;
      setBlockedReason('');
      setCompletionStatus('success');
    } finally {
      mobileCompletionInFlight.current = false;
    }
  };

  return (
    <group>
      {!isPresenting && (
        <OrbitControls
          makeDefault
          enabled={!paused}
          target={[-0.1, 1.26, 0.18]}
          minDistance={2.8}
          maxDistance={16}
          minAzimuthAngle={-1.35}
          maxAzimuthAngle={0.35}
          maxPolarAngle={Math.PI / 2.1}
          enableDamping={false}
          dampingFactor={0}
        />
      )}

      <Suspense fallback={null}>
        <CoatingArchitecture />
        <TabletCoatingMachine />
        <CoatingSolutionLine />
        <CoatingFeedbackUI />

        {/* Support Systems */}
        <SolutionTank position={[-2.5, 0, -1]} />
        <SceneActivityButton id="coating-prepare-solution" label={solutionPrepared ? 'Larutan telah disiapkan' : 'Siapkan larutan penyalut'}
          position={[-2.5, 1.2, -0.3]} onSelect={prepareSolution} />
        <SceneActivityButton id="coating-load-tablets" label={tabletsLoaded ? 'Tablet inti dimuat' : 'Muat tablet inti ke pan'}
          position={[-1.8, 1.2, 2.1]} onSelect={loadTablets} />
        <PumpStation position={[-1.75, 0, -0.55]} />

        <StainlessTable position={[2.5, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
        <BmrSopStation position={[2.55, 0, 1.05]} rotation={[0, -Math.PI / 2, 0]} />

        <ProductionBin position={[-1.8, 0, 1.8]} label="UNCOATED TABLETS" />
        <ProductionBin position={[1.8, 0, 1.8]} label="COATED TABLETS" />

        {/* --- Educational & GMP Elements --- */}
        {/* Entrance Area */}
        <RoomStatusPanel position={[-2.3, 1.8, 3.45]} rotation={[0, Math.PI, 0]} />
        <EnvironmentalMonitoringSet position={[-1.8, 1.6, 3.45]} rotationY={Math.PI} dpValue={15} tempValue={22.4} rhValue={44.8} />

        {/* Back Wall (Information Hub) */}
        <LineClearanceChecklist position={[-2.5, 2.2, -3.45]} rotation={[0, 0, 0]} />
        <CoatingFlowPanel position={[1.5, 2.2, -3.45]} rotation={[0, 0, 0]} />

        {/* Machine Zone (Safety) */}
        <SafetySignage position={[0, 2.5, -3.4]} rotation={[0, 0, 0]} />

        {/* QC Point (Quality) */}
        <QualityParameters position={[3.4, 2.0, 0]} rotation={[0, -Math.PI / 2, 0]} />
        {showHotspots && (
          <CoatingKnowledgeHotspots onOpenHotspot={handleOpenHotspot} labelsEnabled />
        )}

        {!briefingCompleted && (
          <StandardViraBriefingPanel
            title="Vira - Coating"
            body="Pada tahap coating, pastikan line clearance selesai, coating machine bersih dan siap, larutan coating disiapkan, alur tank-pump-spray tersambung, pan speed, spray rate, inlet air, exhaust air, dan drying dikendalikan, lalu lakukan QC sampling sebelum batch record diselesaikan."
            buttonLabel="MULAI COATING"
            onStart={handleStartCoating}
            position={[-0.95, 1.7, 3.42]}
            rotation={[0, Math.PI, 0]}
            variant="standard"
            width={1.62}
            height={0.62}
            fontSize={0.026}
            maxTextWidth={1.4}
            enableGaze
          />
        )}
        <StandardChecklistPanel
          title="COATING"
          items={checklistItems}
          isExpanded={showChecklist}
          onToggleExpanded={() => setShowChecklist((value) => !value)}
          position={[-3.88, 1.24, 0.62]}
          rotation={[0, Math.PI / 2, 0]}
          variant="task"
          width={1.1}
          height={0.9}
          itemMaxWidth={0.92}
          rowGap={0.058}
          actionButtonWidth={0.38}
          collapsedActions={[
            {
              id: 'hotspot-visibility',
              label: showHotspots ? 'HOTSPOT ON' : 'HOTSPOT OFF',
              active: showHotspots,
              onClick: () => setShowHotspots((value) => !value),
            },
          ]}
          expandedActions={[
            {
              id: 'hotspot-visibility',
              label: showHotspots ? 'HIDE HOTSPOT' : 'SHOW HOTSPOT',
              active: showHotspots,
              onClick: () => setShowHotspots((value) => !value),
            },
          ]}
          enableGaze
        />
        {workflowCompleted && !reflectionCompleted && (
          <StandardReflectionPanel
            title="Coating Reflection"
            question="Mengapa pada proses coating parameter seperti pan speed, spray rate, inlet/exhaust air, drying, dan visual coating harus dikendalikan?"
            options={COATING_REFLECTION_OPTIONS}
            correctAnswer="B"
            correctFeedback="Benar. Parameter coating harus dikendalikan agar lapisan merata, defect dapat dicegah, dan mutu tablet tetap terjaga sebelum masuk proses packaging."
            wrongFeedback="Belum tepat. Coating membutuhkan kontrol pan speed, spray rate, udara masuk/keluar, drying, dan visual check agar mutu tablet tetap konsisten."
            onAnswered={handleReflectionAnswered}
            position={[3.88, 1.55, -1.55]}
            rotation={[0, -Math.PI / 2, 0]}
            variant="standard"
            width={1.92}
            height={1.18}
            fontSize={0.032}
            enableGaze
          />
        )}

        <CoatingEnvironment />
      </Suspense>
      <CoatingCollisionGuard />
      <StandardExitCheckpointPanel
        title="EXIT CHECKPOINT"
        statusText={canFinishScene ? 'Siap menyelesaikan Coating' : 'Belum lengkap'}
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
        position={[3.88, 1.04, 2.2]}
        rotation={[0, -Math.PI / 2, 0]}
        variant="compact"
        width={1.16}
        height={0.44}
        fontSize={0.035}
        enableGaze
      />

      <TeleportPoint position={[-3.1, 0, 2.65]} label="ENTRY" size={0.44} facingDirection={Math.PI / 4} />
      <TeleportPoint position={[-2.12, 0, 1.05]} label="PAN" size={0.46} facingDirection={Math.PI / 2} />
      <TeleportPoint position={[-1.88, 0, 1.22]} label="SPRAY" size={0.44} facingDirection={Math.PI / 2} />
      <TeleportPoint position={[-3.22, 0, -0.32]} label="SOLUTION" size={0.44} facingDirection={Math.PI / 2} />
      <TeleportPoint position={[2.72, 0, 1.16]} label="IPC" size={0.44} facingDirection={-Math.PI / 2} />
      <TeleportPoint position={[2.92, 0, 2.72]} label="EXIT" size={0.44} facingDirection={-Math.PI / 2} />

      <SceneNavigationPanel
        currentSceneId="coating"
        position={[4.1, 1.35, -2.2]}
        rotation={[0, -Math.PI / 2, 0]}
        size="mini"
        layout="vertical"
        showBackground={false}
      />

      <MobileSceneCompletionOverlay
        visible
        sceneSlug="coating"
        title="COATING MOBILE"
        description={mobileAction.description}
        currentStepLabel={
          completionStatus === 'success'
            ? 'Coating selesai'
            : canFinishScene
              ? 'Siap complete'
              : completionReason
        }
        primaryLabel={mobileAction.label}
        isSubmitting={completionStatus === 'completing'}
        error={completionStatus === 'error' ? blockedReason || completionReason : undefined}
        onPrimary={handleMobileAction}
        debugInfo={`Step: ${step} | QC: ${qcSamplingChecked ? 'OK' : 'WAIT'} | BMR: ${documentationCompleted ? 'OK' : 'WAIT'} | Reflection: ${reflectionCompleted ? 'OK' : 'WAIT'}`}
      />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.4} scale={15} blur={2.5} far={4.5} frames={1} resolution={256} />
    </group>
  );
}

export default function CoatingRoomScene() {
  return (
    <>
      <color attach="background" args={['#f1f5f9']} />
      <Sky sunPosition={[100, 20, 100]} turbidity={0.1} rayleigh={0.4} />
      <Environment files="/assets/environment/potsdamer_platz_1k.hdr" />
      <PerspectiveCamera makeDefault position={COATING_SPAWN_POSITION} fov={54} />
        <Suspense fallback={null}>
          <CoatingContent />
        </Suspense>
    </>
  );
}
