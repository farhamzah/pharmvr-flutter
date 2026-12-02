import { runtimeConfig } from '../core/config/runtime';
import { isVerifiedCompletion, recordSceneSteps } from '../services/sceneEvidence';
import React, { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Interactive } from '@react-three/xr';
import { Box, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useNavigate } from 'react-router-dom';


import TeleportPoint from '../components/navigation/TeleportPoint';
import { useAirlockStore } from '../stores/useAirlockStore';
import { AirlockArchitecture } from '../components/airlock/architecture/AirlockRoom';
import {
  AirlockStatusPanel,
  PressureDisplayPanel,
  ChecklistPanel,
  RulesBoard,
  MiniQuizPanel,
  ViraAssistantPanel
} from '../components/airlock/ui/AirlockUI';
import { AIRLOCK_COLORS, AIRLOCK_DIMENSIONS, CHECKLIST_ITEMS, QUIZ_DATA } from '../data/airlockConstants';
import { sessionManager } from '../services/SessionManager';
import { onSceneStarted } from '../learning/scene-flow/sceneFlowService';
import { MobileSceneCompletionOverlay } from '../components/mobile/MobileSceneCompletionOverlay';
import { SmartObjectRegistry } from '../smartObjects/SmartObjectRegistry';
import { ProximityTracker } from '../smartObjects/ProximityTracker';
import { SmartObjectObserver } from '../smartObjects/SmartObjectObserver';
import { AIRLOCK_PRESSURE_ID, airlockPressureDescriptor } from '../smartObjects/pilotObjects';

const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/airlock/post';

function getPosttestUrl() {
  const baseUrl = MAIN_APP_BASE_URL.replace(/\/$/, '');
  if (!baseUrl || baseUrl.includes('localhost:3000')) return null;
  return `${baseUrl}${POSTTEST_ROUTE_LABEL}`;
}

