import { runtimeConfig } from '../core/config/runtime';
import { isVerifiedCompletion, recordSceneSteps } from '../services/sceneEvidence';
import React, { Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { isPresentationPaused, subscribePresentationPause } from '../features/player-resume-r01/presentationPause';
import { Interactive } from '@react-three/xr';
import { useXR } from '@react-three/xr';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Text, Environment } from '@react-three/drei';
import { WeighingSky as Sky } from '../components/weighing/rendering/WeighingSky';
import * as THREE from 'three';


import TeleportPoint from '../components/navigation/TeleportPoint';
import { useWeighingStore } from '../stores/useWeighingStore';
import { WeighingArchitecture } from '../components/weighing/architecture/WeighingArchitecture';
import { WeighingTable, PrecisionScale, MaterialStaging, WeighingTools } from '../components/weighing/props/WeighingProps';
import { ViraGuide, BatchRecordMonitor, EducationPanel, WeighingMessagePanel, WeighingDebugPanel } from '../components/weighing/ui/WeighingUI';
import { HandTrackingManager } from '../components/weighing/HandTrackingManager';
import { sessionManager } from '../services/SessionManager';
import WeighingViraBriefingPanel from '../components/weighing/WeighingViraBriefingPanel';
import WeighingChecklistPanel from '../components/weighing/WeighingChecklistPanel';
import WeighingReflectionPanel from '../components/weighing/WeighingReflectionPanel';
import StandardExitCheckpointPanel, { type ExitCheckpointStatus } from '../components/shared/learning/StandardExitCheckpointPanel';
import { MobileSceneCompletionOverlay } from '../components/mobile/MobileSceneCompletionOverlay';
import { onSceneStarted } from '../learning/scene-flow/sceneFlowService';
import { MATERIALS } from '../stores/useWeighingStore';

type ReflectionAnswer = 'A' | 'B' | 'C' | 'D';

type CollisionBox = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

const ROOM_BOUNDS: CollisionBox = { minX: -2.55, maxX: 2.55, minZ: -2.12, maxZ: 2.12 };
const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/weighing/post';
const WEIGHING_COLLISION_BOXES: CollisionBox[] = [
  { minX: -1.08, maxX: 1.08, minZ: -0.68, maxZ: 0.66 },
  { minX: -2.75, maxX: -1.55, minZ: -1.05, maxZ: 1.08 },
  { minX: 2.15, maxX: 2.55, minZ: -0.95, maxZ: 1.42 },
];

