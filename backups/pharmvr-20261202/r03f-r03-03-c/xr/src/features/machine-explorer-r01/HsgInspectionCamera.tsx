import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, PerspectiveCamera, Raycaster, Vector2, Vector3, type Object3D } from 'three';
import { useAppStore } from '../../stores/useAppStore';
import { HSG_GROUP, HSG_INSPECTION_LAYER, HSG_ORIENTATION, hsgFocusAnchor, isHsgPartId, type HsgPartId,
  type HsgView, type MachinePosition } from './hsgModel';

export type HsgOrbit = { azimuth: number; elevation: number; zoom: number };

export const HSG_HOME_ORBIT: HsgOrbit = { azimuth: .26, elevation: .19, zoom: 1 };

export function clampHsgOrbit(orbit: HsgOrbit): HsgOrbit {
  return {
    azimuth: Number.isFinite(orbit.azimuth) ? Math.atan2(Math.sin(orbit.azimuth), Math.cos(orbit.azimuth)) : HSG_HOME_ORBIT.azimuth,
    elevation: Number.isFinite(orbit.elevation) ? Math.max(-.5, Math.min(.92, orbit.elevation)) : HSG_HOME_ORBIT.elevation,
    zoom: Number.isFinite(orbit.zoom) ? Math.max(.64, Math.min(3.1, orbit.zoom)) : HSG_HOME_ORBIT.zoom,
  };
}

type Props = {
  active: boolean;
  paused?: boolean;
  position: MachinePosition;
  part: HsgPartId | null;
  view: HsgView;
  orbit: HsgOrbit;
  onOrbitChange: (next: HsgOrbit) => void;
  onSelect: (part: HsgPartId) => void;
};

type PointerContact = { x: number; y: number; startX: number; startY: number; moved: boolean };
const studio = new Color('#b8c9cb');
const vertical = new Vector3(0, 1, 0);
type HsgLensProbe = (part: HsgPartId) => { x: number; y: number; hit: HsgPartId | null; inside: boolean } | null;

function meshPart(object: Object3D, root: Object3D) {
  let part: HsgPartId | null = null;
  for (let node: Object3D | null = object; node && node !== root; node = node.parent) {
    if (!node.visible || node.userData.hsgPassThrough) return null;
    if (!part && isHsgPartId(node.userData.hsgPart)) part = node.userData.hsgPart;
  }
  return part;
}

