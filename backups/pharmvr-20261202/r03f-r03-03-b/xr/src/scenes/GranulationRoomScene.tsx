import { runtimeConfig } from '../core/config/runtime';
import { isVerifiedCompletion } from '../services/sceneEvidence';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import { PerspectiveCamera, ContactShadows, Environment, Sky, Text, Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';


import TeleportPoint from '../components/navigation/TeleportPoint';
import { useGranulationStore, type GranulationState } from '../stores/useGranulationStore';
import { GranulationArchitecture } from '../components/granulation/architecture/GranulationArchitecture';
import { HighShearGranulator, FluidBedDryer, SievingMachine } from '../components/granulation/props/GranulationMachines';
import {
  LineClearancePanel,
  ViraTutor,
  GranulationQuiz,
  ObjectivePanel,
  GranulationProcessPanel,
  type GranulationMachineLearningState,
  type GranulationProcessAction,
  type GranulationProcessMachine,
} from '../components/granulation/ui/GranulationUI';
import ProductionHotspot from '../components/production-kit/ProductionHotspot';
import { sessionManager } from '../services/SessionManager';
import { MobileSceneCompletionOverlay } from '../components/mobile/MobileSceneCompletionOverlay';
import { onSceneStarted } from '../learning/scene-flow/sceneFlowService';
import {
  granulationFlowCues,
  granulationHotspots,
  granulationLayout,
  granulationRoomBounds,
  type GranulationHotspotLayout,
} from '../data/sceneLayouts/granulationLayout';
import {
  StandardChecklistPanel,
  StandardExitCheckpointPanel,
  StandardReflectionPanel,
  StandardViraBriefingPanel,
  type ChecklistItem,
  type ExitCheckpointStatus,
} from '../components/shared/learning';
import { InteractiveObject } from '../components/common/interaction/InteractiveObject';

type ReflectionAnswer = 'A' | 'B' | 'C' | 'D';
type GranulationChecklistKey = keyof GranulationState['checklist'];
type HotspotPlacement = 'wall' | 'floor' | 'machine' | 'auto';
type GranulationWarningTarget = 'hsg' | 'wet-sieve' | 'fbd' | 'dry-sieve' | 'ipc-bmr' | 'line-clearance' | 'material' | null;
type GranulationBackendStepSlug = 'line_clearance' | 'hsg_process' | 'fbd_drying' | 'record_granulation';
type GranulationProcessWarningCode =
  | 'line_clearance_required'
  | 'material_required'
  | 'hsg_required'
  | 'wet_sieving_required'
  | 'drying_endpoint_required'
  | 'ipc_bmr_required';
type GranulationAudioStatus = 'off' | 'ready' | 'blocked';

const GRANULATION_BACKEND_STEP_SCORES: Record<GranulationBackendStepSlug, number> = {
  line_clearance: 20,
  hsg_process: 35,
  fbd_drying: 30,
  record_granulation: 15,
};

type ProceduralGranulationAudio = {
  resume: () => Promise<void>;
  setEnabled: (enabled: boolean) => void;
  setHsgRunning: (running: boolean) => void;
  setFbdRunning: (running: boolean) => void;
  playWarning: () => void;
  playConfirm: () => void;
  dispose: () => void;
};

const GRANULATION_STEP_ORDER = [
  'idle',
  'line_clearance',
  'material_check',
  'hsg_operation',
  'wet_sieving',
  'drying',
  'dry_sieving',
  'documentation',
  'quiz',
  'completed',
] as const;

const GRANULATION_REFLECTION_OPTIONS: { key: ReflectionAnswer; label: string }[] = [
  { key: 'A', label: 'A. Agar granul terlihat lebih banyak.' },
  { key: 'B', label: 'B. Untuk memastikan granul memenuhi parameter mutu, mencegah masalah pada pencampuran/tabletting, dan menjaga ketertelusuran proses.' },
  { key: 'C', label: 'C. Agar proses pengeringan bisa dilewati.' },
  { key: 'D', label: 'D. Agar operator tidak perlu mencatat batch record.' },
];

const GRANULATION_CHECKLIST_KEYS: GranulationChecklistKey[] = [
  'roomClean',
  'machineCleaned',
  'noPreviousBatch',
  'labelsCorrect',
  'sopAvailable',
  'materialApproved',
];

const GRANULATION_DEMO_DURATION_SECONDS = 45;

type GranulationDemoMachineState = 'OFF' | 'READY' | 'RUNNING' | 'COMPLETED';

type GranulationDemoFrame = {
  title: string;
  subtitle: string;
  detail: string;
  activeZone: string;
  hsgDemoState: GranulationDemoMachineState;
  fbdDemoState: GranulationDemoMachineState;
  wetSieveRunning: boolean;
  drySieveRunning: boolean;
  hsgState: GranulationMachineLearningState;
  wetSieveState: GranulationMachineLearningState;
  fbdState: GranulationMachineLearningState;
  drySieveState: GranulationMachineLearningState;
  ipcState: GranulationMachineLearningState;
};

function resolveGranulationDemoFrame(elapsedSeconds: number): GranulationDemoFrame {
  if (elapsedSeconds < 4) {
    return {
      title: 'Ruang Granulasi',
      subtitle: 'Granulation Room',
      detail: 'Cleanroom shell, coved corners, recessed lights, HVAC diffuser, and return grille.',
      activeZone: 'Cleanroom Architecture',
      hsgDemoState: 'OFF',
      fbdDemoState: 'OFF',
      wetSieveRunning: false,
      drySieveRunning: false,
      hsgState: 'IDLE',
      wetSieveState: 'IDLE',
      fbdState: 'IDLE',
      drySieveState: 'IDLE',
      ipcState: 'IDLE',
    };
  }
  if (elapsedSeconds < 8) {
    return {
      title: 'Line Clearance',
      subtitle: 'Material flow verified',
      detail: 'Room clear, previous batch removed, approved materials staged for GMP processing.',
      activeZone: 'Line Clearance + Material Flow',
      hsgDemoState: 'READY',
      fbdDemoState: 'OFF',
      wetSieveRunning: false,
      drySieveRunning: false,
      hsgState: 'READY',
      wetSieveState: 'IDLE',
      fbdState: 'IDLE',
      drySieveState: 'IDLE',
      ipcState: 'IDLE',
    };
  }
  if (elapsedSeconds < 14) {
    const running = elapsedSeconds >= 10;
    return {
      title: running ? 'HSG Running' : 'HSG Ready',
      subtitle: 'Binder addition and wet mass endpoint',
      detail: running
        ? 'Impeller and chopper cues show controlled wet granulation.'
        : 'High shear granulator is ready with CPPs in range.',
      activeZone: 'High Shear Granulator',
      hsgDemoState: running ? 'RUNNING' : 'READY',
      fbdDemoState: 'OFF',
      wetSieveRunning: false,
      drySieveRunning: false,
      hsgState: running ? 'RUNNING' : 'READY',
      wetSieveState: 'IDLE',
      fbdState: 'IDLE',
      drySieveState: 'IDLE',
      ipcState: 'IDLE',
    };
  }
  if (elapsedSeconds < 18) {
    return {
      title: 'Wet Sieve Active',
      subtitle: 'Wet granule sizing',
      detail: 'Oscillating wet sieve breaks lumps before fluid bed drying.',
      activeZone: 'Wet Sieve',
      hsgDemoState: 'COMPLETED',
      fbdDemoState: 'READY',
      wetSieveRunning: true,
      drySieveRunning: false,
      hsgState: 'COMPLETED',
      wetSieveState: 'RUNNING',
      fbdState: 'READY',
      drySieveState: 'IDLE',
      ipcState: 'IDLE',
    };
  }
  if (elapsedSeconds < 26) {
    return {
      title: 'FBD Running',
      subtitle: 'Airflow and drying endpoint',
      detail: 'Granules are fluidized from below through the clear chamber.',
      activeZone: 'Fluid Bed Dryer',
      hsgDemoState: 'COMPLETED',
      fbdDemoState: 'RUNNING',
      wetSieveRunning: false,
      drySieveRunning: false,
      hsgState: 'COMPLETED',
      wetSieveState: 'COMPLETED',
      fbdState: 'RUNNING',
      drySieveState: 'IDLE',
      ipcState: 'IDLE',
    };
  }
  if (elapsedSeconds < 31) {
    return {
      title: 'Dry Sieve Active',
      subtitle: 'Final granule sizing',
      detail: 'Dry granules pass through final sizing before IPC and BMR review.',
      activeZone: 'Dry Sieve',
      hsgDemoState: 'COMPLETED',
      fbdDemoState: 'COMPLETED',
      wetSieveRunning: false,
      drySieveRunning: true,
      hsgState: 'COMPLETED',
      wetSieveState: 'COMPLETED',
      fbdState: 'COMPLETED',
      drySieveState: 'RUNNING',
      ipcState: 'READY',
    };
  }
  if (elapsedSeconds < 37) {
    return {
      title: 'IPC / BMR Checkpoint',
      subtitle: 'Moisture, granule size, and documentation',
      detail: 'Quality checkpoint confirms IPC OK and batch record traceability.',
      activeZone: 'IPC + BMR',
      hsgDemoState: 'COMPLETED',
      fbdDemoState: 'COMPLETED',
      wetSieveRunning: false,
      drySieveRunning: false,
      hsgState: 'COMPLETED',
      wetSieveState: 'COMPLETED',
      fbdState: 'COMPLETED',
      drySieveState: 'COMPLETED',
      ipcState: 'RUNNING',
    };
  }
  return {
    title: 'Process Complete',
    subtitle: 'CPOB Ready | IPC OK | BMR Complete',
    detail: 'Granulation batch is ready to proceed to the next manufacturing stage.',
    activeZone: 'Summary',
    hsgDemoState: 'COMPLETED',
    fbdDemoState: 'COMPLETED',
    wetSieveRunning: false,
    drySieveRunning: false,
    hsgState: 'COMPLETED',
    wetSieveState: 'COMPLETED',
    fbdState: 'COMPLETED',
    drySieveState: 'COMPLETED',
    ipcState: 'COMPLETED',
  };
}

const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/granulation/post';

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
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Granulation. Route: ${POSTTEST_ROUTE_LABEL}`);
}

function createNoiseBuffer(audioContext: AudioContext, durationSeconds = 2) {
  const frameCount = audioContext.sampleRate * durationSeconds;
  const buffer = audioContext.createBuffer(1, frameCount, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    data[i] = (Math.random() * 2 - 1) * 0.35;
  }
  return buffer;
}

function rampGain(gain: GainNode, target: number, durationSeconds = 0.18) {
  const now = gain.context.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  gain.gain.linearRampToValueAtTime(target, now + durationSeconds);
}

function createProceduralGranulationAudio(): ProceduralGranulationAudio {
  const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextCtor) {
    throw new Error('Web Audio API tidak tersedia.');
  }

  const audioContext = new AudioContextCtor() as AudioContext;
  const masterGain = audioContext.createGain();
  masterGain.gain.value = 0;
  masterGain.connect(audioContext.destination);

  const ambienceGain = audioContext.createGain();
  ambienceGain.gain.value = 0.025;
  ambienceGain.connect(masterGain);

  const ambienceFilter = audioContext.createBiquadFilter();
  ambienceFilter.type = 'lowpass';
  ambienceFilter.frequency.value = 420;
  ambienceFilter.connect(ambienceGain);

  const ambienceSource = audioContext.createBufferSource();
  ambienceSource.buffer = createNoiseBuffer(audioContext, 3);
  ambienceSource.loop = true;
  ambienceSource.connect(ambienceFilter);
  ambienceSource.start();

  const hsgGain = audioContext.createGain();
  hsgGain.gain.value = 0;
  hsgGain.connect(masterGain);

  const hsgFilter = audioContext.createBiquadFilter();
  hsgFilter.type = 'lowpass';
  hsgFilter.frequency.value = 260;
  hsgFilter.connect(hsgGain);

  const hsgOscillator = audioContext.createOscillator();
  hsgOscillator.type = 'sawtooth';
  hsgOscillator.frequency.value = 72;
  hsgOscillator.connect(hsgFilter);
  hsgOscillator.start();

  const fbdGain = audioContext.createGain();
  fbdGain.gain.value = 0;
  fbdGain.connect(masterGain);

  const fbdFilter = audioContext.createBiquadFilter();
  fbdFilter.type = 'bandpass';
  fbdFilter.frequency.value = 760;
  fbdFilter.Q.value = 0.75;
  fbdFilter.connect(fbdGain);

  const fbdSource = audioContext.createBufferSource();
  fbdSource.buffer = createNoiseBuffer(audioContext, 2);
  fbdSource.loop = true;
  fbdSource.connect(fbdFilter);
  fbdSource.start();

  const playTone = (frequency: number, durationSeconds: number, type: OscillatorType, volume: number) => {
    if (audioContext.state !== 'running') return;
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.linearRampToValueAtTime(0.001, now + durationSeconds);
    oscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start(now);
    oscillator.stop(now + durationSeconds + 0.03);
  };

  return {
    resume: () => audioContext.resume(),
    setEnabled: (enabled) => rampGain(masterGain, enabled ? 0.35 : 0, 0.22),
    setHsgRunning: (running) => rampGain(hsgGain, running ? 0.034 : 0, 0.28),
    setFbdRunning: (running) => rampGain(fbdGain, running ? 0.048 : 0, 0.28),
    playWarning: () => {
      playTone(880, 0.14, 'square', 0.06);
      window.setTimeout(() => playTone(660, 0.12, 'square', 0.045), 150);
    },
    playConfirm: () => {
      playTone(660, 0.16, 'sine', 0.042);
      window.setTimeout(() => playTone(880, 0.2, 'sine', 0.035), 120);
    },
    dispose: () => {
      try {
        ambienceSource.stop();
        hsgOscillator.stop();
        fbdSource.stop();
      } catch {
        // Sources may already be stopped during browser teardown.
      }
      ambienceSource.disconnect();
      hsgOscillator.disconnect();
      fbdSource.disconnect();
      masterGain.disconnect();
      void audioContext.close();
    },
  };
}

async function ensureGranulationSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === 'granulation') return true;
  return sessionManager.startSession('granulation');
}

function resolveHotspotPlacement(hotspot: GranulationHotspotLayout): HotspotPlacement {
  if (hotspot.panelPlacement === 'checkpoint') return 'machine';
  return hotspot.panelPlacement;
}

const StatusBoard: React.FC<{
  title: string;
  subtitle: string;
  status: string;
  color: string;
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({ title, subtitle, status, color, position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0.035, -0.035, -0.035]}>
      <planeGeometry args={[1.5, 0.42]} />
      <meshStandardMaterial color="#020617" transparent opacity={0.2} />
    </mesh>
    <mesh>
      <boxGeometry args={[1.42, 0.38, 0.035]} />
      <meshStandardMaterial color="#0f172a" metalness={0.35} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.15, 0.026]}>
      <planeGeometry args={[1.24, 0.018]} />
      <meshBasicMaterial color={color} transparent opacity={0.88} />
    </mesh>
    <Text position={[-0.63, 0.08, 0.034]} fontSize={0.045} color="#f8fafc" fontWeight="bold" anchorX="left" maxWidth={1.1}>
      {title}
    </Text>
    <Text position={[-0.63, -0.02, 0.034]} fontSize={0.028} color="#cbd5e1" anchorX="left" maxWidth={1.05}>
      {subtitle}
    </Text>
    <Text position={[0.47, -0.13, 0.034]} fontSize={0.038} color={color} fontWeight="bold" anchorX="center" maxWidth={0.7}>
      {status}
    </Text>
  </group>
);

function GranulationEvidenceQaHelper({
  visible,
  sequenceRunning,
  completionStatus,
  statusText,
  onInspectAllHotspots,
  onRunProcessSequence,
  onTriggerWarning,
  onTriggerWrongMiniReview,
  onCompleteScene,
}: {
  visible: boolean;
  sequenceRunning: boolean;
  completionStatus: 'idle' | 'completing' | 'success' | 'error';
  statusText: string;
  onInspectAllHotspots: () => void | Promise<void>;
  onRunProcessSequence: () => void;
  onTriggerWarning: () => void;
  onTriggerWrongMiniReview: () => void;
  onCompleteScene: () => void;
}) {
  if (!visible) return null;

  const disabled = sequenceRunning || completionStatus === 'completing';
  const buttonStyle: React.CSSProperties = {
    border: '1px solid rgba(125, 211, 252, 0.5)',
    background: 'rgba(15, 23, 42, 0.92)',
    color: '#e0f2fe',
    borderRadius: 6,
    padding: '7px 9px',
    fontSize: 11,
    fontWeight: 800,
    textAlign: 'left',
    cursor: disabled ? 'wait' : 'pointer',
  };

  return (
    <Html fullscreen>
      <div
        style={{
          position: 'absolute',
          left: 16,
          top: 88,
          width: 238,
          padding: 12,
          borderRadius: 8,
          border: '1px solid rgba(56, 189, 248, 0.5)',
          background: 'rgba(2, 6, 23, 0.86)',
          color: '#e2e8f0',
          fontFamily: 'Inter, system-ui, sans-serif',
          pointerEvents: 'auto',
          zIndex: 1000002,
          boxShadow: '0 18px 42px rgba(15, 23, 42, 0.28)',
        }}
      >
        <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: 1.4, color: '#7dd3fc' }}>
          GRANULATION EVIDENCE QA
        </div>
        <div style={{ marginTop: 6, fontSize: 11, lineHeight: 1.35, color: '#cbd5e1' }}>
          {statusText}
        </div>
        <div style={{ display: 'grid', gap: 7, marginTop: 10 }}>
          <button type="button" style={buttonStyle} disabled={disabled} onClick={onInspectAllHotspots}>
            Inspect All Hotspots
          </button>
          <button type="button" style={buttonStyle} disabled={disabled} onClick={onRunProcessSequence}>
            Run Process Sequence
          </button>
          <button type="button" style={buttonStyle} disabled={disabled} onClick={onTriggerWarning}>
            Trigger Warning
          </button>
          <button type="button" style={buttonStyle} disabled={disabled} onClick={onTriggerWrongMiniReview}>
            Trigger Wrong Mini Review
          </button>
          <button type="button" style={buttonStyle} disabled={disabled} onClick={onCompleteScene}>
            Complete Scene
          </button>
        </div>
      </div>
    </Html>
  );
}

function GranulationCinematicOverlay({
  visible,
  frame,
  elapsedSeconds,
  running,
}: {
  visible: boolean;
  frame: GranulationDemoFrame;
  elapsedSeconds: number;
  running: boolean;
}) {
  if (!visible) return null;
  const progress = Math.min(1, elapsedSeconds / GRANULATION_DEMO_DURATION_SECONDS);

  return (
    <Html fullscreen>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          fontFamily: 'Inter, system-ui, sans-serif',
          color: '#e0f2fe',
          textShadow: '0 2px 18px rgba(2, 6, 23, 0.7)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 28,
            top: 28,
            maxWidth: 520,
            padding: '14px 16px',
            borderLeft: '4px solid rgba(56, 189, 248, 0.95)',
            background: 'linear-gradient(90deg, rgba(2, 6, 23, 0.72), rgba(2, 6, 23, 0.24))',
          }}
        >
          <div style={{ fontSize: 34, lineHeight: 1.05, fontWeight: 900 }}>
            {frame.title}
          </div>
          <div style={{ marginTop: 6, fontSize: 17, fontWeight: 800, color: '#bae6fd' }}>
            {frame.subtitle}
          </div>
          <div style={{ marginTop: 8, fontSize: 13, lineHeight: 1.45, color: '#f8fafc' }}>
            {frame.detail}
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            right: 28,
            top: 32,
            padding: '10px 13px',
            borderRadius: 8,
            background: 'rgba(15, 23, 42, 0.78)',
            border: '1px solid rgba(125, 211, 252, 0.36)',
            fontSize: 12,
            fontWeight: 900,
            letterSpacing: 1.2,
          }}
        >
          {running ? 'DEMO RUNNING' : 'DEMO PAUSED'}
        </div>

        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 30,
            width: 'min(560px, calc(100vw - 48px))',
            transform: 'translateX(-50%)',
            padding: 12,
            borderRadius: 8,
            background: 'rgba(2, 6, 23, 0.76)',
            border: '1px solid rgba(56, 189, 248, 0.32)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12, fontWeight: 900 }}>
            <span>{frame.activeZone}</span>
            <span>{Math.round(elapsedSeconds)}s / {GRANULATION_DEMO_DURATION_SECONDS}s</span>
          </div>
          <div style={{ marginTop: 9, height: 7, borderRadius: 999, background: 'rgba(148, 163, 184, 0.24)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progress * 100}%`,
                height: '100%',
                borderRadius: 999,
                background: 'linear-gradient(90deg, #22c55e, #38bdf8)',
              }}
            />
          </div>
        </div>
      </div>
    </Html>
  );
}

