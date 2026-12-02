import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import * as THREE from 'three';
import UnifiedInteractable from './QCInteractable';
import { DOORS, STOPS, nearestQCAction, canTravel, move, walkable, type DoorState } from './layout';
import { premiumControls, premiumFrame, premiumMovementKeys } from './premiumControlProfile';
import { raycastTravelDisc, snapRig } from './comfortMath';
import { useXRSnapTurn } from './PremiumXRReference';
import { useQCComplexStore } from './store';
import { qcSound } from './sound';
import type { Point } from './domain';

let doorSource: DoorState | undefined, readySource: DoorState | undefined, cachedDoors: DoorState = {};
export function effectiveDoors(): DoorState { const s = useQCComplexStore.getState(); if (s.doors !== doorSource || s.doorReady !== readySource) { doorSource = s.doors; readySource = s.doorReady; cachedDoors = Object.fromEntries(DOORS.map(d => [d.id, s.doors[d.id] && s.doorReady[d.id]])); } return cachedDoors; }
export function nearbyAction() {
  const state = useQCComplexStore.getState();
  if (state.panel) { state.openPanel(null); return; }
  if (state.paused) return;
  const action = nearestQCAction(state.position, state.room);
  if (action?.type === 'station') state.openPanel(action.room);
  if (action?.type === 'door') state.toggleDoor(action.id);
}

