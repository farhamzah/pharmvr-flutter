import { runtimeConfig } from '../core/config/runtime';
import SceneActivityButton from '../components/shared/learning/SceneActivityButton';
import { isVerifiedCompletion } from '../services/sceneEvidence';
import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';

import { PerspectiveCamera, ContactShadows, Environment, Sky, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useNavigate } from 'react-router-dom';

import TeleportPoint from '../components/navigation/TeleportPoint';
import { BlisteringArchitecture } from '../components/blistering/architecture/BlisteringArchitecture';
import {
  BLISTERING_HOTSPOTS,
  BlisteringKnowledgeHotspots,
  type BlisteringHotspot,
} from '../components/blistering/BlisteringKnowledgeHotspots';
import { MobileSceneCompletionOverlay } from '../components/mobile/MobileSceneCompletionOverlay';
import { BlisterPackingMachine } from '../components/blistering/props/BlisterMachine';
import { 
  BmrStation,
  CoatedTabletBin,
  LineClearanceBoard, 
  IPCTable, 
  PackagingDefectSamples,
  PackagingDefectWallRack,
  QualityCheckBoard,
} from '../components/blistering/props/BlisteringComplianceProps';

import { DisposalZones } from '../components/blistering/props/BlisterSample';
import { useBlisterStore } from '../stores/useBlisterStore';
import { sessionManager } from '../services/SessionManager';
import { blisteringLayout, blisteringSceneSlug } from '../data/sceneLayouts/blisteringLayout';
import { blisteringPlayableBounds } from '../data/sceneContracts';
import {
  StandardChecklistPanel,
  StandardExitCheckpointPanel,
  StandardReflectionPanel,
  StandardViraBriefingPanel,
  type ChecklistItem,
  type ExitCheckpointStatus,
} from '../components/shared/learning';


