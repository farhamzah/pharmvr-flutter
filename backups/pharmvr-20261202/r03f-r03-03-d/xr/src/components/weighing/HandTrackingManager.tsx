import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import * as THREE from 'three';
import { useWeighingStore } from '../../stores/useWeighingStore';

const PINCH_THRESHOLD = 0.025;
const RELEASE_THRESHOLD = 0.045;
const DEBUG_HANDS = true;

// Global accessible pinch points for components that need it without re-rendering
export const globalPinchPoints = {
  left: new THREE.Vector3(),
  right: new THREE.Vector3(),
  leftActive: false,
  rightActive: false
};

export const HandTrackingManager: React.FC = () => {
  const { controllers } = useXR();
  const setHandState = useWeighingStore(state => state.setHandState);
  
  // Local state to track pinching for hysteresis
  const isPinching = useRef({ left: false, right: false });

  useFrame(() => {
    controllers.forEach((controller) => {
      if (!controller.inputSource || !controller.hand) return;
      
      const hand = controller.inputSource.hand;
      if (!hand) return;

      const handSide = (controller.inputSource?.handedness || 'right') as 'left' | 'right';
      const tPos = new THREE.Vector3();
      const iPos = new THREE.Vector3();
      let foundJoints = 0;

      // In @react-three/xr v5, joints are children of controller.hand
      if (controller.hand.children) {
        controller.hand.children.forEach(child => {
          if (child.name === 'thumb-tip') {
            tPos.setFromMatrixPosition(child.matrixWorld);
            foundJoints++;
          }
          if (child.name === 'index-finger-tip') {
            iPos.setFromMatrixPosition(child.matrixWorld);
            foundJoints++;
          }
        });
      }

      if (foundJoints === 2) {
        const distance = tPos.distanceTo(iPos);
        const wasPinching = isPinching.current[handSide];

        let nowPinching = wasPinching;
        if (!wasPinching && distance < PINCH_THRESHOLD) nowPinching = true;
        if (wasPinching && distance > RELEASE_THRESHOLD) nowPinching = false;

        if (nowPinching !== wasPinching) {
          isPinching.current[handSide] = nowPinching;
          setHandState(handSide, nowPinching);
        }

        // Update global non-reactive state
        const target = handSide === 'left' ? globalPinchPoints.left : globalPinchPoints.right;
        target.addVectors(tPos, iPos).multiplyScalar(0.5);
        if (handSide === 'left') globalPinchPoints.leftActive = nowPinching;
        else globalPinchPoints.rightActive = nowPinching;
      }
    });
  });

  if (!DEBUG_HANDS) return null;

  return (
    <group>
      {controllers.map((c, i) => {
        if (!c.inputSource || !c.hand) return null;
        return (
          <group key={i}>
            {/* The joints themselves are rendered by <Hands /> usually, 
                this is just a placeholder or we could add debug spheres here if needed */}
          </group>
        );
      })}
    </group>
  );
};