function GranulationDemoControlPanel({
  visible,
  running,
  elapsedSeconds,
  onStart,
  onPause,
  onRestart,
  onHideUi,
}: {
  visible: boolean;
  running: boolean;
  elapsedSeconds: number;
  onStart: () => void;
  onPause: () => void;
  onRestart: () => void;
  onHideUi: () => void;
}) {
  if (!visible) return null;

  const buttonStyle: React.CSSProperties = {
    border: '1px solid rgba(125, 211, 252, 0.45)',
    background: 'rgba(15, 23, 42, 0.92)',
    color: '#e0f2fe',
    borderRadius: 6,
    padding: '7px 9px',
    fontSize: 11,
    fontWeight: 850,
    cursor: 'pointer',
  };

  return (
    <Html fullscreen>
      <div
        style={{
          position: 'fixed',
          right: 22,
          top: 148,
          width: 286,
          padding: 12,
          borderRadius: 8,
          border: '1px solid rgba(56, 189, 248, 0.5)',
          background: 'rgba(2, 6, 23, 0.92)',
          color: '#e2e8f0',
          fontFamily: 'Inter, system-ui, sans-serif',
          pointerEvents: 'auto',
          zIndex: 2147483647,
          boxShadow: '0 18px 42px rgba(15, 23, 42, 0.42)',
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 900, letterSpacing: 1.3, color: '#7dd3fc' }}>
          CINEMATIC DEMO
        </div>
        <div style={{ marginTop: 5, fontSize: 12, color: '#cbd5e1' }}>
          {running ? 'Playing' : 'Paused'} at {Math.round(elapsedSeconds)}s
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginTop: 10 }}>
          <button type="button" style={buttonStyle} onClick={onStart}>Start Demo</button>
          <button type="button" style={buttonStyle} onClick={onPause}>Pause Demo</button>
          <button type="button" style={buttonStyle} onClick={onRestart}>Restart Demo</button>
          <button
            type="button"
            style={{ ...buttonStyle, gridColumn: '1 / -1', background: 'rgba(14, 165, 233, 0.94)', color: '#f8fafc' }}
            onClick={onHideUi}
          >
            Hide UI for Recording
          </button>
        </div>
      </div>
    </Html>
  );
}

const FloorCue: React.FC<{
  label: string;
  position: [number, number, number];
  rotationY: number;
  color: string;
}> = ({ label, position, rotationY, color }) => (
  <group position={position} rotation={[-Math.PI / 2, 0, rotationY]}>
    <mesh position={[0, 0, -0.002]}>
      <planeGeometry args={[1.52, 0.28]} />
      <meshBasicMaterial color={color} transparent opacity={0.18} depthWrite={false} />
    </mesh>
    <mesh position={[0.58, 0, 0.002]}>
      <coneGeometry args={[0.16, 0.28, 3]} />
      <meshBasicMaterial color={color} transparent opacity={0.62} depthWrite={false} />
    </mesh>
    <Text position={[-0.12, 0, 0.008]} fontSize={0.07} color={color} fontWeight="bold" anchorX="center">
      {label}
    </Text>
  </group>
);

const EquipmentReadinessTag: React.FC<{
  title: string;
  detail: string;
  position: [number, number, number];
  color?: string;
}> = ({ title, detail, position, color = '#22d3ee' }) => (
  <group position={position}>
    <mesh position={[0.025, -0.025, -0.03]}>
      <planeGeometry args={[1.24, 0.32]} />
      <meshStandardMaterial color="#020617" transparent opacity={0.18} />
    </mesh>
    <mesh>
      <boxGeometry args={[1.16, 0.28, 0.035]} />
      <meshStandardMaterial color="#0f172a" metalness={0.28} roughness={0.32} />
    </mesh>
    <mesh position={[0, 0.112, 0.026]}>
      <planeGeometry args={[1.02, 0.014]} />
      <meshBasicMaterial color={color} transparent opacity={0.88} />
    </mesh>
    <Text position={[0, 0.045, 0.034]} fontSize={0.044} color="#f8fafc" fontWeight="bold" maxWidth={1.02}>
      {title}
    </Text>
    <Text position={[0, -0.07, 0.034]} fontSize={0.028} color={color} fontWeight="bold" maxWidth={1.02}>
      {detail}
    </Text>
  </group>
);

