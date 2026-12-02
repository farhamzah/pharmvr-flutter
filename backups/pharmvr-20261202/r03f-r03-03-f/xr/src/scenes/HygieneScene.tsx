import { runtimeConfig } from '../core/config/runtime';
import { isVerifiedCompletion } from '../services/sceneEvidence';
﻿import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useSyncExternalStore } from 'react';
import { Interactive, useXR } from '@react-three/xr';
import { Billboard, Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useNavigate } from 'react-router-dom';
import { sessionManager } from '../services/SessionManager';
import { onSceneStarted } from '../learning/scene-flow/sceneFlowService';

import TeleportPoint from '../components/navigation/TeleportPoint';
import { useHygieneStore } from '../stores/useHygieneStore';
import { HygieneArchitecture, ROOM } from '../components/hygiene/architecture/HygieneRoom';
import { activateHygieneNavigation } from '../components/hygiene/architecture/facilityLayout';
import { HygieneStationView } from '../components/hygiene/architecture/HygieneStationView';
import { getHygieneOperatorPose, HYGIENE_STATION } from '../components/hygiene/architecture/stationLayout';
import { HygieneProgressPanel, HandRubbingGame, SinkInteractives, ApdCheckAndQuiz, HygieneVIRA } from '../components/hygiene/ui/HygieneUI';
import { SimulationShell } from '../runtime/SimulationShell';
import { hygieneRuntimeContext } from '../runtime/hygieneAdapter';
import { InteractionEngine } from '../interaction/InteractionEngine';
import { useLegacyInputRuntime, useLegacyInteraction } from '../interaction/useLegacyInteraction';
import UnifiedInteractable from '../components/navigation/UnifiedInteractable';
import { runLegacyHygieneProcedure } from '../interaction/hygieneLegacyAdapter';
import { SmartObjectRegistry } from '../smartObjects/SmartObjectRegistry';
import { ProximityTracker } from '../smartObjects/ProximityTracker';
import { SmartObjectObserver } from '../smartObjects/SmartObjectObserver';
import { HYGIENE_SINK_ID, hygieneSinkDescriptor } from '../smartObjects/pilotObjects';
import { FocusInteractionEngine } from '../focus/FocusInteractionEngine';
import { isLiveWebglQa } from '../qa/liveWebglQaMode';
import { useDeviceModeStore } from '../stores/useDeviceModeStore';
import { ComponentRegistry } from '../inspection/ComponentRegistry';
import { ComponentInspectionEngine } from '../inspection/ComponentInspectionEngine';
import { InspectionStage } from '../inspection/InspectionStage';
import { HYGIENE_FAUCET_ID, hygieneFaucetDescriptor } from '../inspection/pilotComponents';
import { useHygieneAsset } from '../components/hygiene/architecture/hygieneAsset';
import { HygieneLearningPanel } from '../learning/runtime/HygieneLearningPanel';
import { HygieneSpatialLearning } from '../learning/runtime/HygieneSpatialLearning';
import { HYGIENE_MODEL_STEPS } from '../learning/runtime/learningPresentation';
import type { LearningMode, LearningStage } from '../learning/runtime/learningPresentation';
import { HygieneAudioScene, HygieneAudioControls, playHygieneCue } from '../components/hygiene/audio/HygieneAudio';

