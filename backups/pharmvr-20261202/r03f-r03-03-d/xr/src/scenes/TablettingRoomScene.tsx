import { runtimeConfig } from '../core/config/runtime';
import {TablettingHotspotLayer} from '../components/tabletting/props/TablettingHotspotLayer';
import {useTablettingPresentationStore} from '../components/tabletting/props/tablettingPresentationStore';
import {TablettingAudioScene} from '../components/tabletting/audio/TablettingAudioScene';
import {SimulationAudioControls} from '../components/tabletting/audio/SimulationAudioControls';
import {GoldenProcessTrain} from '../components/tabletting/props/GoldenProcessTrain';
import {GuardDoorControls} from '../components/tabletting/hero/GuardDoorControls';
import {TablettingAnatomy} from '../components/tabletting/props/TablettingAnatomy';
import { isVerifiedCompletion, recordSceneSteps, tablettingActivityEvidence } from '../services/sceneEvidence';
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useFrame } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import { PerspectiveCamera, ContactShadows, Environment, RoundedBox, Lightformer, Text } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import CleanroomLabel from '../components/cleanroom/CleanroomLabel';


import TeleportPoint from '../components/navigation/TeleportPoint';
import SceneNavigationPanel from '../components/navigation/SceneNavigationPanel';
import { useTablettingStore } from '../stores/useTablettingStore';
import { GoldenTablettingSupport } from '../components/tabletting/props/GoldenTablettingSupport';
import { TablettingArchitecture } from '../components/tabletting/architecture/TablettingArchitecture';
import { IPCInstrumentCluster, RotaryTabletPress, ProductionBins } from '../components/tabletting/props/TablettingMachines';
import { LineClearanceTabletting, IPCStation, BatchRecordTabletting } from '../components/tabletting/ui/TablettingUI';
import { sessionManager } from '../services/SessionManager';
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
  tablettingFlowCues,
  tablettingHotspots,
  tablettingLayout,
  tablettingRoomBounds,
  tablettingSceneSlug,
} from '../data/sceneLayouts/tablettingLayout';
import { tablettingPlayableBounds } from '../data/sceneContracts';
import { SimulationShell } from '../runtime/SimulationShell';
import { captureRuntimeIdentity } from '../runtime/versionIdentity';
import { InteractionEngine } from '../interaction/InteractionEngine';
import { useLegacyInputRuntime, useLegacyInteraction } from '../interaction/useLegacyInteraction';
import { SmartObjectRegistry } from '../smartObjects/SmartObjectRegistry';
import { ProximityTracker } from '../smartObjects/ProximityTracker';
import { SmartObjectObserver } from '../smartObjects/SmartObjectObserver';
import { ComponentRegistry } from '../inspection/ComponentRegistry';
import { ComponentInspectionEngine } from '../inspection/ComponentInspectionEngine';
import { InspectionStage } from '../inspection/InspectionStage';
import {TABLETTING_COMPONENTS,tablettingComponentDescriptor,downstreamDescriptor,DEDUSTER_ID,DETECTOR_ID,captureInspectionPart,semanticPart,type TablettingComponentId} from '../inspection/tablettingComponents';
import {TablettingComponentSources} from '../inspection/TablettingComponentSources';
import {TablettingInspectionPicker} from '../inspection/TablettingInspectionPicker';
import {TablettingScreenOverlay} from '../components/tabletting/props/TablettingScreenOverlay';
import '../inspection/tablettingInspection.css';
import {createTablettingHotspotDescriptor} from '../components/tabletting/props/tablettingHotspotDiscovery';
import { TABLET_PRESS_ID, TABLET_PRESS_TURRET_ID, tabletPressDescriptor, turretDescriptor, captureMountedTurret, disposeCapturedTurret } from '../inspection/tabletPressTurret';
import { useDeviceModeStore } from '../stores/useDeviceModeStore';
import { isLiveWebglQa } from '../qa/liveWebglQaMode';
import type { InputIntent } from '../interaction/contracts';

type ReflectionAnswer = 'A' | 'B' | 'C' | 'D';
type TablettingMachineState = 'OFF' | 'READY' | 'RUNNING' | 'WARNING' | 'COMPLETED';
type TablettingStepSlug =
  | 'briefing'
  | 'line_clearance'
  | 'verify_final_blend'
  | 'verify_tooling'
  | 'press_readiness'
  | 'compression_parameters'
  | 'press_started'
  | 'reject_bin'
  | 'ipc'
  | 'bmr'
  | 'mini_review'
  | 'reflection';

const TABLETTING_REFLECTION_OPTIONS: { key: ReflectionAnswer; label: string }[] = [
  { key: 'A', label: 'A. Agar tablet terlihat lebih banyak.' },
  { key: 'B', label: 'B. Untuk memastikan tablet memenuhi parameter mutu, bebas cacat kritis, dan kontaminan logam dapat terdeteksi sebelum proses berikutnya.' },
  { key: 'C', label: 'C. Agar proses coating bisa dilewati.' },
  { key: 'D', label: 'D. Agar operator tidak perlu mencatat batch record.' },
];

const TABLETTING_STEP_ORDER = [
  'idle',
  'line_clearance',
  'material_check',
  'machine_setup',
  'compression',
  'ipc_check',
  'documentation',
  'completed',
] as const;

const COLORS = {
  panel: '#0f172a',
  header: '#38bdf8',
};
const MAIN_APP_BASE_URL = runtimeConfig.mainAppBaseUrl;
const POSTTEST_ROUTE_LABEL = '/assessment/intro/tabletting/post';

const STEP_SCORE: Record<TablettingStepSlug, number> = {
  briefing: 5,
  line_clearance: 10,
  verify_final_blend: 10,
  verify_tooling: 10,
  press_readiness: 10,
  compression_parameters: 10,
  press_started: 15,
  reject_bin: 5,
  ipc: 15,
  bmr: 10,
  mini_review: 5,
  reflection: 5,
};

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
  window.alert(`Kembali ke aplikasi PharmVR dan buka Post-Test Tabletting. Route: ${POSTTEST_ROUTE_LABEL}`);
}

async function ensureTablettingSession() {
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === tablettingSceneSlug) return true;
  return sessionManager.startSession(tablettingSceneSlug);
}

type CollisionBox = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

const TABLETTING_COLLISION_BOXES: CollisionBox[] = [
  { minX: -1.45, maxX: 0.45, minZ: -1.95, maxZ: -0.2 },
  { minX: 1.0, maxX: 1.65, minZ: -1.55, maxZ: -0.55 },
  { minX: 1.85, maxX: 3.2, minZ: -1.48, maxZ: -0.55 },
  { minX: 3.05, maxX: 3.95, minZ: -1.4, maxZ: -0.55 },
  { minX: 3.7, maxX: 5.55, minZ: -2.2, maxZ: -0.55 },
  { minX: -4.2, maxX: -2.35, minZ: -2.25, maxZ: -0.75 },
];

const isInsideBox = (x: number, z: number, box: CollisionBox) =>
  x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;

// --- Sub-component: Premium Environment & Lighting ---
const TablettingEnvironment: React.FC = () => <group>
  <ambientLight intensity={0.22}/>
  <hemisphereLight intensity={0.34} color="#f4f7f6" groundColor="#65767a"/>
  <directionalLight position={[-2.5,3.16,2.8]} intensity={1.9} color="#fffaf2" castShadow
    shadow-mapSize={[1024,1024]} shadow-camera-left={-7} shadow-camera-right={7}
    shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-.0003}/>
  {/* Local one-shot reflections: identical in protected runtime and QA; no fetched HDR asset. */}
  <Environment files="/assets/tabletting-hero/cleanroom-reflections.hdr" background={false}/>

</group>;