/** QC-exclusive mover. The host must unmount its own mover while this adapter is mounted. */
export default function QCNavigation() {
  const { camera, gl } = useThree(), { isPresenting, player } = useXR();
  const panel = useQCComplexStore(s => s.panel);
  const input = useRef({ keys: new Set<string>(), yaw: 0, pitch: -.015, drag: null as null | { id: number; x: number; y: number }, lastStep: 0, publish: 0 });
  const head = useRef(new THREE.Vector3()), direction = useRef(new THREE.Vector3()), lastValid = useRef<Point>({ x: -9, z: 11.5 });
  const alignXR = useRef(false), wasXR = useRef(false);
  const paused = useQCComplexStore(s => s.paused);
  useXRSnapTurn(!!panel || paused);
  useEffect(() => {
    const previous = gl.domElement.dataset.movementOwner;
    if (previous && previous !== 'qc-complex-r02') throw new Error('QC requires the host movement owner to be suspended.');
    gl.domElement.dataset.movementOwner = 'qc-complex-r02';
    camera.position.set(-9, 1.65, 11.5); camera.rotation.set(-.015, 0, 0, 'YXZ');
    const clear = () => { input.current.keys.clear(); input.current.drag = null; useQCComplexStore.setState({ joystick: { x: 0, z: 0 } }); };
    const typing = (target: EventTarget | null) => target instanceof HTMLElement && (target.matches('input,textarea,select') || target.isContentEditable);
    const down = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'escape') { useQCComplexStore.getState().openPanel(null); clear(); }
      if (typing(e.target)) return;
      if (key === 'e' && !e.repeat) { nearbyAction(); clear(); }
      if (premiumMovementKeys.includes(key)) { e.preventDefault(); input.current.keys.add(key); }
    };
    const up = (e: KeyboardEvent) => input.current.keys.delete(e.key.toLowerCase());
    const start = (e: PointerEvent) => { if (!useQCComplexStore.getState().panel && !input.current.drag && (e.pointerType !== 'mouse' || e.button === 0)) input.current.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; };
    const look = (e: PointerEvent) => { const d = input.current.drag; if (!d || d.id !== e.pointerId || useQCComplexStore.getState().panel || gl.xr.isPresenting) return; input.current.yaw -= (e.clientX - d.x) * premiumControls.look; input.current.pitch = THREE.MathUtils.clamp(input.current.pitch - (e.clientY - d.y) * premiumControls.look, -premiumControls.pitchLimit, premiumControls.pitchLimit); d.x = e.clientX; d.y = e.clientY; };
    const release = () => { input.current.drag = null; };
    const visibility = () => { if (document.hidden) clear(); };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', clear); document.addEventListener('visibilitychange', visibility);
    gl.domElement.addEventListener('pointerdown', start); gl.domElement.addEventListener('pointermove', look); gl.domElement.addEventListener('pointerup', release); gl.domElement.addEventListener('pointercancel', release); gl.domElement.addEventListener('pointerleave', release);
    return () => { clear(); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', visibility); gl.domElement.removeEventListener('pointerdown', start); gl.domElement.removeEventListener('pointermove', look); gl.domElement.removeEventListener('pointerup', release); gl.domElement.removeEventListener('pointercancel', release); gl.domElement.removeEventListener('pointerleave', release); delete gl.domElement.dataset.movementOwner; };
  }, [camera, gl]);
  useEffect(() => { input.current.keys.clear(); input.current.drag = null; }, [panel, isPresenting, paused]);
  useEffect(() => {
    if (isPresenting) alignXR.current = true;
    else if (wasXR.current) { const p = useQCComplexStore.getState().position; player.position.set(0, 0, 0); player.rotation.set(0, 0, 0); camera.position.set(p.x, 1.65, p.z); camera.rotation.set(input.current.pitch, input.current.yaw, 0, 'YXZ'); }
    wasXR.current = isPresenting;
  }, [isPresenting, camera, player]);
  useFrame((_, delta) => {
    const state = useQCComplexStore.getState(), doors = effectiveDoors(), dt = Math.min(delta, premiumControls.frameLimit);
    let position: Point;
    if (isPresenting) {
      camera.getWorldPosition(head.current);
      if (alignXR.current) { player.position.x += state.position.x - head.current.x; player.position.z += state.position.z - head.current.z; player.updateWorldMatrix(true, true); camera.getWorldPosition(head.current); camera.getWorldDirection(direction.current); const measuredYaw = Math.atan2(-direction.current.x, -direction.current.z); snapRig(player, head.current, input.current.yaw - measuredYaw); alignXR.current = false; camera.getWorldPosition(head.current); }
      position = { x: head.current.x, z: head.current.z };
      camera.getWorldDirection(direction.current); input.current.yaw = Math.atan2(-direction.current.x, -direction.current.z);
    }
    else position = { x: camera.position.x, z: camera.position.z };
    // Clamp a physical room-scale head crossing against the same solid geometry as every other input.
    if (isPresenting && !walkable(position, doors)) {
      player.position.x += lastValid.current.x - position.x; player.position.z += lastValid.current.z - position.z; position = { ...lastValid.current };
    }
    let dx = 0, dz = 0;
    if (!state.panel && !state.paused && !document.hidden) {
      if (isPresenting) {
        const axes = Array.from(gl.xr.getSession()?.inputSources ?? []).find(s => s.handedness === 'left' && s.targetRayMode === 'tracked-pointer')?.gamepad?.axes;
        const x = axes?.[2] ?? axes?.[0] ?? 0, y = axes?.[3] ?? axes?.[1] ?? 0;
        const sx = Math.abs(x) > .18 ? x : 0, sy = Math.abs(y) > .18 ? y : 0;
        camera.getWorldDirection(direction.current); const yaw = Math.atan2(-direction.current.x, -direction.current.z), speed = premiumControls.speed * dt / Math.max(1, Math.hypot(sx, sy));
        dx = (sx * Math.cos(yaw) + sy * Math.sin(yaw)) * speed; dz = (-sx * Math.sin(yaw) + sy * Math.cos(yaw)) * speed;
      } else if (state.cardboard) {
        camera.getWorldDirection(direction.current); const yaw = Math.atan2(-direction.current.x, -direction.current.z), speed = premiumControls.speed * dt / Math.max(1, Math.hypot(state.joystick.x, state.joystick.z));
        dx = (state.joystick.x * Math.cos(yaw) + state.joystick.z * Math.sin(yaw)) * speed; dz = (-state.joystick.x * Math.sin(yaw) + state.joystick.z * Math.cos(yaw)) * speed;
      } else {
        const frame = premiumFrame({ keys: input.current.keys, stick: { x: state.joystick.x, y: state.joystick.z }, yaw: input.current.yaw, pitch: input.current.pitch }, dt);
        input.current.yaw = frame.yaw; input.current.pitch = frame.pitch; dx = frame.dx; dz = frame.dz;
      }
    }
    const requested = state.travelRequest;
    let next = move(position, dx, dz, doors);
    if (requested) { if (!state.panel && !state.paused && canTravel(position, requested, doors)) next = requested; useQCComplexStore.setState({ travelRequest: null }); }
    if (state.lookRequest !== null && !isPresenting) { input.current.yaw = state.lookRequest; useQCComplexStore.setState({ lookRequest: null }); }
    if (isPresenting) { player.position.x += next.x - position.x; player.position.z += next.z - position.z; }
    else { camera.position.set(next.x, 1.65, next.z); if (!state.cardboard) camera.rotation.set(input.current.pitch, input.current.yaw, 0, 'YXZ'); }
    if (Math.hypot(next.x - position.x, next.z - position.z) > .001) { input.current.lastStep += dt; if (input.current.lastStep > .43) { qcSound('step'); input.current.lastStep = 0; } }
    lastValid.current = next;
    input.current.publish += dt;
    if (input.current.publish > .08) { input.current.publish = 0; state.setPose(next); }
  }, -2);
  return null;
}
function Stop({ stop }: { stop: typeof STOPS[number] }) {
  const [enabled, setEnabled] = useState(false), previous = useRef(false), elapsed = useRef(0);
  useFrame((_, dt) => { elapsed.current += dt; if (elapsed.current < .16) return; elapsed.current = 0; const s = useQCComplexStore.getState(), next = !s.panel && !s.paused && canTravel(s.position, stop.at, effectiveDoors()); if (next !== previous.current) { previous.current = next; setEnabled(next); } });
  return <UnifiedInteractable id={'qc-travel-' + stop.id} label={stop.label} type="teleport" disabled={!enabled} dwellMs={2200} onSelect={() => { const s = useQCComplexStore.getState(); if (!s.panel && canTravel(s.position, stop.at, effectiveDoors())) useQCComplexStore.setState({ travelRequest: stop.at }); }}>
    {({ hovered, gazeProgress }) => <group position={[stop.at.x, .035, stop.at.z]} rotation={[-Math.PI / 2, 0, 0]}><mesh><ringGeometry args={[.22, .33, 32]} /><meshBasicMaterial color={enabled ? hovered || gazeProgress > 0 ? '#26ffc9' : '#238c9e' : '#8eacb3'} transparent opacity={enabled ? .9 : .28} side={THREE.DoubleSide} /></mesh><mesh raycast={raycastTravelDisc}><circleGeometry args={[.4, 24]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} /></mesh></group>}
  </UnifiedInteractable>;
}
export function QCTravelStops() { return <>{STOPS.map(s => <Stop key={s.id} stop={s} />)}</>; }
