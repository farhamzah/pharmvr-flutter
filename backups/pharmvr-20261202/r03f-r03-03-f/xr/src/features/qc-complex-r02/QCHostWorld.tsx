import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore} from 'react';
import {Html} from '@react-three/drei';
import {useFrame, useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {useNavigate} from 'react-router-dom';
import * as THREE from 'three';
import PlayerController, {type PlayerNavigationPolicy} from '../../components/navigation/PlayerController';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {useXRSnapTurn} from '../../components/xr/XRComfort';
import {useAppStore} from '../../stores/useAppStore';
import {apiClient} from '../../services/api/apiClient';
import {sessionManager} from '../../services/SessionManager';
import {InteractionEngine} from '../../interaction/InteractionEngine';
import {activateLegacyRuntime, LEGACY_MOVEMENT_DEFAULTS} from '../../interaction/legacyBridge';
import {premiumControls} from '../../components/navigation/premiumControlProfile';
import {isPresentationPaused, subscribePresentationPause} from '../player-resume-r01/presentationPause';
import QCComplexScene from './QCComplexScene';
import QCOverlay from './Overlay';
import {beginQCPreview,useQCComplexStore} from './store';
import type {QualityRoomPreview} from '../factory-room-review-r01/reviewAccess';
import {CLOSED_DOORS, canTravel, move, walkable} from './layout';
import {newRecord,pauseRuns} from './domain';
import {bindQCAdmission, effectiveDoors, nearbyAction, qcInteractionAllowed} from './hostBoundary';
import {qcSound, silenceQCAudio} from './sound';
import './host.css';

const ENTRY: [number, number, number] = [-9, 1.65, 11.5];

/** Pose/interaction adapter only. Every device uses the existing Premium PlayerController. */
function QCHostBindings({onReturn,preview}: {onReturn: () => void;preview?:QualityRoomPreview}) {
  const previewLive=useRef(preview?.live);
  previewLive.current=preview?.live;
  const isPreview=preview!==undefined;
  const {camera, gl} = useThree(), {isPresenting, player} = useXR();
  const paused = useSyncExternalStore(subscribePresentationPause, isPresentationPaused);
  const localPaused = useQCComplexStore(state => state.paused), panel = useQCComplexStore(state => state.panel);
  const state = useRef({elapsed: 0, steps: 0, last: {x: -9, z: 11.5}});
  const head = useRef(new THREE.Vector3()), direction = useRef(new THREE.Vector3());
  const [engine] = useState(() => new InteractionEngine({sceneSlug: 'qc_lab', sessionId: isPreview ? () => null : () => sessionManager.getSessionId(), runtimeIdentityRef: null}));
  const locked = paused || localPaused || panel !== null;
  useXRSnapTurn(locked);
  useLayoutEffect(() => {
    const live = isPreview ? () => previewLive.current?.() === true : captureOfficialQCAdmission();
    const unbind = bindQCAdmission(live);
    useQCComplexStore.setState({record: newRecord(), doors: {...CLOSED_DOORS}, doorReady: {...CLOSED_DOORS},
      position: {x: -9, z: 11.5}, room: 'factory', paused: true, panel: null, focus: null, benchSteps: {}, visualReady: false,
      travelRequest: null, lookRequest: null, joystick: {x: 0, z: 0}});
    const release = activateLegacyRuntime(engine, {...LEGACY_MOVEMENT_DEFAULTS, speed: premiumControls.speed,
      xrSpeed: premiumControls.speed, runMultiplier: 1, lookSensitivity: premiumControls.look,
      mobileSensitivity: premiumControls.look, keyboardTurnSpeed: premiumControls.turn,
      keyboardPitchSpeed: premiumControls.pitch});
    let menu: number | undefined;
    const sync = () => {
      const current = useQCComplexStore.getState();
      const clockPaused = !live() || current.paused || isPresentationPaused() || document.hidden;
      const nextRecord = pauseRuns(current.record, clockPaused);
      if (nextRecord !== current.record) useQCComplexStore.setState({record: nextRecord});
      const blocked = clockPaused || current.panel !== null;
      if (blocked && menu === undefined) menu = engine.contexts.enter('MENU');
      if (!blocked && menu !== undefined) { engine.contexts.exit(menu); menu = undefined; }
      if (blocked) { silenceQCAudio(); useAppStore.setState({joystickMove: {x: 0, y: 0}, joystickLook: {x: 0, y: 0}, teleportTarget: null, teleportFacingDirection: null}); }
    };
    sync();
    const unsubscribe = useQCComplexStore.subscribe(sync), stopPause = subscribePresentationPause(sync), stopAuth = apiClient.subscribeAuthorization(sync);
    document.addEventListener('visibilitychange', sync);
    gl.domElement.dataset.movementOwner = 'shared-player-qc';
    return () => {
      unsubscribe(); stopPause(); stopAuth(); document.removeEventListener('visibilitychange', sync);
      unbind(); release(); silenceQCAudio(); if (menu !== undefined) engine.contexts.exit(menu);
      useQCComplexStore.setState({paused: true, panel: null, focus: null, benchSteps: {}, travelRequest: null});
      useAppStore.setState({joystickMove: {x: 0, y: 0}, teleportTarget: null, teleportFacingDirection: null});
      delete gl.domElement.dataset.movementOwner;
    };
  }, [engine, gl, isPreview]);
  useLayoutEffect(() => {
    if (!isPresenting) { camera.rotation.set(-.015, 0, 0, 'YXZ'); return; }
    // Translate/turn the rig around the tracked head. Never write the tracked camera pose.
    camera.getWorldPosition(head.current); camera.getWorldDirection(direction.current);
    const yaw = Math.atan2(-direction.current.x, -direction.current.z);
    const offset = player.position.clone().sub(head.current).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw);
    player.position.copy(head.current).add(offset); player.rotation.y -= yaw;
    player.updateWorldMatrix(true, true); camera.getWorldPosition(head.current);
    player.position.x += ENTRY[0] - head.current.x; player.position.z += ENTRY[2] - head.current.z;
  }, [camera, player, isPresenting]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'e' || event.repeat || !qcInteractionAllowed()) return;
      if (event.target instanceof Element && event.target.closest('input,textarea,select,button,a,[contenteditable=true]')) return;
      event.preventDefault(); nearbyAction();
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, []);
  useFrame((_, delta) => {
    const current = useQCComplexStore.getState(), clock = state.current;
    camera.getWorldPosition(head.current);
    if (isPresenting) {
      const safe = move(clock.last, head.current.x - clock.last.x, head.current.z - clock.last.z, effectiveDoors());
      if (walkable(safe, effectiveDoors())) {
        player.position.x += safe.x - head.current.x; player.position.z += safe.z - head.current.z;
        head.current.x = safe.x; head.current.z = safe.z;
      }
    }
    const next = {x: head.current.x, z: head.current.z};
    if (!locked && qcInteractionAllowed() && Math.hypot(next.x - clock.last.x, next.z - clock.last.z) > .001) {
      clock.steps += Math.min(delta, .05); if (clock.steps > .43) { qcSound('step'); clock.steps = 0; }
    }
    clock.last = next; clock.elapsed += delta;
    if (clock.elapsed > .08) { current.setPose(next); clock.elapsed = 0; }
    if (current.travelRequest) {
      const target = current.travelRequest;
      useQCComplexStore.setState({travelRequest: null});
      if (!locked && qcInteractionAllowed() && canTravel(next, target, effectiveDoors()))
        useAppStore.setState({teleportTarget: [target.x, 1.65, target.z], teleportFacingDirection: null});
    }
  });
  return <group position={[-9, 1.45, 12.68]} rotation={[0, Math.PI, 0]}>
    <UnifiedInteractable id="qc-return-factory" label="Kembali ke Factory" onSelect={() => {
      if (qcInteractionAllowed() && useQCComplexStore.getState().position.z > 9.8) onReturn();
    }}><CanvasSign text="Kembali ke Factory" sub="Pintu QC / 02" width={2.05} height={.36} bg="#175567"/></UnifiedInteractable>
  </group>;
}

