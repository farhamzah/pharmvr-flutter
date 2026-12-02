import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Interactive, useXR } from '@react-three/xr';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { SecondaryController, useSecondary } from './controller';
import { Action, RECIPE, Station } from './model';
import { PORTAL, SPAWN, ROOM_LOOK_AT, STATIONS, Point, inReach, moveInSecondaryPacking, thresholdCrossed } from './navigation';
import { stationChoices } from './actions';
import SecondaryPackingWorld, { Block, Label } from './World';

export type Input = { move: { x: number; y: number }; look: { x: number; y: number }; frozen: boolean };
export type LeafControls = { action: (a: Action) => boolean; toggleDoor: () => void; teleport: (p: Point) => boolean };
export type LeafProps = { controller: SecondaryController; selected?: Station | null; onSelect?: (s: Station | null) => void;
  ownsCamera?: boolean; ownsMovement?: boolean; renderWorld?: boolean; provideLighting?: boolean; includeConnector?: boolean;
  initialPosition?: [number, number, number]; initialLookAt?: [number, number, number];
  entryDoorMode?: 'host' | 'local'; doorFraction?: React.MutableRefObject<number>; hostDoorTarget?: boolean;
  input?: React.MutableRefObject<Input>; controls?: React.MutableRefObject<LeafControls | null>;
  onPosition?: (point: Point) => void; onDoorState?: (open: boolean) => void; onExit?: () => void; audio?: boolean;
  sharedPresentation?:boolean; hostCanAct?:()=>boolean; hostCanSelect?:()=>boolean };

function SpatialPanel({ controller, selected, action, close }: { controller: SecondaryController; selected: Station | null; action: (a: Action) => void; close: () => void }) {
  const { camera } = useThree();
  const xr = useXR();
  const s = useSecondary(controller);
  const [page, setPage] = useState(0), [document, setDocument] = useState(false);
  const ref = useRef<THREE.Group>(null);
  useEffect(() => {
    setPage(0); setDocument(false);
    if (!ref.current || !selected) return;
    const head = camera.getWorldPosition(new THREE.Vector3()), direction = camera.getWorldDirection(new THREE.Vector3());
    direction.y = 0; direction.normalize();
    ref.current.position.copy(head).addScaledVector(direction, 1.15);
    ref.current.rotation.y = Math.atan2(direction.x, direction.z) + Math.PI;
  }, [selected, camera, xr.isPresenting]);
  if (!xr.isPresenting || !selected) return null;
  const choices = stationChoices(s, selected), pages = Math.max(1, Math.ceil(choices.length / 4));
  const button = (label: string, y: number, click: () => void, key: string | number) => <Interactive key={key} onSelect={click}>
    <group position={[0, y, .045]}><Block p={[0, 0, 0]} size={[1.25, .17, .025]} color="#d9eef1" />
      <Text font="/assets/gowning-r02/OpenSans-Regular.woff" position={[0, 0, .025]} fontSize={.033} maxWidth={1.15} textAlign="center" color="#163e57">{label}</Text></group>
  </Interactive>;
  return <group ref={ref}><Block p={[0, -.12, 0]} size={[1.45, 1.65, .055]} color="#f1f8fb" />
    <Label text={STATIONS[selected].label} p={[0, .58, .06]} width={1.3} size={.06} />
    {document ? <Text font="/assets/gowning-r02/OpenSans-Regular.woff" position={[0, -.03, .05]} fontSize={.039} maxWidth={1.24} color="#173d58" textAlign="left">{`${RECIPE.batch}\nED ${RECIPE.expiry}\n${RECIPE.carton} / ${RECIPE.artwork}\n${RECIPE.leaflet}\n2 blister / karton\n12 karton / case\nIPC 35.40 g (DRAF)`}</Text>
      : choices.slice(page * 4, page * 4 + 4).map((choice, i) => button(choice.label, .31 - i * .21, () => action(choice.action), i))}
    {button(document ? 'Tutup dokumen' : `Dokumen bets  |  Halaman ${page + 1}/${pages}`, -.59, () => setDocument(!document), 'document')}
    <Interactive onSelect={() => setPage((page + 1) % pages)}><group position={[-.4, -.83, .05]}><Label text="BERIKUTNYA" p={[0, 0, 0]} width={.65} size={.039} /></group></Interactive>
    <Interactive onSelect={close}><group position={[.4, -.83, .05]}><Label text="TUTUP" p={[0, 0, 0]} width={.65} size={.039} /></group></Interactive>
  </group>;
}

