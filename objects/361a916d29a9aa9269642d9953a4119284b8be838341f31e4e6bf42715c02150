import React, { useRef, useEffect, useLayoutEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import * as THREE from 'three';
import {alignSceneRig} from '../xr/sceneTravel';
import {nativeRigReady} from '../xr/NativeRigTracking';
import { useAppStore } from '../../stores/useAppStore';
import { useSceneStore } from '../../stores/useSceneStore';
import { getCleanroomSceneContract } from '../../data/sceneContracts';
import { resolveSceneSlug } from '../../data/sceneSlug';
import type { CleanroomPlayableBounds } from '../../types/cleanroomSceneContract';
import { clearLegacyMovementKeys, getLegacyRuntime, legacyLook, legacyMove, worldInputAllowed } from '../../interaction/legacyBridge';
import {isPresentationPaused,subscribePresentationPause} from '../../features/player-resume-r01/presentationPause';
import { useLobbyComfort } from '../lobby/lobbyComfort';
import { lobbyWalkable, moveInLobby } from '../lobby/lobbyMovement';
import { hygieneNavigationActive, hygieneRelocationAllowed, moveInHygiene } from '../hygiene/architecture/facilityLayout';
import { premiumControls, premiumFrame } from './premiumControlProfile';

export type PlayerNavigationXZ = Readonly<{ x: number; z: number }>;
export type PlayerNavigationPolicy = Readonly<{
  constrainMove: (from: PlayerNavigationXZ, to: PlayerNavigationXZ) => PlayerNavigationXZ;
  canRelocate: (from: PlayerNavigationXZ, to: PlayerNavigationXZ) => boolean;
  entryIntent?: () => PlayerNavigationXZ;
  initializeBeforePaint?: boolean;
}>;

interface PlayerControllerProps {
  initialPosition?: [number, number, number];
  navigationPolicy?: PlayerNavigationPolicy;
  premium?: boolean;
  preserveFullscreen?: boolean;
}

const isProductionCorridorPath = () =>
  window.location.pathname.includes('production_corridor') || window.location.pathname.includes('production-corridor');

const isLobbyPath = () => window.location.pathname.includes('lobby');

const isGmpStandardRoomPath = () => window.location.pathname.includes('gmp_standard_room');

const gmpStandardRoomFallbackPlayableBounds: CleanroomPlayableBounds = {
  minX: -4.05,
  maxX: 4.05,
  minZ: -3.45,
  maxZ: 3.45,
};

const getSceneSlugFromPath = () => {
  const pathname = window.location.pathname;
  if (pathname === '/lobby' || pathname === '/lobby/factory') return 'lobby';
  if (pathname === '/warehouse' || pathname === '/gudang') return 'warehouse';
  const match = pathname.match(/^\/scene\/(.+)$/);
  return match ? resolveSceneSlug(match[1]) : null;
};

const getCleanroomContractForPath = () => {
  const sceneSlug = getSceneSlugFromPath();
  return getCleanroomSceneContract(sceneSlug)
    ?? (isGmpStandardRoomPath() ? getCleanroomSceneContract('gmp_standard_room') : undefined);
};

const getCleanroomPlayableBoundsForPath = (): CleanroomPlayableBounds | undefined => {
  const bounds = getCleanroomContractForPath()?.architecture.playableBounds;
  if (bounds) return bounds;
  return isGmpStandardRoomPath() ? gmpStandardRoomFallbackPlayableBounds : undefined;
};

const getCleanroomSpawnForPath = () => {
  return getCleanroomContractForPath()?.navigation;
};

const isInsideCleanroomPlayableBounds = (bounds: CleanroomPlayableBounds, x: number, z: number) => (
  x >= bounds.minX
  && x <= bounds.maxX
  && z >= bounds.minZ
  && z <= bounds.maxZ
);

const clampToCleanroomPlayableBounds = (bounds: CleanroomPlayableBounds, x: number, z: number) => ({
  x: THREE.MathUtils.clamp(x, bounds.minX, bounds.maxX),
  z: THREE.MathUtils.clamp(z, bounds.minZ, bounds.maxZ),
});

const clampToCleanroomCameraHeight = (height: number | undefined, currentY: number) => {
  if (!height) return currentY;
  return Math.min(currentY, Math.max(1.55, height - 0.35));
};

const isInsideGmpStandardRoomBounds = (x: number, z: number) =>
  isInsideCleanroomPlayableBounds(
    getCleanroomSceneContract('gmp_standard_room')?.architecture.playableBounds
      ?? gmpStandardRoomFallbackPlayableBounds,
    x,
    z,
  );

const isInsideProductionCorridorBounds = (x: number, z: number) => {
  const inMainCorridor = x > -1.34 && x < 1.34 && z > -17.7 && z < 4.45;
  const inJunctionBranch = x > -3.85 && x < 3.85 && z > -18.35 && z < -15.45;
  return inMainCorridor || inJunctionBranch;
};

const isInsideLobbyWalkable = lobbyWalkable;

export default function PlayerController({ initialPosition, navigationPolicy, premium = false, preserveFullscreen = false }: PlayerControllerProps) {
  const { camera, gl } = useThree();
  const platform = useAppStore(state => state.platform);
  const isVRActive = useAppStore(state => state.isVRActive);
  const currentSceneSlug = useSceneStore(state => state.currentScene?.slug);
  const { isPresenting, player } = useXR();
  const navigation = useRef({ policy: navigationPolicy, isPresenting, player, isVRActive });
  navigation.current = { policy: navigationPolicy, isPresenting, player, isVRActive };
  const nativeNeedsNeutral=useRef(false);
  const releaseNativeIntent=()=>{
    nativeNeedsNeutral.current=true;clearLegacyMovementKeys(keys.current);
    const state=useAppStore.getState();
    if(state.teleportTarget||state.teleportFacingDirection!==null||state.isTeleporting||
       state.joystickMove.x!==0||state.joystickMove.y!==0||state.joystickLook.x!==0||state.joystickLook.y!==0)
      useAppStore.setState({teleportTarget:null,teleportFacingDirection:null,isTeleporting:false,joystickMove:{x:0,y:0},joystickLook:{x:0,y:0}});
  };

  const navigationYaw = () => {
    try {
      const head = navigation.current.isPresenting ? gl.xr.getCamera() : camera;
      return new THREE.Euler().setFromQuaternion(head.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y;
    } catch { return NaN; }
  };

  // Opt-in policy owns world-space XZ constraints; default routes below stay unchanged.
  const applyNavigation = (x: number, z: number, relocate = false, facing: number | null = null) => {
    const binding = navigation.current;
    const policy = binding.policy;
    if(binding.isPresenting&&(!nativeRigReady(binding.player)||nativeNeedsNeutral.current)){releaseNativeIntent();return false;}
    if (!policy || (!binding.isPresenting && binding.isVRActive)) return false;
    if (!Number.isFinite(x) || !Number.isFinite(z) || (facing !== null && !Number.isFinite(facing))) return false;
    try {
      const headObject = binding.isPresenting ? gl.xr.getCamera() : camera;
      const head = headObject.getWorldPosition(new THREE.Vector3());
      if (![head.x, head.y, head.z].every(Number.isFinite)) return false;
      const from = Object.freeze({ x: head.x, z: head.z });
      const to = Object.freeze({ x: relocate ? x : head.x + x, z: relocate ? z : head.z + z });
      if (![to.x, to.z].every(Number.isFinite)) return false;
      const safe = relocate ? (policy.canRelocate(from, to) === true ? to : null) : policy.constrainMove(from, to);
      if (!safe || !Number.isFinite(safe.x) || !Number.isFinite(safe.z)) return false;
      const owner = binding.isPresenting ? binding.player : camera;
      if (!owner) return false;
      const position = owner.getWorldPosition(new THREE.Vector3());
      let orientation: THREE.Quaternion | undefined;
      if (relocate && facing !== null) {
        if (binding.isPresenting) {
          const yaw = new THREE.Euler().setFromQuaternion(headObject.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y;
          const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), facing - yaw);
          const headOffset = head.clone().sub(position).applyQuaternion(turn);
          position.x = safe.x - headOffset.x;
          position.z = safe.z - headOffset.z;
          orientation = turn.multiply(owner.getWorldQuaternion(new THREE.Quaternion()));
        } else {
          position.x = safe.x;
          position.z = safe.z;
          orientation = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, facing, 0, 'YXZ'));
        }
      } else {
        position.x += safe.x - head.x;
        position.z += safe.z - head.z;
      }
      if (owner.parent) {
        owner.parent.worldToLocal(position);
        if (orientation) orientation.premultiply(owner.parent.getWorldQuaternion(new THREE.Quaternion()).invert());
      }
      if (![position.x, position.y, position.z].every(Number.isFinite)
        || (orientation && !orientation.toArray().every(Number.isFinite))) return false;
      owner.position.copy(position);
      if (orientation) owner.quaternion.copy(orientation);
      return true;
    } catch { return false; }
  };

  const previousPresentation = useRef(isPresenting);
  // Exit after a real XR exit; a newly admitted QC room keeps the chosen display mode.
  useEffect(() => {
    if (!isPresenting && (!preserveFullscreen || previousPresentation.current)) {
      try {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
        if (screen.orientation && typeof screen.orientation.unlock === 'function') {
          screen.orientation.unlock();
        }
      } catch (err) { }
    }
    previousPresentation.current = isPresenting;
  }, [isPresenting, preserveFullscreen]);

  // Keyboard state
  const keys = useRef<{ [key: string]: boolean }>({
    w: false,
    a: false,
    s: false,
    d: false,
    shift: false,
    arrowleft: false,
    arrowright: false,
    arrowup: false,
    arrowdown: false,
  });
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const lastSpawnKey = useRef<string | null>(null);
  const premiumXR = useRef(false);
  const premiumFloor = useRef({x:initialPosition?.[0] ?? camera.position.x,z:initialPosition?.[2] ?? camera.position.z});

  useEffect(()=>subscribePresentationPause(()=>{
    if(!isPresentationPaused())return;
    clearLegacyMovementKeys(keys.current);
    velocity.current.set(0,0,0);
    nativeNeedsNeutral.current=true;
    const state=useAppStore.getState();
    if(state.teleportTarget||state.teleportFacingDirection!==null||state.joystickMove.x||state.joystickMove.y||state.joystickLook.x||state.joystickLook.y)
      useAppStore.setState({joystickMove:{x:0,y:0},joystickLook:{x:0,y:0},teleportTarget:null,teleportFacingDirection:null});
  }),[]);

  useEffect(() => {
    if (!premium) return;
    const clear = () => { clearLegacyMovementKeys(keys.current); };
    const visibility = () => { if (document.hidden) clear(); };
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', visibility);
    return () => { clear(); window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', visibility); };
  }, [premium, platform]);

  useEffect(() => {
    if (!navigationPolicy) return;
    const clear = () => {
      clearLegacyMovementKeys(keys.current);
      useAppStore.setState({ joystickMove: { x: 0, y: 0 }, joystickLook: { x: 0, y: 0 }, teleportTarget: null, teleportFacingDirection: null });
    };
    window.addEventListener('blur', clear);
    return () => { window.removeEventListener('blur', clear); clear(); };
  }, [Boolean(navigationPolicy)]);

  // Optional room handoff: initialize the same pose before the first GPU frame.
  useLayoutEffect(() => {
    if (navigationPolicy?.initializeBeforePaint && initialPosition && !isVRActive && !isPresenting)
      camera.position.set(...initialPosition);
  }, [camera, initialPosition, isVRActive, isPresenting, navigationPolicy?.initializeBeforePaint]);

  // Set initial camera position
  useEffect(() => {
    if (isVRActive || isPresenting) return;

    const path = window.location.pathname;
    const cleanroomSpawn = getCleanroomSpawnForPath();
    const spawnKey = `${currentSceneSlug ?? path}:${initialPosition?.join(',') ?? cleanroomSpawn?.spawnPosition?.join(',') ?? 'default'}`;
    if (lastSpawnKey.current === spawnKey) return;

    if (initialPosition) {
      camera.position.set(...initialPosition);
    } else if (cleanroomSpawn?.spawnPosition) {
      camera.position.set(...cleanroomSpawn.spawnPosition);
    } else if (isLobbyPath()) {
      camera.position.set(0,1.65,6.2);camera.lookAt(0,1.8,-5);
    } else {
      camera.position.set(0, 1.6, 2); // Default
    }
    if (cleanroomSpawn?.spawnRotation) {
      camera.rotation.order = 'YXZ';
      camera.rotation.set(...cleanroomSpawn.spawnRotation);
    }
    lastSpawnKey.current = spawnKey;
  }, [camera, currentSceneSlug, isVRActive, isPresenting, initialPosition]);

  // Setup keyboard listeners for desktop
  useEffect(() => {
    if (platform !== 'desktop' && !premium) return;

    // Cek apakah user sedang fokus pada elemen input (chat, form, dll)
    const isTypingInInput = () => {
      const el = document.activeElement;
      if (!el) return false;
      const tag = el.tagName.toLowerCase();
      return tag === 'input' || tag === 'textarea' || (el as HTMLElement).isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!worldInputAllowed()) { clearLegacyMovementKeys(keys.current); return; }
      if (isTypingInInput()) return;
      const key = e.key.toLowerCase();
      if (key === 'shift') { keys.current.shift = true; return; }
      if (keys.current.hasOwnProperty(key)) {
        keys.current[key] = true;
        if (key.startsWith('arrow')) e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (getLegacyRuntime() || isLobbyPath() || navigation.current.policy) keys.current[e.key.toLowerCase()] = false;
      if (isTypingInInput()) return;
      const key = e.key.toLowerCase();
      if (key === 'shift') { keys.current.shift = false; return; }
      if (keys.current.hasOwnProperty(key)) {
        keys.current[key] = false;
        if (key.startsWith('arrow')) e.preventDefault();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
    };
  }, [platform, premium]);

  // Setup Mouse Drag (Desktop)
  useEffect(() => {
    if (platform !== 'desktop' || isPresenting) return;

    let isDragging = false;
    let previousMouse: { x: number, y: number } | null = null;
    camera.rotation.order = 'YXZ';

    const onMouseDown = (e: MouseEvent) => {
      if (!worldInputAllowed()) return;
      // Abaikan klik kanan atau klik tengah
      if (e.button !== 0) return;
      // Abaikan klik pada UI (tombol atau input)
      const target = e.target as HTMLElement;
      if (getLegacyRuntime() && target.closest('[data-shell-region]')) return;
      if (target.closest('button') || target.closest('input') || target.closest('textarea') || target.closest('[data-lobby-ui]')) return;

      isDragging = true;
      previousMouse = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!worldInputAllowed()) { isDragging = false; previousMouse = null; return; }
      if (!isDragging || !previousMouse) return;

      const look = legacyLook('desktop', e.clientX - previousMouse.x, e.clientY - previousMouse.y);
      const deltaX = look.x;
      const deltaY = look.y;
      const sensitivity = premium ? premiumControls.look : (getLegacyRuntime()?.movement.lookSensitivity ?? 0.0022);

      camera.rotation.y -= deltaX * sensitivity;
      camera.rotation.x -= deltaY * sensitivity;
      const pitchLimit = premium ? premiumControls.pitchLimit : Math.PI / 2;
      camera.rotation.x = Math.max(-pitchLimit, Math.min(pitchLimit, camera.rotation.x));

      previousMouse = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
      previousMouse = null;
    };
    const onMouseLeave = () => {
      if (getLegacyRuntime() || isLobbyPath()) clearLegacyMovementKeys(keys.current);
      isDragging = false;
      previousMouse = null;
    };

    // Pasang event ke canvas atau document
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    window.addEventListener('blur', onMouseLeave);
    document.addEventListener('mouseleave', onMouseLeave);

    // Mouse wheel — forward/backward movement (small step, desktop only)
    const onWheel = (e: WheelEvent) => {
      if(isLobbyPath()&&useLobbyComfort.getState().teleportOnly)return;
      if (!worldInputAllowed()) return;
      const target = e.target as HTMLElement;
      if (getLegacyRuntime() && target.closest('[data-shell-region]')) return;
      if (target.closest('button') || target.closest('input') || target.closest('[data-lobby-ui]')) return;
      const step = getLegacyRuntime()?.movement.wheelStep ?? 0.45;
      const forward = e.deltaY < 0 ? 1 : -1;
      const euler = new THREE.Euler(0, navigation.current.policy ? navigationYaw() : camera.rotation.y, 0, 'YXZ');
      const dir = new THREE.Vector3(0, 0, -forward).applyEuler(euler);
      const nextX = camera.position.x + dir.x * step;
      const nextZ = camera.position.z + dir.z * step;

      if (navigation.current.policy) {
        applyNavigation(dir.x * step, dir.z * step);
        return;
      }
      if (hygieneNavigationActive()) {
        const safe=moveInHygiene(camera.position,{x:nextX,z:nextZ});
        camera.position.x=safe.x;camera.position.z=safe.z;return;
      }

      if (isLobbyPath()) {
        const safe=moveInLobby(camera.position,{x:nextX,z:nextZ});
        camera.position.x=safe.x;camera.position.z=safe.z;return;
      }

      const cleanroomBounds = getCleanroomPlayableBoundsForPath();
      if (cleanroomBounds) {
        if (isInsideCleanroomPlayableBounds(cleanroomBounds, nextX, camera.position.z)) {
          camera.position.x = nextX;
        }
        if (isInsideCleanroomPlayableBounds(cleanroomBounds, camera.position.x, nextZ)) {
          camera.position.z = nextZ;
        }
        return;
      }

      if (isProductionCorridorPath()) {
        if (isInsideProductionCorridorBounds(nextX, camera.position.z)) {
          camera.position.x = nextX;
        }
        if (isInsideProductionCorridorBounds(camera.position.x, nextZ)) {
          camera.position.z = nextZ;
        }
        return;
      }

      camera.position.set(nextX, camera.position.y, nextZ);
    };
    window.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('blur', onMouseLeave);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('wheel', onWheel);
    };
  }, [platform, camera, isPresenting, premium]);

  // Setup touch swipe listeners for mobile (look around & zoom)
  useEffect(() => {
    if (isPresenting || (platform !== 'mobile' && platform !== 'cardboard') || (premium && platform === 'cardboard')) return;

    let isDragging = false;
    let previousTouch: Touch | null = null;
    let initialPinchDistance: number | null = null;
    let premiumTouchId: number | null = null, premiumLooking = false;
    let initialFov: number = (camera as THREE.PerspectiveCamera).fov || 75;

    // Set rotasi kamera order YXZ sangat penting untuk FPS camera
    camera.rotation.order = 'YXZ';

    const getDistance = (t1: Touch, t2: Touch) => {
      const dx = t1.clientX - t2.clientX;
      const dy = t1.clientY - t2.clientY;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (!worldInputAllowed()) return;
      // Abaikan jika user menekan tombol UI atau input
      const target = e.target as HTMLElement;
      if (getLegacyRuntime() && target.closest('[data-shell-region]')) return;
      if (target.closest('button') || target.closest('input') || target.closest('textarea') || target.closest('[data-lobby-ui]')) return;

      if (premium) {
        if (premiumTouchId !== null) return;
        const contact = e.changedTouches[0];
        if (contact) { premiumLooking = false; premiumTouchId = contact.identifier; previousTouch = contact; isDragging = true; premiumLooking = false; }
        return;
      }

      if (e.touches.length === 1) {
        isDragging = true;
        previousTouch = e.touches[0];
        initialPinchDistance = null;
      } else if (e.touches.length === 2) {
        isDragging = false; // Stop looking around when pinching
        initialPinchDistance = getDistance(e.touches[0], e.touches[1]);
        initialFov = (camera as THREE.PerspectiveCamera).fov;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!worldInputAllowed()) { isDragging = false; previousTouch = null; initialPinchDistance = null; return; }
      if (premium) {
        const contact = Array.from(e.touches).find(t => t.identifier === premiumTouchId);
        if (!isDragging || !previousTouch || !contact) return;
        const dx = contact.clientX - previousTouch.clientX, dy = contact.clientY - previousTouch.clientY;
        if (!premiumLooking && Math.abs(dx) + Math.abs(dy) <= 3) return;
        premiumLooking = true;
        camera.rotation.y -= dx * premiumControls.look;
        camera.rotation.x = Math.max(-premiumControls.pitchLimit, Math.min(premiumControls.pitchLimit, camera.rotation.x - dy * premiumControls.look));
        previousTouch = contact;
        return;
      }
      // Pinch to Zoom (2 jari)
      if (e.touches.length === 2 && initialPinchDistance !== null) {
        e.preventDefault(); // Prevent default browser zoom
        const currentDistance = getDistance(e.touches[0], e.touches[1]);
        const scale = initialPinchDistance / currentDistance;

        // Calculate new FOV (min 30, max 100)
        let newFov = initialFov * scale;
        newFov = Math.max(30, Math.min(100, newFov));

        const perspectiveCamera = camera as THREE.PerspectiveCamera;
        perspectiveCamera.fov = newFov;
        perspectiveCamera.updateProjectionMatrix();
        return;
      }

      // Look Around (1 jari)
      if (!isDragging || !previousTouch || e.touches.length !== 1) return;

      const touch = e.touches[0];
      const look = legacyLook('mobile', touch.clientX - previousTouch.clientX, touch.clientY - previousTouch.clientY);
      const deltaX = look.x;
      const deltaY = look.y;

      const sensitivity = getLegacyRuntime()?.movement.mobileSensitivity ?? 0.005;

      camera.rotation.y -= deltaX * sensitivity;
      camera.rotation.x -= deltaY * sensitivity;

      // Batasi melihat ke atas/bawah maksimal 90 derajat
      camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, camera.rotation.x));

      previousTouch = touch;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (premium) {
        if (!Array.from(e.touches).some(t => t.identifier === premiumTouchId)) { premiumTouchId = null; previousTouch = null; isDragging = false; premiumLooking = false; }
        return;
      }
      if (e.touches.length < 2) {
        initialPinchDistance = null;
      }
      if (e.touches.length === 0) {
        isDragging = false;
        previousTouch = null;
      } else if (e.touches.length === 1) {
        // Reset tracking for single touch if one finger is lifted
        previousTouch = e.touches[0];
        isDragging = true;
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    const cancelPolicyLook = () => { isDragging = false; previousTouch = null; initialPinchDistance = null; premiumTouchId = null; premiumLooking = false; };
    const policyEnabled = Boolean(navigation.current.policy);
    if (premium) { window.addEventListener('touchcancel', onTouchEnd); window.addEventListener('blur', cancelPolicyLook); }
    else if (policyEnabled) window.addEventListener('touchcancel', cancelPolicyLook);
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      if (premium) { window.removeEventListener('touchcancel', onTouchEnd); window.removeEventListener('blur', cancelPolicyLook); }
      else if (policyEnabled) window.removeEventListener('touchcancel', cancelPolicyLook);
    };
  }, [platform, camera, isPresenting, Boolean(navigationPolicy), premium]);

  useFrame((threeState, delta) => {
    if(isPresenting&&!nativeRigReady(player)){releaseNativeIntent();return;}
    if(isPresenting&&nativeNeedsNeutral.current){
      const axes=Array.from(threeState.gl.xr.getSession()?.inputSources??[]).find(source=>source.handedness==='left')?.gamepad?.axes;
      if(Math.abs(axes?.[2]??axes?.[0]??0)>.15||Math.abs(axes?.[3]??axes?.[1]??0)>.15){releaseNativeIntent();return;}
      nativeNeedsNeutral.current=false;
    }else if(!isPresenting)nativeNeedsNeutral.current=false;
    if (premium) delta = Math.max(0, Math.min(Number.isFinite(delta) ? delta : 0, premiumControls.frameLimit));
    // Handle Teleportation (Global)
    const appState = useAppStore.getState();
    if (!worldInputAllowed()) {
      clearLegacyMovementKeys(keys.current);
      if (navigation.current.policy && (appState.teleportTarget || appState.teleportFacingDirection !== null
        || appState.joystickMove.x !== 0 || appState.joystickMove.y !== 0
        || appState.joystickLook.x !== 0 || appState.joystickLook.y !== 0)) {
        useAppStore.setState({ joystickMove: { x: 0, y: 0 }, joystickLook: { x: 0, y: 0 }, teleportTarget: null, teleportFacingDirection: null });
      }
      return;
    }
    const semanticRuntime = getLegacyRuntime();
    const inHygiene = hygieneNavigationActive();
    if (premium && !isPresenting) {
      if (premiumXR.current) {
        player.position.set(0, 0, 0); player.quaternion.identity(); player.updateWorldMatrix(true, true);
        camera.position.x = premiumFloor.current.x; camera.position.z = premiumFloor.current.z;
        premiumXR.current = false;
      }
      premiumFloor.current = {x:camera.position.x,z:camera.position.z};
    }

    const inGmpStandardRoom = isGmpStandardRoomPath();
    const activeCleanroomContract = getCleanroomContractForPath();
    const activeCleanroomBounds = getCleanroomPlayableBoundsForPath();
    const activeCleanroomCeilingHeight = activeCleanroomContract?.architecture.ceilingHeight;

    if (activeCleanroomBounds && !inHygiene && !navigation.current.policy) {
      if (isPresenting && player) {
        const clamped = clampToCleanroomPlayableBounds(activeCleanroomBounds, player.position.x, player.position.z);
        player.position.x = clamped.x;
        player.position.z = clamped.z;
      } else {
        const clamped = clampToCleanroomPlayableBounds(activeCleanroomBounds, camera.position.x, camera.position.z);
        camera.position.x = clamped.x;
        camera.position.z = clamped.z;
        camera.position.y = clampToCleanroomCameraHeight(activeCleanroomCeilingHeight, camera.position.y);
      }
    }

    if (appState.teleportTarget) {
      const targetPos = appState.teleportTarget;
      if (navigation.current.policy) {
        applyNavigation(targetPos[0], targetPos[2], true, appState.teleportFacingDirection);
        clearLegacyMovementKeys(keys.current);
        useAppStore.setState({ teleportTarget: null, teleportFacingDirection: null });
        return;
      }
      if (inHygiene) {
        if (hygieneRelocationAllowed(camera.getWorldPosition(new THREE.Vector3()),{x:targetPos[0],z:targetPos[2]})) {
          if (isPresenting && player) {
            // Translate the rig by the world-space head offset; never rotate/write tracked camera.
            const head=camera.getWorldPosition(new THREE.Vector3());
            player.position.x+=targetPos[0]-head.x;player.position.z+=targetPos[2]-head.z;
          } else {
            camera.position.x=targetPos[0];camera.position.z=targetPos[2];
          }
        }
        if (premium) {
          const head = camera.getWorldPosition(new THREE.Vector3());
          premiumFloor.current = {x:head.x,z:head.z};
        }
        useAppStore.setState({teleportTarget:null,teleportFacingDirection:null});return;
      }
      if (isLobbyPath()) {
        if(lobbyWalkable(targetPos[0],targetPos[2])) {
          if(isPresenting && player) {
            const head=camera.getWorldPosition(new THREE.Vector3());
            player.position.x+=targetPos[0]-head.x;player.position.z+=targetPos[2]-head.z;
          } else {
            camera.position.set(targetPos[0],camera.position.y,targetPos[2]);
            if(appState.teleportFacingDirection!==null){camera.rotation.order='YXZ';camera.rotation.set(0,appState.teleportFacingDirection,0);}
          }
        }
        useAppStore.setState({teleportTarget:null,teleportFacingDirection:null});return;
      }
      const targetX = targetPos[0];
      const targetZ = targetPos[2];
      const safeForLobby = !isLobbyPath() || isInsideLobbyWalkable(targetX, targetZ);
      const safeForGmpRoom = !inGmpStandardRoom || isInsideGmpStandardRoomBounds(targetX, targetZ);
      const safeForCleanroom = !activeCleanroomBounds || isInsideCleanroomPlayableBounds(activeCleanroomBounds, targetX, targetZ);
      const cleanroomClamp = activeCleanroomBounds
        ? clampToCleanroomPlayableBounds(activeCleanroomBounds, targetX, targetZ)
        : null;
      const finalX = safeForLobby && safeForGmpRoom && safeForCleanroom
        ? targetX
        : cleanroomClamp
        ? cleanroomClamp.x
        : inGmpStandardRoom
        ? THREE.MathUtils.clamp(targetX, -4.0, 4.0)
        : THREE.MathUtils.clamp(targetX, -8.2, 8.2);
      const finalZ = safeForLobby && safeForGmpRoom && safeForCleanroom
        ? targetZ
        : cleanroomClamp
        ? cleanroomClamp.z
        : inGmpStandardRoom
        ? THREE.MathUtils.clamp(targetZ, -3.4, 3.4)
        : THREE.MathUtils.clamp(targetZ, -6.3, 6.6);

      if (isPresenting && player) {
        const facing=new THREE.Euler().setFromQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y;
        alignSceneRig(player,camera,{x:finalX,z:finalZ,yaw:appState.teleportFacingDirection??facing},'local');
      } else {
        camera.position.set(finalX, 1.7, finalZ);
        if (appState.teleportFacingDirection !== null) {
          camera.rotation.order = 'YXZ';
          camera.rotation.set(0, appState.teleportFacingDirection, 0);
        }
      }

      useAppStore.setState({ teleportTarget: null, teleportFacingDirection: null });
      return;
    }

    // The same controller owns Premium movement; the existing facility sweep remains authoritative.
    if (premium && inHygiene && isPresenting && player) {
      const head = camera.getWorldPosition(new THREE.Vector3());
      if (!premiumXR.current) {
        player.position.x += premiumFloor.current.x - head.x; player.position.z += premiumFloor.current.z - head.z;
        player.updateWorldMatrix(true, true); camera.getWorldPosition(head); premiumXR.current = true;
      }
      const source = Array.from(threeState.gl.xr.getSession()?.inputSources ?? []).find(s => s.handedness === 'left' && s.targetRayMode === 'tracked-pointer' && s.gamepad);
      const axes = source?.gamepad?.axes, x = axes?.[2] ?? axes?.[0] ?? 0, y = axes?.[3] ?? axes?.[1] ?? 0;
      const forward = camera.getWorldDirection(new THREE.Vector3());
      const motion = premiumFrame({keys:new Set(),stick:{x:Number.isFinite(x)&&Math.abs(x)>.15?x:0,y:Number.isFinite(y)&&Math.abs(y)>.15?y:0},yaw:Math.atan2(-forward.x,-forward.z),pitch:0},delta);
      const safe = moveInHygiene(head,{x:head.x+motion.dx,z:head.z+motion.dz});
      player.position.x += safe.x-head.x; player.position.z += safe.z-head.z; player.updateWorldMatrix(true, true);
      premiumFloor.current = safe;
      return;
    }

    // ── VR Thumbstick Locomotion ──────────────────────────────────────────
    // Read left controller thumbstick to move the player in VR.
    // Right controller is used for teleport (via Interactive/TeleportPoint).
    if (isPresenting && player) {
      if(isLobbyPath()&&useLobbyComfort.getState().teleportOnly)return;
      const session = threeState.gl.xr.getSession();
      if (session) {
        for (const source of session.inputSources) {
          if (!source.gamepad || source.handedness !== 'left') continue;
          const axes = source.gamepad.axes;
          // axes[2] = thumbstick X (left/right), axes[3] = thumbstick Y (forward/back)
          const deadzone = 0.15;
          const movement = semanticRuntime ? legacyMove('xr', keys.current, appState.joystickMove, axes) : null;
          const stickX = movement?.x ?? (Math.abs(axes[2]) > deadzone ? axes[2] : 0);
          const stickY = movement?.y ?? (Math.abs(axes[3]) > deadzone ? axes[3] : 0);

          if (stickX !== 0 || stickY !== 0) {
            const vrSpeed = (isLobbyPath()&&useLobbyComfort.getState().slow?1.4:(semanticRuntime?.movement.xrSpeed ?? 3.0)) * delta;
            const moveDir = new THREE.Vector3(stickX, 0, stickY);
            // Extract only the yaw (horizontal rotation) from the headset
            const headEuler = new THREE.Euler(0, 0, 0, 'YXZ');
            if (navigation.current.policy) headEuler.set(0, navigationYaw(), 0, 'YXZ');
            else headEuler.setFromQuaternion(camera.quaternion, 'YXZ');
            const yawOnly = new THREE.Euler(0, headEuler.y, 0, 'YXZ');
            moveDir.applyEuler(yawOnly);
            const nextX = player.position.x + moveDir.x * vrSpeed;
            const nextZ = player.position.z + moveDir.z * vrSpeed;

            if (navigation.current.policy) {
              applyNavigation(moveDir.x * vrSpeed, moveDir.z * vrSpeed);
            } else if (inHygiene) {
              const head=camera.getWorldPosition(new THREE.Vector3());
              const safe=moveInHygiene(head,{x:head.x+moveDir.x*vrSpeed,z:head.z+moveDir.z*vrSpeed});
              player.position.x+=safe.x-head.x;player.position.z+=safe.z-head.z;
            } else if (isLobbyPath()) {
              const head=camera.getWorldPosition(new THREE.Vector3());
              const safe=moveInLobby(head,{x:head.x+moveDir.x*vrSpeed,z:head.z+moveDir.z*vrSpeed});
              player.position.x+=safe.x-head.x;player.position.z+=safe.z-head.z;
            } else if (activeCleanroomBounds) {
              if (isInsideCleanroomPlayableBounds(activeCleanroomBounds, nextX, player.position.z)) player.position.x = nextX;
              if (isInsideCleanroomPlayableBounds(activeCleanroomBounds, player.position.x, nextZ)) player.position.z = nextZ;
            } else {
              player.position.x = nextX;
              player.position.z = nextZ;
            }
          }
        }
      }
      return; // Skip desktop/mobile controls when in VR
    }

    // Fallback: if isVRActive but not isPresenting (edge case), skip
    if (isVRActive) return;

    if (premium && inHygiene) {
      const held = platform === 'cardboard' ? new Set<string>() : new Set(Object.keys(keys.current).filter(key => keys.current[key]));
      const motion = premiumFrame({keys:held,stick:{x:appState.joystickMove.x,y:-appState.joystickMove.y},yaw:camera.rotation.y,pitch:camera.rotation.x},delta);
      if (platform !== 'cardboard') camera.rotation.set(motion.pitch,motion.yaw,0,'YXZ');
      const safe = moveInHygiene(camera.position,{x:camera.position.x+motion.dx,z:camera.position.z+motion.dz});
      camera.position.x = safe.x; camera.position.z = safe.z; premiumFloor.current = safe;
      return;
    }

    // Movement speeds
    const isRunning = keys.current.shift;
    const baseSpeed = isLobbyPath()&&useLobbyComfort.getState().slow?1.6:(semanticRuntime?.movement.speed ?? 3.0);
    const runMultiplier = isLobbyPath()?1:(semanticRuntime?.movement.runMultiplier ?? 2.0);
    const speed = (isRunning ? baseSpeed * runMultiplier : baseSpeed);

    // 1. Calculate Intent
    let moveX = 0;
    let moveZ = 0;

    const currentPlatform = appState.platform;

    if (currentPlatform === 'desktop') {
      const turnSpeed = semanticRuntime?.movement.keyboardTurnSpeed ?? 1.65;
      const pitchSpeed = semanticRuntime?.movement.keyboardPitchSpeed ?? 0.95;
      if (keys.current.arrowleft) camera.rotation.y += turnSpeed * delta;
      if (keys.current.arrowright) camera.rotation.y -= turnSpeed * delta;
      if (keys.current.arrowup) camera.rotation.x = Math.max(-Math.PI / 2, camera.rotation.x - pitchSpeed * delta);
      if (keys.current.arrowdown) camera.rotation.x = Math.min(Math.PI / 2, camera.rotation.x + pitchSpeed * delta);
    }

    if (currentPlatform === 'desktop') {
      moveX = (keys.current.d ? 1 : 0) - (keys.current.a ? 1 : 0);
      moveZ = (keys.current.s ? 1 : 0) - (keys.current.w ? 1 : 0);
    } else if (currentPlatform === 'mobile' || currentPlatform === 'cardboard') {
      // Use Joystick from store
      moveX = appState.joystickMove.x;
      moveZ = -appState.joystickMove.y; // Invert Y for forward
    }

    if (semanticRuntime && currentPlatform !== 'cardboard') {
      const movement = legacyMove(currentPlatform === 'desktop' ? 'desktop' : 'mobile', keys.current, appState.joystickMove);
      moveX = movement.x; moveZ = movement.y;
    }

    if (navigation.current.policy?.entryIntent && moveX === 0 && moveZ === 0) {
      const held = navigation.current.policy.entryIntent();
      if (Number.isFinite(held.x) && Number.isFinite(held.z)) {
        const length = Math.max(1, Math.hypot(held.x, held.z));
        moveX = held.x / length; moveZ = held.z / length;
      }
    }
    if(isLobbyPath()){
      camera.rotation.order='YXZ';camera.rotation.z=0;
      if(useLobbyComfort.getState().teleportOnly){moveX=0;moveZ=0;}
    }
    // 2. Apply Movement (Relative to Camera Rotation)
    if (moveX !== 0 || moveZ !== 0) {
      direction.current.set(moveX, 0, moveZ);

      // Normalize if from keyboard, otherwise use joystick intensity
      if (currentPlatform === 'desktop') direction.current.normalize();

      const euler = new THREE.Euler(0, navigation.current.policy ? navigationYaw() : camera.rotation.y, 0, 'YXZ');
      direction.current.applyEuler(euler);

      velocity.current.x = direction.current.x * speed * delta;
      velocity.current.z = direction.current.z * speed * delta;

      const newX = camera.position.x + velocity.current.x;
      const newZ = camera.position.z + velocity.current.z;

      if (navigation.current.policy) {
        applyNavigation(velocity.current.x, velocity.current.z);
        return;
      }
      if (inHygiene) {
        const safe=moveInHygiene(camera.position,{x:newX,z:newZ});
        camera.position.x=safe.x;camera.position.z=safe.z;return;
      }

      if(isLobbyPath()) {
        const safe=moveInLobby(camera.position,{x:newX,z:newZ});
        camera.position.x=safe.x;camera.position.z=safe.z;return;
      }
      // 3. Collision Detection
      const isAirlock = window.location.pathname.includes('airlock');
      const isWarehouse = window.location.pathname.includes('gudang') || window.location.pathname.includes('warehouse');
      const isLegacyWarehouse = isWarehouse && !activeCleanroomBounds;
      const isTrainingRoom = window.location.pathname.includes('training_room') || window.location.pathname.includes('training');
      const isProductionCorridor = isProductionCorridorPath();
      const isLobby = isLobbyPath();
      const isGmpStandardRoom = isGmpStandardRoomPath();

      // World Boundaries
      let minX = -6;
      let maxX = 6;
      let minZ = -6;
      let maxZ = 8;

      if (isLobby) {
        minX = -8.4;
        maxX = 8.4;
        minZ = -6.55;
        maxZ = 6.85;
      } else if (isLegacyWarehouse) {
        minX = -19.5;
        maxX = 19.5;
        minZ = -13.5;
        maxZ = 13.5;
      } else if (activeCleanroomBounds) {
        minX = activeCleanroomBounds.minX;
        maxX = activeCleanroomBounds.maxX;
        minZ = activeCleanroomBounds.minZ;
        maxZ = activeCleanroomBounds.maxZ;
      } else if (isGmpStandardRoom) {
        minX = -4.05;
        maxX = 4.05;
        minZ = -3.45;
        maxZ = 3.45;
      } else if (isProductionCorridor) {
        minX = -1.34;
        maxX = 1.34;
        minZ = -17.7;
        maxZ = 4.45;
      } else if (isTrainingRoom) {
        minX = -5.5;
        maxX = 5.5;
        minZ = -3.5;
        maxZ = 3.5;
      } else if (isAirlock) {
        minX = -1.4;
        maxX = 1.4;
        minZ = -1.9;
        maxZ = 1.9;
      }

      let canMoveX = isLobby
        ? isInsideLobbyWalkable(newX, camera.position.z)
        : isProductionCorridor
        ? isInsideProductionCorridorBounds(newX, camera.position.z)
        : newX > minX && newX < maxX;
      let canMoveZ = isLobby
        ? isInsideLobbyWalkable(camera.position.x, newZ)
        : isProductionCorridor
        ? isInsideProductionCorridorBounds(camera.position.x, newZ)
        : newZ > minZ && newZ < maxZ;

      // Warehouse Specific Collisions (Racks, Offices, etc.)
      if (isLegacyWarehouse) {
        // Simple Rack AABB collision logic
        // Rack Rows at X=[2.6, 16.6]
        const checkRackCollision = (px: number, pz: number) => {
          const inRackX = px > 2.5 && px < 16.7;
          if (!inRackX) return false;

          // Z ranges for rows
          if (pz > -3.7 && pz < -2.3) return true; // RM-A
          if (pz > -0.7 && pz < 0.7) return true;  // RM-B
          if (pz > 2.3 && pz < 3.7) return true;   // PKG-01
          if (pz > 5.3 && pz < 6.7) return true;   // BUF-01
          return false;
        };

        if (checkRackCollision(newX, camera.position.z)) canMoveX = false;
        if (checkRackCollision(camera.position.x, newZ)) canMoveZ = false;

        // QA Office Collision (X > 13, Z from -9 to -3)
        if (newX > 12.8 && newZ > -9.2 && newZ < -2.8) {
          if (newX > camera.position.x) canMoveX = false;
          if (newZ > camera.position.z && camera.position.z < -9.2) canMoveZ = false;
        }
      } else if (!isProductionCorridor && !isLobby && !isGmpStandardRoom && !activeCleanroomBounds) {
        // Lobby Desk Collision
        if (newZ < -3.0 && newX > -1.5 && newX < 1.5) {
          canMoveZ = false;
        }
      }

      if (canMoveX) camera.position.x = newX;
      if (canMoveZ) camera.position.z = newZ;
    }
  });

  return null;
}