function TablettingCollisionGuard() {
  const lastSafePosition = useRef(new THREE.Vector3(-3.55, 1.72, 3.35));

  useFrame(({ camera }) => {
    const clampedX = THREE.MathUtils.clamp(camera.position.x, tablettingPlayableBounds.minX, tablettingPlayableBounds.maxX);
    const clampedZ = THREE.MathUtils.clamp(camera.position.z, tablettingPlayableBounds.minZ, tablettingPlayableBounds.maxZ);
    const hitsObstacle = TABLETTING_COLLISION_BOXES.some((box) => isInsideBox(clampedX, clampedZ, box));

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

const FlowCue: React.FC<{
  position: [number, number, number];
  rotationY: number;
  label: string;
  color: string;
}> = ({ position, rotationY, color }) => (
  <group position={position} rotation={[-Math.PI / 2, 0, rotationY]}>
    <mesh>
      <planeGeometry args={[1.15, 0.045]} />
      <meshBasicMaterial color={color} transparent opacity={0.12} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0.52, 0, 0.002]} rotation={[0, 0, -Math.PI / 2]}>
      <coneGeometry args={[0.045, 0.11, 3]} />
      <meshBasicMaterial color={color} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

const stateColor = (state: TablettingMachineState) => {
  if (state === 'COMPLETED') return '#22c55e';
  if (state === 'WARNING') return '#f59e0b';
  if (state === 'RUNNING') return '#38bdf8';
  if (state === 'READY') return '#a3e635';
  return '#94a3b8';
};

const TablettingRoomStatusBoard: React.FC<{
  machineState: TablettingMachineState;
  ipcChecked: boolean;
  bmrCompleted: boolean;
  rejectBinInspected: boolean;
}> = ({ machineState, ipcChecked, bmrCompleted, rejectBinInspected }) => (
  <group position={[0, 2.42, -3.94]}>
    <RoundedBox args={[2.72, 0.9, 0.045]} radius={0.035}>
      <meshStandardMaterial color="#0f172a" transparent opacity={0.8} roughness={0.5} />
    </RoundedBox>
    <Text position={[-1.2, 0.31, 0.04]} fontSize={0.055} color="#e2e8f0" fontWeight="bold" anchorX="left">
      TABLETTING ROOM STATUS
    </Text>
    <Text position={[-1.2, 0.13, 0.04]} fontSize={0.036} color="#cbd5e1" anchorX="left" maxWidth={2.1}>
      Pressure +15 Pa | HEPA active | Cleaning status: VALID
    </Text>
    <Text position={[-1.2, -0.06, 0.04]} fontSize={0.038} color={stateColor(machineState)} fontWeight="bold" anchorX="left">
      Tablet press state: {machineState}
    </Text>
    <Text position={[-1.2, -0.25, 0.04]} fontSize={0.034} color={ipcChecked && bmrCompleted ? '#bbf7d0' : '#facc15'} anchorX="left">
      IPC: {ipcChecked ? 'DONE' : 'PENDING'} | Reject: {rejectBinInspected ? 'CHECKED' : 'WAIT'} | BMR: {bmrCompleted ? 'SIGNED' : 'PENDING'}
    </Text>
  </group>
);

const TabletPressHmiSummary: React.FC<{
  machineState: TablettingMachineState;
  compressionForce: number;
  turretSpeed: number;
  targetWeight: number;
  rejectCount: number;
  ipcChecked: boolean;
}> = ({ machineState, compressionForce, turretSpeed, targetWeight, rejectCount, ipcChecked }) => (
  <group position={[1.1, 1.72, 0.86]} rotation={[0, -0.1, 0]}>
    <RoundedBox args={[0.78, 0.72, 0.045]} radius={0.026}>
      <meshStandardMaterial color="#06111f" roughness={0.42} metalness={0.08} />
    </RoundedBox>
    <Text position={[-0.32, 0.3, 0.035]} fontSize={0.027} color="#38bdf8" fontWeight="bold" anchorX="left">
      TABLET PRESS HMI
    </Text>
    <Text position={[-0.32, 0.22, 0.035]} fontSize={0.019} color="#cbd5e1" anchorX="left">
      Batch: TAB-001
    </Text>
    <Text position={[-0.32, 0.15, 0.035]} fontSize={0.019} color="#cbd5e1" anchorX="left">
      Product: Final Blend
    </Text>
    {[
      `State: ${machineState}`,
      `Force: ${compressionForce || 0} kN`,
      `Turret: ${turretSpeed || 0} RPM`,
      `Target Wt: ${targetWeight || 0} mg`,
      `Reject: ${rejectCount}`,
      `IPC: ${ipcChecked ? 'PASS' : 'PENDING'}`,
    ].map((line, index) => (
      <Text
        key={line}
        position={[-0.32, 0.04 - index * 0.064, 0.035]}
        fontSize={0.018}
        color={index === 0 ? stateColor(machineState) : '#ffffff'}
        fontWeight={index === 0 ? 'bold' : 'normal'}
        anchorX="left"
      >
        {line}
      </Text>
    ))}
  </group>
);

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
    <group position={position} onClick={disabled ? undefined : onClick} userData={userData}>
      <RoundedBox args={[0.72, 0.092, 0.026]} radius={0.014}>
        <meshStandardMaterial color={color} roughness={0.45} />
      </RoundedBox>
      <Text position={[0, 0, 0.022]} fontSize={0.019} color="#ffffff" fontWeight="bold" maxWidth={0.62} textAlign="center">
        {label}
      </Text>
    </group>
  );
};

const TablettingProcessPanel: React.FC<{
  machineState: TablettingMachineState;
  lineClearanceCompleted: boolean;
  finalBlendVerified: boolean;
  toolingVerified: boolean;
  pressReady: boolean;
  compressionParamsSet: boolean;
  tabletPressRunning: boolean;
  rejectBinInspected: boolean;
  ipcChecked: boolean;
  bmrCompleted: boolean;
  onLineClearance: () => void;
  onVerifyFinalBlend: () => void;
  onVerifyTooling: () => void;
  onPressReady: () => void;
  onSetParams: () => void;
  onStartPress: () => void;
  onInspectRejectBin: () => void;
  onCompleteIpc: () => void;
  onCompleteBmr: () => void;
}> = ({
  machineState,
  lineClearanceCompleted,
  finalBlendVerified,
  toolingVerified,
  pressReady,
  compressionParamsSet,
  tabletPressRunning,
  rejectBinInspected,
  ipcChecked,
  bmrCompleted,
  onLineClearance,
  onVerifyFinalBlend,
  onVerifyTooling,
  onPressReady,
  onSetParams,
  onStartPress,
  onInspectRejectBin,
  onCompleteIpc,
  onCompleteBmr,
}) => (
  <group position={[5.9, 1.38, 2.58]} rotation={[0, -Math.PI / 2, 0]}>
    <RoundedBox args={[0.92, 1.36, 0.035]} radius={0.026}>
      <meshStandardMaterial color="#152235" transparent opacity={0.78} roughness={0.5} />
    </RoundedBox>
    <Text position={[-0.38, 0.57, 0.032]} fontSize={0.031} color="#e0f2fe" fontWeight="bold" anchorX="left">
      PRESS CONTROL
    </Text>
    <Text position={[-0.38, 0.47, 0.032]} fontSize={0.021} color={stateColor(machineState)} anchorX="left">
      State: {machineState}
    </Text>
    <ControlButton label="Line Clearance" active={lineClearanceCompleted} position={[0, 0.32, 0.04]} onClick={onLineClearance} />
    <ControlButton label="Verify Blend" active={finalBlendVerified} position={[0, 0.19, 0.04]} onClick={onVerifyFinalBlend} />
    <ControlButton label="Verify Tooling" active={toolingVerified} position={[0, 0.06, 0.04]} onClick={onVerifyTooling} />
    <ControlButton label="Press Ready" active={pressReady} position={[0, -0.07, 0.04]} onClick={onPressReady} />
    <ControlButton label="Set Params" active={compressionParamsSet} position={[0, -0.2, 0.04]} onClick={onSetParams} />
    <ControlButton label="Start Press" active={tabletPressRunning} disabled={tabletPressRunning} position={[0, -0.33, 0.04]} onClick={onStartPress} />
    <ControlButton label="Reject Bin" active={rejectBinInspected} position={[0, -0.46, 0.04]} onClick={onInspectRejectBin} />
    <ControlButton label="IPC Check" active={ipcChecked} position={[0, -0.59, 0.04]} onClick={onCompleteIpc} />
    <ControlButton label="BMR Sign" active={bmrCompleted} position={[0, -0.72, 0.04]} onClick={onCompleteBmr} />
  </group>
);

