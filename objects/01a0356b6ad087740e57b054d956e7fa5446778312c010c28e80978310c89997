import { runtimeConfig } from '../core/config/runtime';
import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Sky, ContactShadows, OrbitControls, Environment, Billboard, Text, PerspectiveCamera } from '@react-three/drei';
import { useXR } from '@react-three/xr';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';


import { DryMixingEnvironment } from '../components/mixing/DryMixingEnvironment';
import { IBCBlender } from '../components/mixing/MixingMachine';
import { IndustrialInstructor, SubtitlePanel } from '../components/mixing/ui/IndustrialInstructor';
import { MixingTeleportPoint as TeleportPoint } from '../components/mixing/ui/MixingTeleport';
import { useMixingStore } from '../stores/useMixingStore';
import { sessionManager } from '../services/SessionManager';
import { MobileSceneCompletionOverlay } from '../components/mobile/MobileSceneCompletionOverlay';
import {
  StandardChecklistPanel,
  StandardExitCheckpointPanel,
  StandardReflectionPanel,
  StandardViraBriefingPanel,
  type ChecklistItem,
  type ExitCheckpointStatus,
} from '../components/shared/learning';

type ReflectionAnswer = 'A' | 'B' | 'C' | 'D';

const FINAL_MIXING_REFLECTION_OPTIONS: { key: ReflectionAnswer; label: string }[] = [
  { key: 'A', label: 'A. Agar warna granul menjadi lebih menarik.' },
  { key: 'B', label: 'B. Untuk memastikan distribusi bahan tambahan merata, mencegah over-lubrication, dan menjaga mutu tablet pada tahap tabletting.' },
  { key: 'C', label: 'C. Agar proses mixing bisa dilakukan tanpa dokumentasi.' },
  { key: 'D', label: 'D. Agar operator dapat melewati pemeriksaan line clearance.' },
];

const REQUIRED_MATERIALS = ['DRIED_GRANULES', 'MAGNESIUM_STEARATE', 'AEROSIL'];
const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/final_mixing/post';

type CollisionBox = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