const MACHINE_TAG_COLORS: Record<GranulationMachineLearningState, string> = {
  OFF: '#64748b',
  IDLE: '#94a3b8',
  READY: '#38bdf8',
  RUNNING: '#facc15',
  WARNING: '#fb923c',
  ERROR: '#ef4444',
  COMPLETED: '#22c55e',
};

const MACHINE_STATUS_COPY: Record<GranulationMachineLearningState, string> = {
  OFF: 'OFF',
  IDLE: 'IDLE',
  READY: 'READY',
  RUNNING: 'RUN',
  WARNING: 'WARN',
  ERROR: 'ERROR',
  COMPLETED: 'DONE',
};

const StatusPulseRing: React.FC<{
  active: boolean;
  color: string;
  radius?: number;
}> = ({ active, color, radius = 0.16 }) => {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!ringRef.current) return;
    if (active) {
      ringRef.current.rotation.z += delta * 2.4;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.2) * 0.08;
      ringRef.current.scale.setScalar(pulse);
    } else {
      ringRef.current.rotation.z *= Math.max(0, 1 - delta * 5);
      ringRef.current.scale.setScalar(1);
    }
  });

  return (
    <mesh ref={ringRef} rotation={[0, 0, 0]}>
      <torusGeometry args={[radius, 0.012, 8, 36]} />
      <meshBasicMaterial color={color} transparent opacity={active ? 0.82 : 0.16} depthWrite={false} />
    </mesh>
  );
};

const MachineStatusBadge: React.FC<{
  label: string;
  state: GranulationMachineLearningState;
  detail: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
}> = ({ label, state, detail, position, rotation = [0, 0, 0], width = 0.86 }) => {
  const color = MACHINE_TAG_COLORS[state];
  const active = state === 'RUNNING' || state === 'WARNING' || state === 'ERROR';

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0.025, -0.025, -0.026]}>
        <planeGeometry args={[width + 0.08, 0.36]} />
        <meshStandardMaterial color="#020617" transparent opacity={0.2} />
      </mesh>
      <mesh>
        <boxGeometry args={[width, 0.3, 0.035]} />
        <meshStandardMaterial color="#0f172a" metalness={0.32} roughness={0.32} />
      </mesh>
      <mesh position={[-width / 2 + 0.1, 0.055, 0.032]}>
        <sphereGeometry args={[0.045, 18, 18]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 0.52 : 0.12} roughness={0.2} />
      </mesh>
      <group position={[-width / 2 + 0.1, 0.055, 0.045]}>
        <StatusPulseRing active={state === 'RUNNING' || state === 'WARNING'} color={color} radius={0.075} />
      </group>
      <Text position={[-width / 2 + 0.18, 0.075, 0.035]} fontSize={0.035} color="#f8fafc" anchorX="left" fontWeight="bold" maxWidth={0.42}>
        {label}
      </Text>
      <Text position={[width / 2 - 0.08, 0.075, 0.035]} fontSize={0.032} color={color} anchorX="right" fontWeight="bold">
        {MACHINE_STATUS_COPY[state]}
      </Text>
      <Text position={[-width / 2 + 0.1, -0.055, 0.035]} fontSize={0.023} color="#cbd5e1" anchorX="left" maxWidth={width - 0.18}>
        {detail}
      </Text>
      {(state === 'WARNING' || state === 'ERROR') && (
        <Text position={[width / 2 - 0.08, -0.055, 0.04]} fontSize={0.06} color={color} anchorX="right" fontWeight="bold">
          !
        </Text>
      )}
      {state === 'COMPLETED' && (
        <Text position={[width / 2 - 0.08, -0.055, 0.04]} fontSize={0.038} color={color} anchorX="right" fontWeight="bold">
          OK
        </Text>
      )}
    </group>
  );
};

const FlowArrowCue: React.FC<{
  active: boolean;
  color: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  label?: string;
}> = ({ active, color, position, rotation = [0, 0, 0], label }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = position[1] + (active ? Math.sin(state.clock.elapsedTime * 4) * 0.025 : 0);
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[0.52, 0.026, 0.026]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.72 : 0.2} depthWrite={false} />
      </mesh>
      <mesh position={[0.3, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.07, 0.16, 3]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.82 : 0.24} depthWrite={false} />
      </mesh>
      {label && (
        <Text position={[0, -0.08, 0.012]} fontSize={0.034} color={color} fontWeight="bold">
          {label}
        </Text>
      )}
    </group>
  );
};