const StatusTag: React.FC<{
  label: string;
  color: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  fontSize?: number;
}> = ({ label, color, position, rotation = [0, 0, 0], width = 0.5, height = 0.14, fontSize = 0.026 }) => (
  <group position={position} rotation={rotation}>
    <RoundedBox args={[width, height, 0.018]} radius={0.01}>
      <meshStandardMaterial color={color} roughness={0.48} metalness={0.08} />
    </RoundedBox>
    <Text position={[0, 0, 0.014]} fontSize={fontSize} color="#ffffff" fontWeight="bold" maxWidth={width - 0.06} textAlign="center">
      {label}
    </Text>
  </group>
);

const GmpRoomDetailProps: React.FC = () => (
  <group>
    <group position={[-5.9, 1.78, -0.55]} rotation={[0, Math.PI / 2, 0]}>
      <RoundedBox args={[1.16, 0.72, 0.035]} radius={0.025}>
        <meshStandardMaterial color="#f8fafc" roughness={0.58} metalness={0.04} />
      </RoundedBox>
      <Text position={[-0.5, 0.25, 0.026]} fontSize={0.04} color="#0f172a" fontWeight="bold" anchorX="left">
        LINE CLEARANCE
      </Text>
      {['Area cleared', 'Tooling verified', 'BMR active', 'Status: READY'].map((line, index) => (
        <Text key={line} position={[-0.5, 0.1 - index * 0.12, 0.026]} fontSize={0.028} color={index === 3 ? '#15803d' : '#334155'} anchorX="left">
          {line}
        </Text>
      ))}
    </group>

    <group position={[-5.9, 2.72, 0.95]} rotation={[0, Math.PI / 2, 0]}>
      <RoundedBox args={[0.84, 0.34, 0.026]} radius={0.018}>
        <meshStandardMaterial color="#e2e8f0" roughness={0.58} metalness={0.05} />
      </RoundedBox>
      <Text position={[0, 0.085, 0.022]} fontSize={0.028} color="#0f172a" fontWeight="bold">
        PPE / LINE ENTRY
      </Text>
      <Text position={[0, -0.06, 0.022]} fontSize={0.02} color="#334155" maxWidth={0.7} textAlign="center">
        Gloves | Mask | Hair cover
      </Text>
    </group>

    <group position={[5.9, 1.42, -3.65]} rotation={[0, -Math.PI / 2, 0]}>
      <RoundedBox args={[0.78, 0.58, 0.035]} radius={0.024}>
        <meshStandardMaterial color="#e2e8f0" roughness={0.55} metalness={0.08} />
      </RoundedBox>
      <Text position={[0, 0.2, 0.026]} fontSize={0.036} color="#0f172a" fontWeight="bold">
        SOP / BMR
      </Text>
      <mesh position={[-0.18, -0.04, 0.03]} rotation={[0, 0, -0.08]}>
        <boxGeometry args={[0.24, 0.32, 0.018]} />
        <meshStandardMaterial color="#ffffff" roughness={0.72} />
      </mesh>
      <mesh position={[0.16, -0.08, 0.035]} rotation={[0, 0, 0.72]}>
        <cylinderGeometry args={[0.01, 0.01, 0.34, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>
      <Text position={[-0.18, -0.04, 0.045]} fontSize={0.018} color="#334155" maxWidth={0.18} textAlign="center">
        BMR TAB-001
      </Text>
    </group>

    <group position={[5.60, 0, 3.18]}>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.12, 0.14, 0.76, 20]} />
        <meshStandardMaterial color="#dc2626" roughness={0.42} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.05, 20]} />
        <meshStandardMaterial color="#f87171" roughness={0.4} />
      </mesh>
      <Text position={[0, 1.0, 0]} rotation={[0, -Math.PI / 2, 0]} fontSize={0.032} color="#b91c1c" fontWeight="bold">
        SAFETY
      </Text>
    </group>
  </group>
);

/** Tabletting-only disclosure; opening/closing never invokes a procedure callback. */
function TablettingMobileTaskPanel({children}: {children: React.ReactElement<React.ComponentProps<typeof MobileSceneCompletionOverlay>> | false}) {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [dockHeight, setDockHeight] = useState(150);
  const trigger = useRef<HTMLButtonElement>(null);
  const {isPresenting} = useXR();
  useEffect(() => {
    const narrow = matchMedia('(max-width: 900px)'), coarse = matchMedia('(pointer: coarse)');
    const query = new URLSearchParams(location.search);
    const update = () => setMobile(narrow.matches || coarse.matches || query.get('mobile_overlay') === '1' || query.get('debug_mobile') === '1');
    update(); narrow.addEventListener('change', update); coarse.addEventListener('change', update);
    return () => { narrow.removeEventListener('change', update); coarse.removeEventListener('change', update); };
  }, []);
  useEffect(() => {
    if (!mobile || isPresenting) return;
    // Observe the existing dock; never modify shared layout or input handlers.
    const dock = document.querySelector('.phvr-shell[data-scene="tabletting"] .phvr-shell-actions');
    if (!dock) return;
    const measure = () => setDockHeight(Math.ceil(dock.getBoundingClientRect().height) + 24);
    const observer = new ResizeObserver(measure); observer.observe(dock); measure();
    return () => observer.disconnect();
  }, [mobile, isPresenting]);
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('[data-pharmvr-mobile-overlay="tabletting"] button')?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);
  const close = () => { setOpen(false); requestAnimationFrame(() => trigger.current?.focus()); };
  if (isPresenting || !mobile || !children) return null;
  return <>
    <TablettingScreenOverlay zIndex={15}>
      <div className="phvr-tabletting-task-toggle" onKeyDown={event => {
        if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); close(); }
      }}>
        <button ref={trigger} type="button" hidden={open} aria-expanded={open} aria-label={open ? 'Tutup panel Tabletting' : 'Buka panel Tabletting'}
          onClick={() => setOpen(value => !value)}>{open ? 'Tutup panel' : 'Panel Tabletting'}</button>
        <style>{`[data-pharmvr-mobile-overlay="tabletting"], .phvr-tabletting-task-toggle { --phvr-tabletting-dock-clearance: ${dockHeight}px; }`}</style>
      </div>
    </TablettingScreenOverlay>
    {React.cloneElement(children, {visible: children.props.visible && open, secondaryLabel: 'Tutup panel', onSecondary: close})}
  </>;
}