const isInsideBox = (x: number, z: number, box: CollisionBox) =>
  x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;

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
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Weighing. Route: ${POSTTEST_ROUTE_LABEL}`);
}

async function ensureWeighingSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === 'weighing') return true;
  return sessionManager.startSession('weighing');
}

function WeighingCollisionGuard() {
  const lastSafePosition = useRef(new THREE.Vector3(0, 1.65, 2.05));

  useFrame(({ camera }) => {
    const clampedX = THREE.MathUtils.clamp(camera.position.x, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX);
    const clampedZ = THREE.MathUtils.clamp(camera.position.z, ROOM_BOUNDS.minZ, ROOM_BOUNDS.maxZ);
    const hitsObstacle = WEIGHING_COLLISION_BOXES.some((box) => isInsideBox(clampedX, clampedZ, box));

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

function SceneContent() {
  const {
    selectedMaterial,
    isPoweredOn,
    weighBoatPlaced,
    isTared,
    weighingStatus,
    currentWeight,
    targetWeight,
    tolerance,
    batchRecordSubmitted,
    selectMaterial,
    grabObject,
    placeWeighBoat,
    togglePower,
    tareScale,
    loadScoop,
    addMaterial,
    submitRecord,
    reset,
  } = useWeighingStore();
  const { isPresenting } = useXR();
  const paused = useSyncExternalStore(subscribePresentationPause, isPresentationPaused);
  const [completionStatus, setCompletionStatus] = useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const [briefingCompleted, setBriefingCompleted] = useState(false);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState<ReflectionAnswer | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);
  const [blockedReason, setBlockedReason] = useState('');
  const trackedEventsRef = useRef<Set<string>>(new Set());
  const mobileCompletionInFlight = useRef(false);

  const materialIdentityChecked = selectedMaterial?.id === 'pcm';
  const weighingCompleted = weighingStatus === 'PASS';
  const canFinishScene = briefingCompleted && materialIdentityChecked && weighingCompleted && batchRecordSubmitted && reflectionCompleted;
  const exitCheckpointStatus: ExitCheckpointStatus = completionStatus === 'completing' ? 'saving' : completionStatus;
  const completionReason = !briefingCompleted
    ? 'Selesaikan briefing Vira.'
    : !materialIdentityChecked
      ? 'Verifikasi material Paracetamol QA Approved.'
      : !weighingCompleted
        ? 'Selesaikan penimbangan dalam toleransi.'
    : !batchRecordSubmitted
      ? 'Submit batch record terlebih dahulu.'
      : 'Jawab reflection question.';

  useEffect(() => {
    onSceneStarted('weighing');
    reset();
  }, [reset]);

  const trackOnce = (key: string, eventType: string, payload: Record<string, any> = {}) => {
    if (trackedEventsRef.current.has(key)) return;
    trackedEventsRef.current.add(key);
    sessionManager.trackEvent(eventType, {
      event_type: eventType,
      scene_slug: 'weighing',
      ...payload,
    });
  };

  useEffect(() => {
    if (selectedMaterial) {
      if (selectedMaterial.id === 'pcm') recordSceneSteps('weighing', ['select_material']);
      trackOnce('material_selected', 'material_selected', {
        material_id: selectedMaterial.id,
        material_name: selectedMaterial.name,
        material_code: selectedMaterial.code,
        material_status: selectedMaterial.status,
      });
    }
  }, [selectedMaterial]);

  useEffect(() => {
    if (isPoweredOn) trackOnce('scale_powered_on', 'scale_powered_on');
  }, [isPoweredOn]);

  useEffect(() => {
    if (isTared) { recordSceneSteps('weighing', ['tare_scale']); trackOnce('tare_completed', 'tare_completed'); }
  }, [isTared]);

  useEffect(() => {
    if (weighingStatus === 'PASS') {
      recordSceneSteps('weighing', ['weigh_material']);
      trackOnce('weight_pass', 'weight_pass', {
        current_weight: currentWeight,
        target_weight: targetWeight,
        tolerance,
      });
    }
  }, [weighingStatus, currentWeight, targetWeight, tolerance]);

  useEffect(() => {
    if (batchRecordSubmitted) {
      recordSceneSteps('weighing', ['submit_record']);
      trackOnce('batch_record_submitted', 'batch_record_submitted', {
        material_id: selectedMaterial?.id,
        current_weight: currentWeight,
        target_weight: targetWeight,
        tolerance,
      });
    }
  }, [batchRecordSubmitted, selectedMaterial, currentWeight, targetWeight, tolerance]);

  const handleStartWeighing = () => {
    setBriefingCompleted(true);
    sessionManager.trackEvent('vira_briefing_completed', {
      event_type: 'vira_briefing_completed',
      scene_slug: 'weighing',
    });
  };

  const handleReflectionAnswered = (answer: ReflectionAnswer, isCorrect: boolean) => {
    setReflectionAnswer(answer);
    sessionManager.trackEvent('reflection_answered', {
      event_type: 'reflection_answered',
      scene_slug: 'weighing',
      answer,
      is_correct: isCorrect,
    });

    if (!isCorrect) return;

    setReflectionCompleted(true);
    sessionManager.trackEvent('reflection_completed', {
      event_type: 'reflection_completed',
      scene_slug: 'weighing',
      answer,
    });
  };

  const handleCompleteScene = async () => {
    if (completionStatus === 'completing') return;
    if (completionStatus === 'success') {
      openPosttest();
      return;
    }
    if (!canFinishScene) {
      const reason = completionReason;
      setBlockedReason(reason);
      setCompletionStatus('error');
      sessionManager.trackEvent('completion_blocked_reason', {
        event_type: 'completion_blocked_reason',
        scene_slug: 'weighing',
        reason,
      });
      return;
    }

    setCompletionStatus('completing');
    const hasSession = await ensureWeighingSession();
    if (!hasSession) {
      setCompletionStatus('error');
      return;
    }
    const result = await sessionManager.completeCurrentScene({
      scene_slug: 'weighing',
      source: 'vrxr',
      completion_type: 'weighing_task_reflection',
      briefing_completed: briefingCompleted,
      material_selected: selectedMaterial ? {
        id: selectedMaterial.id,
        name: selectedMaterial.name,
        code: selectedMaterial.code,
        status: selectedMaterial.status,
      } : null,
      scale_powered_on: isPoweredOn,
      tare_completed: isTared,
      weighing_status: weighingStatus,
      current_weight: currentWeight,
      target_weight: targetWeight,
      tolerance,
      batch_record_submitted: batchRecordSubmitted,
      reflection_completed: reflectionCompleted,
      reflection_answer: reflectionAnswer,
    });

    if (!isVerifiedCompletion(result)) {
      setCompletionStatus('error');
      return;
    }

    setCompletionStatus('success');
  };

  const mobileAction = React.useMemo(() => {
    if (!briefingCompleted) {
      return {
        label: 'Selesaikan Briefing',
        description: 'Mulai verifikasi material dan alur penimbangan bersama Vira.',
      };
    }
    if (!materialIdentityChecked) {
      return {
        label: 'Verifikasi Material',
        description: 'Pilih Paracetamol QA Approved sesuai batch record.',
      };
    }
    if (!isPoweredOn) {
      return {
        label: 'Nyalakan Timbangan',
        description: 'Pastikan timbangan siap dan terkalibrasi sebelum tare.',
      };
    }
    if (!weighBoatPlaced) {
      return {
        label: 'Tempatkan Weigh Boat',
        description: 'Letakkan wadah timbang sebelum tare.',
      };
    }
    if (!isTared) {
      return {
        label: 'Tare Timbangan',
        description: 'Nolkan timbangan setelah wadah ditempatkan.',
      };
    }
    if (!weighingCompleted) {
      return {
        label: 'Timbang 2.000 g',
        description: 'Gunakan shortcut QA mobile untuk mencapai berat dalam toleransi.',
      };
    }
    if (!batchRecordSubmitted) {
      return {
        label: 'Submit Batch Record',
        description: 'Simpan dokumentasi penimbangan secara real-time.',
      };
    }
    if (!reflectionCompleted) {
      return {
        label: 'Selesaikan Reflection',
        description: 'Jawab reflection Weighing dengan pilihan benar.',
      };
    }
    if (completionStatus === 'success') {
      return {
        label: 'Buka Post-Test Weighing',
        description: 'Lanjutkan post-test untuk membuka Granulation.',
      };
    }
    return {
      label: completionStatus === 'completing' ? 'Menyimpan...' : 'Selesaikan Weighing',
      description: 'Selesaikan verifikasi material, penimbangan, dan batch record sebelum Post-Test Weighing.',
    };
  }, [
    batchRecordSubmitted,
    briefingCompleted,
    completionStatus,
    isPoweredOn,
    isTared,
    materialIdentityChecked,
    reflectionCompleted,
    weighBoatPlaced,
    weighingCompleted,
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
        handleStartWeighing();
        return;
      }
      if (!materialIdentityChecked) {
        selectMaterial(MATERIALS[0]);
        trackOnce('mobile_material_verified', 'material_selected', {
          material_id: MATERIALS[0].id,
          material_name: MATERIALS[0].name,
          material_code: MATERIALS[0].code,
          material_status: MATERIALS[0].status,
          mobile_completion_mode: 'guided_shortcut',
          material_identity_source: 'mobile_overlay',
        });
        return;
      }
      if (!isPoweredOn) {
        togglePower();
        trackOnce('mobile_scale_powered_on', 'scale_powered_on', {
          mobile_completion_mode: 'guided_shortcut',
          scale_power_source: 'mobile_overlay',
        });
        return;
      }
      if (!weighBoatPlaced) {
        grabObject('weighBoat');
        placeWeighBoat();
        sessionManager.trackEvent('weigh_boat_placed', {
          event_type: 'weigh_boat_placed',
          scene_slug: 'weighing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!isTared) {
        tareScale();
        trackOnce('mobile_tare_completed', 'tare_completed', {
          mobile_completion_mode: 'guided_shortcut',
          tare_source: 'mobile_overlay',
        });
        return;
      }
      if (!weighingCompleted) {
        grabObject('scoop');
        loadScoop();
        addMaterial(targetWeight);
        sessionManager.trackEvent('weight_pass', {
          event_type: 'weight_pass',
          scene_slug: 'weighing',
          current_weight: targetWeight,
          target_weight: targetWeight,
          tolerance,
          mobile_completion_mode: 'guided_shortcut',
          weighing_source: 'mobile_overlay',
        });
        return;
      }
      if (!batchRecordSubmitted) {
        submitRecord();
        trackOnce('mobile_batch_record_submitted', 'batch_record_submitted', {
          material_id: selectedMaterial?.id,
          current_weight: currentWeight,
          target_weight: targetWeight,
          tolerance,
          mobile_completion_mode: 'guided_shortcut',
          batch_record_source: 'mobile_overlay',
        });
        return;
      }
      if (!reflectionCompleted) {
        handleReflectionAnswered('B', true);
        return;
      }

      setCompletionStatus('completing');
      const hasSession = await ensureWeighingSession();
      if (!hasSession) {
        setCompletionStatus('error');
        return;
      }
      const result = await sessionManager.completeCurrentScene({
        scene_slug: 'weighing',
        scene_title: 'Weighing',
        completion_type: 'android_mobile_completion',
        source: 'dom_mobile_completion_overlay',
        total_score: 100,
        briefing_completed: briefingCompleted,
        material_identity_checked: materialIdentityChecked,
        material_selected: selectedMaterial ? {
          id: selectedMaterial.id,
          name: selectedMaterial.name,
          code: selectedMaterial.code,
          status: selectedMaterial.status,
        } : null,
        scale_powered_on: isPoweredOn,
        weigh_boat_placed: weighBoatPlaced,
        tare_completed: isTared,
        weighing_completed: weighingCompleted,
        weighing_status: weighingStatus,
        current_weight: currentWeight || targetWeight,
        target_weight: targetWeight,
        tolerance,
        batch_record_completed: batchRecordSubmitted,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        mobile_completion_mode: 'guided_shortcut',
      });

      if (!isVerifiedCompletion(result)) {
        setCompletionStatus('error');
        return;
      }

      setCompletionStatus('success');
    } finally {
      mobileCompletionInFlight.current = false;
    }
  };

  return (
    <group>
      <WeighingCollisionGuard />
      {!isPresenting && (
        <OrbitControls 
          makeDefault
          enabled={!paused}
          enableDamping={false}
          target={[0, 1.35, 0]} 
          minDistance={1.0} 
          maxDistance={5.0} 
          maxPolarAngle={Math.PI / 2.05} 
        />
      )}
      
      <Suspense fallback={null}>
        <WeighingArchitecture isCompleted={batchRecordSubmitted} />
      </Suspense>

      <Suspense fallback={null}>
        <group position={[0, 0, 0]}>
          <WeighingTable />
          <PrecisionScale />
          <WeighingTools />
          <BatchRecordMonitor position={[0.7, 1.25, -0.3]} rotation={[0, -0.2, 0]} />
        </group>
        
        <MaterialStaging />
      </Suspense>

      <Suspense fallback={null}>
        <ViraGuide position={[2.4, 0, -0.5]} rotation={[0, -Math.PI / 4, 0]} />
        <EducationPanel position={[2.94, 1.6, 0.78]} rotation={[0, -Math.PI / 2, 0]} />
        <WeighingMessagePanel position={[0, 1.72, -0.68]} />
        <WeighingDebugPanel position={[-2.94, 1.46, -1.0]} />
        {!briefingCompleted && (
          <WeighingViraBriefingPanel onStart={handleStartWeighing} />
        )}
        <WeighingChecklistPanel
          briefingCompleted={briefingCompleted}
          materialSelected={Boolean(selectedMaterial)}
          scalePoweredOn={isPoweredOn}
          weighBoatPlaced={weighBoatPlaced}
          tareCompleted={isTared}
          weightPassed={weighingStatus === 'PASS'}
          batchRecordSubmitted={batchRecordSubmitted}
          reflectionCompleted={reflectionCompleted}
          isExpanded={showChecklist}
          onToggle={() => setShowChecklist((value) => !value)}
        />
        {batchRecordSubmitted && !reflectionCompleted && (
          <WeighingReflectionPanel onAnswered={handleReflectionAnswered} />
        )}
      </Suspense>

      {/* Actual Teleportation Points */}
      <TeleportPoint position={[0, 0, 2.05]} label="Entry" size={0.62} />
      <TeleportPoint position={[0, 0, 1.12]} label="Meja Timbang" size={0.62} />
      <TeleportPoint position={[-1.35, 0, 1.0]} label="Material" size={0.62} />
      <TeleportPoint position={[1.28, 0, 0.88]} label="Batch Record" size={0.62} />
      <TeleportPoint position={[0, 0, -2.05]} label="Exit" size={0.62} />

      {/* Exit Trigger */}
      {batchRecordSubmitted && (
        <group position={[0.86, 1.32, -2.48]} onClick={openPosttest}>
          <mesh>
            <boxGeometry args={[0.64, 0.22, 0.04]} />
            <meshStandardMaterial color="#00b8d9" emissive="#00b8d9" emissiveIntensity={0.2} />
          </mesh>
          <Text position={[0, 0.035, 0.025]} fontSize={0.034} color="white" fontWeight="bold">POST-TEST</Text>
          <Text position={[0, -0.04, 0.025]} fontSize={0.022} color="#e0f2fe">Weighing</Text>
        </group>
      )}

      <StandardExitCheckpointPanel
        title="EXIT CHECKPOINT"
        statusText={canFinishScene ? 'Siap menyelesaikan weighing' : 'Belum lengkap'}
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
        position={[2.92, 1.1, -1.78]}
        rotation={[0, -Math.PI / 2, 0]}
        variant="compact"
        enableGaze
      />

      {/* Hand Interaction Engine */}
      {isPresenting && <HandTrackingManager />}
      <MobileSceneCompletionOverlay
        visible
        sceneSlug="weighing"
        title="WEIGHING MOBILE"
        description={mobileAction.description}
        currentStepLabel={
          completionStatus === 'success'
            ? 'Weighing selesai'
            : canFinishScene
              ? 'Siap complete'
              : completionReason
        }
        primaryLabel={mobileAction.label}
        isSubmitting={completionStatus === 'completing'}
        error={completionStatus === 'error' ? blockedReason || completionReason : undefined}
        onPrimary={handleMobileAction}
        debugInfo={`Material: ${materialIdentityChecked ? 'OK' : 'WAIT'} | Weight: ${weighingCompleted ? 'PASS' : weighingStatus} | Record: ${batchRecordSubmitted ? 'OK' : 'WAIT'}`}
      />
    </group>
  );
}

export default function WeighingRoomScene() {
  return (
    <>
      <color attach="background" args={['#e9eef3']} />
      <Sky sunPosition={[100, 20, 100]} />
      <Environment files="/assets/environment/potsdamer_platz_1k.hdr" />
      
      <ambientLight intensity={0.75} />
      <hemisphereLight intensity={0.4} color="#ffffff" groundColor="#64748b" />
      <directionalLight position={[4, 8, 4]} intensity={0.9} castShadow />
      
      <PerspectiveCamera 
        makeDefault 
        position={[0, 1.65, 2.2]} 
        fov={60} 
      />

        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
    </>
  );
}
