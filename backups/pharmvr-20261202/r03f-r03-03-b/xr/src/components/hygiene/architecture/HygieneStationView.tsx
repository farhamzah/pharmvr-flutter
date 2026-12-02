import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import * as THREE from 'three';
import { useDeviceModeStore } from '../../../stores/useDeviceModeStore';
import type { FocusInteractionEngine } from '../../../focus/FocusInteractionEngine';
import { HYGIENE_SINK_ID } from '../../../smartObjects/pilotObjects';
import { getHygieneOperatorPose } from './stationLayout';
import { hygieneRelocationAllowed } from './facilityLayout';
import { hygieneUsableViewport } from './hygieneViewport';

type SavedPose = { position: THREE.Vector3; quaternion: THREE.Quaternion };

/** Presentation only: Focus owns context, this adapts its screen camera. XR camera is never written. */
export function HygieneStationView({ focus, inspecting = false }: { focus: FocusInteractionEngine; inspecting?: boolean }) {
  const { camera, size } = useThree();
  const { isPresenting } = useXR();
  const deviceMode = useDeviceModeStore(state => state.deviceMode);
  const saved = useRef<SavedPose | null>(null);
  const wasFocused = useRef(false);
  const returning = useRef(false);
  const targetQuaternion = useRef(new THREE.Quaternion());
  const targetPosition = useRef(new THREE.Vector3());
  const projectionChanged = useRef(false);
  useFrame((_, delta) => {
    if (isPresenting || deviceMode === 'cardboard') {
      if (projectionChanged.current && camera instanceof THREE.PerspectiveCamera) camera.clearViewOffset();
      projectionChanged.current = false;
      saved.current = null; wasFocused.current = false; returning.current = false;
      return;
    }
    if (inspecting) {
      if (projectionChanged.current && camera instanceof THREE.PerspectiveCamera) camera.clearViewOffset();
      projectionChanged.current=false;
      return;
    }
    const focused = focus.focusedObjectId === HYGIENE_SINK_ID;
    if (focused && !wasFocused.current) {
      saved.current = { position: camera.position.clone(), quaternion: camera.quaternion.clone() };
      returning.current = false;
    }
    if (!focused && wasFocused.current && saved.current) returning.current = true;
    wasFocused.current = focused;
    if (!focused && !returning.current) return;
    if (focused) {
      const area = hygieneUsableViewport(size.width,size.height);
      const aspect = area.width / area.height;
      const fov = camera instanceof THREE.PerspectiveCamera ? camera.fov : 60;
      const pose = getHygieneOperatorPose(aspect, fov);
      // Reserve space for the dock, keeping the basin centered in the usable viewport.
      const verticalDistance = .90 / (Math.tan(fov*Math.PI/360) * area.height/size.height);
      pose.position[0] = Math.max(pose.position[0], -2.7+Math.min(2.85,verticalDistance));
      targetPosition.current.set(...pose.position);
      // A QA-only closed boundary must not be bypassed by a screen Focus relocation.
      if (!hygieneRelocationAllowed(saved.current?.position ?? camera.position,targetPosition.current)) {
        focus.exit(); return;
      }
      if(camera instanceof THREE.PerspectiveCamera){
        camera.setViewOffset(size.width,size.height,
          size.width/2-(area.x+area.width/2),size.height/2-(area.y+area.height/2),size.width,size.height);
        projectionChanged.current=true;
      }
      const look = new THREE.Matrix4().lookAt(targetPosition.current,
        new THREE.Vector3(...pose.target), new THREE.Vector3(0, 1, 0));
      targetQuaternion.current.setFromRotationMatrix(look);
    } else if (saved.current) {
      if(projectionChanged.current && camera instanceof THREE.PerspectiveCamera) camera.clearViewOffset();
      projectionChanged.current=false;
      targetPosition.current.copy(saved.current.position);
      targetQuaternion.current.copy(saved.current.quaternion);
    }
    const t = 1 - Math.exp(-5.2 * Math.min(delta, 0.1));
    camera.position.lerp(targetPosition.current, t);
    camera.quaternion.slerp(targetQuaternion.current, t);
    if (!focused && camera.position.distanceTo(targetPosition.current) < 0.005
      && camera.quaternion.angleTo(targetQuaternion.current) < 0.005) {
      camera.position.copy(targetPosition.current); camera.quaternion.copy(targetQuaternion.current);
      returning.current = false; saved.current = null;
    }
  });
  return null;
}