function ActiveLens(props: Props) {
  const { gl, scene, size } = useThree();
  const latest = useRef(props);
  latest.current = props;
  const orbit = useRef(props.orbit);
  orbit.current = props.orbit;
  const initialized = useRef(false);
  const kit = useMemo(() => {
    const camera = new PerspectiveCamera(44, 1, .035, 60);
    camera.layers.set(HSG_INSPECTION_LAYER);
    const ray = new Raycaster();
    ray.layers.set(HSG_INSPECTION_LAYER);
    return { camera, ray, ndc: new Vector2(), aim: new Vector3(), currentAim: new Vector3(), next: new Vector3(), width: 0, height: 0 };
  }, []);

  useEffect(() => {
    const canvas = gl.domElement;
    const pointers = new Map<number, PointerContact>();
    const previousTouchAction = canvas.style.touchAction;
    canvas.style.touchAction = 'none';
    const hitAt = (x: number, y: number, root: Object3D) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      kit.ndc.set((x - rect.left) / rect.width * 2 - 1, -(y - rect.top) / rect.height * 2 + 1);
      kit.ray.setFromCamera(kit.ndc, kit.camera);
      for (const hit of kit.ray.intersectObject(root, true)) {
        const part = meshPart(hit.object, root);
        if (part) return part;
      }
      return null;
    };
    const debug = window as Window & { hsgLensProbe?: HsgLensProbe };
    const probe: HsgLensProbe = part => {
      const root = scene.getObjectByName(HSG_GROUP);
      const anchor = root?.getObjectByName('PHVR-HSG-ANCHOR-' + part);
      const rect = canvas.getBoundingClientRect();
      if (!root || !anchor || !rect.width || !rect.height) return null;
      const point = anchor.getWorldPosition(new Vector3()).project(kit.camera);
      const x = rect.left + (point.x + 1) * rect.width / 2;
      const y = rect.top + (1 - point.y) * rect.height / 2;
      return { x, y, hit: hitAt(x, y, root), inside: Math.abs(point.x) <= 1 && Math.abs(point.y) <= 1 };
    };
    if (import.meta.env.DEV) debug.hsgLensProbe = probe;

    const update = (next: HsgOrbit) => {
      orbit.current = clampHsgOrbit(next);
      latest.current.onOrbitChange(orbit.current);
    };
    const consume = (event: Event) => {
      event.stopImmediatePropagation();
      if (event.cancelable) event.preventDefault();
    };
    const touchesDistance = () => {
      const [first, second] = pointers.values();
      return second ? Math.hypot(first.x - second.x, first.y - second.y) : 0;
    };
    const down = (event: PointerEvent) => {
      if (event.target !== canvas || event.button !== 0) return;
      consume(event);
      if (latest.current.paused) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false });
      canvas.setPointerCapture(event.pointerId);
      if (pointers.size > 1) for (const contact of pointers.values()) contact.moved = true;
    };
    const move = (event: PointerEvent) => {
      const contact = pointers.get(event.pointerId);
      if (!contact) return;
      consume(event);
      if (latest.current.paused) {
        contact.moved = true;
        return;
      }
      const previousDistance = touchesDistance();
      const dx = event.clientX - contact.x;
      const dy = event.clientY - contact.y;
      contact.x = event.clientX;
      contact.y = event.clientY;
      contact.moved ||= Math.hypot(contact.x - contact.startX, contact.y - contact.startY) > 8;
      if (pointers.size === 2 && previousDistance > 5) {
        update({ ...orbit.current, zoom: orbit.current.zoom * touchesDistance() / previousDistance });
      } else if (pointers.size === 1 && contact.moved) {
        update({ ...orbit.current, azimuth: orbit.current.azimuth - dx * .009, elevation: orbit.current.elevation + dy * .009 });
      }
    };
    const pick = (event: PointerEvent) => {
      const root = scene.getObjectByName(HSG_GROUP);
      const part = root && hitAt(event.clientX, event.clientY, root);
      if (part) latest.current.onSelect(part);
    };
    const finish = (event: PointerEvent) => {
      const contact = pointers.get(event.pointerId);
      if (!contact) return;
      consume(event);
      pointers.delete(event.pointerId);
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      if (event.type === 'pointerup' && !latest.current.paused && !contact.moved &&
        Math.hypot(event.clientX - contact.startX, event.clientY - contact.startY) <= 8) pick(event);
    };
    const wheel = (event: WheelEvent) => {
      if (event.target !== canvas) return;
      consume(event);
      if (!latest.current.paused) update({ ...orbit.current, zoom: orbit.current.zoom * Math.exp(-event.deltaY * .0018) });
    };
    const click = (event: MouseEvent) => { if (event.target === canvas) consume(event); };
    const options = { capture: true, passive: false };
    canvas.addEventListener('pointerdown', down, options);
    canvas.addEventListener('pointermove', move, options);
    canvas.addEventListener('pointerup', finish, options);
    canvas.addEventListener('pointercancel', finish, options);
    canvas.addEventListener('lostpointercapture', finish, options);
    canvas.addEventListener('wheel', wheel, options);
    canvas.addEventListener('click', click, options);
    return () => {
      canvas.style.touchAction = previousTouchAction;
      canvas.removeEventListener('pointerdown', down, true);
      canvas.removeEventListener('pointermove', move, true);
      canvas.removeEventListener('pointerup', finish, true);
      canvas.removeEventListener('pointercancel', finish, true);
      canvas.removeEventListener('lostpointercapture', finish, true);
      canvas.removeEventListener('wheel', wheel, true);
      canvas.removeEventListener('click', click, true);
      for (const id of pointers.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
      if (import.meta.env.DEV && debug.hsgLensProbe === probe) delete debug.hsgLensProbe;
    };
  }, [gl, kit, scene]);

  useFrame((state, dt) => {
    if (state.gl.xr.isPresenting) {
      state.gl.render(state.scene, state.camera);
      return;
    }
    const sharedRoot = scene.getObjectByName(HSG_GROUP);
    if (!sharedRoot) {
      state.gl.render(state.scene, state.camera);
      return;
    }
    const { part, view, position, paused } = latest.current;
    const { camera, aim, currentAim, next } = kit;
    const anchor = part && sharedRoot.getObjectByName('PHVR-HSG-ANCHOR-' + part);
    if (anchor) anchor.getWorldPosition(aim);
    else {
      // Center the whole development module, including the control cabinet and rolling stand.
      if (!part) aim.set(.38, view === 'exploded' ? 1.04 : .88, 0);
      else aim.set(...hsgFocusAnchor(part, view));
      aim.applyAxisAngle(vertical, HSG_ORIENTATION).add(next.set(...position));
    }
    const aspect = Math.max(.25, size.width / Math.max(1, size.height));
    const phoneLandscape = size.width <= 910 && size.width > size.height && size.height <= 540;
    const bottomPanel = size.width <= 720 && !phoneLandscape;
    const panelWidth = phoneLandscape ? Math.min(400, size.width * .47) + 10 : Math.min(410, size.width * .42) + 30;
    const visibleWidth = bottomPanel ? 1 : Math.max(.45, 1 - panelWidth / Math.max(1, size.width));
    const visibleHeight = bottomPanel ? .50 : 1;
    if (kit.width !== size.width || kit.height !== size.height) {
      kit.width = size.width;
      kit.height = size.height;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      if (bottomPanel) camera.projectionMatrix.elements[9] = -(1 - visibleHeight);
      else camera.projectionMatrix.elements[8] = 1 - visibleWidth;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    const { azimuth, elevation, zoom } = clampHsgOrbit(orbit.current);
    const heading = HSG_ORIENTATION + azimuth + (part === 'hmi' ? .16 : 0);
    const fullDistance = Math.max(2.85, 2.84 / (visibleWidth * aspect), 2.28 / visibleHeight) + .48;
    const framing = part ? (part === 'hmi' ? 1.05 : .78) * Math.max(1, .88 / aspect) / zoom
      : fullDistance * (view === 'exploded' ? 1.15 : 1) / zoom;
    const level = Math.cos(elevation) * framing;
    next.set(Math.sin(heading) * level, Math.sin(elevation) * framing, Math.cos(heading) * level).add(aim);
    if (!initialized.current) {
      camera.position.copy(next);
      currentAim.copy(aim);
      initialized.current = true;
    } else if (!paused) {
      const blend = 1 - Math.exp(-Math.min(.08, dt) * 11);
      camera.position.lerp(next, blend);
      currentAim.lerp(aim, blend);
    }
    camera.lookAt(currentAim);
    camera.updateMatrixWorld();
    const previousBackground = scene.background;
    scene.background = studio;
    try {
      gl.render(scene, camera);
    } finally {
      scene.background = previousBackground;
    }
  }, 1);
  return null;
}

/** Inspect the original room mesh without changing the player's camera or rendering a second Canvas. */
export function HsgInspectionCamera(props: Props) {
  const immersive = useAppStore(state => state.isVRActive || state.platform === 'cardboard');
  return props.active && !immersive ? <ActiveLens {...props}/> : null;
}