const FbdAirflowCues: React.FC<{
  state: GranulationMachineLearningState;
}> = ({ state }) => {
  const active = state === 'RUNNING';
  const color = state === 'WARNING' || state === 'ERROR' ? '#fb923c' : '#38bdf8';
  const opacity = active ? 0.52 : state === 'COMPLETED' ? 0.2 : 0.08;

  return (
    <group position={[4.5, 2.2, -2.5]}>
      {[-0.36, 0, 0.36].map((x, index) => (
        <group key={x} position={[x, index % 2 === 0 ? -0.06 : 0.08, 1.05]}>
          <FlowArrowCue
            active={active}
            color={color}
            position={[0, 0, 0]}
            rotation={[Math.PI / 2, 0, Math.PI / 2]}
          />
        </group>
      ))}
      <mesh position={[0, 0.8, 1.05]}>
        <planeGeometry args={[1.05, 0.52]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
      </mesh>
      <Text position={[0, 1.12, 1.06]} fontSize={0.05} color={color} fontWeight="bold">
        {active ? 'AIRFLOW AKTIF' : state === 'COMPLETED' ? 'LOD OK' : 'AIRFLOW'}
      </Text>
    </group>
  );
};

const IpcDocumentCue: React.FC<{
  state: GranulationMachineLearningState;
}> = ({ state }) => {
  const color = MACHINE_TAG_COLORS[state];

  return (
    <group position={[0, 1.28, -3.04]} rotation={[-0.18, 0, 0]}>
      <mesh position={[0, 0, -0.015]} castShadow>
        <boxGeometry args={[0.72, 0.5, 0.026]} />
        <meshStandardMaterial color="#f8fafc" metalness={0.08} roughness={0.46} />
      </mesh>
      <mesh position={[0, -0.02, 0.002]}>
        <planeGeometry args={[0.58, 0.34]} />
        <meshBasicMaterial color="#e2e8f0" />
      </mesh>
      <Text position={[0, 0.11, 0.018]} fontSize={0.04} color="#0f172a" fontWeight="bold">
        BMR / IPC
      </Text>
      <Text position={[0, -0.005, 0.018]} fontSize={0.028} color="#475569">
        Batch evidence
      </Text>
      <mesh position={[0, -0.15, 0.024]}>
        <boxGeometry args={[0.44, 0.085, 0.018]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={state === 'COMPLETED' ? 0.26 : 0.08} roughness={0.28} />
      </mesh>
      <Text position={[0, -0.15, 0.038]} fontSize={0.031} color="#ffffff" fontWeight="bold">
        {state === 'COMPLETED' ? 'TERVERIFIKASI' : state === 'READY' ? 'SIAP CEK' : MACHINE_STATUS_COPY[state]}
      </Text>
    </group>
  );
};

const GranulationMachineStateCues: React.FC<{
  hsgState: GranulationMachineLearningState;
  wetSieveState: GranulationMachineLearningState;
  fbdState: GranulationMachineLearningState;
  drySieveState: GranulationMachineLearningState;
  ipcState: GranulationMachineLearningState;
}> = ({ hsgState, wetSieveState, fbdState, drySieveState, ipcState }) => (
  <group>
    <MachineStatusBadge
      label="HSG"
      state={hsgState}
      detail={hsgState === 'RUNNING' ? 'Impeller dan chopper aktif' : hsgState === 'READY' ? 'Siap binder dan start' : hsgState === 'COMPLETED' ? 'Endpoint wet mass tercapai' : 'Menunggu material'}
      position={[-4.68, 3.04, -2.25]}
      rotation={[0, 0.38, 0]}
      width={0.74}
    />
    <group position={[-4.0, 1.72, -1.18]} rotation={[Math.PI / 2, 0, 0]}>
      <StatusPulseRing active={hsgState === 'RUNNING'} color={MACHINE_TAG_COLORS[hsgState]} radius={0.34} />
    </group>

    <FlowArrowCue active={wetSieveState === 'RUNNING'} color={MACHINE_TAG_COLORS[wetSieveState]} position={[0.35, 1.32, 1.05]} rotation={[0, 0, 0]} label="TRANSFER" />

    <MachineStatusBadge
      label="FBD"
      state={fbdState}
      detail={fbdState === 'RUNNING' ? 'Udara proses mengeringkan granul' : fbdState === 'COMPLETED' ? 'LOD dalam batas' : 'Menunggu wet sieve'}
      position={[4.5, 4.25, -1.05]}
      rotation={[0, -0.24, 0]}
    />
    <FbdAirflowCues state={fbdState} />

    <MachineStatusBadge
      label="Dry Sieve"
      state={drySieveState}
      detail={drySieveState === 'RUNNING' ? 'Sizing granul kering aktif' : drySieveState === 'COMPLETED' ? 'Siap IPC/BMR' : 'Menunggu LOD OK'}
      position={[6.28, 2.34, 1.22]}
      rotation={[0, -Math.PI / 2, 0]}
      width={0.96}
    />
    <FlowArrowCue active={drySieveState === 'RUNNING'} color={MACHINE_TAG_COLORS[drySieveState]} position={[6.16, 1.3, 0.0]} rotation={[0, -Math.PI / 2, 0]} label="SIZING" />

    <MachineStatusBadge
      label="IPC/BMR"
      state={ipcState}
      detail={ipcState === 'COMPLETED' ? 'Dokumen dan IPC lengkap' : ipcState === 'READY' ? 'Siap verifikasi' : 'Menunggu proses selesai'}
      position={[0, 1.82, -3.15]}
      rotation={[0, 0, 0]}
      width={0.94}
    />
    <IpcDocumentCue state={ipcState} />
  </group>
);

const GranulationAudioTogglePanel: React.FC<{
  enabled: boolean;
  status: GranulationAudioStatus;
  onToggle: () => void;
}> = ({ enabled, status, onToggle }) => {
  const color = enabled ? '#22c55e' : status === 'blocked' ? '#fb923c' : '#38bdf8';
  const title = enabled ? 'Audio: Aktif' : 'Audio: Nonaktif';
  const detail = status === 'blocked'
    ? 'Klik ulang jika browser menahan audio.'
    : enabled
      ? 'HVAC + mesin mengikuti proses.'
      : 'Klik untuk ambience dan cue mesin.';

  return (
    <group position={[-6.7, 3.0, 2.02]} rotation={[0, Math.PI / 2, 0]}>
      <InteractiveObject onSelect={onToggle}>
        <group userData={{ interactive: true, onClick: onToggle }}>
          <mesh position={[0.018, -0.018, -0.018]}>
            <planeGeometry args={[1.26, 0.32]} />
            <meshStandardMaterial color="#020617" transparent opacity={0.22} />
          </mesh>
          <mesh>
            <boxGeometry args={[1.18, 0.28, 0.034]} />
            <meshStandardMaterial color="#0f172a" metalness={0.28} roughness={0.35} />
          </mesh>
          <mesh position={[-0.46, 0.04, 0.03]}>
            <sphereGeometry args={[0.04, 18, 18]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={enabled ? 0.48 : 0.14} />
          </mesh>
          <Text position={[-0.38, 0.055, 0.035]} fontSize={0.034} color="#f8fafc" anchorX="left" fontWeight="bold" maxWidth={0.84}>
            {title}
          </Text>
          <Text position={[-0.46, -0.055, 0.035]} fontSize={0.022} color={color} anchorX="left" maxWidth={1.0}>
            {detail}
          </Text>
        </group>
      </InteractiveObject>
    </group>
  );
};

const GranulationStatusAndFlowCues: React.FC<{
  hsgState: GranulationMachineLearningState;
  wetSieveState: GranulationMachineLearningState;
  fbdState: GranulationMachineLearningState;
  drySieveState: GranulationMachineLearningState;
}> = ({ hsgState, wetSieveState, fbdState, drySieveState }) => (
  <group>
    <StatusBoard
      title="RUANG GRANULASI"
      subtitle="Wet granulation controlled area"
      status="CPOB READY"
      color="#38bdf8"
      position={[0, 2.55, 4.82]}
      rotation={[0, Math.PI, 0]}
    />
    <StatusBoard
      title="CLEANING STATUS"
      subtitle="Area dibersihkan, label lama dilepas"
      status="CLEANED"
      color="#22c55e"
      position={[-6.62, 1.68, -0.35]}
      rotation={[0, Math.PI / 2, 0]}
    />
    <StatusBoard
      title="EQUIPMENT STATUS"
      subtitle="HSG, FBD, sieve: clean/calibrated"
      status="READY"
      color="#facc15"
      position={[6.62, 1.68, -0.35]}
      rotation={[0, -Math.PI / 2, 0]}
    />
    <StatusBoard
      title="IPC / QA CHECKPOINT"
      subtitle="LOD, ukuran granul, BMR"
      status="VERIFY"
      color="#a78bfa"
      position={[0, 1.38, -4.72]}
    />
    {granulationFlowCues.map((cue) => (
      <FloorCue
        key={cue.id}
        label={cue.label}
        position={cue.position}
        rotationY={cue.rotationY}
        color={cue.color}
      />
    ))}
    <EquipmentReadinessTag
      title="HSG-600"
      detail={`CLEAN / CALIBRATED / ${hsgState}`}
      position={[-4.0, 2.74, -2.0]}
      color={MACHINE_TAG_COLORS[hsgState]}
    />
    <EquipmentReadinessTag
      title="WET SIEVE"
      detail={`SCREEN VERIFIED / ${wetSieveState}`}
      position={[0, 2.28, 0.5]}
      color={MACHINE_TAG_COLORS[wetSieveState]}
    />
    <EquipmentReadinessTag
      title="FBD-1000"
      detail={`AIRFLOW + FILTER / ${fbdState}`}
      position={[4.5, 4.08, -2.5]}
      color={MACHINE_TAG_COLORS[fbdState]}
    />
    <EquipmentReadinessTag
      title="DRY SIEVE"
      detail={`MESH / BIN / ${drySieveState}`}
      position={[6.12, 2.38, 0.5]}
      color={MACHINE_TAG_COLORS[drySieveState]}
    />
  </group>
);

const GranulationLearningHotspots: React.FC<{
  activeHotspotId: string | null;
  visitedHotspotIds: string[];
  onOpen: (hotspotId: string) => void;
  onActiveChange: (hotspotId: string | null) => void;
}> = ({ activeHotspotId, visitedHotspotIds, onOpen, onActiveChange }) => (
  <group>
    {granulationHotspots.map((hotspot, index) => (
      <ProductionHotspot
        key={hotspot.id}
        id={hotspot.id}
        sceneId="GRANULATION"
        title={hotspot.title}
        subtitle={hotspot.subtitle}
        shortText={hotspot.shortText}
        riskText={hotspot.riskText}
        cpobAspect={hotspot.cppCue ? `CPP: ${hotspot.cppCue}` : 'CPOB readiness'}
        sections={[
          { label: 'Fungsi', text: hotspot.shortText, accent: 'cyan' },
          { label: 'Risiko', text: hotspot.riskText, accent: 'yellow' },
          {
            label: 'Aksi Mahasiswa',
            text: `Inspeksi titik ${String(index + 1).padStart(2, '0')} dan hubungkan dengan bukti batch.`,
            accent: 'green',
          },
        ]}
        position={hotspot.position}
        panelOffset={hotspot.panelOffset}
        panelNormal={hotspot.panelNormal}
        panelPlacement={resolveHotspotPlacement(hotspot)}
        panelScale={0.96}
        compact={false}
        panelLayout="educational"
        roomBounds={granulationRoomBounds}
        roomCenter={[0, 1.45, 0]}
        markerScale={hotspot.panelPlacement === 'machine' ? 0.52 : hotspot.panelPlacement === 'checkpoint' ? 0.58 : 0.64}
        activeHotspotId={activeHotspotId}
        visited={visitedHotspotIds.includes(hotspot.id)}
        onOpen={onOpen}
        onActiveChange={onActiveChange}
      />
    ))}
  </group>
);

// --- Sub-component: Image-Matched Environment & Flow ---
const PremiumEnvironment: React.FC = () => (
  <group>
    {/* Local Machine Lighting */}
    <group position={[-4, 3.8, -2]}><pointLight intensity={2} distance={8} color="#bae6fd" /></group>
    <group position={[4.5, 3.8, -2.5]}><pointLight intensity={2} distance={8} color="#bae6fd" /></group>

    {/* Cyan Navigation Rings (Matched to Image) */}
    {[
      { pos: [0, 0.006, 3], label: "1" },
      { pos: [-4, 0.006, 1], label: "2" },
      { pos: [0, 0.006, 1], label: "3" },
      { pos: [4.5, 0.006, 1], label: "4" },
      { pos: [6.8, 0.006, 1], label: "5" },
    ].map((cp, i) => (
      <group key={i} position={cp.pos as [number, number, number]}>
        <mesh rotation={[-Math.PI/2, 0, 0]}>
          <ringGeometry args={[0.16, 0.2, 32]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.28} depthWrite={false} />
        </mesh>
        <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.001, 0]}>
          <circleGeometry args={[0.1, 32]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.08} depthWrite={false} />
        </mesh>
        <Text position={[0, 0.02, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.06} color="#0891b2" fontWeight="bold">
          {cp.label}
        </Text>
      </group>
    ))}

    <spotLight position={[0, 10, 0]} intensity={1.5} angle={0.5} penumbra={0.5} castShadow />
  </group>
);

// --- Sub-component: Realistic Props ---
const IndustrialProps: React.FC = () => (
  <group>
    {/* Premium Documentation & IPC Workstation */}
    <group position={[0, 0, -3.5]}>
       <mesh position={[0, 0.44, 0]} castShadow>
         <boxGeometry args={[2.2, 0.78, 0.86]} />
         <meshStandardMaterial color="#dbe2ea" metalness={0.82} roughness={0.16} />
       </mesh>
       <mesh position={[0, 0.86, 0]} castShadow>
         <boxGeometry args={[2.34, 0.12, 0.98]} />
         <meshStandardMaterial color="#f8fafc" metalness={0.88} roughness={0.1} />
       </mesh>
       <mesh position={[0, 0.93, 0]} castShadow>
         <boxGeometry args={[2.18, 0.035, 0.82]} />
         <meshStandardMaterial color="#dff7ff" transparent opacity={0.28} metalness={0.45} roughness={0.02} />
       </mesh>
       {/* Recessed front black-glass fascia */}
       <mesh position={[0, 0.55, 0.436]} castShadow>
         <boxGeometry args={[1.86, 0.42, 0.035]} />
         <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.18} />
       </mesh>
       {[-0.72, 0, 0.72].map((x, i) => (
         <group key={i} position={[x, 0.58, 0.46]}>
           <mesh>
             <boxGeometry args={[0.42, 0.16, 0.02]} />
             <meshStandardMaterial color={i === 1 ? "#082f49" : "#1e293b"} emissive={i === 1 ? "#38bdf8" : "#000000"} emissiveIntensity={i === 1 ? 0.15 : 0} metalness={0.4} roughness={0.22} />
           </mesh>
           <Text position={[0, 0, 0.016]} fontSize={0.035} color={i === 1 ? "#bae6fd" : "#cbd5e1"} fontWeight="bold">
             {i === 0 ? 'BMR' : i === 1 ? 'IPC' : 'QA'}
           </Text>
         </group>
       ))}
       {/* Tablet docking and sample tray */}
       <group position={[0.54, 1.0, 0.08]} rotation={[-Math.PI/5, 0, 0]}>
          <mesh castShadow><boxGeometry args={[0.46, 0.025, 0.3]} /><meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.2} /></mesh>
          <mesh position={[0, 0.014, 0]} rotation={[-Math.PI/2, 0, 0]}><planeGeometry args={[0.41, 0.25]} /><meshBasicMaterial color="#0ea5e9" transparent opacity={0.9} /></mesh>
          <Text position={[0, 0.026, 0.01]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.025} color="white" fontWeight="bold">BATCH RECORD</Text>
       </group>
       <group position={[-0.56, 0.985, -0.05]}>
         <mesh castShadow><cylinderGeometry args={[0.22, 0.22, 0.035, 32]} /><meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.12} /></mesh>
         <mesh position={[0, 0.025, 0]}><cylinderGeometry args={[0.16, 0.16, 0.02, 32]} /><meshStandardMaterial color="#facc15" metalness={0.25} roughness={0.38} /></mesh>
       </group>
       <mesh position={[0, 1.02, -0.38]} castShadow>
         <boxGeometry args={[1.2, 0.04, 0.08]} />
         <meshStandardMaterial color="#1e293b" emissive="#38bdf8" emissiveIntensity={0.18} metalness={0.6} roughness={0.2} />
       </mesh>
       <Text position={[0, 1.24, 0]} fontSize={0.1} color="#0c4a6e" fontWeight="bold">DOCUMENTATION HUB</Text>
       <Text position={[0, 1.11, 0]} fontSize={0.045} color="#0891b2" fontWeight="bold">IPC WORKSTATION</Text>
    </group>

    {/* Premium Cleanroom Bins */}
    {[[-2.5, 0, -3.8], [2.5, 0, -3.8]].map((pos, i) => (
       <group key={i} position={pos as [number, number, number]}>
          <mesh position={[0, 0.4, 0]} castShadow><boxGeometry args={[0.72, 0.8, 0.72]} /><meshStandardMaterial color="#dbe2ea" metalness={0.72} roughness={0.18} /></mesh>
          <mesh position={[0, 0.82, 0]}><boxGeometry args={[0.78, 0.06, 0.78]} /><meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.16} /></mesh>
          <mesh position={[0, 0.5, 0.372]}><boxGeometry args={[0.48, 0.18, 0.018]} /><meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.22} /></mesh>
          <Text position={[0, 0.51, 0.386]} fontSize={0.055} color="#e0f2fe" fontWeight="bold">IBC-{i+1}</Text>
       </group>
    ))}
  </group>
);