function Sound({ controller, enabled, root }: { controller: SecondaryController; enabled: boolean; root: React.RefObject<THREE.Group> }) {
  const { camera } = useThree();
  const s = useSecondary(controller);
  const nodes = useRef<{ context: AudioContext; gain: GainNode; panner: PannerNode } | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const context = new AudioContext(), gain = context.createGain(), panner = context.createPanner();
    panner.panningModel = 'HRTF'; panner.distanceModel = 'inverse'; panner.refDistance = 2;
    const hum = context.createOscillator(), overtone = context.createOscillator();
    hum.type = 'sine'; hum.frequency.value = 62; overtone.type = 'triangle'; overtone.frequency.value = 124;
    const high = context.createGain(); high.gain.value = .12;
    hum.connect(gain); overtone.connect(high); high.connect(gain); gain.connect(panner); panner.connect(context.destination);
    gain.gain.value = .005; hum.start(); overtone.start(); nodes.current = { context, gain, panner };
    void context.resume();
    const visibility = () => { if (document.hidden) void context.suspend(); else void context.resume(); };
    document.addEventListener('visibilitychange', visibility);
    return () => { nodes.current = null; document.removeEventListener('visibilitychange', visibility); hum.stop(); overtone.stop(); hum.disconnect(); overtone.disconnect(); high.disconnect(); gain.disconnect(); panner.disconnect(); void context.close(); };
  }, [enabled]);
  useEffect(() => { const n = nodes.current; if (n) n.gain.gain.setTargetAtTime(s.machine === 'running' ? .045 : .006, n.context.currentTime, .15); }, [s.machine, enabled]);
  useFrame(() => {
    const n = nodes.current; if (!n || n.context.state !== 'running') return;
    const head = camera.getWorldPosition(new THREE.Vector3()), forward = camera.getWorldDirection(new THREE.Vector3());
    const machine = new THREE.Vector3(0, 1.3, -.55); root.current?.localToWorld(machine);
    const now = n.context.currentTime;
    n.panner.positionX.setValueAtTime(machine.x, now); n.panner.positionY.setValueAtTime(machine.y, now); n.panner.positionZ.setValueAtTime(machine.z, now);
    const listener = n.context.listener;
    if (listener.positionX) { listener.positionX.setValueAtTime(head.x, now); listener.positionY.setValueAtTime(head.y, now); listener.positionZ.setValueAtTime(head.z, now);
      listener.forwardX.setValueAtTime(forward.x, now); listener.forwardY.setValueAtTime(forward.y, now); listener.forwardZ.setValueAtTime(forward.z, now);
      listener.upX.setValueAtTime(0, now); listener.upY.setValueAtTime(1, now); listener.upZ.setValueAtTime(0, now); }
  });
  return null;
}

function HeldSample({ controller }: { controller: SecondaryController }) {
  const s = useSecondary(controller), { camera } = useThree();
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const point = camera.getWorldPosition(new THREE.Vector3()), forward = camera.getWorldDirection(new THREE.Vector3());
    point.addScaledVector(forward, .55); point.y -= .38;
    ref.current.parent?.updateWorldMatrix(true, false); ref.current.parent?.worldToLocal(point);
    ref.current.position.copy(point); ref.current.quaternion.copy(camera.quaternion);
  });
  return s.heldSample && !s.sampleAtIpc ? <group ref={ref} name="held-ipc-sample"><Block p={[0, 0, 0]} size={[.30, .16, .22]} color="#f4f5eb" /><Label text={s.heldSample.unitId} p={[0, .02, .115]} width={.27} size={.026} /></group> : null;
}