function captureOfficialQCAdmission() {
  const generation = apiClient.getIdentityGeneration();
  const admission = sessionManager.getCurrentSession();
  const admitted = sessionManager.hasActiveAuthorization();
  return () => {
    const session = sessionManager.getCurrentSession();
    return apiClient.getIdentityGeneration() === generation && apiClient.getAuthDiagnostics().hasToken
      && admitted && admission.sceneSlug === 'qc_lab'
      && admission.sessionId !== null && String(session.sessionId) === String(admission.sessionId)
      && sessionManager.hasActiveAuthorization() && session.sceneSlug === 'qc_lab';
  };
}
function QCImmersiveIntro({mode}:{mode?:QualityRoomPreview['mode']}) {
  const {isPresenting} = useXR(), paused = useQCComplexStore(state => state.paused);
  const panel = useQCComplexStore(state => state.panel);
  const ready = useQCComplexStore(state => state.visualReady);
  const focused = useQCComplexStore(state => state.focus !== null);
  const group = useRef<THREE.Group>(null), forward = useRef(new THREE.Vector3());
  useFrame(({camera}) => { if (!group.current) return; camera.getWorldPosition(group.current.position); camera.getWorldQuaternion(group.current.quaternion); group.current.position.addScaledVector(camera.getWorldDirection(forward.current), 1.3); });
  if (focused || !isPresenting || (!paused && !panel)) return null;
  if (panel && !paused) return <group ref={group}>
    <CanvasSign text="Terminal QC terbuka" sub="Arahkan ray ke terminal 3D, atau tutup untuk berjalan." width={1.2} height={.28} bg="#164558"/>
    <group position={[0, -.29, 0]}><UnifiedInteractable id="qc-close-hosted" label="Tutup terminal QC" onSelect={() => {if (qcInteractionAllowed()) useQCComplexStore.getState().openPanel(null);}}>
      <CanvasSign text="Tutup terminal QC" width={.95} height={.19} bg="#14747e"/>
    </UnifiedInteractable></group>
  </group>;
  const startLabel=mode==='free'?'Jelajah bebas QC':mode==='scenario'?'Mulai skenario QC':'Mulai latihan QC';
  return <group ref={group}><CanvasSign text="Quality Control" sub="Latihan sintetis / bukan nilai resmi" width={1.25} height={.35} bg="#164558"/>
    <group position={[0, -.37, 0]}><UnifiedInteractable id="qc-start-hosted" label={startLabel} disabled={!ready} onSelect={() => { if(mode) beginQCPreview(mode); else useQCComplexStore.getState().begin('training', 'oos', 'physical'); }}>
      <CanvasSign text={ready ? startLabel : 'Menyiapkan ruangan…'} width={1.1} height={.2} bg="#14747e"/>
    </UnifiedInteractable></group>
  </group>;
}