function openPosttest() {
  const url = getPosttestUrl();
  if (url) {
    window.location.href = url;
    return;
  }
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Airlock. Route: ${POSTTEST_ROUTE_LABEL}`);
}

async function ensureAirlockSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === 'airlock') return true;
  return sessionManager.startSession('airlock');
}

// ── Collision Guard ───────────────────────────────────────────────────────────
function AirlockCollisionGuard() {
  const { camera } = useThree();
  const M = 0.3;
  useFrame(() => {
    const minX = -AIRLOCK_DIMENSIONS.width / 2 + M;
    const maxX = AIRLOCK_DIMENSIONS.width / 2 - M;
    const minZ = -AIRLOCK_DIMENSIONS.length / 2 + M;
    const maxZ = AIRLOCK_DIMENSIONS.length / 2 - M;
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, minX, maxX);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, minZ, maxZ);
  });
  return null;
}

function WarningToast() {
  const { warningMessage, clearWarning } = useAirlockStore();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (warningMessage) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        clearWarning();
      }, 3000);
    }
  }, [warningMessage, clearWarning]);

  if (!warningMessage) return null;

  return (
    <Billboard position={[0, 2.2, -1.0]} follow={true}>
      <Box args={[1.5, 0.4, 0.05]} material-color="#EF4444" material-transparent material-opacity={0.9} />
      <Text position={[0, 0, 0.03]} fontSize={0.06} color="white" maxWidth={1.4} textAlign="center" fontWeight="bold">
        {warningMessage}
      </Text>
    </Billboard>
  );
}

function AirlockLogic() {
  const {
    phase,
    pressure,
    targetPressure,
    enterAirlock,
    closeDoorIn,
    updatePressure,
    finishStabilization,
    checklistComplete,
    quizPassed
  } = useAirlockStore();

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // 1. Initial State
    enterAirlock();

    // 2. Auto-close entry door
    timerRef.current = setTimeout(() => {
      closeDoorIn();
    }, 3000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [enterAirlock, closeDoorIn]);

  // 3. Frame Loop for Pressure & Auto-transitions
  useFrame((state, delta) => {
    if (phase === 'STABILIZING') {
      if (pressure < targetPressure) {
        updatePressure(Math.min(pressure + delta * 2.0, targetPressure));
      } else {
        finishStabilization();
      }
    }
  });

  return null;
}

function AirlockCompletionPanel() {
  const { phase, checklistComplete, quizPassed } = useAirlockStore();
  const [status, setStatus] = React.useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const canComplete = phase === 'READY' || phase === 'EXITING';

  const handleComplete = async () => {
    if (status === 'success') {
      openPosttest();
      return;
    }
    if (!canComplete || status === 'completing') return;
    setStatus('completing');
    const hasSession = await ensureAirlockSession();
    if (!hasSession) {
      setStatus('error');
      return;
    }
    const result = await sessionManager.completeCurrentScene({
      scene_slug: 'airlock',
      source: 'vrxr',
      completion_type: 'mvp_trigger',
      airlock_phase: phase,
      checklist_complete: checklistComplete,
      quiz_passed: quizPassed,
    });

    if (!isVerifiedCompletion(result)) {
      setStatus('error');
      return;
    }

    setStatus('success');
  };

  return (
    <group position={[0, 2.15, -1.8]}>
      <Box args={[1.9, 0.56, 0.08]} material-color="#102033" />
      <Text position={[0, 0.16, 0.06]} fontSize={0.075} color="#E2E8F0" fontWeight="bold">
        MVP COMPLETION
      </Text>
      <Interactive onSelect={handleComplete}>
        <group position={[0, -0.09, 0.07]} onClick={handleComplete}>
          <Box args={[1.45, 0.22, 0.08]} material-color={!canComplete ? '#64748B' : status === 'completing' ? '#64748B' : AIRLOCK_COLORS.green} />
          <Text position={[0, 0, 0.06]} fontSize={0.052} color="white" fontWeight="bold">
            {!canComplete ? 'SELESAIKAN AIRLOCK DULU' : status === 'completing' ? 'MENYIMPAN...' : status === 'success' ? 'BUKA POSTTEST AIRLOCK' : status === 'error' ? 'COBA LAGI' : 'SELESAIKAN AIRLOCK'}
          </Text>
        </group>
      </Interactive>
      <Text position={[0, -0.25, 0.06]} fontSize={0.035} color="#BFDBFE" maxWidth={1.65} textAlign="center">
        Setelah Airlock selesai, kerjakan Post-Test Airlock di aplikasi utama untuk membuka Production Corridor.
      </Text>
    </group>
  );
}

function AirlockMobileControls() {
  const phase = useAirlockStore(state => state.phase);
  const checklist = useAirlockStore(state => state.checklist);
  const checklistComplete = useAirlockStore(state => state.checklistComplete);
  const quizPassed = useAirlockStore(state => state.quizPassed);
  const closeDoorIn = useAirlockStore(state => state.closeDoorIn);
  const finishStabilization = useAirlockStore(state => state.finishStabilization);
  const toggleChecklistItem = useAirlockStore(state => state.toggleChecklistItem);
  const submitQuiz = useAirlockStore(state => state.submitQuiz);
  const openDoorOut = useAirlockStore(state => state.openDoorOut);
  const [completionStatus, setCompletionStatus] = React.useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const completionInFlight = React.useRef(false);

  const manualChecklistItems = CHECKLIST_ITEMS.filter(item => !item.auto);
  const nextUnchecked = manualChecklistItems.find(item => !checklist[item.id]);
  const isCompleted = completionStatus === 'success';
  const isCompleting = completionStatus === 'completing';

  const action = React.useMemo(() => {
    if (phase === 'IDLE' || phase === 'ENTERING') {
      return { label: 'Tutup Pintu Masuk', hint: 'Mulai stabilisasi tekanan.', disabled: false };
    }
    if (phase === 'STABILIZING') {
      return { label: 'Stabilkan Tekanan', hint: 'Set tekanan ke target +15 Pa.', disabled: false };
    }
    if (phase === 'CHECKLIST' && nextUnchecked) {
      return { label: `Checklist ${nextUnchecked.label}`, hint: 'Lengkapi checklist Airlock.', disabled: false };
    }
    if ((phase === 'CHECKLIST' || phase === 'QUIZ') && !quizPassed) {
      return { label: 'Jawab Quiz Benar', hint: 'Pilih jawaban prinsip interlock yang benar.', disabled: false };
    }
    if (phase === 'READY') {
      return { label: 'Buka Pintu Keluar', hint: 'Airlock siap menuju exit.', disabled: false };
    }
    if (phase === 'EXITING') {
      return {
        label: isCompleted ? 'Buka Post-Test Airlock' : isCompleting ? 'Menyimpan...' : 'Selesaikan Airlock',
        hint: isCompleted ? 'Lanjutkan post-test untuk membuka Production Corridor.' : 'Simpan completion Airlock.',
        disabled: isCompleting,
      };
    }
    return { label: 'Tunggu Airlock', hint: 'Ikuti tahapan Airlock.', disabled: true };
  }, [isCompleted, isCompleting, nextUnchecked, phase, quizPassed]);

  const handleAction = async () => {
    if (action.disabled) return;
    if (phase === 'IDLE' || phase === 'ENTERING') {
      closeDoorIn();
      return;
    }
    if (phase === 'STABILIZING') {
      finishStabilization();
      return;
    }
    if (phase === 'CHECKLIST' && nextUnchecked) {
      toggleChecklistItem(nextUnchecked.id);
      return;
    }
    if ((phase === 'CHECKLIST' || phase === 'QUIZ') && !quizPassed) {
      submitQuiz(QUIZ_DATA.correctAnswer);
      return;
    }
    if (phase === 'READY') {
      openDoorOut();
      return;
    }
    if (phase === 'EXITING') {
      if (isCompleted) {
        openPosttest();
        return;
      }
      if (completionInFlight.current) return;
      completionInFlight.current = true;
      setCompletionStatus('completing');
      try {
        const hasSession = await ensureAirlockSession();
        if (!hasSession) {
          completionInFlight.current = false;
          setCompletionStatus('error');
          return;
        }
        const result = await sessionManager.completeCurrentScene({
          scene_slug: 'airlock',
          scene_title: 'Airlock',
          completion_type: 'android_mobile_completion',
          total_score: 100,
          airlock_phase: phase,
          checklist_complete: checklistComplete,
          quiz_passed: quizPassed,
          checklist,
          source: 'dom_mobile_completion_overlay',
        });

        if (!isVerifiedCompletion(result)) {
          completionInFlight.current = false;
          setCompletionStatus('error');
          return;
        }
        setCompletionStatus('success');
        completionInFlight.current = false;
      } catch (error) {
        console.error('[AirlockMobileControls] Failed to complete Airlock.', error);
        completionInFlight.current = false;
        setCompletionStatus('error');
      }
    }
  };

  return (
    <>
      <MobileSceneCompletionOverlay
        visible
        sceneSlug="airlock"
        title="AIRLOCK MOBILE"
        description={action.hint}
        currentStepLabel={`Phase: ${phase}`}
        primaryLabel={action.label}
        isSubmitting={isCompleting}
        error={completionStatus === 'error' ? 'Gagal menyimpan completion. Coba lagi atau cek koneksi backend.' : undefined}
        onPrimary={handleAction}
        debugInfo={`Checklist: ${manualChecklistItems.filter(item => checklist[item.id]).length}/${manualChecklistItems.length}`}
      />
      <Billboard position={[0, 2.55, -1.05]} follow>
        <group>
          <Box args={[1.45, 0.9, 0.08]} material-color="#0f172a">
            <meshStandardMaterial color="#0f172a" transparent opacity={0.93} depthTest={false} />
          </Box>
          <Text position={[0, 0.31, 0.06]} fontSize={0.07} color="#e0f2fe" fontWeight="bold">
            AIRLOCK MOBILE
          </Text>
          <Text position={[0, 0.17, 0.06]} fontSize={0.043} color="#bfdbfe" maxWidth={1.22} textAlign="center">
            Phase: {phase} | Checklist: {manualChecklistItems.filter(item => checklist[item.id]).length}/{manualChecklistItems.length}
          </Text>
          <Text position={[0, 0.04, 0.06]} fontSize={0.038} color="#dbeafe" maxWidth={1.2} textAlign="center">
            Gunakan panel DOM di bawah layar untuk kontrol mobile.
          </Text>
        </group>
      </Billboard>
    </>
  );
}

export default function AirlockScene() {
  const { camera } = useThree();
  const { phase, openDoorOut, reset } = useAirlockStore();
  const registry = React.useMemo(() => new SmartObjectRegistry('airlock'), []);
  const proximity = React.useMemo(() => new ProximityTracker(registry), [registry]);
  useEffect(() => registry.register(airlockPressureDescriptor()), [registry]);
  useEffect(() => {
    registry.setRuntimeState(AIRLOCK_PRESSURE_ID, phase, true);
  }, [registry, phase]);
  const inspectPressure = () => {
    const state = useAirlockStore.getState();
    if (state.checklist.pressureStable && !state.doorInOpen) recordSceneSteps('airlock', ['check_pressure']);
  };
  const finishAndOpenPosttest = async () => {
    const result = await sessionManager.completeCurrentScene({ scene_slug: 'airlock' });
    if (isVerifiedCompletion(result)) openPosttest();
    else useAirlockStore.getState().showWarning('Backend belum memverifikasi completion. Selesaikan aktivitas wajib dan coba lagi.');
  };
  const navigate = useNavigate();

  useEffect(() => {
    reset();
    onSceneStarted('airlock');
    camera.position.set(0, 1.6, 1.1);
    camera.lookAt(new THREE.Vector3(0, 1.6, -2));
  }, [camera, reset]);

  return (
    <>
      <color attach="background" args={['#E8EEF2']} />

      <AirlockLogic />
      <SmartObjectObserver tracker={proximity} />
      <AirlockCollisionGuard />
      <AirlockMobileControls />

      {/* 3D Environment Shell */}
      <AirlockArchitecture />

      {/* UI Panels Positioning */}
      {/* Near Entry Door (Z=2) */}
      <AirlockStatusPanel position={[-0.5, 1.5, 1.75]} rotation={[0, 0, 0]} />
      <Interactive onSelect={inspectPressure}>
        <group onClick={inspectPressure}>
          <PressureDisplayPanel position={[0.7, 1.7, 1.75]} rotation={[0, 0, 0]} />
        </group>
      </Interactive>

      {/* Walls */}
      <ChecklistPanel position={[1.45, 1.6, 0.2]} rotation={[0, -Math.PI / 2, 0]} />
      <RulesBoard position={[-1.45, 1.6, -0.2]} rotation={[0, Math.PI / 2, 0]} />
      <MiniQuizPanel position={[-1.45, 1.6, 0.8]} rotation={[0, Math.PI / 2, 0]} />
      <ViraAssistantPanel position={[1.45, 2.2, -0.6]} rotation={[0, -Math.PI / 2, 0]} />

      {/* Warning System */}
      <WarningToast />
      <AirlockCompletionPanel />

      {/* Navigation Points */}
      <TeleportPoint position={[0, 0, 1.2]} label="Entry Zone" />
      <TeleportPoint position={[0, 0, 0]} label="Center" />
      <TeleportPoint position={[0, 0, -1.2]} label="Exit Zone" />

      {/* EXIT Interaction */}
      {phase === 'READY' && (
        <Interactive onSelect={openDoorOut}>
          <group position={[0, 1.3, -1.8]} onClick={openDoorOut}>
            <Box args={[1.2, 0.4, 0.1]} material-color={AIRLOCK_COLORS.green} />
            <Text position={[0, 0, 0.06]} fontSize={0.1} color="white" fontWeight="bold">OPEN EXIT DOOR</Text>
          </group>
        </Interactive>
      )}

      {/* Keep Production Corridor gated by Airlock post-test; do not bypass from WebXR. */}
      {phase === 'EXITING' && (
        <Interactive onSelect={finishAndOpenPosttest}>
          <group position={[0, 1.5, -2.8]} onClick={finishAndOpenPosttest}>
            <Box args={[1.8, 0.5, 0.1]} material-color={AIRLOCK_COLORS.blue} />
            <Text position={[0, 0, 0.06]} fontSize={0.09} color={AIRLOCK_COLORS.cyan} fontWeight="bold">OPEN AIRLOCK POSTTEST</Text>
          </group>
        </Interactive>
      )}

      {/* Back to Gowning */}
      <Interactive onSelect={() => navigate('/scene/gowning')}>
        <group position={[0, 0.4, 2.2]} onClick={() => navigate('/scene/gowning')}>
          <Box args={[1.2, 0.2, 0.05]} material-color={AIRLOCK_COLORS.red} material-transparent material-opacity={0.5} />
          <Text position={[0, 0, 0.03]} fontSize={0.06} color="white">BACK TO GOWNING</Text>
        </group>
      </Interactive>
    </>
  );
}