function TablettingContent({onTurretMount,onPressMount,discovery,inspectionActive=false}: {onTurretMount?: (turret: THREE.Group | null) => void;inspectionActive?:boolean;onPressMount?:(press:THREE.Group|null)=>void;discovery:{registry:SmartObjectRegistry;proximity:ProximityTracker;engine:InteractionEngine}}) {
  const contextInfoOpen=useTablettingPresentationStore(s=>s.contextInfoOpen);
  const navigate = useNavigate();
  const {
    step,
    status,
    checklist,
    params,
    ipcData,
    score,
    reset,
    updateChecklist,
    completeLineClearance,
    setMachineParams,
    startMachine,
    performIPC,
    setStep,
  } = useTablettingStore();
  const mobileCompletionInFlight = useRef(false);
  const mobileCompletionCompleted = useRef(false);
  const [completionStatus, setCompletionStatus] = useState<'idle' | 'completing' | 'success' | 'error'>('idle');
  const [briefingCompleted, setBriefingCompleted] = useState(false);
  const [finalBlendVerified, setFinalBlendVerified] = useState(false);
  const [toolingVerified, setToolingVerified] = useState(false);
  const [pressReady, setPressReady] = useState(false);
  const [compressionParamsSet, setCompressionParamsSet] = useState(false);
  const [rejectBinInspected, setRejectBinInspected] = useState(false);
  const [bmrCompleted, setBmrCompleted] = useState(false);
  const [reflectionCompleted, setReflectionCompleted] = useState(false);
  const [reflectionAnswer, setReflectionAnswer] = useState<ReflectionAnswer | null>(null);
  const [showChecklist, setShowChecklist] = useState(false);
  const [visitedHotspots, setVisitedHotspots] = useState<Set<string>>(() => new Set());
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [miniReviewOpened, setMiniReviewOpened] = useState(false);
  const [blockedReason, setBlockedReason] = useState('');
  const completedStepsRef = useRef<Set<TablettingStepSlug>>(new Set());
  const currentStepIndex = TABLETTING_STEP_ORDER.indexOf(step);
  const stepReached = (targetStep: typeof TABLETTING_STEP_ORDER[number]) => (
    currentStepIndex >= TABLETTING_STEP_ORDER.indexOf(targetStep)
  );
  const lineClearanceCompleted = Object.values(checklist).every(Boolean) || stepReached('material_check');
  const machineState: TablettingMachineState = step === 'completed'
    ? 'COMPLETED'
    : status === 'WARNING'
    ? 'WARNING'
    : status === 'RUNNING'
    ? 'RUNNING'
    : pressReady || lineClearanceCompleted
    ? 'READY'
    : 'OFF';
  const workflowCompleted = step === 'completed' || bmrCompleted;
  const tabletPressReady = pressReady || stepReached('machine_setup');
  const hmiChecked = compressionParamsSet || (params.targetWeight > 0 && params.compressionForce > 0 && params.turretSpeed > 0);
  const tabletPressRunning = status === 'RUNNING' || stepReached('ipc_check');
  const dedusterChecked = tabletPressRunning || stepReached('ipc_check');
  const metalDetectorChecked = tabletPressRunning || stepReached('ipc_check');
  const ipcChecked = stepReached('ipc_check');
  const batchRecordCompleted = bmrCompleted || workflowCompleted;
  const canFinishScene = briefingCompleted && workflowCompleted && ipcChecked && batchRecordCompleted && reflectionCompleted;
  const exitCheckpointStatus: ExitCheckpointStatus = completionStatus === 'completing' ? 'saving' : completionStatus;
  const completionReason = !briefingCompleted
    ? 'Selesaikan briefing Vira.'
    : !workflowCompleted
      ? 'Selesaikan workflow Tabletting.'
      : !ipcChecked || !batchRecordCompleted
        ? 'Selesaikan IPC dan batch record.'
        : 'Jawab reflection question.';
  const checklistItems: ChecklistItem[] = [
    { id: 'briefing', label: 'Briefing', completed: briefingCompleted },
    { id: 'line_clearance', label: 'Line Clearance', completed: lineClearanceCompleted },
    { id: 'final_blend', label: 'Final Blend', completed: finalBlendVerified },
    { id: 'tooling', label: 'Punch/Die', completed: toolingVerified },
    { id: 'tablet_press_ready', label: 'Press Siap', completed: tabletPressReady },
    { id: 'hmi_params', label: 'HMI/Parameter', completed: hmiChecked },
    { id: 'press_running', label: 'Press Berjalan', completed: tabletPressRunning },
    { id: 'reject_bin', label: 'Reject Bin', completed: rejectBinInspected },
    { id: 'ipc', label: 'IPC Tablet', completed: ipcChecked },
    { id: 'batch_record', label: 'Batch Record', completed: batchRecordCompleted },
    { id: 'hotspots', label: `Hotspots ${visitedHotspots.size}/${tablettingHotspots.length}`, completed: visitedHotspots.size >= 8 },
    { id: 'reflection', label: 'Reflection', completed: reflectionCompleted },
  ];
  const nextLineClearanceItem = Object.entries(checklist).find(([, done]) => !done)?.[0] as keyof typeof checklist | undefined;

  const trackStepCompleted = (completedStep: TablettingStepSlug, metadata: Record<string, unknown> = {}) => {
    if (completedStepsRef.current.has(completedStep)) return;
    completedStepsRef.current.add(completedStep);
    recordSceneSteps(tablettingSceneSlug, tablettingActivityEvidence(completedStep));
    sessionManager.trackEvent('step_completed', {
      event_type: 'step_completed',
      scene_slug: tablettingSceneSlug,
      step: completedStep,
      score_delta: STEP_SCORE[completedStep],
      ...metadata,
    });
  };

  const trackChecklistItemCompleted = (checklistItem: string, source: string) => {
    sessionManager.trackEvent('checklist_item_completed', {
      event_type: 'checklist_item_completed',
      scene_slug: tablettingSceneSlug,
      checklist_item: checklistItem,
      source,
    });
  };

  const trackProcessAction = (action: string, metadata: Record<string, unknown> = {}) => {
    sessionManager.trackEvent('tabletting.process_action', {
      event_type: 'tabletting.process_action',
      scene_slug: tablettingSceneSlug,
      action,
      workflow_step: step,
      machine_state: machineState,
      ...metadata,
    });
  };

  const trackMachineStateChanged = (
    previousState: TablettingMachineState,
    nextState: TablettingMachineState,
    reason: string,
  ) => {
    sessionManager.trackEvent('tabletting.machine_state_changed', {
      event_type: 'tabletting.machine_state_changed',
      scene_slug: tablettingSceneSlug,
      previous_state: previousState,
      next_state: nextState,
      reason,
      workflow_step: step,
    });
  };

  const triggerTablettingWarning = (warningCode: string, message: string, metadata: Record<string, unknown> = {}) => {
    sessionManager.trackEvent('tabletting.warning_triggered', {
      event_type: 'tabletting.warning_triggered',
      scene_slug: tablettingSceneSlug,
      warning_code: warningCode,
      warning_message: message,
      workflow_step: step,
      machine_state: machineState,
      ...metadata,
    });
  };

  const handleLineClearanceAction = () => {
    if (nextLineClearanceItem) {
      updateChecklist(nextLineClearanceItem, true);
      trackChecklistItemCompleted(`line_clearance_${nextLineClearanceItem}`, 'tabletting_process_panel');
      trackProcessAction('line_clearance_item_checked', { checklist_item: nextLineClearanceItem });
      return;
    }
    completeLineClearance();
    trackChecklistItemCompleted('line_clearance_completed', 'tabletting_process_panel');
    trackStepCompleted('line_clearance');
    trackMachineStateChanged(machineState, 'READY', 'line_clearance_completed');
  };

  const handleVerifyFinalBlend = () => {
    if (!lineClearanceCompleted) {
      triggerTablettingWarning('verify_blend_before_line_clearance', 'Final blend tidak boleh diverifikasi sebelum line clearance selesai.');
      return;
    }
    setFinalBlendVerified(true);
    trackChecklistItemCompleted('final_blend_verified', 'tabletting_process_panel');
    trackProcessAction('verify_final_blend', {
      source_process: 'final_mixing',
      batch: 'TAB-001',
      product: 'Final Blend',
    });
    trackStepCompleted('verify_final_blend');
  };

  const handleVerifyTooling = () => {
    if (!finalBlendVerified) {
      triggerTablettingWarning('tooling_before_material_identity', 'Verifikasi final blend sebelum tooling release.');
      return;
    }
    setToolingVerified(true);
    trackChecklistItemCompleted('punch_die_tooling_verified', 'tabletting_process_panel');
    trackProcessAction('verify_punch_die_tooling', {
      tooling_clean: true,
      tooling_installed: true,
      tooling_matches_product: true,
    });
    trackStepCompleted('verify_tooling');
  };

  const handlePressReady = () => {
    if (!toolingVerified) {
      triggerTablettingWarning('press_ready_before_tooling', 'Tablet press belum boleh READY sebelum punch/die diverifikasi.');
      return;
    }
    setPressReady(true);
    setStep('machine_setup');
    trackChecklistItemCompleted('tablet_press_clean_calibrated_ready', 'tabletting_process_panel');
    trackProcessAction('check_tablet_press_readiness', {
      guard_closed: useTablettingStore.getState().guardDoorState==='CLOSED',
      cleaned_calibrated_ready: true,
      hopper_feed_frame_ready: true,
    });
    trackStepCompleted('press_readiness');
    trackMachineStateChanged(machineState, 'READY', 'press_readiness_confirmed');
  };

  const handleSetCompressionParams = () => {
    if (!pressReady) {
      triggerTablettingWarning('params_before_press_ready', 'Set parameter setelah tablet press dinyatakan READY.');
      return;
    }
    const nextParams = { targetWeight: 500, compressionForce: 10, turretSpeed: 45 };
    setMachineParams(nextParams);
    setCompressionParamsSet(true);
    trackChecklistItemCompleted('compression_parameters_set', 'tabletting_process_panel');
    trackProcessAction('set_compression_parameters', {
      ...nextParams,
      force_in_range: true,
      turret_speed_in_range: true,
    });
    trackStepCompleted('compression_parameters');
  };

  const handleStartPress = () => {
    if(useTablettingStore.getState().guardDoorState!=='CLOSED'){
      useTablettingStore.setState({errorFeedback:'Tutup pintu pengaman sebelum menjalankan mesin.'});
      return;
    }
    if (!lineClearanceCompleted) {
      triggerTablettingWarning('start_before_line_clearance', 'Tablet press tidak boleh dijalankan sebelum line clearance selesai.');
      return;
    }
    if (!toolingVerified) {
      triggerTablettingWarning('start_before_tooling_verification', 'Verifikasi punch/die sebelum menjalankan tablet press.');
      return;
    }
    if (!compressionParamsSet) {
      triggerTablettingWarning('start_before_parameter_set', 'Set compression force, turret speed, dan target weight sebelum start.');
      return;
    }
    if (params.compressionForce < 8 || params.compressionForce > 12) {
      triggerTablettingWarning('compression_force_out_of_range', 'Compression force di luar rentang BMR.', {
        compression_force: params.compressionForce,
      });
      return;
    }
    startMachine();
    trackProcessAction('start_tablet_press', {
      compression_force: params.compressionForce,
      turret_speed: params.turretSpeed,
      target_weight: params.targetWeight,
    });
    trackStepCompleted('press_started');
    trackMachineStateChanged(machineState, 'RUNNING', 'operator_started_tablet_press');
  };

  const handleInspectRejectBin = () => {
    if (!tabletPressRunning) {
      triggerTablettingWarning('reject_bin_before_running', 'Reject bin diperiksa setelah tablet discharge berjalan.');
    }
    setRejectBinInspected(true);
    sessionManager.trackEvent('tabletting.reject_bin_inspected', {
      event_type: 'tabletting.reject_bin_inspected',
      scene_slug: tablettingSceneSlug,
      reject_count: tabletPressRunning ? 2 : 0,
      workflow_step: step,
    });
    trackChecklistItemCompleted('reject_bin_inspected', 'tabletting_process_panel');
    trackStepCompleted('reject_bin');
  };

  const handleCompleteIpc = () => {
    if (!tabletPressRunning) {
      triggerTablettingWarning('ipc_before_compression', 'IPC tablet dilakukan setelah kompresi berjalan dan sample tersedia.');
      return;
    }
    performIPC();
    sessionManager.trackEvent('tabletting.ipc_checked', {
      event_type: 'tabletting.ipc_checked',
      scene_slug: tablettingSceneSlug,
      target_weight: params.targetWeight,
      actual_weight: params.targetWeight,
      hardness: 10,
      thickness: 4.2,
      friability_concept: 'within_limit',
    });
    trackChecklistItemCompleted('ipc_weight_hardness_thickness_friability_checked', 'tabletting_process_panel');
    trackProcessAction('complete_ipc', {
      ipc_status: 'pass',
      reject_bin_inspected: rejectBinInspected,
    });
    trackStepCompleted('ipc');
  };

  const handleCompleteBmr = () => {
    if (!ipcChecked) {
      triggerTablettingWarning('complete_bmr_before_ipc', 'BMR belum boleh ditutup sebelum IPC lengkap.');
      return;
    }
    if (!rejectBinInspected) {
      triggerTablettingWarning('complete_bmr_before_reject_bin', 'Reject bin harus direkonsiliasi sebelum BMR ditutup.');
      return;
    }
    setBmrCompleted(true);
    setStep('completed');
    trackChecklistItemCompleted('bmr_documentation_completed', 'tabletting_process_panel');
    trackProcessAction('complete_bmr_documentation', {
      bmr_signed: true,
      batch_traceability: true,
      ready_for_coating: true,
    });
    trackStepCompleted('bmr');
    trackMachineStateChanged(machineState, 'COMPLETED', 'bmr_signed_process_complete');
  };

  const handleHotspotOpen = (hotspotId: string) => {
    const hotspot = tablettingHotspots.find((item) => item.id === hotspotId);
    setVisitedHotspots((previous) => {
      if (previous.has(hotspotId)) return previous;
      const next = new Set(previous);
      next.add(hotspotId);
      return next;
    });
    sessionManager.trackEvent('hotspot_inspected', {
      event_type: 'hotspot_inspected',
      scene_slug: tablettingSceneSlug,
      hotspot_id: hotspotId,
      event_name: hotspot?.eventName,
      title: hotspot?.title,
      cpp_cue: hotspot?.cppCue,
    });
  };

  const mobileAction = useMemo(() => {
    if (completionStatus === 'success') {
      return {
        label: 'Buka Post-Test Tabletting',
        description: 'Tabletting selesai. Lanjutkan post-test untuk membuka Coating.',
      };
    }
    if (!briefingCompleted) return { label: 'Selesaikan Briefing', description: 'Selesaikan briefing Vira.' };
    if (nextLineClearanceItem) return { label: 'Centang Line Clearance', description: 'Selesaikan checklist line clearance Tabletting.' };
    if (!lineClearanceCompleted) return { label: 'Submit Line Clearance', description: 'Kunci status line clearance sebelum setup mesin.' };
    if (!finalBlendVerified) return { label: 'Verify Final Blend', description: 'Verifikasi final blend dari Final Mixing.' };
    if (!toolingVerified) return { label: 'Verify Tooling', description: 'Pastikan punch/die bersih dan terpasang.' };
    if (!tabletPressReady) return { label: 'Setup Mesin Tablet', description: 'Atur parameter tablet press sesuai BMR.' };
    if (!compressionParamsSet) return { label: 'Set Compression Params', description: 'Set force, turret speed, dan target weight.' };
    if (!tabletPressRunning) return { label: 'Jalankan Compression', description: 'Jalankan proses kompresi tablet.' };
    if (!rejectBinInspected) return { label: 'Inspect Reject Bin', description: 'Cek reject bin dan deviasi.' };
    if (!ipcChecked) return { label: 'Selesaikan IPC', description: 'Catat hasil IPC bobot, hardness, thickness, dan defect.' };
    if (!batchRecordCompleted) return { label: 'Lengkapi Batch Record', description: 'Lengkapi dokumentasi Tabletting.' };
    if (!reflectionCompleted) return { label: 'Selesaikan Reflection', description: 'Jawab reflection Tabletting dengan pilihan benar.' };
    return {
      label: completionStatus === 'completing' ? 'Menyimpan...' : 'Selesaikan Tabletting',
      description: 'Selesaikan setup mesin tablet, IPC/checkpoint, batch record, dan reflection sebelum Post-Test Tabletting.',
    };
  }, [
    batchRecordCompleted,
    briefingCompleted,
    completionStatus,
    compressionParamsSet,
    finalBlendVerified,
    ipcChecked,
    lineClearanceCompleted,
    nextLineClearanceItem,
    rejectBinInspected,
    reflectionCompleted,
    tabletPressReady,
    tabletPressRunning,
    toolingVerified,
  ]);

  useEffect(() => {
    reset();
    setBriefingCompleted(false);
    setFinalBlendVerified(false);
    setToolingVerified(false);
    setPressReady(false);
    setCompressionParamsSet(false);
    setRejectBinInspected(false);
    setBmrCompleted(false);
    setReflectionCompleted(false);
    setMiniReviewOpened(false);
    completedStepsRef.current.clear();
    sessionManager.trackEvent('scene_loaded', {
      event_type: 'scene_loaded',
      scene_slug: tablettingSceneSlug,
      layout_version: tablettingLayout.version,
      source: 'tabletting_scene_mount',
    });
  }, [reset]);

  useEffect(() => {
    if (!workflowCompleted || miniReviewOpened) return;
    setMiniReviewOpened(true);
    sessionManager.trackEvent('mini_review_opened', {
      event_type: 'mini_review_opened',
      scene_slug: tablettingSceneSlug,
      workflow_step: step,
    });
  }, [miniReviewOpened, step, workflowCompleted]);

  const handleStartTabletting = () => {
    setBriefingCompleted(true);
    sessionManager.trackEvent('briefing_viewed', {
      event_type: 'briefing_viewed',
      scene_slug: tablettingSceneSlug,
      layout_version: tablettingLayout.version,
    });
    sessionManager.trackEvent('vira_briefing_completed', {
      event_type: 'vira_briefing_completed',
      scene_slug: tablettingSceneSlug,
    });
    trackStepCompleted('briefing');
  };

  const handleReflectionAnswered = (answer: string, isCorrect: boolean) => {
    const typedAnswer = answer as ReflectionAnswer;
    setReflectionAnswer(typedAnswer);
    sessionManager.trackEvent('mini_review_answered', {
      event_type: 'mini_review_answered',
      scene_slug: tablettingSceneSlug,
      answer: typedAnswer,
      is_correct: isCorrect,
    });

    if (!isCorrect) {
      sessionManager.trackEvent('tabletting.mini_review_incorrect', {
        event_type: 'tabletting.mini_review_incorrect',
        scene_slug: tablettingSceneSlug,
        answer: typedAnswer,
      });
      sessionManager.trackMistake('tabletting.mini_review_incorrect', 'mini-review', 5);
      return;
    }

    setReflectionCompleted(true);
    sessionManager.trackEvent('reflection_completed', {
      event_type: 'reflection_completed',
      scene_slug: tablettingSceneSlug,
      answer: typedAnswer,
    });
    trackStepCompleted('mini_review');
    trackStepCompleted('reflection');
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
        scene_slug: tablettingSceneSlug,
        reason,
        workflow_step: step,
        machine_status: status,
        workflow_completed: workflowCompleted,
        ipc_checked: ipcChecked,
        batch_record_completed: batchRecordCompleted,
        briefing_completed: briefingCompleted,
        reflection_completed: reflectionCompleted,
      });
      return;
    }

    setCompletionStatus('completing');

    try {
      const hasSession = await ensureTablettingSession();
      if (!hasSession) {
        setCompletionStatus('error');
        setBlockedReason('Session Tabletting belum siap. Coba buka ulang scene dari Dashboard.');
        return;
      }

      await sessionManager.trackEvent('scene_completed', {
        event_type: 'scene_completed',
        scene_slug: tablettingSceneSlug,
        layout_version: tablettingLayout.version,
        completion_type: 'tabletting_task_reflection',
      });

      const result = await sessionManager.completeCurrentScene({
        scene_slug: tablettingSceneSlug,
        scene_title: 'Tabletting Room / Ruang Kompresi Tablet',
        source: 'vrxr',
        completion_type: 'tabletting_task_reflection',
        layout_version: tablettingLayout.version,
        briefing_completed: briefingCompleted,
        workflow_step: step,
        workflow_status: status,
        workflow_completed: workflowCompleted,
        line_clearance_completed: lineClearanceCompleted,
        final_blend_verified: finalBlendVerified,
        tooling_verified: toolingVerified,
        tablet_press_ready: tabletPressReady,
        tablet_press_running: tabletPressRunning,
        hmi_checked: hmiChecked,
        deduster_checked: dedusterChecked,
        deduster_running: tabletPressRunning,
        metal_detector_checked: metalDetectorChecked,
        metal_detector_running: tabletPressRunning,
        ipc_checked: ipcChecked,
        reject_bin_inspected: rejectBinInspected,
        batch_record_completed: batchRecordCompleted,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        tabletting_step: step,
        machine_status: machineState,
        target_weight: params.targetWeight,
        compression_force: params.compressionForce,
        turret_speed: params.turretSpeed,
        ipc_actual_weight: ipcData.actualWeight,
        ipc_hardness: ipcData.hardness,
        ipc_thickness: ipcData.thickness,
        visual_defects: ipcData.defects,
        hotspots_visited: visitedHotspots.size,
        score,
      });
      if (!isVerifiedCompletion(result)) { throw new Error('Backend has not verified VR completion.'); }
      setCompletionStatus('success');
      setTimeout(() => navigate('/lobby'), 900);
    } catch (error) {
      console.error('Failed to complete tabletting scene', error);
      setCompletionStatus('error');
    }
  };

  const handleMobileAction = async () => {
    if (mobileCompletionInFlight.current) return;

    if (mobileCompletionCompleted.current) {
      openPosttest();
      return;
    }

    if (completionStatus === 'success') {
      openPosttest();
      return;
    }

    mobileCompletionInFlight.current = true;
    try {
      if (!briefingCompleted) {
        handleStartTabletting();
        return;
      }
      if (nextLineClearanceItem) {
        handleLineClearanceAction();
        return;
      }
      if (!lineClearanceCompleted) {
        handleLineClearanceAction();
        return;
      }
      if (!finalBlendVerified) {
        handleVerifyFinalBlend();
        return;
      }
      if (!toolingVerified) {
        handleVerifyTooling();
        return;
      }
      if (!tabletPressReady) {
        handlePressReady();
        return;
      }
      if (!compressionParamsSet) {
        handleSetCompressionParams();
        return;
      }
      if (!tabletPressRunning) {
        handleStartPress();
        return;
      }
      if (!rejectBinInspected) {
        handleInspectRejectBin();
        return;
      }
      if (!ipcChecked) {
        handleCompleteIpc();
        return;
      }
      if (!batchRecordCompleted) {
        handleCompleteBmr();
        return;
      }
      if (!reflectionCompleted) {
        handleReflectionAnswered('B', true);
        return;
      }

      setCompletionStatus('completing');
      const hasSession = await ensureTablettingSession();
      if (!hasSession) {
        setCompletionStatus('error');
        setBlockedReason('Session Tabletting belum siap. Coba buka ulang scene dari Dashboard.');
        return;
      }

      await sessionManager.trackEvent('scene_completed', {
        event_type: 'scene_completed',
        scene_slug: tablettingSceneSlug,
        layout_version: tablettingLayout.version,
        completion_type: 'android_mobile_completion',
      });

      const result = await sessionManager.completeCurrentScene({
        scene_slug: tablettingSceneSlug,
        scene_title: 'Tabletting Room / Ruang Kompresi Tablet',
        completion_type: 'android_mobile_completion',
        source: 'dom_mobile_completion_overlay',
        layout_version: tablettingLayout.version,
        total_score: 100,
        briefing_completed: briefingCompleted,
        final_blend_verified: finalBlendVerified,
        tooling_verified: toolingVerified,
        setup_completed: tabletPressReady,
        compression_completed: tabletPressRunning,
        ipc_checkpoint_completed: ipcChecked,
        reject_bin_inspected: rejectBinInspected,
        batch_record_completed: batchRecordCompleted,
        reflection_completed: reflectionCompleted,
        reflection_answer: reflectionAnswer,
        workflow_completed: workflowCompleted,
        workflow_step: step,
        machine_status: machineState,
        target_weight: params.targetWeight,
        compression_force: params.compressionForce,
        turret_speed: params.turretSpeed,
        ipc_actual_weight: ipcData.actualWeight,
        ipc_hardness: ipcData.hardness,
        ipc_thickness: ipcData.thickness,
        visual_defects: ipcData.defects,
        hotspots_visited: visitedHotspots.size,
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
      <Suspense fallback={null}>
        <TablettingArchitecture />
        <TablettingEnvironment />
        <GoldenTablettingSupport />
        <GoldenProcessTrain />
        <GmpRoomDetailProps />
      </Suspense>
      <TablettingCollisionGuard />

      {tablettingFlowCues.map((cue) => (
        <FlowCue
          key={cue.id}
          position={cue.position}
          rotationY={cue.rotationY}
          label={cue.label}
          color={cue.color}
        />
      ))}

      <Suspense fallback={null}>
        <RotaryTabletPress onTurretMount={onTurretMount} onPressMount={onPressMount} />
        {/* Production Line Flow: Center -> Right */}



        <IPCStation position={[4.5, 0, -1.5]} rotation={[0, -Math.PI / 6, 0]} />
        <IPCInstrumentCluster position={[4.12, 0, -2.25]} rotation={[0, -Math.PI / 10, 0]} />
      </Suspense>

      <TablettingHotspotLayer onOpen={handleHotspotOpen} {...discovery} suspended={inspectionActive}/>

      <TablettingProcessPanel
        machineState={machineState}
        lineClearanceCompleted={lineClearanceCompleted}
        finalBlendVerified={finalBlendVerified}
        toolingVerified={toolingVerified}
        pressReady={pressReady}
        compressionParamsSet={compressionParamsSet}
        tabletPressRunning={tabletPressRunning}
        rejectBinInspected={rejectBinInspected}
        ipcChecked={ipcChecked}
        bmrCompleted={batchRecordCompleted}
        onLineClearance={handleLineClearanceAction}
        onVerifyFinalBlend={handleVerifyFinalBlend}
        onVerifyTooling={handleVerifyTooling}
        onPressReady={handlePressReady}
        onSetParams={handleSetCompressionParams}
        onStartPress={handleStartPress}
        onInspectRejectBin={handleInspectRejectBin}
        onCompleteIpc={handleCompleteIpc}
        onCompleteBmr={handleCompleteBmr}
      />

      <Suspense fallback={null}>
        <LineClearanceTabletting position={[-4.5, 1.6, 3.9]} rotation={[0, Math.PI, 0]} />
        <BatchRecordTabletting position={[0, 1.5, 3.9]} rotation={[0, Math.PI, 0]} />
        {!briefingCompleted && (
          <StandardViraBriefingPanel
            title="Vira - Tabletting"
            body="Pada tahap tabletting, pastikan line clearance selesai, tablet press siap, parameter mesin sesuai, deduster dan metal detector berjalan, IPC tablet diperiksa, dan batch record dicatat sebelum lanjut ke coating."
            buttonLabel="MULAI TABLETTING"
            onStart={handleStartTabletting}
            position={[-1.15, 1.72, 3.82]}
            rotation={[0, Math.PI, 0]}
            variant="standard"
            width={1.58}
            height={0.58}
            fontSize={0.027}
            maxTextWidth={1.36}
            enableGaze
          />
        )}
        <StandardChecklistPanel
          title="TABLETTING"
          items={checklistItems}
          isExpanded={showChecklist}
          onToggleExpanded={() => setShowChecklist((value) => !value)}
          position={[-5.88, 1.32, 0.55]}
          rotation={[0, Math.PI / 2, 0]}
          variant="task"
          width={1.1}
          height={0.88}
          itemMaxWidth={0.92}
          rowGap={0.064}
          enableGaze
        />
        {workflowCompleted && !reflectionCompleted && (
          <StandardReflectionPanel
            title="Tabletting Reflection"
            question="Mengapa pada proses tabletting perlu dilakukan IPC seperti bobot tablet, hardness/thickness, visual defect, serta pemeriksaan deduster dan metal detector?"
            options={TABLETTING_REFLECTION_OPTIONS}
            correctAnswer="B"
            correctFeedback="Benar. IPC tabletting dan pemeriksaan deduster/metal detector membantu memastikan mutu tablet, mencegah cacat, dan mengendalikan risiko kontaminasi sebelum tahap coating."
            wrongFeedback="Belum tepat. IPC tabletting diperlukan untuk memastikan parameter mutu tablet dan mendeteksi masalah sebelum produk lanjut ke proses berikutnya."
            onAnswered={handleReflectionAnswered}
            position={[5.88, 1.55, -3.25]}
            rotation={[0, -Math.PI / 2, 0]}
            variant="standard"
            width={1.95}
            height={1.18}
            fontSize={0.033}
            enableGaze
          />
        )}
      </Suspense>

      <StandardExitCheckpointPanel
        title="EXIT CHECKPOINT"
        statusText={canFinishScene ? 'Siap menyelesaikan Tabletting' : 'Belum lengkap'}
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
        position={[5.88, 1.06, 1.65]}
        rotation={[0, -Math.PI / 2, 0]}
        variant="compact"
        width={1.16}
        height={0.44}
        fontSize={0.036}
        enableGaze
      />

      <TeleportPoint position={[-3.55, 0, 3.55]} label="Entry" size={0.32} />
      <TeleportPoint position={[-1.35, 0, 0.95]} label="Press" size={0.32} />
      <TeleportPoint position={[3.35, 0, -2.35]} label="IPC" size={0.32} />
      <TeleportPoint position={[4.35, 0, 3.35]} label="Exit" size={0.32} />

      {step === 'completed' && (
        <SceneNavigationPanel
          currentSceneId="tabletting"
          position={[4.95, 1.15, 3.25]}
          rotation={[0, -Math.PI / 2, 0]}
          size="compact"
        />
      )}

      <TablettingMobileTaskPanel>{!contextInfoOpen&&!inspectionActive&&<MobileSceneCompletionOverlay
        visible
        sceneSlug="tabletting"
        title="TABLETTING MOBILE"
        description={mobileAction.description}
        currentStepLabel={
          completionStatus === 'success'
            ? 'Tabletting selesai'
            : canFinishScene
              ? 'Siap complete'
              : completionReason
        }
        primaryLabel={mobileAction.label}
        isSubmitting={completionStatus === 'completing'}
        error={completionStatus === 'error' ? blockedReason || completionReason : undefined}
        onPrimary={handleMobileAction}
        debugInfo={`Step: ${step} | IPC: ${ipcChecked ? 'OK' : 'WAIT'} | BMR: ${batchRecordCompleted ? 'OK' : 'WAIT'} | Reflection: ${reflectionCompleted ? 'OK' : 'WAIT'}`}
      />}</TablettingMobileTaskPanel>

      <ContactShadows position={[0, 0.01, 0]} opacity={0.40} scale={13} blur={2} far={3.3} frames={1} resolution={512} />
    </group>
  );
}

const tablettingRuntimeIdentity = captureRuntimeIdentity({
  packageKey: 'pharmvr-webxr', packageVersion: 'w1-foundation.1',
  sceneSlug: 'tabletting', sceneVersion: 'reference-locked-tabletting-art.1',
  contentVersionRef: null, evidenceVersionRef: null,
});

export default function TablettingRoomScene() {
  const engine = useMemo(() => new InteractionEngine({sceneSlug: tablettingSceneSlug,
    sessionId: () => {
      const session = sessionManager.getCurrentSession();
      return session.sceneSlug === tablettingSceneSlug ? session.sessionId : null;
    }, runtimeIdentityRef: tablettingRuntimeIdentity.descriptorHash}), []);
  const registry = useMemo(() => new SmartObjectRegistry(tablettingSceneSlug), []);
  const proximity = useMemo(() => new ProximityTracker(registry), [registry]);
  const components = useMemo(() => new ComponentRegistry(tablettingSceneSlug), []);
  const inspection = useMemo(() => new ComponentInspectionEngine(components, registry, proximity, engine),
    [components, registry, proximity, engine]);
  const turretSource = useRef<THREE.Group | null>(null);
  const pressSource=useRef<THREE.Group|null>(null);
  const [sources,setSources]=useState<ReadonlyMap<string,THREE.Object3D>|null>(null);
  const onSourcesReady=useCallback((next:ReadonlyMap<string,THREE.Object3D>|null)=>setSources(next),[]);
  const onPressMount=useCallback((press:THREE.Group|null)=>{pressSource.current=press;},[]);
  const [turretCopy, setTurretCopy] = useState<THREE.Group | null>(null);
  useEffect(() => () => { if (turretCopy) disposeCapturedTurret(turretCopy); }, [turretCopy]);
  const onTurretMount = useCallback((turret: THREE.Group | null) => { turretSource.current = turret; }, []);
  const {isPresenting} = useXR();
  const deviceMode = useDeviceModeStore(state => state.deviceMode);
  useSyncExternalStore(proximity.subscribe, proximity.getRevision, () => 0);
  useSyncExternalStore(inspection.subscribe, inspection.getRevision, () => 0);
  useLegacyInputRuntime(engine);
  useEffect(() => {
    const offObject = registry.register(tabletPressDescriptor());
    const offComponent = components.register(turretDescriptor());
    const offDownstream=([DEDUSTER_ID,DETECTOR_ID] as const).map(id=>registry.register(downstreamDescriptor(id)));
    const offHotspots=tablettingHotspots.map(h=>registry.register(createTablettingHotspotDescriptor(h)));
    return () => { inspection.dispose(); offComponent();offDownstream.forEach(off=>off());offHotspots.forEach(off=>off()); offObject(); proximity.clear(); engine.clear(); };
  }, [registry, components, inspection, proximity, engine]);
  useEffect(()=>{if(!sources)return;const offs=TABLETTING_COMPONENTS.filter(s=>s.id!=='turret'&&(sources.has(s.id)||s.id==='discharge'&&pressSource.current?.getObjectByName('Tablet discharge'))).map(s=>components.register(tablettingComponentDescriptor(s.id)));return()=>offs.forEach(off=>off());},[sources,components]);
  useEffect(() => {
    if (isPresenting || deviceMode === 'cardboard') inspection.exit();
  }, [inspection, isPresenting, deviceMode]);
  const inspecting = inspection.component;
  useEffect(() => { if (!inspecting) setTurretCopy(null); }, [inspecting]);
  const canInspect = !isPresenting && deviceMode !== 'cardboard' && Boolean(turretSource.current)
    && inspection.canEnter(TABLET_PRESS_ID, TABLET_PRESS_TURRET_ID);
  const startInspection = (id:TablettingComponentId='turret') => {
    const spec=TABLETTING_COMPONENTS.find(s=>s.id===id)!;
    const source=id==='turret'?turretSource.current:id==='discharge'?pressSource.current?.getObjectByName('Tablet discharge'):sources?.get(id);
    if(!source||!inspection.canEnter(spec.equipment,id))return;
    const captured=id==='turret'?captureMountedTurret(source as THREE.Group):captureInspectionPart(source);
    if(inspection.enter(spec.equipment,id))setTurretCopy(captured);else disposeCapturedTurret(captured);
  };
  const availableComponents=!isPresenting&&deviceMode!=='cardboard'?TABLETTING_COMPONENTS.filter(s=>inspection.canEnter(s.equipment,s.id)).map(s=>s.id):[];
  const affordance = canInspect ? {
    id: 'tabletting-turret-inspect', objectId: TABLET_PRESS_ID,
    actionId: 'tabletting.turret.inspect', label: 'Periksa Turret',
    accessibilityLabel: 'Periksa Turret Tablet Press', action: 'INTERACT' as const,
    availability: 'available' as const, priority: 10, context: 'WORLD' as const,
    maxDistance: 2.6, distance: proximity.distanceTo(TABLET_PRESS_ID),
    state: 'available' as const,
  } : null;
  useLegacyInteraction(engine, affordance, ()=>startInspection());
  const runtime = {
    scene: {slug: tablettingSceneSlug, title: 'Tabletting', version: tablettingRuntimeIdentity},
    objective: {label: 'Tabletting', currentActivity: 'Prosedur Tabletting', state: 'active' as const},
    activity: {step: 'tabletting', available: true}, interaction: engine,
    audioControls: <SimulationAudioControls/>,
    ...(isLiveWebglQa() ? {sessionPresentation: {stateLabel: 'DEV / QA DEMO', elapsedLabel: 'Tidak resmi'}} : {}),
    inspectionPresentation: inspecting ? {component: inspecting, view: inspection.viewState,
      returnTargetLabel: inspecting.equipmentId===DEDUSTER_ID?'Deduster':inspecting.equipmentId===DETECTOR_ID?'Metal Detector':'Mesin', onInput: (intent: InputIntent) => { inspection.handle(intent); }} : undefined,
    quickActions: canInspect && !inspecting ? [{id: 'inspect' as const, label: 'Periksa Turret', onActivate: ()=>startInspection()}] : [],
  };
  return (
    <SimulationShell runtime={runtime}>
      <color attach="background" args={['#f1f5f9']} />
      <PerspectiveCamera makeDefault position={[-3.55, 1.72, 3.35]} fov={62} />
        <Suspense fallback={null}>
          <TablettingAudioScene/>
          <SmartObjectObserver tracker={proximity} engine={engine} />
          <TablettingComponentSources onReady={onSourcesReady}/>
          <InspectionStage engine={inspection} turret={turretCopy} asset={turretCopy} />
          <TablettingContent onTurretMount={onTurretMount} onPressMount={onPressMount} discovery={{registry,proximity,engine}} inspectionActive={!!inspection.component} />
          {!inspection.component && <><TablettingAnatomy/><GuardDoorControls/><TablettingInspectionPicker available={availableComponents} onSelect={startInspection}/></>}
        </Suspense>
    </SimulationShell>
  );
}