/** This component can only mount behind the existing qc_lab admission and START/RESUME gates. */
export default function QCHostWorld() {
  const navigate = useNavigate();
  const onReturn = useCallback(() => navigate('/lobby/factory', {state: {factoryReturnPortal: 'qc'}}), [navigate]);
  return <QCWorld onReturn={onReturn}/>;
}

export function QCPreviewWorld({preview}:{preview:QualityRoomPreview}) {
  return <QCWorld onReturn={preview.onReturn} preview={preview}/>;
}

function QCWorld({onReturn,preview}:{onReturn:()=>void;preview?:QualityRoomPreview}) {
  const {isPresenting}=useXR();
  const hud=useRef<THREE.Group>(null), forward=useRef(new THREE.Vector3());
  // Drei also checks the anchor's depth on resize. A fullscreen HUD stays in front of the viewer.
  useFrame(({camera})=>{
    if(!hud.current)return;
    camera.getWorldPosition(hud.current.position);
    hud.current.position.add(camera.getWorldDirection(forward.current));
    hud.current.parent?.worldToLocal(hud.current.position);
  },-1);
  const policy = useMemo<PlayerNavigationPolicy>(() => ({initializeBeforePaint: true,
    constrainMove(from, to) { const state = useQCComplexStore.getState(); return !qcInteractionAllowed() || state.paused || state.panel ? from : move(from, to.x - from.x, to.z - from.z, effectiveDoors()); },
    canRelocate(from, to) { const state = useQCComplexStore.getState(); return qcInteractionAllowed() && !state.paused && !state.panel && canTravel(from, to, effectiveDoors()); },
  }), []);
  return <><PlayerController premium preserveFullscreen initialPosition={ENTRY} navigationPolicy={policy}/>
    <QCHostBindings onReturn={onReturn} preview={preview}/><QCComplexScene movementOwner="host"/><QCImmersiveIntro mode={preview?.mode}/>
    {!isPresenting && <group ref={hud}><Html fullscreen calculatePosition={(_object, _camera, size) => [size.width / 2, size.height / 2]} style={{pointerEvents: 'none'}} zIndexRange={[120, 100]}><QCOverlay hosted onReturn={onReturn} previewMode={preview?.mode}/></Html></group>}
  </>;
}