/** Leaf only: no Canvas, XR provider, authentication, route changes, or backend session creation. */
export default function SecondaryPackingRoomLeaf({ controller, selected = null, onSelect = () => {}, ownsCamera = false, ownsMovement = false,
  renderWorld = true, provideLighting = false, includeConnector = false, entryDoorMode = 'host', doorFraction: hostFraction,
  hostDoorTarget = false, input, controls, onPosition, onDoorState, onExit, audio = false,
  initialPosition = SPAWN, initialLookAt = ROOM_LOOK_AT, sharedPresentation=false,hostCanAct,hostCanSelect }: LeafProps) {
  const { camera, gl } = useThree(), xr = useXR();
  const root = useRef<THREE.Group>(null), ownFraction = useRef(0), doorFraction = hostFraction ?? ownFraction;
  const [doorTarget, setDoorTarget] = useState(false);
  const keys = useRef(new Set<string>()), velocity = useRef({ x: 0, z: 0 }), elapsed = useRef(0), positionTimer = useRef(0);
  const localPoint = useRef<Point>({ x: initialPosition[0], z: initialPosition[2] });
  const last = useRef<Point | null>(null), exitSent = useRef(false), turnLatch = useRef(false);
  const latest = useRef({ selected, onSelect, input, onPosition, onExit, onDoorState, doorTarget });
  latest.current = { selected, onSelect, input, onPosition, onExit, onDoorState, doorTarget };
  const localPose = useCallback(() => {
    const p = camera.getWorldPosition(new THREE.Vector3());
    root.current?.updateWorldMatrix(true, false); root.current?.worldToLocal(p);
    return { x: p.x, z: p.z };
  }, [camera]);
  const dispatch = useCallback((action: Action) => hostCanAct&&!hostCanAct()?false:controller.dispatch(action, localPose()), [controller, localPose,hostCanAct]);
  const worldDispatch=(action:Action)=>{if(!hostCanSelect||hostCanSelect())dispatch(action);};
  const toggleDoor = useCallback(() => {
    if(hostCanAct&&!hostCanAct())return;
    if (entryDoorMode === 'host') return;
    const p = localPose();
    if (Math.hypot(p.x - PORTAL.center[0], p.z - PORTAL.center[2]) > 2.2) { controller.dispatch({ type: 'interaction_denied', attemptedAction: 'personnel_door_request', reason: 'Dekati pintu personel sebelum menggunakan handle.' }); return; }
    if (latest.current.doorTarget && Math.abs(p.x - PORTAL.center[0]) < .55 && Math.abs(p.z - PORTAL.center[2]) < 1.15) { controller.dispatch({ type: 'interaction_denied', attemptedAction: 'personnel_door_request', reason: 'Pintu tidak boleh menutup saat pengguna berada di ambang.' }); return; }
    controller.dispatch({ type: 'personnel_door_request', open: !latest.current.doorTarget });
    setDoorTarget(open => !open);
  }, [entryDoorMode, localPose, controller,hostCanAct]);
  useEffect(() => { onDoorState?.(doorTarget); }, [doorTarget, onDoorState]);
  useEffect(() => {
    if (!ownsCamera) return;
    camera.position.set(...initialPosition); camera.rotation.order = 'YXZ'; camera.lookAt(...initialLookAt); localPoint.current = { x: initialPosition[0], z: initialPosition[2] };
  }, [camera, ownsCamera, initialPosition, initialLookAt]);
  useEffect(() => {
    if (!ownsMovement) return;
    if (xr.isPresenting) { xr.player.position.set(localPoint.current.x, 0, localPoint.current.z); xr.player.rotation.y = camera.rotation.y; }
    else { xr.player.position.set(0, 0, 0); xr.player.rotation.set(0, 0, 0); camera.position.set(localPoint.current.x, SPAWN[1], localPoint.current.z); }
    last.current = null;
  }, [xr.isPresenting, xr.player, camera, ownsMovement]);
  useEffect(() => {
    if (!controls) return;
    controls.current = { action: dispatch, toggleDoor, teleport: (p: Point) => {
      if (!ownsMovement || xr.isPresenting) return false;
      const from = localPose(), safe = moveInSecondaryPacking(from, p, { doorFraction: doorFraction.current, includeConnector });
      if (Math.hypot(safe.x - p.x, safe.z - p.z) > .04) return false;
      camera.position.set(safe.x, SPAWN[1], safe.z); velocity.current = { x: 0, z: 0 }; return true;
    } };
    return () => { controls.current = null; };
  }, [controls, dispatch, toggleDoor, ownsMovement, xr.isPresenting, camera, doorFraction, includeConnector, localPose]);
  useEffect(() => {
    const clear = () => { keys.current.clear(); velocity.current = { x: 0, z: 0 }; if (latest.current.input) { latest.current.input.current.move = { x: 0, y: 0 }; latest.current.input.current.look = { x: 0, y: 0 }; } };
    const pause = () => { clear(); if (controller.getState().machine === 'running') controller.dispatch({ type: 'stop' }); };
    const visibility = () => { if (document.hidden) pause(); };
    const typing = (target: EventTarget | null) => target instanceof HTMLElement && !!target.closest('button,input,select,textarea,summary,[contenteditable=true]');
    const down = (e: KeyboardEvent) => { if (!ownsMovement || typing(e.target) || e.ctrlKey || e.metaKey) return;
      const key = e.key.toLowerCase(); if (key === 'e' && !e.repeat) { toggleDoor(); return; }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) { keys.current.add(key); e.preventDefault(); } };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    let pointer: { id: number; x: number; y: number; sx: number; sy: number; drag: boolean } | null = null;
    const press = (e: PointerEvent) => { if (!ownsMovement || xr.isPresenting) return; pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, drag: false }; };
    const move = (e: PointerEvent) => { if (!pointer || e.pointerId !== pointer.id) return;
      pointer.drag ||= Math.hypot(e.clientX - pointer.sx, e.clientY - pointer.sy) > 7;
      if (pointer.drag) { camera.rotation.y -= (e.clientX - pointer.x) * .003; camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - (e.clientY - pointer.y) * .003, -1.1, 1.1); }
      pointer.x = e.clientX; pointer.y = e.clientY;
    };
    const release = () => { pointer = null; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', visibility);
    gl.domElement.addEventListener('pointerdown', press); gl.domElement.addEventListener('pointermove', move);
    window.addEventListener('pointerup', release); window.addEventListener('pointercancel', clear);
    return () => { pause(); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', pause); document.removeEventListener('visibilitychange', visibility);
      gl.domElement.removeEventListener('pointerdown', press); gl.domElement.removeEventListener('pointermove', move); window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', clear); };
  }, [ownsMovement, xr.isPresenting, camera, gl, controller, toggleDoor]);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, .05), s = controller.getState();
    if (document.hidden) return;
    if(hostCanAct&&!hostCanAct())return;
    if (s.machine === 'running') { elapsed.current += dt; if (elapsed.current >= 1.1) { elapsed.current = 0; controller.dispatch({ type: 'cycle' }); } }
    else elapsed.current = 0;
    if (ownsMovement) {
      const inputState = latest.current.input?.current, frozen = inputState?.frozen;
      const left = xr.controllers.find(c => c.inputSource?.handedness === 'left')?.inputSource?.gamepad;
      const right = xr.controllers.find(c => c.inputSource?.handedness === 'right')?.inputSource?.gamepad;
      const axis = (pad: Gamepad | undefined, i: number) => Math.abs(pad?.axes[i] ?? 0) > .15 ? pad!.axes[i] : 0;
      const x = frozen ? 0 : (keys.current.has('d') ? 1 : 0) - (keys.current.has('a') ? 1 : 0) + (inputState?.move.x ?? 0) + axis(left, 2);
      const z = frozen ? 0 : (keys.current.has('s') || keys.current.has('arrowdown') ? 1 : 0) - (keys.current.has('w') || keys.current.has('arrowup') ? 1 : 0) - (inputState?.move.y ?? 0) + axis(left, 3);
      if (!xr.isPresenting) { camera.rotation.y += ((keys.current.has('arrowleft') ? 1 : 0) - (keys.current.has('arrowright') ? 1 : 0) - (inputState?.look.x ?? 0)) * dt * 1.4;
        camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x + (inputState?.look.y ?? 0) * dt * 1.2, -1.1, 1.1); }
      else {
        const turn = axis(right, 2); if (Math.abs(turn) < .3) turnLatch.current = false;
        if (Math.abs(turn) > .7 && !turnLatch.current) { xr.player.rotation.y -= Math.sign(turn) * Math.PI / 4; turnLatch.current = true; }
      }
      const forward = camera.getWorldDirection(new THREE.Vector3()); forward.y = 0; forward.normalize();
      const side = new THREE.Vector3(-forward.z, 0, forward.x), speed = 1.65 / Math.max(1, Math.hypot(x, z));
      const wanted = side.multiplyScalar(x * speed).addScaledVector(forward, -z * speed);
      velocity.current.x = THREE.MathUtils.damp(velocity.current.x, wanted.x, 14, dt); velocity.current.z = THREE.MathUtils.damp(velocity.current.z, wanted.z, 14, dt);
      const p = localPose(), from = last.current ?? p;
      const desired = { x: p.x + velocity.current.x * dt, z: p.z + velocity.current.z * dt };
      const safe = moveInSecondaryPacking(from, desired, { doorFraction: doorFraction.current, includeConnector });
      const delta = new THREE.Vector3(safe.x - p.x, 0, safe.z - p.z);
      if (xr.isPresenting) { if (root.current) delta.transformDirection(root.current.matrixWorld).multiplyScalar(Math.hypot(safe.x - p.x, safe.z - p.z)); xr.player.position.add(delta); }
      else { const world = new THREE.Vector3(safe.x, SPAWN[1], safe.z); root.current?.localToWorld(world); camera.position.copy(world); }
      localPoint.current = safe;
    }
    const p = localPose();
    if (last.current && !exitSent.current && thresholdCrossed(last.current, p, doorFraction.current, 'exit')) {
      exitSent.current = true; if (controller.getState().machine === 'running') controller.dispatch({ type: 'stop' }); latest.current.onExit?.();
    }
    if (p.x < PORTAL.center[0] - .5) exitSent.current = false;
    last.current = p; positionTimer.current += dt;
    if (positionTimer.current > .15) { positionTimer.current = 0; latest.current.onPosition?.(p); }
  });
  const select = (station: Station) => { if(!hostCanSelect||hostCanSelect())onSelect(station); };
  return <>
    <group ref={root}>
      {renderWorld && <SecondaryPackingWorld controller={controller} passive={false} onStation={select} onAction={worldDispatch}
        sharedPresentation={sharedPresentation}
        entryDoorMode={entryDoorMode} doorFraction={doorFraction} doorTarget={entryDoorMode === 'host' ? hostDoorTarget : doorTarget}
        onDoorToggle={()=>{if(!hostCanSelect||hostCanSelect())toggleDoor();}} includeConnector={includeConnector} provideLighting={provideLighting} />}
    </group>
    {!sharedPresentation&&<SpatialPanel controller={controller} selected={selected && inReach(localPose(), selected) ? selected : null} action={dispatch} close={() => onSelect(null)} />}
    <Sound controller={controller} enabled={audio} root={root} />
    <HeldSample controller={controller} />
  </>;
}