const MIXING_ROOM_BOUNDS: CollisionBox = { minX: -4.65, maxX: 4.65, minZ: -4.65, maxZ: 4.65 };
const MIXING_COLLISION_BOXES: CollisionBox[] = [
  { minX: -1.25, maxX: 1.35, minZ: -0.85, maxZ: 1.35 },
  { minX: 3.1, maxX: 4.75, minZ: -2.0, maxZ: -0.35 },
  { minX: -4.25, maxX: -2.75, minZ: -4.25, maxZ: -2.7 },
  { minX: 3.0, maxX: 4.1, minZ: 3.0, maxZ: 4.2 },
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
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Final Mixing. Route: ${POSTTEST_ROUTE_LABEL}`);
}

async function ensureFinalMixingSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === 'final_mixing') return true;
  return sessionManager.startSession('final_mixing');
}

const NotificationBillboard: React.FC = () => {
  const { message } = useMixingStore();
  if (!message) return null;
  return (
    <Billboard position={[0, 3.2, 0]}>
       <mesh>
          <planeGeometry args={[2.5, 0.4]} />
          <meshBasicMaterial color="#0c112b" transparent opacity={0.8} />
       </mesh>
       <mesh position={[0, 0, -0.001]}>
          <planeGeometry args={[2.52, 0.42]} />
          <meshBasicMaterial 
            color={message.type === 'error' ? '#ef4444' : message.type === 'warning' ? '#f59e0b' : message.type === 'success' ? '#10b981' : '#06b6d4'} 
          />
       </mesh>
       <Text position={[0, 0, 0.01]} fontSize={0.07} color="white" fontWeight="bold" maxWidth={2.4} textAlign="center">
          {message.text}
       </Text>
    </Billboard>
  );
};

const MixingRoomLighting: React.FC = () => (
  <>
    <ambientLight intensity={0.95} />
    <hemisphereLight intensity={0.55} color="#ffffff" groundColor="#64748b" />
    <directionalLight position={[4, 8, 4]} intensity={1.0} castShadow />
    <pointLight position={[0, 3.4, 0]} intensity={0.65} distance={8} decay={1.2} color="#ffffff" />
  </>
);

function MixingCollisionGuard() {
  const lastSafePosition = useRef(new THREE.Vector3(0, 1.65, 2.2));

  useFrame(({ camera }) => {
    const clampedX = THREE.MathUtils.clamp(camera.position.x, MIXING_ROOM_BOUNDS.minX, MIXING_ROOM_BOUNDS.maxX);
    const clampedZ = THREE.MathUtils.clamp(camera.position.z, MIXING_ROOM_BOUNDS.minZ, MIXING_ROOM_BOUNDS.maxZ);
    const hitsObstacle = MIXING_COLLISION_BOXES.some((box) => isInsideBox(clampedX, clampedZ, box));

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
  const { isPresenting } = useXR();
  const {
    status,
    isDataRecorded,
    activeStepIndex,
    steps,
    mixingProgress,
    isLineClearanceDone,
    verifiedMaterials,
    isGranulesLoaded,
    isMgStearateAdded,
    isAerosilAdded,
    isSafetyGuardClosed,
    isClamped,
    lineClearanceChecklist,
    setStep,
    setMachineStatus,
    toggleLineClearanceItem,
    completeLineClearance,
    verifyMaterial,
    loadGranules,
    addExcipient,
    toggleClamp,
    startMixing,
    recordData,
  } = useMixingStore();
  const mobileCompletionInFlight = useRef(false);
  const [completionStatus, setCompletionStatus] = useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const [briefingCompleted, setBriefingCompleted] = useState(false);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState<ReflectionAnswer | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);
  const [blockedReason, setBlockedReason] = useState('');
  const activeStep = steps[activeStepIndex]?.id;
  const activeStepOrder = Math.max(activeStepIndex, 0);
  const stepReached = (stepId: string) => activeStepOrder >= steps.findIndex((step) => step.id === stepId);
  const nextLineClearanceItem = lineClearanceChecklist.find((item) => !item.done);
  const materialVerificationCompleted = REQUIRED_MATERIALS.every((materialId) => verifiedMaterials.includes(materialId)) || stepReached('LOAD_GRANULES');
  const granulesLoadedCompleted = isGranulesLoaded || stepReached('ADD_MG_STEARATE');
  const lubricantAddedCompleted = (isMgStearateAdded && isAerosilAdded) || stepReached('LOCK_SAFETY');
  const guardClampCompleted = (isClamped && isSafetyGuardClosed) || stepReached('START_MIXING');
  const mixingCompleted = status === 'COMPLETED' || stepReached('RECORD_BMR');
  const transferOutCompleted = activeStep === 'TRANSFER_OUT';
  const workflowCompleted = status === 'COMPLETED' && transferOutCompleted;
  const canFinishScene = briefingCompleted && workflowCompleted && isDataRecorded && reflectionCompleted;
  const exitCheckpointStatus: ExitCheckpointStatus = completionStatus === 'completing' ? 'saving' : completionStatus;
  const completionReason = !briefingCompleted
    ? 'Selesaikan briefing Vira.'
    : !workflowCompleted
      ? 'Selesaikan workflow Final Mixing.'
      : !isDataRecorded
        ? 'Catat BMR/data proses terlebih dahulu.'
        : 'Jawab reflection question.';
  const checklistItems: ChecklistItem[] = [
    { id: 'briefing', label: 'Briefing', completed: briefingCompleted },
    { id: 'line_clearance', label: 'Line Clearance', completed: isLineClearanceDone || stepReached('CHECK_MATERIAL') },
    { id: 'material_verification', label: 'Material Check', completed: materialVerificationCompleted },
    { id: 'granules_loaded', label: 'Granul Masuk', completed: granulesLoadedCompleted },
    { id: 'lubricant_glidant', label: 'Lubricant/Glidant', completed: lubricantAddedCompleted },
    { id: 'guard_clamp', label: 'Guard/Clamp', completed: guardClampCompleted },
    { id: 'mixing_completed', label: 'Mixing Selesai', completed: mixingCompleted },
    { id: 'bmr_recorded', label: 'BMR/Data', completed: isDataRecorded },
    { id: 'transfer_out', label: 'Transfer Out', completed: transferOutCompleted },
    { id: 'reflection', label: 'Reflection', completed: reflectionCompleted },
  ];

  const handleStartFinalMixing = () => {
    setBriefingCompleted(true);
    sessionManager.trackEvent('vira_briefing_completed', {
      event_type: 'vira_briefing_completed',
      scene_slug: 'final_mixing',
    });
  };

  const handleReflectionAnswered = (answer: string, isCorrect: boolean) => {
    const typedAnswer = answer as ReflectionAnswer;
    setReflectionAnswer(typedAnswer);
    sessionManager.trackEvent('reflection_answered', {
      event_type: 'reflection_answered',
      scene_slug: 'final_mixing',
      answer: typedAnswer,
      is_correct: isCorrect,
    });

    if (!isCorrect) return;

    setReflectionCompleted(true);
    sessionManager.trackEvent('reflection_completed', {
      event_type: 'reflection_completed',
      scene_slug: 'final_mixing',
      answer: typedAnswer,
    });
  };

  const handleCompleteScene = async () => {
    if (completionStatus === 'completing') return;
    if (!canFinishScene) {
      const reason = completionReason;
      setBlockedReason(reason);
      setCompletionStatus('error');
      sessionManager.trackEvent('completion_blocked_reason', {
        event_type: 'completion_blocked_reason',
        scene_slug: 'final_mixing',
        reason,
        workflow_step: activeStep,
        mixer_status: status,
        workflow_completed: workflowCompleted,
        bmr_recorded: isDataRecorded,
        briefing_completed: briefingCompleted,
        reflection_completed: reflectionCompleted,
      });
      return;
    }

    setCompletionStatus('completing');
    const result = await sessionManager.completeCurrentScene({
      scene_slug: 'final_mixing',
      source: 'vrxr',
      completion_type: 'final_mixing_task_reflection',
      briefing_completed: briefingCompleted,
      workflow_step: activeStep,
      workflow_status: status,
      workflow_completed: workflowCompleted,
      line_clearance_completed: isLineClearanceDone || stepReached('CHECK_MATERIAL'),
      material_verification_completed: materialVerificationCompleted,
      granules_loaded: granulesLoadedCompleted,
      lubricant_added: lubricantAddedCompleted,
      guard_clamp_completed: guardClampCompleted,
      mixing_completed: mixingCompleted,
      bmr_recorded: isDataRecorded,
      isDataRecorded,
      transfer_out_completed: transferOutCompleted,
      reflection_completed: reflectionCompleted,
      reflection_answer: reflectionAnswer,
      mixer_status: status,
      mixing_progress: mixingProgress,
      active_step: activeStep,
    });

    if ((result as any)?.success === false) {
      setCompletionStatus('error');
      return;
    }

    setCompletionStatus('success');
  };

  const mobileAction = useMemo(() => {
    if (!briefingCompleted) {
      return {
        label: 'Selesaikan Briefing',
        description: 'Selesaikan verifikasi mixing akhir, pencatatan proses, dan reflection sebelum Post-Test Final Mixing.',
      };
    }
    if (nextLineClearanceItem) {
      return {
        label: `Centang ${nextLineClearanceItem.label}`,
        description: 'Gunakan shortcut QA mobile untuk menyelesaikan line clearance Final Mixing secara bertahap.',
      };
    }
    if (!isLineClearanceDone) {
      return {
        label: 'Submit Line Clearance',
        description: 'Kunci line clearance sebelum verifikasi material final mixing.',
      };
    }
    if (!materialVerificationCompleted) {
      return {
        label: 'Verifikasi Material',
        description: 'Pastikan dried granules, magnesium stearate, dan aerosil sesuai BMR.',
      };
    }
    if (!granulesLoadedCompleted) {
      return {
        label: 'Load Granules',
        description: 'Masukkan dried granules ke IBC sebelum penambahan lubricant/glidant.',
      };
    }
    if (!isMgStearateAdded) {
      return {
        label: 'Tambah Mg Stearate',
        description: 'Tambahkan lubricant sesuai urutan final mixing.',
      };
    }
    if (!isAerosilAdded) {
      return {
        label: 'Tambah Aerosil',
        description: 'Tambahkan glidant sebelum interlock dan mixing.',
      };
    }
    if (!guardClampCompleted) {
      return {
        label: 'Kunci Guard/Clamp',
        description: 'Pastikan clamp dan safety guard siap sebelum menjalankan IBC blender.',
      };
    }
    if (!mixingCompleted) {
      return {
        label: status === 'RUNNING' ? 'Tandai Mixing Selesai' : 'Jalankan Mixing',
        description: 'Jalankan atau shortcut proses mixing untuk validasi mobile.',
      };
    }
    if (!isDataRecorded) {
      return {
        label: 'Catat BMR/Data',
        description: 'Simpan data proses dan batch record Final Mixing.',
      };
    }
    if (!transferOutCompleted) {
      return {
        label: 'Transfer Out',
        description: 'Tutup workflow Final Mixing sebelum reflection.',
      };
    }
    if (!reflectionCompleted) {
      return {
        label: 'Selesaikan Reflection',
        description: 'Jawab reflection Final Mixing dengan pilihan benar.',
      };
    }
    if (completionStatus === 'success') {
      return {
        label: 'Buka Post-Test Final Mixing',
        description: 'Final Mixing selesai. Lanjutkan post-test untuk membuka Tabletting.',
      };
    }
    return {
      label: completionStatus === 'completing' ? 'Menyimpan...' : 'Selesaikan Final Mixing',
      description: 'Selesaikan verifikasi mixing akhir, pencatatan proses, dan reflection sebelum Post-Test Final Mixing.',
    };
  }, [
    briefingCompleted,
    completionStatus,
    granulesLoadedCompleted,
    guardClampCompleted,
    isAerosilAdded,
    isDataRecorded,
    isLineClearanceDone,
    isMgStearateAdded,
    materialVerificationCompleted,
    mixingCompleted,
    nextLineClearanceItem,
    reflectionCompleted,
    status,
    transferOutCompleted,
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
        handleStartFinalMixing();
        return;
      }
      if (nextLineClearanceItem) {
        toggleLineClearanceItem(nextLineClearanceItem.id);
        sessionManager.trackEvent('line_clearance_item_checked', {
          event_type: 'line_clearance_item_checked',
          scene_slug: 'final_mixing',
          checklist_item: nextLineClearanceItem.id,
          mobile_completion_mode: 'guided_shortcut',
          checklist_source: 'mobile_overlay',
        });
        return;
      }
      if (!isLineClearanceDone) {
        completeLineClearance();
        sessionManager.trackEvent('line_clearance_completed', {
          event_type: 'line_clearance_completed',
          scene_slug: 'final_mixing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!materialVerificationCompleted) {
        REQUIRED_MATERIALS.filter((materialId) => !verifiedMaterials.includes(materialId)).forEach(verifyMaterial);
        sessionManager.trackEvent('material_verification_completed', {
          event_type: 'material_verification_completed',
          scene_slug: 'final_mixing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!granulesLoadedCompleted) {
        loadGranules();
        return;
      }
      if (!isMgStearateAdded) {
        addExcipient('MG_STEARATE');
        return;
      }
      if (!isAerosilAdded) {
        addExcipient('AEROSIL');
        return;
      }
      if (!guardClampCompleted) {
        if (!isClamped) toggleClamp();
        if (activeStep !== 'START_MIXING') setStep(6);
        sessionManager.trackEvent('guard_clamp_completed', {
          event_type: 'guard_clamp_completed',
          scene_slug: 'final_mixing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!mixingCompleted) {
        if (status !== 'RUNNING') startMixing();
        setMachineStatus('COMPLETED');
        setStep(7);
        sessionManager.trackEvent('mixing_completed', {
          event_type: 'mixing_completed',
          scene_slug: 'final_mixing',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!isDataRecorded) {
        recordData();
        sessionManager.trackEvent('batch_record_submitted', {
          event_type: 'batch_record_submitted',
          scene_slug: 'final_mixing',
          mobile_completion_mode: 'guided_shortcut',
          batch_record_source: 'mobile_overlay',
        });
        return;
      }
      if (!transferOutCompleted) {
        setStep(8);
        return;
      }
      if (!reflectionCompleted) {
        handleReflectionAnswered('B', true);
        return;
      }

      setCompletionStatus('completing');
      const hasSession = await ensureFinalMixingSession();
      if (!hasSession) {
        setCompletionStatus('error');
        setBlockedReason('Session Final Mixing belum siap. Coba buka ulang scene dari Dashboard.');
        return;
      }
      const result = await sessionManager.completeCurrentScene({
        scene_slug: 'final_mixing',
        scene_title: 'Final Mixing',
        completion_type: 'android_mobile_completion',
        source: 'dom_mobile_completion_overlay',
        total_score: 100,
        briefing_completed: briefingCompleted,
        workflow_completed: workflowCompleted,
        workflow_step: activeStep,
        line_clearance_completed: isLineClearanceDone || stepReached('CHECK_MATERIAL'),
        material_verification_completed: materialVerificationCompleted,
        granules_loaded: granulesLoadedCompleted,
        lubricant_added: lubricantAddedCompleted,
        guard_clamp_completed: guardClampCompleted,
        mixing_completed: mixingCompleted,
        data_recorded: isDataRecorded,
        batch_record_completed: isDataRecorded,
        transfer_out_completed: transferOutCompleted,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        mixing_progress: mixingProgress,
        mobile_completion_mode: 'guided_shortcut',
        hotspot_completion_source: 'mobile_overlay',
      });

      if ((result as any)?.success === false) {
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
      {!isPresenting && <OrbitControls makeDefault target={[0, 1.2, 0]} />}

      <NotificationBillboard />
      <SubtitlePanel />
      <MixingCollisionGuard />

      {/* 2. ENVIRONMENT & MACHINERY */}
      <Suspense fallback={null}>
        <DryMixingEnvironment />
        <IBCBlender />
        <IndustrialInstructor />
      </Suspense>

      {!briefingCompleted && (
        <StandardViraBriefingPanel
          title="Vira - Final Mixing"
          body="Pada tahap final mixing, pastikan line clearance selesai, granul sesuai, lubricant/glidant ditambahkan dengan urutan benar, waktu mixing terkendali, dan BMR dicatat sebelum transfer out."
          buttonLabel="MULAI FINAL MIXING"
          onStart={handleStartFinalMixing}
          position={[-1.85, 1.52, 2.25]}
          rotation={[0, 0.18, 0]}
          variant="standard"
          width={1.76}
          height={0.66}
          fontSize={0.029}
          maxTextWidth={1.54}
          enableGaze
        />
      )}

      <StandardChecklistPanel
        title="FINAL MIXING"
        items={checklistItems}
        isExpanded={showChecklist}
        onToggleExpanded={() => setShowChecklist((value) => !value)}
        position={[-5.05, 1.36, 1.1]}
        rotation={[0, Math.PI / 2, 0]}
        variant="task"
        width={1.12}
        height={0.88}
        itemMaxWidth={0.94}
        rowGap={0.064}
        enableGaze
      />

      {workflowCompleted && isDataRecorded && !reflectionCompleted && (
        <StandardReflectionPanel
          title="Final Mixing Reflection"
          question="Mengapa penambahan lubricant/glidant dan waktu mixing pada final mixing harus dikendalikan?"
          options={FINAL_MIXING_REFLECTION_OPTIONS}
          correctAnswer="B"
          correctFeedback="Benar. Final mixing harus dikendalikan agar lubricant/glidant terdistribusi tepat tanpa over-lubrication, sehingga mutu tablet tetap terjaga."
          wrongFeedback="Belum tepat. Final mixing berpengaruh pada mutu tablet, sehingga urutan penambahan, waktu mixing, dan dokumentasi harus dikendalikan."
          onAnswered={handleReflectionAnswered}
          position={[5.1, 1.5, -1.6]}
          rotation={[0, -Math.PI / 2, 0]}
          variant="standard"
          width={1.95}
          height={1.16}
          fontSize={0.034}
          enableGaze
        />
      )}

      {/* 3. TELEPORTATION POINTS (8 STRATEGIC LOCATIONS) */}
      <group>
        {/* 1. Entrance Point */}
        <TeleportPoint 
          position={[-4.5, 0.05, -2]} 
          label="Entrance" 
          index={0} 
          targetPos={[-4.5, 1.65, -2]} 
          targetLook={[0, 1.2, 0]} 
        />
        {/* 2. SOP Board Point */}
        <TeleportPoint 
          position={[3.5, 0.05, 0]} 
          label="SOP" 
          index={1} 
          targetPos={[3.5, 1.65, 0]} 
          targetLook={[4.94, 1.65, 0]} 
        />
        {/* 3. Material Checking Point */}
        <TeleportPoint 
          position={[-3.5, 0.05, -3]} 
          label="Material" 
          index={2} 
          targetPos={[-3.5, 1.65, -3]} 
          targetLook={[-3.5, 1.2, -3.5]} 
        />
        {/* 4. Excipient Addition Point */}
        <TeleportPoint 
          position={[2.5, 0.05, 0]} 
          label="Excipient" 
          index={3} 
          targetPos={[2.5, 1.65, 0]} 
          targetLook={[3.5, 1.2, 0]} 
        />
        {/* 5. IBC Blender Operation Point */}
        <TeleportPoint 
          position={[0, 0.05, 1.8]} 
          label="Blender" 
          index={4} 
          targetPos={[0, 1.65, 1.8]} 
          targetLook={[0, 1.2, 0]} 
        />
        {/* 6. HMI Control Point */}
        <TeleportPoint 
          position={[1.8, 0.05, 1.2]} 
          label="HMI" 
          index={5} 
          targetPos={[1.8, 1.65, 1.2]} 
          targetLook={[2.5, 1.2, 1.0]} 
        />
        {/* 7. Output Final Blend Point */}
        <TeleportPoint 
          position={[2.55, 0.05, 3.25]}
          label="Output" 
          index={6} 
          targetPos={[2.55, 1.65, 3.25]}
          targetLook={[3.5, 1.2, 4.5]} 
        />
        {/* 8. Exit Point */}
        <TeleportPoint 
          position={[4.5, 0.05, 2]} 
          label="Exit" 
          index={7} 
          targetPos={[4.5, 1.65, 2]} 
          targetLook={[5, 1.2, 2]} 
        />
      </group>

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
        position={[4.2, 1.12, 2.55]}
        rotation={[0, -0.38, 0]}
        variant="compact"
        width={1.18}
        height={0.44}
        fontSize={0.036}
        enableGaze
      />

      <MobileSceneCompletionOverlay
        visible
        sceneSlug="final_mixing"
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
        debugInfo={`Step: ${activeStep} | BMR: ${isDataRecorded ? 'OK' : 'WAIT'} | Reflection: ${reflectionCompleted ? 'OK' : 'WAIT'}`}
      />

      {/* 4. VISUAL POLISH */}
      <ContactShadows 
        position={[0, 0.01, 0]} 
        opacity={0.3} 
        scale={15} 
        blur={2} 
        far={5} 
        frames={1}
        resolution={256}
        color="#000000" 
      />
    </group>
  );
}

const DryMixingScene: React.FC = () => {
  return (
    <>
      <color attach="background" args={['#e9eef3']} />
      <Sky sunPosition={[100, 20, 100]} />
      <Environment preset="city" />

      <MixingRoomLighting />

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
};

export default DryMixingScene;
