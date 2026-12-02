import {gazeTarget} from './gazeTarget';
import { useQCComplexStore } from './store';
import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { useLobbyInputMode, LobbyInputMode } from '../../components/navigation/useLobbyInputMode';

/**
 * GazeReticle — renders a fixed reticle at the center of the camera view.
 *
 * Implementation note: createPortal(content, camera) is NOT valid in R3F
 * because the camera is not a Scene. Instead, we attach the reticle to a
 * group that is manually positioned in front of the camera every frame.
 * This works correctly in both desktop/mobile and WebXR immersive mode.
 */
export default function GazeReticle() {
  const { camera, scene } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const fillRef = useRef<THREE.Mesh>(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const inputMode = useLobbyInputMode();
  const headPosition=useRef(new THREE.Vector3()),headQuaternion=useRef(new THREE.Quaternion()),forward=useRef(new THREE.Vector3());

  const gazeTime = useRef(0);
  const hoveredObject = useRef<THREE.Object3D | null>(null);
  const localGaze = useQCComplexStore(s => s.gaze);
  const isGazeMode = localGaze || inputMode === 'headset-gaze' || inputMode === 'cardboard-gaze';

  const resetGaze = () => {
    if (hoveredObject.current?.userData?.onGazeLeave) {
      hoveredObject.current.userData.onGazeLeave();
    }
    hoveredObject.current = null;
    gazeTime.current = 0;
    if (fillRef.current) fillRef.current.scale.set(0.001, 0.001, 1);
  };

  const modeAllowed = (obj: THREE.Object3D, mode: LobbyInputMode) => {
    const allowedModes = obj.userData?.allowedModes as LobbyInputMode[] | undefined;
    return !allowedModes || allowedModes.includes(mode);
  };

  useFrame((_, delta) => {
    // Keep reticle fixed in front of camera
    if (groupRef.current) {
      camera.getWorldPosition(headPosition.current);camera.getWorldQuaternion(headQuaternion.current);
      forward.current.set(0,0,-1).applyQuaternion(headQuaternion.current);
      groupRef.current.position.copy(headPosition.current).addScaledVector(forward.current,1);
      groupRef.current.quaternion.copy(headQuaternion.current);
      if(groupRef.current.parent){groupRef.current.parent.worldToLocal(groupRef.current.position);groupRef.current.quaternion.premultiply(groupRef.current.parent.getWorldQuaternion(new THREE.Quaternion()).invert());}
    }

    if (!isGazeMode || !ringRef.current || !fillRef.current) {
      resetGaze();
      return;
    }

    // Gaze raycaster from camera center
    const raycaster = raycasterRef.current;
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

    const intersects = raycaster.intersectObjects(scene.children, true);

    const activeObj=gazeTarget(intersects,scene,inputMode);
    if(activeObj){
      if (hoveredObject.current !== activeObj) {
        if (hoveredObject.current?.userData?.onGazeLeave) {
          hoveredObject.current.userData.onGazeLeave();
        }
        hoveredObject.current = activeObj;
        gazeTime.current = 0;
        if (hoveredObject.current.userData?.onGazeEnter) {
          hoveredObject.current.userData.onGazeEnter();
        }
      }

      if (gazeTime.current >= 0) {
        gazeTime.current += delta;
      }

      const dwellSeconds = Math.max(0.5, (hoveredObject.current?.userData?.gazeDwellMs ?? 3000) / 1000);
      const progress = Math.max(0.001, Math.min(gazeTime.current / dwellSeconds, 1.0));
      fillRef.current.scale.set(progress, progress, 1);
      if (hoveredObject.current?.userData?.onGazeProgress) {
        hoveredObject.current.userData.onGazeProgress(progress);
      }

      if (gazeTime.current >= dwellSeconds) {
        if (typeof hoveredObject.current?.userData.onClick === 'function') {
          hoveredObject.current.userData.onClick();
        }
        gazeTime.current = -1;
        fillRef.current.scale.set(0.001, 0.001, 1);
        if (hoveredObject.current?.userData?.onGazeProgress) {
          hoveredObject.current.userData.onGazeProgress(0);
        }
      }
    } else {
      resetGaze();
    }
  });

  if (!isGazeMode) return null;

  return (
    <group ref={groupRef} userData={{ignoreGaze:true}}>
      {/* Outer ring */}
      <mesh ref={ringRef}>
        <ringGeometry args={[0.018, 0.022, 32]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} depthTest={false} />
      </mesh>
      {/* Inner fill — expands as user gazes at interactive object */}
      <mesh ref={fillRef} scale={[0.001, 0.001, 1]}>
        <circleGeometry args={[0.018, 32]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.85} depthTest={false} />
      </mesh>
      <Text position={[0, -0.095, 0]} fontSize={0.011} color="#e0f2fe" anchorX="center" anchorY="middle">
        Gaze 3s
      </Text>
    </group>
  );
}