function SceneContent() {
  const {
    step,
    reset,
    setStep,
    updateChecklist,
    completeLineClearance,
    checkMaterials,
    toggleHSGPower,
    runHSGProcess,
    runWetSieving,
    setFBDParams,
    runFBDProcess,
    runDrySieving,
    submitBatch,
    addScore,
    score,
    moistureContent,
    batchRecord,
    checklist,
    hsgStatus,
    fbdStatus,
    sieveMotion,
    stopSieving,
    stopHSGProcess,
    stopFBDProcess,
    toggleFBDPower,
  } = useGranulationStore();
  const mobileBriefingViewport = useThree(({ size }) => size.width <= 900);
  const shortBriefingViewport = useThree(({ size }) => size.width > size.height && size.height <= 500);
  const [completionStatus, setCompletionStatus] = useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const [briefingCompleted, setBriefingCompleted] = useState(false);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState<ReflectionAnswer | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);
  const [blockedReason, setBlockedReason] = useState('');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [visitedHotspotIds, setVisitedHotspotIds] = useState<string[]>([]);
  const [processWarning, setProcessWarning] = useState<string | null>(null);
  const [processWarningTarget, setProcessWarningTarget] = useState<GranulationWarningTarget>(null);
  const [binderAdded, setBinderAdded] = useState(false);
  const [lodChecked, setLodChecked] = useState(false);
  const [ipcBmrCompleted, setIpcBmrCompleted] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioStatus, setAudioStatus] = useState<GranulationAudioStatus>('off');
  const [qaSequenceRunning, setQaSequenceRunning] = useState(false);
  const [qaCompletionRequested, setQaCompletionRequested] = useState(false);
  const [qaHelperStatus, setQaHelperStatus] = useState('Ready. Uses live scene handlers and the active WebXR session.');
  const [demoRunning, setDemoRunning] = useState(false);
  const [demoElapsedSeconds, setDemoElapsedSeconds] = useState(0);
  const [demoUiHidden, setDemoUiHidden] = useState(false);
  const granulationAudioRef = useRef<ProceduralGranulationAudio | null>(null);
  const lastWarningAudioRef = useRef<string | null>(null);
  const completedAudioCueCountRef = useRef(0);
  const mobileCompletionInFlight = useRef(false);
  const sceneLoadedTrackedRef = useRef(false);
  const miniReviewOpenedTrackedRef = useRef(false);
  const completedBackendStepSlugsRef = useRef<Set<GranulationBackendStepSlug>>(new Set());
  const qaSequenceActionsRef = useRef<Set<string>>(new Set());
  const qaCompletionAnsweredRef = useRef(false);
  const qaCompletionFinishRef = useRef(false);
  const showEvidenceQaHelper = React.useMemo(() => {
    if (!import.meta.env.DEV || typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('qa') === '1' && params.get('evidence') === '1';
  }, []);
  const showDemoMode = React.useMemo(() => {
    if (!import.meta.env.DEV || typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('demo') === '1';
  }, []);
  const demoFrame = React.useMemo(
    () => resolveGranulationDemoFrame(demoElapsedSeconds),
    [demoElapsedSeconds],
  );

  useEffect(() => {
    onSceneStarted('granulation');
    reset();
    setProcessWarning(null);
    setProcessWarningTarget(null);
    setBinderAdded(false);
    setLodChecked(false);
    setIpcBmrCompleted(false);
    setVisitedHotspotIds([]);
    setActiveHotspotId(null);
    setQaSequenceRunning(false);
    setQaCompletionRequested(false);
    setQaHelperStatus('Ready. Uses live scene handlers and the active WebXR session.');
    setDemoElapsedSeconds(0);
    setDemoUiHidden(false);
    completedBackendStepSlugsRef.current.clear();
    qaSequenceActionsRef.current.clear();
    qaCompletionAnsweredRef.current = false;
    qaCompletionFinishRef.current = false;

    void (async () => {
      const hasSession = await ensureGranulationSession();
      if (!hasSession || sceneLoadedTrackedRef.current) return;
      sceneLoadedTrackedRef.current = true;
      sessionManager.trackEvent('scene_loaded', {
        event_type: 'scene_loaded',
        scene_slug: 'granulation',
        layout_version: granulationLayout.version,
        source: 'granulation_scene_mount',
      });
    })();
  }, [reset]);

  useEffect(() => () => {
    granulationAudioRef.current?.dispose();
    granulationAudioRef.current = null;
  }, []);

  useEffect(() => {
    if (!showDemoMode) return undefined;
    const timeoutId = window.setTimeout(() => {
      setDemoRunning(true);
    }, 1000);
    return () => window.clearTimeout(timeoutId);
  }, [showDemoMode]);

  useEffect(() => {
    if (!showDemoMode) return undefined;
    const handleDemoUiShortcut = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'h') {
        setDemoUiHidden((current) => !current);
      }
    };
    window.addEventListener('keydown', handleDemoUiShortcut);
    return () => window.removeEventListener('keydown', handleDemoUiShortcut);
  }, [showDemoMode]);

  useEffect(() => {
    if (!showDemoMode || !demoRunning) return undefined;
    let lastTick = window.performance.now();
    const intervalId = window.setInterval(() => {
      const now = window.performance.now();
      const deltaSeconds = (now - lastTick) / 1000;
      lastTick = now;
      setDemoElapsedSeconds((current) => {
        const next = Math.min(GRANULATION_DEMO_DURATION_SECONDS, current + deltaSeconds);
        if (next >= GRANULATION_DEMO_DURATION_SECONDS) {
          window.setTimeout(() => setDemoRunning(false), 0);
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(intervalId);
  }, [demoRunning, showDemoMode]);

  const currentStepIndex = GRANULATION_STEP_ORDER.indexOf(step);
  const stepReached = (targetStep: typeof GRANULATION_STEP_ORDER[number]) => (
    currentStepIndex >= GRANULATION_STEP_ORDER.indexOf(targetStep)
  );
  const lineClearanceChecklistCompleted = Object.values(checklist).every((value) => value === true);
  const lineClearanceCompleted = lineClearanceChecklistCompleted || stepReached('material_check');
  const lineClearanceSubmitted = stepReached('material_check');
  const materialCheckCompleted = stepReached('hsg_operation');
  const hsgCompleted = hsgStatus === 'COMPLETE' || stepReached('wet_sieving');
  const wetSievingCompleted = stepReached('drying');
  const dryingCompleted = fbdStatus === 'COMPLETE' || stepReached('dry_sieving');
  const drySievingCompleted = stepReached('documentation');
  const ipcChecked = moistureContent > 0 && moistureContent <= 4 && stepReached('documentation');
  const documentationCompleted = batchRecord.submitted;
  const workflowCompleted = step === 'completed';
  const hsgMachineState: GranulationMachineLearningState = hsgCompleted
    ? 'COMPLETED'
    : hsgStatus === 'GRANULATING' || hsgStatus === 'MIXING'
      ? 'RUNNING'
      : hsgStatus === 'READY'
        ? 'READY'
        : materialCheckCompleted
          ? 'IDLE'
          : 'OFF';
  const wetSieveMachineState: GranulationMachineLearningState = wetSievingCompleted
    ? 'COMPLETED'
    : hsgCompleted || step === 'wet_sieving'
      ? 'READY'
      : 'OFF';
  const fbdMachineState: GranulationMachineLearningState = dryingCompleted
    ? 'COMPLETED'
    : fbdStatus === 'DRYING'
      ? 'RUNNING'
      : wetSievingCompleted || step === 'drying'
        ? 'READY'
        : 'OFF';
  const drySieveMachineState: GranulationMachineLearningState = drySievingCompleted
    ? 'COMPLETED'
    : dryingCompleted || step === 'dry_sieving'
      ? 'READY'
      : 'OFF';
  const ipcMachineState: GranulationMachineLearningState = documentationCompleted || ipcBmrCompleted
    ? 'COMPLETED'
    : drySievingCompleted
      ? 'READY'
      : 'OFF';
  const hsgDisplayState: GranulationMachineLearningState = processWarningTarget === 'hsg' ? 'WARNING' : hsgMachineState;
  const wetSieveDisplayState: GranulationMachineLearningState = processWarningTarget === 'wet-sieve' ? 'WARNING' : wetSieveMachineState;
  const fbdDisplayState: GranulationMachineLearningState = processWarningTarget === 'fbd' ? 'WARNING' : fbdMachineState;
  const drySieveDisplayState: GranulationMachineLearningState = processWarningTarget === 'dry-sieve' ? 'WARNING' : drySieveMachineState;
  const ipcDisplayState: GranulationMachineLearningState = processWarningTarget === 'ipc-bmr' ? 'WARNING' : ipcMachineState;
  const cinematicHsgState = showDemoMode ? demoFrame.hsgState : hsgDisplayState;
  const cinematicWetSieveState = showDemoMode ? demoFrame.wetSieveState : wetSieveDisplayState;
  const cinematicFbdState = showDemoMode ? demoFrame.fbdState : fbdDisplayState;
  const cinematicDrySieveState = showDemoMode ? demoFrame.drySieveState : drySieveDisplayState;
  const cinematicIpcState = showDemoMode ? demoFrame.ipcState : ipcDisplayState;
  const suppressLearningUi = showDemoMode;
  const audioCompletionCueCount = [
    hsgCompleted,
    wetSievingCompleted,
    dryingCompleted,
    drySievingCompleted,
    documentationCompleted || ipcBmrCompleted,
    workflowCompleted,
  ].filter(Boolean).length;

  useEffect(() => {
    const audio = granulationAudioRef.current;
    if (!audio) return;
    audio.setHsgRunning(audioEnabled && hsgDisplayState === 'RUNNING');
    audio.setFbdRunning(audioEnabled && fbdDisplayState === 'RUNNING');
  }, [audioEnabled, fbdDisplayState, hsgDisplayState]);

  useEffect(() => {
    if (!processWarning) {
      lastWarningAudioRef.current = null;
      return;
    }
    if (!audioEnabled || lastWarningAudioRef.current === processWarning) return;
    lastWarningAudioRef.current = processWarning;
    granulationAudioRef.current?.playWarning();
  }, [audioEnabled, processWarning]);

  useEffect(() => {
    if (!audioEnabled) {
      completedAudioCueCountRef.current = audioCompletionCueCount;
      return;
    }
    if (audioCompletionCueCount > completedAudioCueCountRef.current) {
      granulationAudioRef.current?.playConfirm();
    }
    completedAudioCueCountRef.current = audioCompletionCueCount;
  }, [audioCompletionCueCount, audioEnabled]);
  const processProgress = [
    lineClearanceSubmitted,
    materialCheckCompleted,
    hsgStatus === 'READY' || hsgCompleted,
    binderAdded,
    hsgCompleted,
    wetSievingCompleted,
    dryingCompleted,
    lodChecked,
    drySievingCompleted,
    documentationCompleted || ipcBmrCompleted,
  ].filter(Boolean).length / 10;
  const currentProcessStep = documentationCompleted || ipcBmrCompleted
    ? 'IPC/BMR lengkap - mini review dan refleksi'
    : drySievingCompleted
      ? 'IPC/BMR checkpoint'
      : dryingCompleted
        ? 'Dry sieving'
        : wetSievingCompleted
          ? 'FBD drying dan endpoint LOD'
          : hsgCompleted
            ? 'Wet sieving'
            : binderAdded
              ? 'Wet granulation running'
              : materialCheckCompleted
                ? 'HSG readiness dan binder addition'
                : lineClearanceSubmitted
                  ? 'Material verification'
                  : 'Line clearance';
  const nextRecommendedAction = documentationCompleted || ipcBmrCompleted
    ? 'Buka mini review lalu selesaikan refleksi.'
    : drySievingCompleted
      ? 'Lengkapi IPC dan BMR sebelum complete.'
      : dryingCompleted
        ? 'Jalankan dry sieve untuk sizing granul kering.'
        : wetSievingCompleted
          ? 'Jalankan FBD, cek endpoint LOD.'
          : hsgCompleted
            ? 'Discharge granul basah ke wet sieve.'
            : binderAdded
              ? 'Start HSG sampai endpoint granulasi.'
              : materialCheckCompleted
                ? 'Set HSG ready lalu tambah binder.'
                : lineClearanceSubmitted
                  ? 'Verifikasi material dan nomor batch.'
                  : 'Selesaikan line clearance terlebih dahulu.';
  const recommendedProcessActionId = !lineClearanceSubmitted
    ? 'line-clearance'
    : !materialCheckCompleted
      ? 'material'
      : hsgStatus === 'OFF'
        ? 'hsg-ready'
        : !binderAdded
          ? 'binder'
          : !hsgCompleted
            ? 'start-hsg'
            : !wetSievingCompleted
              ? 'wet-sieve'
              : !dryingCompleted
                ? 'start-fbd'
                : !lodChecked
                  ? 'lod'
                  : !drySievingCompleted
                    ? 'dry-sieve'
                    : !ipcBmrCompleted && !documentationCompleted
                      ? 'ipc-bmr'
                      : 'complete';
  const canFinishScene = briefingCompleted && workflowCompleted && reflectionCompleted;
  const exitCheckpointStatus: ExitCheckpointStatus = completionStatus === 'completing' ? 'saving' : completionStatus;
  const nextChecklistEntry = Object.entries(checklist).find(([, value]) => !value) as [GranulationChecklistKey, boolean] | undefined;
  const completionReason = !briefingCompleted
    ? 'Selesaikan briefing Vira.'
    : !workflowCompleted
      ? 'Selesaikan workflow granulasi.'
      : 'Jawab reflection question.';
  const checklistItems: ChecklistItem[] = [
    { id: 'briefing', label: 'Briefing', completed: briefingCompleted },
    { id: 'line_clearance', label: 'Line Clearance', completed: lineClearanceCompleted },
    { id: 'material_check', label: 'Material Check', completed: materialCheckCompleted },
    { id: 'hsg', label: 'HSG', completed: hsgCompleted },
    { id: 'wet_sieving', label: 'Wet Sieving', completed: wetSievingCompleted },
    { id: 'drying', label: 'FBD Drying', completed: dryingCompleted },
    { id: 'dry_sieving', label: 'Dry Sieving', completed: drySievingCompleted },
    { id: 'ipc', label: 'IPC Granul', completed: ipcChecked },
    { id: 'documentation', label: 'BMR', completed: documentationCompleted },
    { id: 'reflection', label: 'Reflection', completed: reflectionCompleted },
  ];

  const triggerProcessWarning = (code: GranulationProcessWarningCode, message: string) => {
    const targetByCode: Record<GranulationProcessWarningCode, GranulationWarningTarget> = {
      line_clearance_required: 'line-clearance',
      material_required: 'material',
      hsg_required: 'hsg',
      wet_sieving_required: 'wet-sieve',
      drying_endpoint_required: 'fbd',
      ipc_bmr_required: 'ipc-bmr',
    };
    setProcessWarning(message);
    setProcessWarningTarget(targetByCode[code]);
    sessionManager.trackEvent('granulation.warning_triggered', {
      event_type: 'granulation.warning_triggered',
      scene_slug: 'granulation',
      warning_code: code,
      warning_message: message,
      workflow_step: step,
    });
  };

  const trackProcessAction = (action: string, extra: Record<string, unknown> = {}) => {
    setProcessWarning(null);
    setProcessWarningTarget(null);
    sessionManager.trackEvent('granulation.process_action', {
      event_type: 'granulation.process_action',
      scene_slug: 'granulation',
      action,
      workflow_step: step,
      ...extra,
    });
  };

  const trackMachineStateChanged = (
    machine: string,
    state: GranulationMachineLearningState,
    extra: Record<string, unknown> = {},
  ) => {
    sessionManager.trackEvent('granulation.machine_state_changed', {
      event_type: 'granulation.machine_state_changed',
      scene_slug: 'granulation',
      machine,
      state,
      ...extra,
    });
  };

  const trackChecklistItemCompleted = (checklistItem: GranulationChecklistKey, source: string) => {
    sessionManager.trackEvent('checklist_item_completed', {
      event_type: 'checklist_item_completed',
      scene_slug: 'granulation',
      checklist_item: checklistItem,
      source,
    });
  };

  const completeChecklistItem = (checklistItem: GranulationChecklistKey, source: string) => {
    updateChecklist(checklistItem, true);
    trackChecklistItemCompleted(checklistItem, source);
  };

  const trackMiniReviewOpened = (source: string) => {
    if (miniReviewOpenedTrackedRef.current) return;
    miniReviewOpenedTrackedRef.current = true;
    sessionManager.trackEvent('mini_review_opened', {
      event_type: 'mini_review_opened',
      scene_slug: 'granulation',
      source,
    });
  };

  const trackGranulationStepCompleted = (
    stepSlug: GranulationBackendStepSlug,
    scoreValue: number = GRANULATION_BACKEND_STEP_SCORES[stepSlug],
    mistakeCount: number = 0,
  ) => {
    if (completedBackendStepSlugsRef.current.has(stepSlug)) return;
    completedBackendStepSlugsRef.current.add(stepSlug);
    sessionManager.trackStepComplete(stepSlug, scoreValue, mistakeCount);
  };

  const handleToggleGranulationAudio = async () => {
    if (audioEnabled) {
      granulationAudioRef.current?.setEnabled(false);
      granulationAudioRef.current?.setHsgRunning(false);
      granulationAudioRef.current?.setFbdRunning(false);
      setAudioEnabled(false);
      setAudioStatus('off');
      return;
    }

    try {
      if (!granulationAudioRef.current) {
        granulationAudioRef.current = createProceduralGranulationAudio();
      }
      await granulationAudioRef.current.resume();
      granulationAudioRef.current.setEnabled(true);
      granulationAudioRef.current.setHsgRunning(hsgDisplayState === 'RUNNING');
      granulationAudioRef.current.setFbdRunning(fbdDisplayState === 'RUNNING');
      completedAudioCueCountRef.current = audioCompletionCueCount;
      setAudioEnabled(true);
      setAudioStatus('ready');
    } catch {
      granulationAudioRef.current?.dispose();
      granulationAudioRef.current = null;
      setAudioEnabled(false);
      setAudioStatus('blocked');
    }
  };

  const handleProcessLineClearance = () => {
    GRANULATION_CHECKLIST_KEYS.forEach((key) => completeChecklistItem(key, 'process_panel'));
    setStep('material_check');
    trackProcessAction('check_line_clearance', { checklist_items: GRANULATION_CHECKLIST_KEYS });
    trackGranulationStepCompleted('line_clearance');
  };

  const handleProcessMaterialVerification = () => {
    if (!lineClearanceSubmitted) {
      triggerProcessWarning('line_clearance_required', 'Line clearance belum selesai.');
      return;
    }
    checkMaterials();
    trackProcessAction('verify_material', {
      material_status: 'approved',
      batch_number: batchRecord.batchNumber,
    });
  };

  const handleProcessSetHsgReady = () => {
    if (!lineClearanceSubmitted) {
      triggerProcessWarning('line_clearance_required', 'Line clearance belum selesai.');
      return;
    }
    if (!materialCheckCompleted) {
      triggerProcessWarning('material_required', 'Material belum diverifikasi.');
      return;
    }
    if (hsgStatus === 'OFF') {
      toggleHSGPower();
    }
    trackProcessAction('set_hsg_ready', {
      impeller_speed: '450 rpm',
      chopper_speed: '1500 rpm',
    });
    trackMachineStateChanged('HSG', 'READY', {
      cpp: ['impeller_speed', 'chopper_speed'],
    });
  };

  const handleProcessAddBinder = () => {
    if (!materialCheckCompleted) {
      triggerProcessWarning('material_required', 'Material belum diverifikasi.');
      return;
    }
    setBinderAdded(true);
    trackProcessAction('add_binder', {
      binder_addition: 'controlled',
      granulation_endpoint: 'pending',
    });
  };

  const handleProcessStartHsg = () => {
    if (!lineClearanceSubmitted) {
      triggerProcessWarning('line_clearance_required', 'Line clearance belum selesai.');
      return;
    }
    if (!materialCheckCompleted) {
      triggerProcessWarning('material_required', 'Material belum diverifikasi.');
      return;
    }
    if (!binderAdded) {
      triggerProcessWarning('material_required', 'Binder belum ditambahkan setelah material diverifikasi.');
      return;
    }
    if (hsgStatus === 'OFF') {
      triggerProcessWarning('hsg_required', 'HSG belum READY. Set HSG ready terlebih dahulu.');
      return;
    }
    runHSGProcess();
    trackProcessAction('start_hsg', {
      impeller_speed: '450 rpm',
      chopper_speed: '1500 rpm',
      binder_status: 'added',
    });
    trackMachineStateChanged('HSG', 'RUNNING', {
      cpp: ['wet_mass_endpoint'],
    });
  };

  const handleProcessWetSieve = () => {
    if (!hsgCompleted) {
      triggerProcessWarning('hsg_required', 'Endpoint HSG belum tercapai. Selesaikan wet granulation dulu.');
      return;
    }
    runWetSieving();
    trackProcessAction('discharge_to_wet_sieve', {
      sieve_integrity: 'verified',
    });
    trackMachineStateChanged('Wet Sieve', 'RUNNING');
    trackGranulationStepCompleted('hsg_process');
  };

  const handleProcessStartFbd = () => {
    if (!wetSievingCompleted) {
      triggerProcessWarning('wet_sieving_required', 'Granul basah belum melalui pengayakan.');
      return;
    }
    setFBDParams(60, 30);
    runFBDProcess();
    trackProcessAction('start_fbd_drying', {
      inlet_temperature: 60,
      airflow: 'controlled',
      filter_status: 'ok',
    });
    trackMachineStateChanged('FBD', 'RUNNING', {
      cpp: ['inlet_temperature', 'airflow', 'filter_status'],
    });
  };

  const handleProcessCheckLod = () => {
    if (!dryingCompleted) {
      triggerProcessWarning('drying_endpoint_required', 'Endpoint drying / LOD belum tercapai.');
      return;
    }
    setLodChecked(true);
    trackProcessAction('check_lod_endpoint', {
      lod_result: `${moistureContent}%`,
      endpoint_status: 'pass',
    });
    trackGranulationStepCompleted('fbd_drying');
  };

  const handleProcessDrySieve = () => {
    if (!lodChecked) {
      triggerProcessWarning('drying_endpoint_required', 'Cek LOD terlebih dahulu sebelum dry sieving.');
      return;
    }
    runDrySieving();
    trackProcessAction('dry_sieve', {
      mesh_integrity: 'verified',
      granule_sizing: 'controlled',
    });
    trackMachineStateChanged('Dry Sieve', 'RUNNING');
  };

  const handleProcessIpcBmr = () => {
    if (!drySievingCompleted) {
      triggerProcessWarning('ipc_bmr_required', 'IPC dan BMR belum lengkap.');
      return;
    }
    setIpcBmrCompleted(true);
    submitBatch('QA Operator');
    trackProcessAction('complete_ipc_bmr', {
      ipc_checks: ['lod', 'granule_size', 'batch_record'],
      documentation_status: 'complete',
    });
    trackMachineStateChanged('IPC/BMR', 'COMPLETED', {
      traceability: 'complete',
    });
    trackGranulationStepCompleted('record_granulation');
  };

  const handleProcessCompleteGranulation = () => {
    if (!ipcBmrCompleted && !documentationCompleted) {
      triggerProcessWarning('ipc_bmr_required', 'IPC dan BMR belum lengkap.');
      return;
    }
    setStep('completed');
    trackProcessAction('complete_granulation_step', {
      completion_gate: 'ipc_bmr_complete',
    });
    trackGranulationStepCompleted('record_granulation');
  };

  const processMachines: GranulationProcessMachine[] = [
    {
      id: 'hsg',
      label: 'HSG',
      state: hsgDisplayState,
      detail: `Impeller 450 rpm, chopper 1500 rpm${binderAdded ? ', binder added' : ''}`,
    },
    {
      id: 'wet-sieve',
      label: 'Wet Sieve',
      state: wetSieveDisplayState,
      detail: 'Wet granule sizing, mesh integrity',
    },
    {
      id: 'fbd',
      label: 'FBD',
      state: fbdDisplayState,
      detail: `Inlet 60 C, airflow controlled, LOD ${moistureContent}%`,
    },
    {
      id: 'dry-sieve',
      label: 'Dry Sieve',
      state: drySieveDisplayState,
      detail: 'Dry granule sizing before final mixing',
    },
    {
      id: 'ipc-bmr',
      label: 'IPC/BMR',
      state: ipcDisplayState,
      detail: 'Moisture, granule size, traceability',
    },
  ];

  const processActions: GranulationProcessAction[] = [
    { id: 'line-clearance', label: 'Cek Line Clearance', onSelect: handleProcessLineClearance },
    { id: 'material', label: 'Verifikasi Material', onSelect: handleProcessMaterialVerification },
    { id: 'hsg-ready', label: 'Set HSG Ready', onSelect: handleProcessSetHsgReady },
    { id: 'binder', label: 'Tambah Binder', onSelect: handleProcessAddBinder },
    { id: 'start-hsg', label: 'Start HSG', onSelect: handleProcessStartHsg },
    { id: 'wet-sieve', label: 'Wet Sieve', onSelect: handleProcessWetSieve },
    { id: 'start-fbd', label: 'Start FBD Drying', onSelect: handleProcessStartFbd },
    { id: 'lod', label: 'Cek LOD', onSelect: handleProcessCheckLod },
    { id: 'dry-sieve', label: 'Dry Sieve', onSelect: handleProcessDrySieve },
    { id: 'ipc-bmr', label: 'Lengkapi IPC/BMR', onSelect: handleProcessIpcBmr },
    { id: 'complete', label: 'Complete Granulation', onSelect: handleProcessCompleteGranulation },
  ].map((action) => ({
    ...action,
    isRecommended: action.id === recommendedProcessActionId,
  }));

  const handleStartGranulation = () => {
    setBriefingCompleted(true);
    setStep('line_clearance');
    sessionManager.trackEvent('briefing_viewed', {
      event_type: 'briefing_viewed',
      scene_slug: 'granulation',
      learning_flow_step: 'briefing',
    });
    sessionManager.trackEvent('vira_briefing_completed', {
      event_type: 'vira_briefing_completed',
      scene_slug: 'granulation',
    });
  };

  const handleHotspotOpen = async (hotspotId: string) => {
    const hotspot = granulationHotspots.find((item) => item.id === hotspotId);
    if (!hotspot) return;

    setVisitedHotspotIds((current) => (
      current.includes(hotspotId) ? current : [...current, hotspotId]
    ));

    const hasSession = await ensureGranulationSession();
    if (!hasSession) return;

    sessionManager.trackEvent('hotspot_inspected', {
      event_type: 'hotspot_inspected',
      scene_slug: 'granulation',
      hotspot_id: hotspot.id,
      event_name: hotspot.eventName,
      title: hotspot.title,
      cpp_cue: hotspot.cppCue ?? null,
      source: 'granulation_layout_hotspot',
    });

    if (hotspotId === 'gran-ipc-documentation') {
      trackGranulationStepCompleted('record_granulation');
    }
  };

  const handleReflectionAnswered = (answer: string, isCorrect: boolean) => {
    const typedAnswer = answer as ReflectionAnswer;
    trackMiniReviewOpened('standard_reflection_panel');
    setReflectionAnswer(typedAnswer);
    sessionManager.trackEvent('mini_review_answered', {
      event_type: 'mini_review_answered',
      scene_slug: 'granulation',
      answer: typedAnswer,
      is_correct: isCorrect,
      source: 'standard_reflection_panel',
    });
    sessionManager.trackEvent('reflection_answered', {
      event_type: 'reflection_answered',
      scene_slug: 'granulation',
      answer: typedAnswer,
      is_correct: isCorrect,
    });

    if (!isCorrect) {
      sessionManager.trackMistake('granulation.mini_review_incorrect', 'mini-review', 5);
      return;
    }

    setReflectionCompleted(true);
    sessionManager.trackEvent('reflection_completed', {
      event_type: 'reflection_completed',
      scene_slug: 'granulation',
      answer: typedAnswer,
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
        scene_slug: 'granulation',
        reason,
        workflow_step: step,
        workflow_completed: workflowCompleted,
        briefing_completed: briefingCompleted,
        reflection_completed: reflectionCompleted,
      });
      return;
    }

    setCompletionStatus('completing');
    const hasSession = await ensureGranulationSession();
    if (!hasSession) {
      setCompletionStatus('error');
      setBlockedReason('Session Granulation belum siap. Coba buka ulang scene dari Dashboard.');
      return;
    }
    sessionManager.trackEvent('scene_completed', {
      event_type: 'scene_completed',
      scene_slug: 'granulation',
      layout_version: granulationLayout.version,
      inspected_hotspots: visitedHotspotIds.length,
      score,
    });
    const result = await sessionManager.completeCurrentScene({
      scene_slug: 'granulation',
      source: 'vrxr',
      completion_type: 'granulation_task_reflection',
      score,
      briefing_completed: briefingCompleted,
      workflow_step: step,
      workflow_completed: workflowCompleted,
      line_clearance_completed: lineClearanceCompleted,
      material_check_completed: materialCheckCompleted,
      ipc_checked: ipcChecked,
      documentation_completed: documentationCompleted,
      moisture_content: moistureContent,
      batch_record_submitted: batchRecord.submitted,
      reflection_completed: reflectionCompleted,
      reflection_answer: reflectionAnswer,
    });

    if (!isVerifiedCompletion(result)) {
      setCompletionStatus('error');
      return;
    }

    setCompletionStatus('success');
  };

  const handleQaInspectAllHotspots = async () => {
    setQaHelperStatus('Inspecting all Granulation hotspots through the scene hotspot handler...');
    for (const hotspot of granulationHotspots) {
      await handleHotspotOpen(hotspot.id);
    }
    setQaHelperStatus(`Hotspot inspection requested for ${granulationHotspots.length} hotspots.`);
  };

  const handleQaRunProcessSequence = () => {
    qaSequenceActionsRef.current.clear();
    setQaSequenceRunning(true);
    setQaHelperStatus('Running process sequence through Granulation process handlers...');
  };

  const handleQaTriggerWarning = () => {
    triggerProcessWarning('hsg_required', 'DEV QA warning: sequence guard evidence path triggered.');
    setQaHelperStatus('Warning evidence path triggered.');
  };

  const handleQaTriggerWrongMiniReview = () => {
    handleReflectionAnswered('A', false);
    setQaHelperStatus('Wrong mini-review answer submitted through reflection handler.');
  };

  const handleQaCompleteScene = () => {
    qaCompletionAnsweredRef.current = false;
    qaCompletionFinishRef.current = false;
    setQaCompletionRequested(true);
    if (!workflowCompleted) {
      qaSequenceActionsRef.current.clear();
      setQaSequenceRunning(true);
      setQaHelperStatus('Completing scene: running process sequence first...');
      return;
    }
    setQaHelperStatus('Completing scene through the standard scene completion handler...');
  };

  useEffect(() => {
    if (!qaSequenceRunning) return;
    const actions = qaSequenceActionsRef.current;
    const runOnce = (key: string, label: string, action: () => void) => {
      if (actions.has(key)) return;
      actions.add(key);
      setQaHelperStatus(label);
      window.setTimeout(action, 120);
    };

    if (!briefingCompleted) {
      runOnce('briefing', 'Starting Granulation briefing...', handleStartGranulation);
      return;
    }
    if (!lineClearanceSubmitted) {
      runOnce('line_clearance', 'Completing line clearance checklist...', handleProcessLineClearance);
      return;
    }
    if (!materialCheckCompleted) {
      runOnce('material', 'Verifying approved material...', handleProcessMaterialVerification);
      return;
    }
    if (hsgStatus === 'OFF') {
      runOnce('hsg_ready', 'Setting HSG ready...', handleProcessSetHsgReady);
      return;
    }
    if (!binderAdded) {
      runOnce('binder', 'Adding binder...', handleProcessAddBinder);
      return;
    }
    if (!hsgCompleted) {
      if (hsgStatus === 'READY') {
        runOnce('start_hsg', 'Starting HSG process...', handleProcessStartHsg);
        return;
      }
      setQaHelperStatus('Waiting for HSG process timer to complete...');
      return;
    }
    if (!wetSievingCompleted) {
      runOnce('wet_sieve', 'Running wet sieve...', handleProcessWetSieve);
      return;
    }
    if (!dryingCompleted) {
      if (fbdStatus !== 'DRYING') {
        runOnce('start_fbd', 'Starting FBD drying...', handleProcessStartFbd);
        return;
      }
      setQaHelperStatus('Waiting for FBD drying timer to complete...');
      return;
    }
    if (!lodChecked) {
      runOnce('lod', 'Checking LOD endpoint...', handleProcessCheckLod);
      return;
    }
    if (!drySievingCompleted) {
      runOnce('dry_sieve', 'Running dry sieve...', handleProcessDrySieve);
      return;
    }
    if (!ipcBmrCompleted && !documentationCompleted) {
      runOnce('ipc_bmr', 'Completing IPC/BMR checkpoint...', handleProcessIpcBmr);
      return;
    }
    if (!workflowCompleted) {
      runOnce('complete_workflow', 'Completing Granulation workflow...', handleProcessCompleteGranulation);
      return;
    }

    setQaSequenceRunning(false);
    setQaHelperStatus('Process sequence completed.');
  }, [
    binderAdded,
    briefingCompleted,
    documentationCompleted,
    dryingCompleted,
    drySievingCompleted,
    fbdStatus,
    hsgCompleted,
    hsgStatus,
    ipcBmrCompleted,
    lineClearanceSubmitted,
    lodChecked,
    materialCheckCompleted,
    qaSequenceRunning,
    wetSievingCompleted,
    workflowCompleted,
  ]);

  useEffect(() => {
    if (!qaCompletionRequested) return;
    if (!workflowCompleted) {
      if (!qaSequenceRunning) {
        qaSequenceActionsRef.current.clear();
        setQaSequenceRunning(true);
      }
      return;
    }
    if (!reflectionCompleted) {
      if (qaCompletionAnsweredRef.current) return;
      qaCompletionAnsweredRef.current = true;
      setQaHelperStatus('Submitting correct mini-review answer before completion...');
      window.setTimeout(() => handleReflectionAnswered('B', true), 120);
      return;
    }
    if (!canFinishScene || qaCompletionFinishRef.current) return;
    qaCompletionFinishRef.current = true;
    setQaHelperStatus('Calling standard scene completion handler...');
    void handleCompleteScene().finally(() => {
      setQaCompletionRequested(false);
      setQaHelperStatus('Complete Scene request finished.');
    });
  }, [
    canFinishScene,
    qaCompletionRequested,
    qaSequenceRunning,
    reflectionCompleted,
    workflowCompleted,
  ]);

  const mobileAction = React.useMemo(() => {
    if (!briefingCompleted) {
      return {
        label: 'Selesaikan Briefing',
        description: 'Selesaikan briefing, checklist, proses granulasi, IPC, dan dokumentasi sebelum Post-Test Granulation.',
      };
    }
    if (nextChecklistEntry) {
      return {
        label: `Centang ${nextChecklistEntry[0]}`,
        description: 'Gunakan shortcut QA mobile untuk menyelesaikan line clearance secara bertahap.',
      };
    }
    if (!lineClearanceSubmitted) {
      return {
        label: 'Submit Line Clearance',
        description: 'Kunci line clearance sebelum verifikasi material.',
      };
    }
    if (!materialCheckCompleted) {
      return {
        label: 'Verifikasi Material',
        description: 'Pastikan material dan batch record sesuai sebelum operasi HSG.',
      };
    }
    if (!hsgCompleted) {
      return {
        label: hsgStatus === 'OFF' ? 'Nyalakan HSG' : hsgStatus === 'READY' ? 'Jalankan HSG' : 'Tunggu HSG',
        description: 'Jalankan high shear granulator sampai tahapan wet sieving terbuka.',
      };
    }
    if (!wetSievingCompleted) {
      return {
        label: 'Selesaikan Wet Sieving',
        description: 'Lanjutkan pengayakan basah sebelum FBD drying.',
      };
    }
    if (!dryingCompleted) {
      return {
        label: fbdStatus === 'DRYING' ? 'Tunggu FBD' : 'Jalankan FBD',
        description: 'Atur FBD ke parameter valid dan tunggu moisture mencapai target IPC.',
      };
    }
    if (!drySievingCompleted) {
      return {
        label: 'Selesaikan Dry Sieving',
        description: 'Lakukan dry sieving setelah pengeringan selesai.',
      };
    }
    if (!documentationCompleted) {
      return {
        label: 'Submit Dokumentasi',
        description: 'Simpan batch record granulasi sebelum kuis ringkas.',
      };
    }
    if (!workflowCompleted) {
      return {
        label: 'Selesaikan Kuis',
        description: 'Tutup workflow Granulation melalui jalur mobile guided validation.',
      };
    }
    if (!reflectionCompleted) {
      return {
        label: 'Selesaikan Reflection',
        description: 'Jawab reflection Granulation dengan pilihan benar.',
      };
    }
    if (completionStatus === 'success') {
      return {
        label: 'Buka Post-Test Granulation',
        description: 'Granulation selesai. Lanjutkan post-test untuk membuka Final Mixing.',
      };
    }
    return {
      label: completionStatus === 'completing' ? 'Menyimpan...' : 'Selesaikan Granulation',
      description: 'Selesaikan tahapan granulasi, pemeriksaan proses, dan dokumentasi sebelum Post-Test Granulation.',
    };
  }, [
    briefingCompleted,
    completionStatus,
    documentationCompleted,
    dryingCompleted,
    drySievingCompleted,
    fbdStatus,
    hsgCompleted,
    hsgStatus,
    lineClearanceSubmitted,
    materialCheckCompleted,
    nextChecklistEntry,
    reflectionCompleted,
    wetSievingCompleted,
    workflowCompleted,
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
        handleStartGranulation();
        return;
      }
      if (nextChecklistEntry) {
        completeChecklistItem(nextChecklistEntry[0], 'mobile_overlay');
        sessionManager.trackEvent('line_clearance_item_checked', {
          event_type: 'line_clearance_item_checked',
          scene_slug: 'granulation',
          checklist_item: nextChecklistEntry[0],
          mobile_completion_mode: 'guided_shortcut',
          checklist_source: 'mobile_overlay',
        });
        return;
      }
      if (!lineClearanceSubmitted) {
        if (step === 'idle') {
          setStep('line_clearance');
          return;
        }
        completeLineClearance();
        sessionManager.trackEvent('line_clearance_completed', {
          event_type: 'line_clearance_completed',
          scene_slug: 'granulation',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        trackGranulationStepCompleted('line_clearance');
        return;
      }
      if (!materialCheckCompleted) {
        checkMaterials();
        sessionManager.trackEvent('material_check_completed', {
          event_type: 'material_check_completed',
          scene_slug: 'granulation',
          mobile_completion_mode: 'guided_shortcut',
          source: 'mobile_overlay',
        });
        return;
      }
      if (!hsgCompleted) {
        if (hsgStatus === 'OFF') {
          toggleHSGPower();
          return;
        }
        if (hsgStatus === 'READY') {
          runHSGProcess();
        }
        return;
      }
      if (!wetSievingCompleted) {
        runWetSieving();
        trackGranulationStepCompleted('hsg_process');
        return;
      }
      if (!dryingCompleted) {
        if (fbdStatus !== 'DRYING') {
          setFBDParams(60, 30);
          runFBDProcess();
        }
        return;
      }
      if (!drySievingCompleted) {
        runDrySieving();
        trackGranulationStepCompleted('fbd_drying');
        return;
      }
      if (!documentationCompleted) {
        submitBatch('QA Mobile');
        trackGranulationStepCompleted('record_granulation');
        sessionManager.trackEvent('batch_record_submitted', {
          event_type: 'batch_record_submitted',
          scene_slug: 'granulation',
          mobile_completion_mode: 'guided_shortcut',
          batch_record_source: 'mobile_overlay',
        });
        return;
      }
      if (!workflowCompleted) {
        setStep('completed');
        addScore(20);
        sessionManager.trackEvent('granulation_quiz_completed', {
          event_type: 'granulation_quiz_completed',
          scene_slug: 'granulation',
          mobile_completion_mode: 'guided_shortcut',
          quiz_source: 'mobile_overlay',
        });
        return;
      }
      if (!reflectionCompleted) {
        handleReflectionAnswered('B', true);
        return;
      }

      setCompletionStatus('completing');
      const hasSession = await ensureGranulationSession();
      if (!hasSession) {
        setCompletionStatus('error');
        setBlockedReason('Session Granulation belum siap. Coba buka ulang scene dari Dashboard.');
        return;
      }
      sessionManager.trackEvent('scene_completed', {
        event_type: 'scene_completed',
        scene_slug: 'granulation',
        layout_version: granulationLayout.version,
        completion_type: 'android_mobile_completion',
        source: 'dom_mobile_completion_overlay',
        score,
      });
      const result = await sessionManager.completeCurrentScene({
        scene_slug: 'granulation',
        scene_title: 'Granulation',
        completion_type: 'android_mobile_completion',
        source: 'dom_mobile_completion_overlay',
        total_score: 100,
        score,
        briefing_completed: briefingCompleted,
        workflow_completed: workflowCompleted,
        workflow_step: step,
        granulation_step_completed: workflowCompleted,
        line_clearance_completed: lineClearanceCompleted,
        material_check_completed: materialCheckCompleted,
        hsg_completed: hsgCompleted,
        wet_sieving_completed: wetSievingCompleted,
        drying_completed: dryingCompleted,
        dry_sieving_completed: drySievingCompleted,
        ipc_checkpoint_completed: ipcChecked,
        documentation_completed: documentationCompleted,
        moisture_content: moistureContent,
        batch_record_submitted: batchRecord.submitted,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        mobile_completion_mode: 'guided_shortcut',
        hotspot_completion_source: 'mobile_overlay',
        layout_version: granulationLayout.version,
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
      <Suspense fallback={null}>
        <GranulationArchitecture />
        <PremiumEnvironment />
        <IndustrialProps />
        <GranulationStatusAndFlowCues
          hsgState={cinematicHsgState}
          wetSieveState={cinematicWetSieveState}
          fbdState={cinematicFbdState}
          drySieveState={cinematicDrySieveState}
        />
        <GranulationMachineStateCues
          hsgState={cinematicHsgState}
          wetSieveState={cinematicWetSieveState}
          fbdState={cinematicFbdState}
          drySieveState={cinematicDrySieveState}
          ipcState={cinematicIpcState}
        />
      </Suspense>

      <Suspense fallback={null}>
        <HighShearGranulator
          demoState={showDemoMode?demoFrame.hsgDemoState:undefined}
          charge={materialCheckCompleted||showDemoMode}
          binderAdded={binderAdded||showDemoMode&&(demoFrame.hsgState==='RUNNING'||demoFrame.hsgState==='COMPLETED')}
          roomOperation={showDemoMode?undefined:{power:toggleHSGPower,start:handleProcessStartHsg,stop:stopHSGProcess}}
        />
        <SievingMachine
          position={[0, 0, 0.5]}
          label="Wet Sifter"
          type="WET_SIEVE"
          onOperate={showDemoMode?()=>{}:sieveMotion==='WET_SIEVE'?stopSieving:runWetSieving}
          processRunning={showDemoMode?demoFrame.wetSieveRunning:sieveMotion==='WET_SIEVE'}
          soundEnabled={showDemoMode||audioEnabled}
        />
        <FluidBedDryer
          demoState={showDemoMode?demoFrame.fbdDemoState:undefined}
          soundEnabled={showDemoMode||audioEnabled}
          roomOperation={showDemoMode?undefined:{power:toggleFBDPower,start:handleProcessStartFbd,stop:stopFBDProcess}}
        />
        <SievingMachine
          position={[5.65, 0, 0.5]}
          label="Dry Sifter"
          type="DRY_SIEVE"
          onOperate={showDemoMode?()=>{}:sieveMotion==='DRY_SIEVE'?stopSieving:runDrySieving}
          processRunning={showDemoMode?demoFrame.drySieveRunning:sieveMotion==='DRY_SIEVE'}
          soundEnabled={showDemoMode||audioEnabled}
        />
      </Suspense>

      {!suppressLearningUi && (
        <Suspense fallback={null}>
          <ObjectivePanel position={[0, 2.5, -4.95]} />
          <ViraTutor position={[4.15, 0, 2.65]} rotation={[0, -Math.PI / 3, 0]} />
          <LineClearancePanel position={[-5.5, 1.6, 4.9]} rotation={[0, Math.PI, 0]} />
          <GranulationProcessPanel
            position={[-6.72, 2.02, 0.9]}
            rotation={[0, Math.PI / 2, 0]}
            currentStep={currentProcessStep}
            nextAction={nextRecommendedAction}
            warning={processWarning}
            progress={processProgress}
            machines={processMachines}
            actions={processActions}
          />
          <GranulationAudioTogglePanel
            enabled={audioEnabled}
            status={audioStatus}
            onToggle={handleToggleGranulationAudio}
          />
          <GranulationQuiz position={[6, 2.0, 1.5]} rotation={[0, -Math.PI / 2, 0]} />
          <GranulationLearningHotspots
            activeHotspotId={activeHotspotId}
            visitedHotspotIds={visitedHotspotIds}
            onOpen={handleHotspotOpen}
            onActiveChange={setActiveHotspotId}
          />
          {!briefingCompleted && (
            <StandardViraBriefingPanel
              title="Vira - Granulation"
              body="Pada tahap granulasi, pastikan line clearance selesai, bahan sesuai, proses wet granulation berjalan benar, pengayakan dan pengeringan terkendali, serta IPC granul seperti kadar lembab dan ukuran granul diperiksa sebelum lanjut."
              buttonLabel="MULAI GRANULASI"
              onStart={handleStartGranulation}
              consumeActivation
              position={shortBriefingViewport ? [0, 2.15, 1.3] : mobileBriefingViewport ? [0, 2.6, 1.3] : [0, 2.7, 1.3]}
              rotation={[0, 0, 0]}
              variant="standard"
              width={shortBriefingViewport ? 2.5 : mobileBriefingViewport ? 1.65 : 1.45}
              height={shortBriefingViewport ? 1.9 : mobileBriefingViewport ? 1.6 : 1.35}
              fontSize={shortBriefingViewport ? 0.16 : 0.11}
              maxTextWidth={shortBriefingViewport ? 2.2 : mobileBriefingViewport ? 1.45 : 1.25}
              actionFontSize={mobileBriefingViewport ? (shortBriefingViewport ? 0.17 : 0.1) : undefined}
              actionWidth={mobileBriefingViewport ? (shortBriefingViewport ? 2.2 : 1.4) : undefined}
              actionHeight={mobileBriefingViewport ? (shortBriefingViewport ? 0.32 : 0.28) : undefined}
              headerHeight={mobileBriefingViewport ? (shortBriefingViewport ? 0.23 : 0.16) : undefined}
              enableGaze
            />
          )}
          <StandardChecklistPanel
            title="GRANULATION"
            items={checklistItems}
            isExpanded={showChecklist}
            onToggleExpanded={() => setShowChecklist((value) => !value)}
            position={[-5.95, 1.35, 1.7]}
            rotation={[0, Math.PI / 2, 0]}
            variant="task"
            width={1.08}
            height={0.88}
            itemMaxWidth={0.9}
            rowGap={0.064}
            enableGaze
          />
          {workflowCompleted && !reflectionCompleted && (
            <StandardReflectionPanel
              title="Granulation Reflection"
              question="Mengapa IPC granul seperti kadar lembab, ukuran granul, dan dokumentasi proses penting sebelum lanjut ke final mixing?"
              options={GRANULATION_REFLECTION_OPTIONS}
              correctAnswer="B"
              correctFeedback="Benar. IPC granul membantu memastikan mutu granul sebelum tahap berikutnya dan menjadi bagian penting dari pengendalian proses CPOB."
              wrongFeedback="Belum tepat. IPC granul diperlukan untuk memastikan parameter mutu, mengurangi risiko deviasi proses berikutnya, dan mendukung dokumentasi batch."
              onAnswered={handleReflectionAnswered}
              position={[5.95, 1.48, -4.05]}
              rotation={[0, -Math.PI / 2, 0]}
              variant="standard"
              width={1.95}
              height={1.16}
              fontSize={0.034}
              enableGaze
            />
          )}
        </Suspense>
      )}

      {/* Professional Teleport Points */}
      {!suppressLearningUi && (
        <>
          <TeleportPoint position={[0, 0, 4]} label="Entrance" />
          <TeleportPoint position={[-4, 0, 1.5]} label="HSG Zone" />
          <TeleportPoint position={[4.5, 0, 1.5]} label="FBD Zone" />
          <TeleportPoint position={[0, 0, -2.5]} label="IPC Zone" />
        </>
      )}

      {!suppressLearningUi && (
        <>
          <StandardExitCheckpointPanel
            title="EXIT CHECKPOINT"
            statusText={canFinishScene ? 'Siap menyelesaikan Granulation' : 'Belum lengkap'}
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
            position={[1.85, 1.12, -4.9]}
            rotation={[0, 0, 0]}
            variant="compact"
            width={1.16}
            height={0.44}
            fontSize={0.036}
            enableGaze
          />

          <MobileSceneCompletionOverlay
            layout="granulation-guided-explore"
            launcherLabel="Vira"
            viewRoomLabel="Lihat ruang"
            visible
            sceneSlug="granulation"
            title="GRANULATION MOBILE"
            description={mobileAction.description}
            currentStepLabel={
              completionStatus === 'success'
                ? 'Granulation selesai'
                : canFinishScene
                  ? 'Siap complete'
                  : completionReason
            }
            primaryLabel={mobileAction.label}
            isSubmitting={completionStatus === 'completing'}
            error={completionStatus === 'error' ? blockedReason || completionReason : undefined}
            onPrimary={handleMobileAction}
            debugInfo={`Step: ${step} | IPC: ${ipcChecked ? 'OK' : 'WAIT'} | BMR: ${documentationCompleted ? 'OK' : 'WAIT'}`}
          />
        </>
      )}

      <GranulationCinematicOverlay
        visible={showDemoMode}
        frame={demoFrame}
        elapsedSeconds={demoElapsedSeconds}
        running={demoRunning}
      />

      <GranulationDemoControlPanel
        visible={showDemoMode && !demoUiHidden}
        running={demoRunning}
        elapsedSeconds={demoElapsedSeconds}
        onStart={() => setDemoRunning(true)}
        onPause={() => setDemoRunning(false)}
        onRestart={() => {
          setDemoElapsedSeconds(0);
          setDemoRunning(true);
        }}
        onHideUi={() => setDemoUiHidden(true)}
      />

      <GranulationEvidenceQaHelper
        visible={showEvidenceQaHelper && !demoUiHidden}
        sequenceRunning={qaSequenceRunning}
        completionStatus={completionStatus}
        statusText={qaHelperStatus}
        onInspectAllHotspots={handleQaInspectAllHotspots}
        onRunProcessSequence={handleQaRunProcessSequence}
        onTriggerWarning={handleQaTriggerWarning}
        onTriggerWrongMiniReview={handleQaTriggerWrongMiniReview}
        onCompleteScene={handleQaCompleteScene}
      />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.4} scale={25} blur={2.5} far={5} frames={1} resolution={256} />
    </group>
  );
}

export default function GranulationRoomScene() {
  return (
    <>
      <color attach="background" args={['#f8fafc']} />
      <Sky sunPosition={[100, 20, 100]} />
      <Environment files="/assets/environment/potsdamer_platz_1k.hdr" />
      <ambientLight intensity={0.95} />
      <hemisphereLight intensity={0.55} color="#ffffff" groundColor="#64748b" />
      <directionalLight position={[4, 8, 4]} intensity={1.0} castShadow />
      <PerspectiveCamera makeDefault position={[0, 1.72, 4.3]} rotation={[0, 0, 0]} fov={66} />
        <Suspense fallback={null}><SceneContent /></Suspense>
    </>
  );
}