const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/hygiene/post';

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
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Hygiene. Route: ${POSTTEST_ROUTE_LABEL}`);
}

// ── Completion Panel ──────────────────────────────────────────────────────────
function HygieneCompletionPanel() {
  const { currentStep } = useHygieneStore();
  const [status, setStatus] = React.useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const canComplete = currentStep === 'READY';
  const handleComplete = async () => {
    if (isLiveWebglQa()) return;
    if (status === 'success') {
      openPosttest();
      return;
    }
    if (!canComplete || status === 'completing') return;
    setStatus('completing');
    const result = await sessionManager.completeCurrentScene({
      scene_title: 'Hygiene',
      completion_type: 'manual_mvp_trigger',
      hygiene_step: currentStep,
    });
    if (!isVerifiedCompletion(result)) { setStatus('error'); return; }
    setStatus('success');
  };

  return (
    <group position={[1.3, 1.55, ROOM.D / 2 - .14]} rotation={[0, Math.PI, 0]} scale={.52}>
      <RoundedBox args={[2.0, 0.62, 0.08]} radius={0.03}>
        <meshStandardMaterial color="#102033" roughness={0.4} />
      </RoundedBox>
      <Text position={[0, 0.18, 0.05]} fontSize={0.075} color="#e2e8f0" fontWeight="bold" anchorX="center">
        HYGIENE COMPLETION
      </Text>
      <Interactive onSelect={handleComplete}>
        <group position={[0, -0.1, 0.06]} onClick={handleComplete}>
          <RoundedBox args={[1.7, 0.26, 0.04]} radius={0.025}>
            <meshStandardMaterial color={!canComplete ? '#64748b' : status === 'completing' ? '#64748b' : '#22c55e'} roughness={0.4} />
          </RoundedBox>
          <Text position={[0, 0, 0.025]} fontSize={0.058} color="white" fontWeight="bold" anchorX="center">
            {!canComplete ? 'SELESAIKAN PROSEDUR DULU' : status === 'completing' ? 'MENYIMPAN...' : status === 'success' ? 'BUKA POSTTEST HYGIENE' : status === 'error' ? 'COBA LAGI' : 'SELESAIKAN HYGIENE'}
          </Text>
        </group>
      </Interactive>
      <Text position={[0, -0.28, 0.05]} fontSize={0.045} color="#94a3b8" anchorX="center" maxWidth={1.7} textAlign="center">
        Setelah Hygiene selesai, kerjakan Post-Test Hygiene di aplikasi utama untuk membuka Gowning.
      </Text>
    </group>
  );
}

function HygieneMobileControls({ engine, registry, proximity }: {
  engine: InteractionEngine; registry: SmartObjectRegistry; proximity: ProximityTracker;
}) {
  const {
    currentStep,
    setStep,
    applySoap,
    completeRubbingSpot,
    rinseHands,
    dryHands,
    applySanitizer,
    completeApdCheck,
    passQuiz,
  } = useHygieneStore();
  const [completionStatus, setCompletionStatus] = React.useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const sinkNearby = useSyncExternalStore(proximity.subscribe,
    () => proximity.isNearby(HYGIENE_SINK_ID), () => false);

  const controlDevice = useDeviceModeStore(state => state.deviceMode);
  const action = useMemo(() => {
    switch (currentStep) {
      case 'ENTRY':
        return { label: 'Mulai Hygiene', hint: 'Masuk area hand hygiene.', disabled: false };
      case 'WET_HANDS':
        return { label: 'Basahi + Sabun', hint: 'Mulai wet hands dan aplikasikan sabun.', disabled: false };
      case 'APPLY_SOAP':
        return { label: 'Menunggu Rub Hands...', hint: 'Sabun sedang diaplikasikan.', disabled: true };
      case 'RUB_HANDS':
        return { label: 'Pilih area pada panel',
          hint: 'Pilih sendiri tiap area pada panel tindakan dekat wastafel.', disabled: true };
      case 'RINSE':
        return { label: 'Bilas Tangan', hint: 'Bilas sampai tahap dry aktif.', disabled: false };
      case 'DRY':
        return { label: 'Keringkan Tangan', hint: 'Lanjut ke sanitasi.', disabled: false };
      case 'SANITIZE':
        return { label: 'Gunakan Sanitizer', hint: 'Lanjut ke APD check.', disabled: false };
      case 'APD_CHECK':
        return { label: 'Verifikasi APD', hint: 'Cek kesiapan APD.', disabled: false };
      case 'QUIZ':
        return { label: 'Pilih jawaban pada panel', hint: 'Sentuh satu pilihan pada panel pemeriksaan.', disabled: true };
      case 'READY':
        return {
          label: completionStatus === 'success' ? 'Buka Post-Test Hygiene' : completionStatus === 'completing' ? 'Menyimpan...' : 'Selesaikan Hygiene',
          hint: completionStatus === 'success' ? 'Lanjutkan post-test untuk membuka Gowning.' : 'Simpan completion Hygiene.',
          disabled: completionStatus === 'completing',
        };
      default:
        return { label: 'Lanjut', hint: 'Lanjutkan prosedur hygiene.', disabled: false };
    }
  }, [completionStatus, currentStep]);

  const advance = async () => {
    if (action.disabled) return;
    if (currentStep !== 'RUB_HANDS' && currentStep !== 'QUIZ') {
      runLegacyHygieneProcedure({ currentStep, setStep, applySoap, completeRubbingSpot,
        rinseHands, dryHands, applySanitizer, completeApdCheck, passQuiz });
    }
    if (currentStep === 'READY') {
      if (isLiveWebglQa()) return;
      if (completionStatus === 'success') {
        openPosttest();
        return;
      }
      setCompletionStatus('completing');
      const result = await sessionManager.completeCurrentScene({
        scene_title: 'Hygiene',
        completion_type: 'android_mobile_completion',
        hygiene_step: currentStep,
        source: 'mobile_touch_overlay',
      });
      if (!isVerifiedCompletion(result)) {
        setCompletionStatus('error');
        return;
      }
      setCompletionStatus('success');
    }
  };

  // Wrap the existing contextual handler; finalization stays exclusively on its legacy control.
  const descriptor = useMemo(() => {
    const sinkStep = ['ENTRY','WET_HANDS','APPLY_SOAP','RUB_HANDS','RINSE','DRY','SANITIZE'].includes(currentStep);
    const sink = sinkStep ? registry.lookupById(HYGIENE_SINK_ID) : undefined;
    const base = sink?.affordances[0];
    return currentStep === 'READY' ? null : sinkStep && (!sinkNearby || !base) ? null : {
      id: 'hygiene-legacy-action', objectId: sink?.objectId ?? 'hygiene-procedure-control',
      actionId: base ? `${base.actionId}.${currentStep.toLowerCase()}` : `hygiene.legacy.${currentStep}`,
      label: action.label, accessibilityLabel: action.label, action: 'INTERACT' as const,
      availability: action.disabled ? 'disabled' as const : 'available' as const,
      disabledReason: action.disabled ? action.hint : undefined,
      priority: base?.priority ?? 10, context: 'WORLD' as const,
      maxDistance: sink ? sink.interactionProfile.radiusMeters+sink.interactionProfile.exitBufferMeters : undefined,
      distance: sink ? proximity.distanceTo(HYGIENE_SINK_ID) : undefined,
      state: action.disabled ? 'disabled' as const : 'available' as const,
    };
  }, [action, currentStep, sinkNearby, registry, proximity]);
  useLegacyInteraction(engine, descriptor, advance);
  if (controlDevice === 'mobile') return null;

  return (
    <Billboard position={[ROOM.W / 2 - 0.95, 2.2, -2.0]} follow renderOrder={999}>
      <RoundedBox args={[1.85, 0.64, 0.08]} radius={0.04}>
        <meshStandardMaterial color="#0f172a" roughness={0.45} transparent opacity={0.96} depthTest={false} />
      </RoundedBox>
      <Text position={[-0.78, 0.18, 0.06]} fontSize={0.07} color="#93c5fd" fontWeight="bold" anchorX="left">
        HYGIENE MOBILE
      </Text>
      <Text position={[-0.78, 0.04, 0.06]} fontSize={0.055} color="#cbd5e1" anchorX="left">
        {`Step: ${currentStep}`}
      </Text>
      <Text position={[-0.78, -0.12, 0.06]} fontSize={0.045} color="#cbd5e1" anchorX="left" maxWidth={0.9}>
        {action.hint}
      </Text>
      <UnifiedInteractable id="hygiene-legacy-action" label={action.label} onSelect={advance}
        disabled={action.disabled} semantic={descriptor ? { engine, affordanceId: descriptor.id } : undefined}>
        <group position={[0.38, 0.0, 0.08]}>
          <RoundedBox args={[1.02, 0.30, 0.06]} radius={0.05}>
            <meshStandardMaterial color={action.disabled ? '#64748b' : completionStatus === 'success' ? '#2563eb' : '#16a34a'} roughness={0.4} depthTest={false} />
          </RoundedBox>
          <Text position={[0, 0, 0.045]} fontSize={0.052} color="white" fontWeight="bold" anchorX="center" maxWidth={0.88} textAlign="center">
            {action.label}
          </Text>
        </group>
      </UnifiedInteractable>
      {completionStatus === 'error' && (
        <Text position={[0, -0.31, 0.06]} fontSize={0.043} color="#fecaca" anchorX="center" maxWidth={2.0} textAlign="center">
          Gagal menyimpan completion. Coba lagi atau cek koneksi backend.
        </Text>
      )}
    </Billboard>
  );
}
// ── Main Scene ────────────────────────────────────────────────────────────────
export default function HygieneScene() {
  const faucetAsset = useHygieneAsset('SensorFaucet');
  const { camera } = useThree();
  const { currentStep, reset } = useHygieneStore();
  useEffect(activateHygieneNavigation, []);
  const [learningStage, setLearningStage] = React.useState<LearningStage>('OBJECTIVE');
  const [learningMode, setLearningMode] = React.useState<LearningMode>('GUIDED');
  const [modelIndex, setModelIndex] = React.useState(0);
  const [reflection, setReflection] = React.useState('');
  const [observed, setObserved] = React.useState<string[]>([]);
  const [decisionFeedback, setDecisionFeedback] = React.useState<string | null>(null);
  const navigate = useNavigate();
  const engine = useMemo(() => new InteractionEngine({ sceneSlug: 'hygiene',
    sessionId: () => {
      const session = sessionManager.getCurrentSession();
      return session.sceneSlug === 'hygiene' ? session.sessionId : null;
    }, runtimeIdentityRef: hygieneRuntimeContext('ENTRY').scene.version.descriptorHash,
  }), []);
  const registry = useMemo(() => new SmartObjectRegistry('hygiene'), []);
  const proximity = useMemo(() => new ProximityTracker(registry), [registry]);
  const focus = useMemo(() => new FocusInteractionEngine(registry, proximity, engine), [registry, proximity, engine]);
  const components = useMemo(() => new ComponentRegistry('hygiene'), []);
  const inspection = useMemo(() => new ComponentInspectionEngine(components, registry, proximity, engine, focus),
    [components, registry, proximity, engine, focus]);
  const { isPresenting } = useXR();
  const deviceMode = useDeviceModeStore(state => state.deviceMode);
  useSyncExternalStore(proximity.subscribe, proximity.getRevision, () => 0);
  useSyncExternalStore(focus.subscribe, focus.getRevision, () => 0);
  useSyncExternalStore(inspection.subscribe, inspection.getRevision, () => 0);
  useLegacyInputRuntime(engine);
  useEffect(() => registry.register(hygieneSinkDescriptor()), [registry]);
  useEffect(() => components.register(hygieneFaucetDescriptor()), [components]);
  useEffect(() => {
    const off = engine.subscribe(() => focus.syncContext());
    return () => { off(); inspection.dispose(); focus.dispose(); };
  }, [engine, focus, inspection]);
  useEffect(() => {
    if (isPresenting || deviceMode === 'cardboard') inspection.exit();
  }, [inspection, isPresenting, deviceMode]);

  useEffect(() => {
    reset();
    onSceneStarted('hygiene');
    if (!isPresenting && deviceMode !== 'cardboard') {
      camera.position.set(0.5, 1.65, -2.75);
      camera.rotation.order = 'YXZ';
      camera.lookAt(new THREE.Vector3(-ROOM.W / 2 + 0.5, 1.25, 0));
    }
  }, [camera, reset]);
  useEffect(() => {
    if (!isLiveWebglQa()) return;
    const handleQa = (event: Event) => {
      const detail = (event as CustomEvent<{
        view?: 'entrance' | 'wide' | 'architecture' | 'station' | 'approach' | 'near'
          | 'basin' | 'faucet' | 'soap' | 'dryer' | 'threeQuarter' | 'exit';
        stage?: LearningStage; mode?: LearningMode; step?: typeof currentStep;
        focus?: boolean; focusExit?: boolean; inspect?: boolean; inspectExit?: boolean; rinse?: boolean;
        pose?: { position: [number,number,number]; target: [number,number,number] };
      }>).detail;
      if (detail.view && !isPresenting && deviceMode !== 'cardboard') {
        const positions = {
          entrance: [0.5, 1.65, -2.75], wide: [1.55, 1.8, -1.85],
          architecture: [1.55, 1.65, -1.85],
          station: [-1.4, 1.55, -0.9], approach: [0.2, 1.65, -0.75],
          near: [-1.55, 1.55, -0.55], basin: [-2.02, 1.66, 0.1],
          faucet: [-1.65, 1.43, -0.02], soap: [-1.78, 1.39, 0.53],
          dryer: [-1.7, 1.43, -1.0], threeQuarter: [-1.25, 1.65, -1.5],
          exit: [0, 1.65, 0.1],
        } as const;
        const [x, y, z] = positions[detail.view];
        camera.position.set(x, y, z);
        camera.lookAt(detail.view === 'exit' ? new THREE.Vector3(0, 1.5, ROOM.D / 2)
          : detail.view === 'architecture' ? new THREE.Vector3(-1.2, 2.5, 0)
              : detail.view === 'basin' ? new THREE.Vector3(-2.7, 0.58, 0)
              : detail.view === 'faucet' ? new THREE.Vector3(-2.7, 1.13, 0)
                : detail.view === 'soap' ? new THREE.Vector3(-2.7, 1.28, 0.52)
                  : detail.view === 'dryer' ? new THREE.Vector3(-2.7, 1.28, -1.0)
                    : new THREE.Vector3(-ROOM.W / 2 + 0.5, 1.2, 0));
      }
      if (detail.stage) setLearningStage(detail.stage);
      if (detail.pose && !isPresenting && deviceMode !== 'cardboard') {
        camera.position.set(...detail.pose.position);
        camera.lookAt(new THREE.Vector3(...detail.pose.target));
      }
      if (detail.mode) setLearningMode(detail.mode);
      if (detail.step) useHygieneStore.setState({ currentStep: detail.step, waterRunning: false });
      if (detail.focus) focus.enter(HYGIENE_SINK_ID);
      if (detail.focusExit) focus.exit();
      if (detail.inspect) inspection.enter(HYGIENE_SINK_ID, HYGIENE_FAUCET_ID);
      if (detail.inspectExit) inspection.exit();
      if (detail.rinse) useHygieneStore.getState().rinseHands();
    };
    window.addEventListener('phvr-hygiene-qa', handleQa);
    return () => window.removeEventListener('phvr-hygiene-qa', handleQa);
  }, [camera, focus, inspection, isPresenting, deviceMode]);
  useEffect(() => {
    if (currentStep === 'ENTRY') return;
    setObserved(items => items[items.length - 1] === currentStep ? items : [...items, currentStep]);
    if (currentStep === 'APPLY_SOAP' || currentStep === 'APD_CHECK') playHygieneCue('DISPENSER_ACTION');
    else if (currentStep === 'RINSE' || currentStep === 'DRY') playHygieneCue('HANDWASH_ACTION');
    else playHygieneCue('UI_CONFIRM');
  }, [currentStep]);

  const focusingSink = focus.focusedObjectId === HYGIENE_SINK_ID;
  const focusAvailable = focus.canEnter(HYGIENE_SINK_ID);
  const inspecting = inspection.component;
  const inspectAvailable = !isPresenting && deviceMode !== 'cardboard'
    && inspection.canEnter(HYGIENE_SINK_ID, HYGIENE_FAUCET_ID);
  const runtime = { ...hygieneRuntimeContext(currentStep), interaction: engine,
    audioControls: <HygieneAudioControls />,
    overlays: { overlay: <HygieneLearningPanel
      stage={learningStage} setStage={setLearningStage} mode={learningMode} setMode={setLearningMode}
      modelIndex={modelIndex} setModelIndex={setModelIndex} currentStep={currentStep}
      observed={observed} feedback={decisionFeedback} clearFeedback={() => setDecisionFeedback(null)}
      reflection={reflection} setReflection={setReflection} qa={isLiveWebglQa()}
      onDecision={choice => { playHygieneCue(choice === 'review' ? 'UI_CONFIRM' : 'UI_ERROR');
        setDecisionFeedback(choice === 'review'
          ? 'Anda memilih meninjau bagian yang terlewat.'
          : 'Urutan belum ditinjau. Periksa tahapan sebelum menyatakan siap.'); }} /> },
    ...(isLiveWebglQa() ? { sessionPresentation: { stateLabel: 'DEV / QA DEMO', elapsedLabel: 'Tidak resmi' } } : {}),
    focusPresentation: focusingSink && !inspecting ? { objectLabel: 'Wastafel Sanitasi', exitAction: 'CANCEL' as const,
      onExit: () => { focus.exit(); } } : undefined,
    inspectionPresentation: inspecting ? { component: inspecting, view: inspection.viewState,
      returnTargetLabel: inspection.priorContext === 'FOCUS' ? 'Wastafel' : 'Ruangan',
      onInput: (intent: import('../interaction/contracts').InputIntent) => { inspection.handle(intent); },
    } : undefined,
    quickActions: inspecting ? [] : [
      ...(focusAvailable ? [{ id: 'focus' as const, label: 'Fokus pada wastafel',
        onActivate: () => { focus.enter(HYGIENE_SINK_ID); } }] : []),
      ...(inspectAvailable ? [{ id: 'inspect' as const, label: 'Periksa keran sensor',
        onActivate: () => { inspection.enter(HYGIENE_SINK_ID, HYGIENE_FAUCET_ID); } }] : []),
    ],
  };
  return (
    <SimulationShell runtime={runtime}>
      <color attach="background" args={['#f0f4f7']} />
      <SmartObjectObserver tracker={proximity} engine={engine} />
      {(deviceMode === 'mobile' || deviceMode === 'cardboard') &&
        <HygieneMobileControls engine={engine} registry={registry} proximity={proximity} />}

      <HygieneArchitecture />
      <HygieneAudioScene />
      {(isPresenting || deviceMode === 'cardboard') && <HygieneSpatialLearning
        stage={learningStage} setStage={setLearningStage} mode={learningMode} setMode={setLearningMode}
        modelIndex={modelIndex} setModelIndex={setModelIndex} currentStep={currentStep}
        reflection={reflection} setReflection={setReflection} />}
      {learningStage === 'MODELING' && <group position={[-ROOM.W / 2 + 1.22, 1.65, 0]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[1.25, 0.38, 0.05]} radius={0.04}>
          <meshStandardMaterial color="#124954" emissive="#0d5d62" emissiveIntensity={0.3} />
        </RoundedBox>
        <Text position={[0, 0.05, 0.04]} fontSize={0.06} color="white" maxWidth={1.1} textAlign="center">
          {HYGIENE_MODEL_STEPS[modelIndex]}
        </Text>
        <Text position={[0, -0.11, 0.04]} fontSize={0.04} color="#b8e1e0">DEMO · TIDAK MENGUBAH PROSEDUR</Text>
      </group>}
      <InspectionStage engine={inspection} asset={faucetAsset} />
      <HygieneStationView focus={focus} inspecting={Boolean(inspecting)} />

      {/* Sink interactives — aligned with WashStation on left wall */}
      <SinkInteractives position={[-ROOM.W / 2 + 0.5, 0, 0]} rotation={[0, Math.PI / 2, 0]} guided={learningMode === 'GUIDED'} />

      {/* Progress panel — right wall, near entry area */}
      {learningMode === 'GUIDED' && isPresenting && <HygieneProgressPanel position={[ROOM.W / 2 - 0.08, 1.85, 0.7]} rotation={[0, -Math.PI / 2, 0]} />}

      {/* Hand rubbing game — appears near sink when active */}
      <HandRubbingGame position={[-ROOM.W / 2 + 0.08, 1.5, -0.8]} rotation={[0, Math.PI / 2, 0]} />

      {/* APD check + quiz — right wall near mirror */}
      <ApdCheckAndQuiz position={[ROOM.W / 2 - 0.08, 1.5, 1.5]} rotation={[0, -Math.PI / 2, 0]}
        onIncorrect={() => { setLearningStage('DECISION'); setDecisionFeedback('Pilihan ini belum tepat untuk latihan ini. Tinjau kembali tujuan sebelum memilih.'); playHygieneCue('UI_ERROR'); }} />

      {/* Vira guide — entry area right side, not blocking sink */}
      {learningMode === 'GUIDED' && isPresenting && <HygieneVIRA position={[ROOM.W / 2 - 0.85, 0, -2.2]} rotation={[0, -Math.PI / 5, 0]} />}

      {/* Completion panel near exit */}
      <HygieneCompletionPanel />

      {/* Back to Training Room */}
      <Interactive onSelect={() => navigate('/scene/training_room')}>
        <group position={[0, 1.5, -ROOM.D / 2 + 0.14]} onClick={() => navigate('/scene/training_room')}>
          <RoundedBox args={[1.6, 0.3, 0.06]} radius={0.02}>
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </RoundedBox>
          <Text position={[0, 0, 0.04]} fontSize={0.08} color="#94a3b8" fontWeight="bold" anchorX="center">BACK TO TRAINING ROOM</Text>
        </group>
      </Interactive>

      {/* Teleport points — in front of each station, facing the station */}
      <TeleportPoint position={[0.5, 0, -2.6]} label="ENTRY" size={0.38} />
      <TeleportPoint position={[1.90, 0, -2.60]} label="BARANG PRIBADI" size={0.38} />
      <TeleportPoint position={[2.0, 0, -1.60]} label="AREA BANGKU" size={0.38} />
      <TeleportPoint position={[getHygieneOperatorPose(1.6, 60).position[0], 0,
        getHygieneOperatorPose(1.6, 60).position[2]]} label="HAND WASH APPROACH" size={0.38} />
      <TeleportPoint position={[1.9, 0, -0.22]} label="STORAGE PRODUKSI" size={0.38} />
      <TeleportPoint position={[1.85, 0, 1.55]} label="PPE CHECK" size={0.38} />
      <TeleportPoint position={[0, 0, 2.55]} label="EXIT" size={0.38} />
    </SimulationShell>
  );
}