type CollisionBox = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/blistering/post';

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
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Blistering. Route: ${POSTTEST_ROUTE_LABEL}`);
}

async function ensureBlisteringSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === blisteringSceneSlug) return true;
  return sessionManager.startSession(blisteringSceneSlug);
}

const BLISTER_ROOM_BOUNDS: CollisionBox = {
  minX: blisteringPlayableBounds.minX,
  maxX: blisteringPlayableBounds.maxX,
  minZ: blisteringPlayableBounds.minZ,
  maxZ: blisteringPlayableBounds.maxZ,
};
const BLISTERING_SPAWN_POSITION: [number, number, number] = [0, 1.65, 4.35];
const BLISTERING_SPAWN_ROTATION: [number, number, number] = [0, 0, 0];

const BLISTER_COLLISION_BOXES: CollisionBox[] = [
  { minX: -4.05, maxX: 5.45, minZ: -0.82, maxZ: 0.82 },
  { minX: 5.58, maxX: 6.42, minZ: 0.52, maxZ: 1.5 },
  { minX: 5.35, maxX: 6.42, minZ: -0.38, maxZ: 0.38 },
  { minX: 4.95, maxX: 6.18, minZ: -0.78, maxZ: -0.14 },
  { minX: 5.35, maxX: 6.42, minZ: -1.86, maxZ: -1.28 },
  { minX: -6.45, maxX: -5.45, minZ: -3.15, maxZ: -1.85 },
];

const isInsideBox = (x: number, z: number, box: CollisionBox) =>
  x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;

const BlisterCollisionGuard: React.FC = () => {
  const lastSafePosition = useRef(new THREE.Vector3(...BLISTERING_SPAWN_POSITION));

  useFrame(({ camera }) => {
    const clampedX = THREE.MathUtils.clamp(camera.position.x, BLISTER_ROOM_BOUNDS.minX, BLISTER_ROOM_BOUNDS.maxX);
    const clampedZ = THREE.MathUtils.clamp(camera.position.z, BLISTER_ROOM_BOUNDS.minZ, BLISTER_ROOM_BOUNDS.maxZ);
    const hitsObstacle = (x: number, z: number) => BLISTER_COLLISION_BOXES.some((box) => isInsideBox(x, z, box));

    let nextX = clampedX;
    let nextZ = clampedZ;

    if (hitsObstacle(nextX, nextZ)) {
      const slideOnX = !hitsObstacle(lastSafePosition.current.x, nextZ);
      const slideOnZ = !hitsObstacle(nextX, lastSafePosition.current.z);

      if (slideOnX) {
        nextX = lastSafePosition.current.x;
      } else if (slideOnZ) {
        nextZ = lastSafePosition.current.z;
      } else {
        nextX = lastSafePosition.current.x;
        nextZ = lastSafePosition.current.z;
      }
    }

    camera.position.x = nextX;
    camera.position.z = nextZ;

    if (!hitsObstacle(nextX, nextZ)) {
      lastSafePosition.current.set(nextX, camera.position.y, nextZ);
    }
  });

  return null;
};
const BlisteringEnvironment: React.FC = () => (
  <>
    <Sky sunPosition={[100, 40, 100]} />
    <Environment files="/assets/environment/potsdamer_platz_1k.hdr" />
    <ambientLight intensity={0.95} />
    <hemisphereLight intensity={0.55} color="#ffffff" groundColor="#64748b" />
    <directionalLight position={[4, 8, 4]} intensity={1.0} castShadow />
    <pointLight position={[0, 3.4, 0]} intensity={0.65} distance={8} decay={1.2} color="#ffffff" />
    <ContactShadows 
      position={[0, 0.01, 0]} 
      opacity={0.4} 
      scale={30} 
      blur={2} 
      far={5} 
      frames={1}
      resolution={256}
    />
  </>
);

const BlisteringContent: React.FC = () => {
  const navigate = useNavigate();
  const { phase, status, currentStep, checklist, score, batchNumber, sealingTemp, speed, errors } = useBlisterStore();
  const mobileCompletionInFlight = useRef(false);
  const mobileCompletionCompleted = useRef(false);
  const [completionStatus, setCompletionStatus] = useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const [completionMessage, setCompletionMessage] = useState('');
  const [briefingCompleted, setBriefingCompleted] = useState(false);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState<string | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);
  const [blockedReason, setBlockedReason] = useState('');
  const [visitedHotspots, setVisitedHotspots] = useState<string[]>([]);
  const [showHotspots, setShowHotspots] = useState(true);
  const trackedEvents = useRef<Set<string>>(new Set());
  const previousStatusRef = useRef(status);
  const previousWarningRef = useRef<string | null>(null);

  const lineClearanceCompleted = checklist.lineClearanceDone;
  const pvcFormingFilmChecked = checklist.pvcCodeVerified;
  const aluminiumLiddingFoilChecked = checklist.foilCodeVerified;
  const tabletFeederChecked = checklist.materialVerified || currentStep >= 3 || status === 'RUNNING';
  const formingChecked = currentStep >= 4 || status === 'RUNNING' || phase === 'REFLECTION';
  const tabletFillingChecked = formingChecked;
  const sealingChecked = checklist.tempValidated || status === 'RUNNING' || phase === 'REFLECTION';
  const codingCuttingChecked = checklist.batchValidated || currentStep >= 5 || phase === 'REFLECTION';
  const outputChecked = currentStep >= 5 || phase === 'REFLECTION';
  const rejectChecked = outputChecked;
  const ipcQcChecked = currentStep >= 5 || phase === 'REFLECTION';
  const workflowCompleted = phase === 'REFLECTION' || (currentStep >= 5 && outputChecked && ipcQcChecked);
  const canCompleteScene = briefingCompleted && workflowCompleted && outputChecked && ipcQcChecked && reflectionCompleted;
  const exitCheckpointStatus: ExitCheckpointStatus = completionStatus === 'completing' ? 'saving' : completionStatus;
  const completionReason = !briefingCompleted
    ? 'Selesaikan briefing Vira.'
    : !workflowCompleted
      ? 'Selesaikan workflow Blistering.'
      : !outputChecked || !rejectChecked
        ? 'Periksa output accepted/reject.'
        : !ipcQcChecked
          ? 'Selesaikan IPC/QC blister.'
          : 'Jawab reflection question.';
  const checklistItems: ChecklistItem[] = [
    { id: 'briefing', label: 'Briefing Vira', completed: briefingCompleted },
    { id: 'line_clearance', label: 'Line Clearance', completed: lineClearanceCompleted },
    { id: 'pvc_film', label: 'PVC Film', completed: pvcFormingFilmChecked },
    { id: 'alu_foil', label: 'Alu Foil', completed: aluminiumLiddingFoilChecked },
    { id: 'tablet_feeder', label: 'Tablet Feeder', completed: tabletFeederChecked },
    { id: 'forming', label: 'Forming Pocket', completed: formingChecked },
    { id: 'filling', label: 'Tablet Filling', completed: tabletFillingChecked },
    { id: 'sealing_temp', label: 'Sealing Temp', completed: sealingChecked },
    { id: 'coding_cutting', label: 'Coding/Cutting', completed: codingCuttingChecked },
    { id: 'output_reject', label: 'Output/Reject', completed: outputChecked && rejectChecked },
    { id: 'ipc_qc', label: 'IPC/QC Blister', completed: ipcQcChecked },
    { id: 'reflection', label: 'Reflection', completed: reflectionCompleted },
  ];
  const totalHotspots = BLISTERING_HOTSPOTS.length;
  const missingHotspots = BLISTERING_HOTSPOTS
    .filter((hotspot) => !visitedHotspots.includes(hotspot.id))
    .map((hotspot) => hotspot.id);
  const hotspotChecklistCompleted = visitedHotspots.length >= 8;
  const mobileAction = useMemo(() => {
    if (completionStatus === 'success') {
      return {
        label: 'Buka Post-Test Blistering',
        description: 'Blistering selesai. Lanjutkan post-test untuk membuka Secondary Packing.',
      };
    }
    if (!briefingCompleted) return { label: 'Selesaikan Briefing', description: 'Selesaikan briefing Vira.' };
    if (!lineClearanceCompleted) return { label: 'Selesaikan Line Clearance', description: 'Verifikasi area bersih dan bebas batch sebelumnya.' };
    if (!pvcFormingFilmChecked || !aluminiumLiddingFoilChecked || !tabletFeederChecked) {
      return { label: 'Verifikasi Material', description: 'Verifikasi PVC forming film, aluminium foil, dan tablet feeder.' };
    }
    if (!formingChecked || !tabletFillingChecked) {
      return { label: 'Selesaikan Forming', description: 'Jalankan forming pocket dan tablet feeding.' };
    }
    if (!sealingChecked || !codingCuttingChecked) {
      return { label: 'Selesaikan Sealing/Coding', description: 'Verifikasi sealing temperature, coding, dan cutting.' };
    }
    if (!outputChecked || !rejectChecked || !ipcQcChecked) {
      return { label: 'Selesaikan IPC/Reject', description: 'Periksa output blister, reject handling, dan IPC/QC.' };
    }
    if (!reflectionCompleted) return { label: 'Selesaikan Reflection', description: 'Jawab reflection Blistering dengan pilihan benar.' };
    return {
      label: completionStatus === 'completing' ? 'Menyimpan...' : 'Selesaikan Blistering',
      description: 'Selesaikan setup blistering, forming, sealing, coding, inspection/reject, batch record, dan reflection sebelum Post-Test Blistering.',
    };
  }, [
    aluminiumLiddingFoilChecked,
    briefingCompleted,
    codingCuttingChecked,
    completionStatus,
    formingChecked,
    ipcQcChecked,
    lineClearanceCompleted,
    outputChecked,
    pvcFormingFilmChecked,
    reflectionCompleted,
    rejectChecked,
    sealingChecked,
    tabletFeederChecked,
    tabletFillingChecked,
  ]);

  const trackOnce = (id: string, payload: Record<string, unknown>) => {
    if (trackedEvents.current.has(id)) return;
    trackedEvents.current.add(id);
    sessionManager.trackEvent(id, payload);
  };

  const mappedMachineState = () => {
    const isRunning = status === 'RUNNING';
    if (phase === 'REFLECTION' && workflowCompleted) return 'COMPLETED';
    if (status === 'ERROR' || errors.length > 0) return 'WARNING';
    if (isRunning && currentStep >= 5) return 'CUTTING';
    if (isRunning && sealingChecked) return 'SEALING';
    if (isRunning && tabletFeederChecked) return 'FEEDING';
    if (isRunning || formingChecked) return 'FORMING';
    if (lineClearanceCompleted && pvcFormingFilmChecked && aluminiumLiddingFoilChecked) return 'READY';
    return 'OFF';
  };

  const trackStepCompleted = (completedStep: string, metadata: Record<string, unknown> = {}) => {
    trackOnce(`step_completed:${completedStep}`, {
      event_type: 'step_completed',
      scene_slug: blisteringSceneSlug,
      step: completedStep,
      current_step: currentStep,
      machine_state: mappedMachineState(),
      ...metadata,
    });
  };

  const trackChecklistItemCompleted = (itemId: string, source: string) => {
    trackOnce(`checklist_item_completed:${itemId}`, {
      event_type: 'checklist_item_completed',
      scene_slug: blisteringSceneSlug,
      checklist_item_id: itemId,
      current_step: currentStep,
      source,
    });
  };

  useEffect(() => {
    useBlisterStore.getState().resetEvidence();
    ensureBlisteringSession().then((hasSession) => {
      if (!hasSession) return;
      trackOnce('scene_loaded', {
        event_type: 'scene_loaded',
        scene_slug: blisteringSceneSlug,
        layout_version: blisteringLayout.version,
        source: 'blistering_scene_mount',
      });
    });
  }, []);

  useEffect(() => {
    trackStepCompleted(String(currentStep), {
      phase,
      status,
    });
    sessionManager.trackEvent('blistering.process_action', {
      event_type: 'blistering.process_action',
      scene_slug: blisteringSceneSlug,
      action: `entered_step_${currentStep}`,
      phase,
      machine_state: mappedMachineState(),
    });
  }, [currentStep, phase]);

  useEffect(() => {
    if (previousStatusRef.current === status) return;
    previousStatusRef.current = status;
    sessionManager.trackEvent('blistering.machine_state_changed', {
      event_type: 'blistering.machine_state_changed',
      scene_slug: blisteringSceneSlug,
      machine_state: mappedMachineState(),
      raw_status: status,
      current_step: currentStep,
      phase,
    });
  }, [status, currentStep, phase, errors.length]);

  useEffect(() => {
    const warning = status === 'ERROR'
      ? 'machine_alarm_or_emergency_stop'
      : errors[0] ?? null;
    if (!warning || previousWarningRef.current === warning) return;
    previousWarningRef.current = warning;
    sessionManager.trackEvent('blistering.warning_triggered', {
      event_type: 'blistering.warning_triggered',
      scene_slug: blisteringSceneSlug,
      warning,
      current_step: currentStep,
      machine_state: mappedMachineState(),
    });
  }, [status, errors, currentStep, phase]);

  useEffect(() => {
    if (pvcFormingFilmChecked && aluminiumLiddingFoilChecked) {
      trackChecklistItemCompleted('packaging_material_verified', 'blistering_material_setup');
      trackOnce('blistering.process_action:material_checked', {
        event_type: 'blistering.process_action',
        scene_slug: blisteringSceneSlug,
        action: 'film_and_foil_verified',
        pvc_forming_film_checked: pvcFormingFilmChecked,
        aluminium_lidding_foil_checked: aluminiumLiddingFoilChecked,
      });
    }
    if (formingChecked) trackOnce('blistering.forming_started', { event_type: 'blistering.forming_started', scene_slug: blisteringSceneSlug, current_step: currentStep });
    if (tabletFeederChecked) trackOnce('blistering.feeding_started', { event_type: 'blistering.feeding_started', scene_slug: blisteringSceneSlug, current_step: currentStep });
    if (sealingChecked) trackOnce('blistering.sealing_checked', { event_type: 'blistering.sealing_checked', scene_slug: blisteringSceneSlug, sealing_temperature: sealingTemp });
    if (codingCuttingChecked) trackChecklistItemCompleted('coding_cutting_completed', 'blistering_hmi_or_mobile_overlay');
    if (outputChecked || rejectChecked) trackOnce('blistering.reject_bin_inspected', { event_type: 'blistering.reject_bin_inspected', scene_slug: blisteringSceneSlug, reject_checked: rejectChecked });
    if (ipcQcChecked) {
      trackOnce('blistering.ipc_checked', { event_type: 'blistering.ipc_checked', scene_slug: blisteringSceneSlug, current_step: currentStep });
      trackChecklistItemCompleted('ipc_bmr_completed', 'blistering_ipc_station');
    }
  }, [
    aluminiumLiddingFoilChecked,
    codingCuttingChecked,
    formingChecked,
    ipcQcChecked,
    outputChecked,
    pvcFormingFilmChecked,
    sealingChecked,
    rejectChecked,
    tabletFeederChecked,
    currentStep,
    sealingTemp,
  ]);

  useEffect(() => {
    if (!workflowCompleted || reflectionCompleted) return;
    trackOnce('mini_review_opened', {
      event_type: 'mini_review_opened',
      scene_slug: blisteringSceneSlug,
      current_step: currentStep,
      source: 'blistering_reflection_panel',
    });
  }, [workflowCompleted, reflectionCompleted, currentStep]);

  const handleStartBriefing = () => {
    setBriefingCompleted(true);
    sessionManager.trackEvent('briefing_viewed', {
      event_type: 'briefing_viewed',
      scene_slug: blisteringSceneSlug,
      source: 'blistering_vira_briefing',
    });
    sessionManager.trackEvent('vira_briefing_completed', {
      event_type: 'vira_briefing_completed',
      scene_slug: blisteringSceneSlug,
    });
    trackStepCompleted('briefing');
  };

  const handleReflectionAnswered = (answer: string, isCorrect: boolean) => {
    setReflectionAnswer(answer);
    sessionManager.trackEvent('mini_review_answered', {
      event_type: 'mini_review_answered',
      scene_slug: blisteringSceneSlug,
      answer,
      is_correct: isCorrect,
      source: 'blistering_reflection_panel',
    });

    if (!isCorrect) {
      sessionManager.trackEvent('blistering.mini_review_incorrect', {
        event_type: 'blistering.mini_review_incorrect',
        scene_slug: blisteringSceneSlug,
        answer,
      });
      sessionManager.trackMistake('blistering.mini_review_incorrect', undefined, 5);
      return;
    }

    setReflectionCompleted(true);
    sessionManager.trackEvent('reflection_completed', {
      event_type: 'reflection_completed',
      scene_slug: blisteringSceneSlug,
      answer,
    });
    trackStepCompleted('mini_review');
    trackStepCompleted('reflection');
  };

  const handleOpenHotspot = async (hotspot: BlisteringHotspot) => {
    if (import.meta.env.DEV) {
      console.info('[Blistering Hotspot] clicked', hotspot.id);
    }
    setVisitedHotspots((current) => (
      current.includes(hotspot.id) ? current : [...current, hotspot.id]
    ));
    const hasSession = await ensureBlisteringSession();
    if (!hasSession) return;
    await sessionManager.trackEvent('hotspot_inspected', {
      event_type: 'hotspot_inspected',
      scene_slug: blisteringSceneSlug,
      hotspot_id: hotspot.id,
      hotspot_title: hotspot.title,
      category: hotspot.category,
      source: 'blistering_layout_hotspot',
    });
    await sessionManager.trackEvent(`blistering.${hotspot.id}_inspected`, {
      event_type: `blistering.${hotspot.id}_inspected`,
      scene_slug: blisteringSceneSlug,
      hotspot_id: hotspot.id,
      hotspot_title: hotspot.title,
    });
  };

  const handleCompleteScene = async () => {
    if (completionStatus === 'completing') {
      return;
    }

    if (!canCompleteScene) {
      const reason = completionReason;
      setBlockedReason(reason);
      setCompletionStatus('error');
      sessionManager.trackEvent('completion_blocked_reason', {
        event_type: 'completion_blocked_reason',
        scene_slug: blisteringSceneSlug,
        reason,
        briefing_completed: briefingCompleted,
        workflow_completed: workflowCompleted,
        output_checked: outputChecked,
        reject_checked: rejectChecked,
        ipc_qc_checked: ipcQcChecked,
        reflection_completed: reflectionCompleted,
        phase,
        current_step: currentStep,
      });
      return;
    }

    setCompletionStatus('completing');
    setCompletionMessage('Menyimpan progress blistering...');

    try {
      await sessionManager.trackEvent('scene_completed', {
        event_type: 'scene_completed',
        scene_slug: blisteringSceneSlug,
        layout_version: blisteringLayout.version,
        source: 'blistering_exit_checkpoint',
        completion_type: 'blistering_task_reflection',
      });
      const result = await sessionManager.completeCurrentScene({
        scene_slug: blisteringSceneSlug,
        scene_title: 'Blistering Room / Ruang Pengemasan Primer Blister',
        source: 'vrxr',
        completion_type: 'blistering_task_reflection',
        briefing_completed: briefingCompleted,
        workflow_status: status,
        blister_phase: phase,
        phase,
        current_step: currentStep,
        workflow_completed: workflowCompleted,
        machine_status: status,
        batch_number: batchNumber,
        speed,
        sealing_temperature: sealingTemp,
        line_clearance_completed: lineClearanceCompleted,
        pvc_forming_film_checked: pvcFormingFilmChecked,
        aluminium_lidding_foil_checked: aluminiumLiddingFoilChecked,
        tablet_feeder_checked: tabletFeederChecked,
        forming_checked: formingChecked,
        tablet_filling_checked: tabletFillingChecked,
        sealing_checked: sealingChecked,
        coding_cutting_checked: codingCuttingChecked,
        output_checked: outputChecked,
        reject_checked: rejectChecked,
        ipc_qc_checked: ipcQcChecked,
        batch_validated: checklist.batchValidated,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        visited_hotspots: visitedHotspots,
        total_hotspots: totalHotspots,
        missing_hotspots: missingHotspots,
        hotspot_checklist_completed: hotspotChecklistCompleted,
        score,
        errors,
      });
      if (!isVerifiedCompletion(result)) { throw new Error('Backend has not verified VR completion.'); }
      setCompletionStatus('success');
      setCompletionMessage('Blistering selesai. Progress tersimpan.');
      setTimeout(() => navigate('/lobby'), 900);
    } catch (error) {
      console.error('Failed to complete blistering scene', error);
      setCompletionStatus('error');
      setCompletionMessage('Gagal menyimpan progress. Coba lagi.');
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
        handleStartBriefing();
        return;
      }
      if (!lineClearanceCompleted) {
        useBlisterStore.setState((state) => ({
          checklist: {
            ...state.checklist,
            areaClean: true,
            noPreviousBatch: true,
            lineClearanceDone: true,
          },
          currentStep: Math.max(state.currentStep, 2),
          viraMessage: 'STEP 2: LINE CLEARANCE selesai. Lanjut verifikasi PVC film dan aluminium foil.',
        }));
        sessionManager.trackEvent('blistering_line_clearance_completed', {
          event_type: 'blistering_line_clearance_completed',
          scene_slug: 'blistering',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!pvcFormingFilmChecked || !aluminiumLiddingFoilChecked || !tabletFeederChecked) {
        useBlisterStore.setState((state) => ({
          checklist: {
            ...state.checklist,
            pvcCodeVerified: true,
            foilCodeVerified: true,
            hmiSet: true,
            materialVerified: true,
          },
          currentStep: Math.max(state.currentStep, 3),
          score: Math.max(state.score, 40),
          viraMessage: 'STEP 3: Material dan HMI diverifikasi. Lanjut forming dan feeding.',
        }));
        sessionManager.trackEvent('blistering_material_guided_checked', {
          event_type: 'blistering_material_guided_checked',
          scene_slug: 'blistering',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!formingChecked || !tabletFillingChecked) {
        useBlisterStore.getState().setStatus('RUNNING');
        sessionManager.trackEvent('blistering_forming_guided_completed', {
          event_type: 'blistering_forming_guided_completed',
          scene_slug: 'blistering',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!sealingChecked || !codingCuttingChecked) {
        useBlisterStore.setState((state) => ({
          checklist: {
            ...state.checklist,
            tempValidated: true,
            batchValidated: true,
          },
          currentStep: Math.max(state.currentStep, 5),
          score: Math.max(state.score, 70),
          viraMessage: 'STEP 5: Sealing, coding, dan cutting selesai. Lanjut IPC/QC.',
        }));
        sessionManager.trackEvent('blistering_sealing_coding_guided_completed', {
          event_type: 'blistering_sealing_coding_guided_completed',
          scene_slug: 'blistering',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!outputChecked || !rejectChecked || !ipcQcChecked) {
        useBlisterStore.setState((state) => ({
          phase: 'REFLECTION',
          currentStep: Math.max(state.currentStep, 5),
          score: Math.max(state.score, 90),
          viraMessage: 'IPC/QC blister selesai. Lanjut reflection.',
        }));
        sessionManager.trackEvent('blistering_ipc_reject_guided_completed', {
          event_type: 'blistering_ipc_reject_guided_completed',
          scene_slug: 'blistering',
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
      const hasSession = await ensureBlisteringSession();
      if (!hasSession) {
        setCompletionStatus('error');
        setBlockedReason('Session Blistering belum siap. Coba buka ulang scene dari Dashboard.');
        return;
      }

      await sessionManager.trackEvent('scene_completed', {
        event_type: 'scene_completed',
        scene_slug: blisteringSceneSlug,
        layout_version: blisteringLayout.version,
        source: 'blistering_mobile_overlay',
        completion_type: 'android_mobile_completion',
      });
      const result = await sessionManager.completeCurrentScene({
        scene_slug: blisteringSceneSlug,
        scene_title: 'Blistering',
        completion_type: 'android_mobile_completion',
        source: 'dom_mobile_completion_overlay',
        total_score: 100,
        briefing_completed: briefingCompleted,
        setup_completed: lineClearanceCompleted,
        blister_forming_completed: formingChecked,
        sealing_completed: sealingChecked,
        coding_completed: codingCuttingChecked,
        inspection_completed: ipcQcChecked,
        reject_handling_completed: rejectChecked,
        batch_record_completed: codingCuttingChecked,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        workflow_completed: workflowCompleted,
        workflow_status: status,
        blister_phase: phase,
        current_step: currentStep,
        line_clearance_completed: lineClearanceCompleted,
        pvc_forming_film_checked: pvcFormingFilmChecked,
        aluminium_lidding_foil_checked: aluminiumLiddingFoilChecked,
        tablet_feeder_checked: tabletFeederChecked,
        tablet_filling_checked: tabletFillingChecked,
        sealing_checked: sealingChecked,
        coding_cutting_checked: codingCuttingChecked,
        output_checked: outputChecked,
        reject_checked: rejectChecked,
        ipc_qc_checked: ipcQcChecked,
        batch_number: batchNumber,
        speed,
        sealing_temperature: sealingTemp,
        visited_hotspots: visitedHotspots,
        visited_hotspot_count: visitedHotspots.length,
        total_hotspots: totalHotspots,
        mobile_completion_mode: 'guided_shortcut',
        hotspot_completion_source: 'mobile_overlay',
        completion_summary: {
          briefingCompleted,
          setupCompleted: lineClearanceCompleted,
          blisterFormingCompleted: formingChecked,
          sealingCompleted: sealingChecked,
          codingCompleted: codingCuttingChecked,
          inspectionCompleted: ipcQcChecked,
          rejectHandlingCompleted: rejectChecked,
          batchRecordCompleted: codingCuttingChecked,
          reflectionCompleted,
          mobile_completion_mode: 'guided_shortcut',
        },
      });

      if (!isVerifiedCompletion(result)) {
        setCompletionStatus('error');
        return;
      }

      mobileCompletionCompleted.current = true;
      setBlockedReason('');
      setCompletionStatus('success');
      setCompletionMessage('Blistering selesai. Progress tersimpan.');
    } finally {
      mobileCompletionInFlight.current = false;
    }
  };

  return (
    <group>
      {/* CPOB Architecture Environment */}
      <BlisteringArchitecture />
      
      {/* THE HERO OBJECT: High-Fidelity Blistering Machine */}
      <group position={[0, 0, 0]}>
         <BlisterPackingMachine />
      </group>

      {showHotspots && (
        <BlisteringKnowledgeHotspots onOpenHotspot={handleOpenHotspot} labelsEnabled />
      )}
      
      {!briefingCompleted && (
        <StandardViraBriefingPanel
          title="Vira - Blistering"
          body="Pada tahap blistering, pastikan line clearance selesai, PVC forming film dan aluminium lidding foil sesuai, tablet masuk ke pocket blister dengan benar, sealing temperature terkendali, coding dan cutting sesuai, serta accepted dan reject blister dipisahkan sebelum batch record diselesaikan."
          buttonLabel="MULAI BLISTERING"
          onStart={handleStartBriefing}
          position={[6.82, 1.95, 3.0]}
          rotation={[0, -Math.PI / 2, 0]}
          variant="compact"
          width={1.36}
          height={0.48}
          fontSize={0.026}
          maxTextWidth={1.16}
        />
      )}
      
      {/* GMP Compliance Props - Pushed to Perimeter for Clear Working Space */}
      <LineClearanceBoard position={[0, 1.8, 4.95]} rotation={[0, Math.PI, 0]} />
      <CoatedTabletBin position={[-1.15, 0, 2.42]} rotation={[0, Math.PI, 0]} />
      <IPCTable position={[6.06, 0, 0.78]} rotation={[0, -Math.PI / 2, 0]} />
      <BmrStation position={[6.06, 0, -1.58]} rotation={[0, -Math.PI / 2, 0]} />
      <SceneActivityButton id="blister-record" label="Catat aktivitas pengemasan di BMR"
        position={[5.78, 1.35, -1.58]} rotation={[0, -Math.PI / 2, 0]}
        onSelect={() => useBlisterStore.getState().submitPackagingRecord()} />
      <PackagingDefectSamples position={[5.5, 0.02, -0.42]} rotation={[0, 0, 0]} />
      <PackagingDefectWallRack position={[6.82, 1.36, 0.62]} rotation={[0, -Math.PI / 2, 0]} />
      <QualityCheckBoard position={[6.82, 1.86, -0.72]} rotation={[0, -Math.PI / 2, 0]} />
      
      {/* Compact training panel kept on the wall so it does not compete with the line. */}
      <StandardChecklistPanel
        title="BLISTER CHECKLIST"
        items={checklistItems}
        isExpanded={showChecklist}
        onToggleExpanded={() => setShowChecklist((value) => !value)}
        position={[-6.82, 1.55, 1.75]}
        rotation={[0, Math.PI / 2, 0]}
        variant="task"
        collapsedHeaderText={`BLISTER ${checklistItems.filter((item) => item.completed).length}/${checklistItems.length}`}
        expandedHeaderText={`Checklist Blistering: ${checklistItems.filter((item) => item.completed).length}/${checklistItems.length}`}
        columns={2}
        actionButtonWidth={0.42}
        itemMaxWidth={0.28}
        width={1.28}
        height={0.88}
        fontSize={0.021}
        rowGap={0.065}
        columnGap={0.53}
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
      
      <DisposalZones />
      
      {/* Finalization Target */}
      <group position={[6.46, 1.12, -0.62]} rotation={[0, -Math.PI / 2, 0]} onClick={() => useBlisterStore.setState({ phase: 'REFLECTION' })}>
         <mesh castShadow><boxGeometry args={[0.72, 0.18, 0.035]} /><meshStandardMaterial color="#15803d" metalness={0.26} roughness={0.46} /></mesh>
         <Text position={[0, 0.025, 0.025]} fontSize={0.032} color="white" fontWeight="bold">IPC COMPLETE</Text>
         <Text position={[0, -0.045, 0.025]} fontSize={0.018} color="#dcfce7">tap after QC</Text>
      </group>

      {workflowCompleted && !reflectionCompleted && (
        <StandardReflectionPanel
          title="Blistering Reflection"
          question="Mengapa pada proses blistering perlu mengendalikan PVC forming film, aluminium foil, tablet feeding, sealing temperature, coding, cutting, dan reject blister?"
          options={[
            { key: 'A', label: 'A. Agar blister terlihat penuh tanpa perlu pemeriksaan mutu.' },
            { key: 'B', label: 'B. Untuk memastikan tablet terlindungi, identitas batch benar, sealing rapat, dan produk reject tidak lanjut ke secondary packing.' },
            { key: 'C', label: 'C. Agar proses blistering dapat menggantikan seluruh pengujian QC.' },
            { key: 'D', label: 'D. Agar tablet bisa langsung dikirim tanpa batch record.' },
          ]}
          correctAnswer="B"
          correctFeedback="Benar. Blistering adalah pengemasan primer yang melindungi tablet, menjaga identitas batch, memastikan sealing rapat, dan memisahkan produk reject sebelum masuk secondary packing."
          wrongFeedback="Belum tepat. Proses blistering harus dikendalikan karena berkaitan dengan perlindungan produk, identitas batch, integritas sealing, coding, cutting, dan pemisahan reject sesuai prinsip CPOB."
          onAnswered={handleReflectionAnswered}
          position={[6.82, 1.8, -2.2]}
          rotation={[0, -Math.PI / 2, 0]}
          variant="compact"
          width={1.45}
          height={1.18}
          fontSize={0.026}
        />
      )}

      <StandardExitCheckpointPanel
        title="EXIT CHECKPOINT"
        statusText="Siap menyelesaikan Blistering"
        reasonText={blockedReason || completionReason}
        canFinish={canCompleteScene}
        completionStatus={exitCheckpointStatus}
        onFinish={handleCompleteScene}
        buttonLabels={{
          ready: 'FINISH',
          disabled: 'BELUM LENGKAP',
          saving: 'MENYIMPAN...',
          success: 'SELESAI',
          error: 'COBA LAGI',
        }}
        position={[2.75, 1.34, 4.82]}
        rotation={[0, Math.PI, 0]}
        variant="compact"
        width={1.24}
        height={0.48}
        fontSize={0.032}
      />

      {completionMessage && (
        <Text position={[2.75, 0.98, 4.86]} rotation={[0, Math.PI, 0]} fontSize={0.04} color={completionStatus === 'error' ? '#fecaca' : '#bfdbfe'} maxWidth={1.2} textAlign="center">
          {completionMessage}
        </Text>
      )}

      <MobileSceneCompletionOverlay
        visible
        sceneSlug="blistering"
        title="BLISTERING MOBILE"
        description={mobileAction.description}
        currentStepLabel={
          completionStatus === 'success'
            ? 'Blistering selesai'
            : canCompleteScene
              ? 'Siap complete'
              : completionReason
        }
        primaryLabel={mobileAction.label}
        isSubmitting={completionStatus === 'completing'}
        error={completionStatus === 'error' ? blockedReason || completionReason : undefined}
        onPrimary={handleMobileAction}
        debugInfo={`Step: ${currentStep} | IPC: ${ipcQcChecked ? 'OK' : 'WAIT'} | Reject: ${rejectChecked ? 'OK' : 'WAIT'} | Reflection: ${reflectionCompleted ? 'OK' : 'WAIT'}`}
      />

      {/* Subtle operator route markers. */}
      <TeleportPoint position={[0, 0, 4.35]} label="ENTRY" size={0.46} />
      <TeleportPoint position={[-2.15, 0, 1.58]} label="FORMING" size={0.46} />
      <TeleportPoint position={[0.05, 0, 1.68]} label="FEEDING" size={0.46} />
      <TeleportPoint position={[2.78, 0, 1.58]} label="SEALING" size={0.46} />
      <TeleportPoint position={[5.82, 0, 0.16]} label="IPC" size={0.46} />
      <TeleportPoint position={[5.95, 0, 4.15]} label="EXIT" size={0.46} />
    </group>
  );
};

const BlisteringRoomScene: React.FC = () => {
  return (
    <>
      <color attach="background" args={['#f8fafc']} />
      <PerspectiveCamera
        makeDefault
        position={BLISTERING_SPAWN_POSITION}
        rotation={BLISTERING_SPAWN_ROTATION}
        fov={54}
      />
      <Suspense fallback={null}>
        <BlisteringEnvironment />
          <BlisteringContent />
      </Suspense>
      <BlisterCollisionGuard />
    </>
  );
};

export default BlisteringRoomScene;
