import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Billboard, Text, Plane } from '@react-three/drei';
import * as THREE from 'three';
import { useTrainingSafetyStore } from '../../stores/useTrainingSafetyStore';

export function TrainingProgressHUD() {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const { completedTopics, phase } = useTrainingSafetyStore();

  useFrame(() => {
    if (ref.current) {
      // HUD Position: 2.5m in front of camera
      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);
      const targetPos = camera.position.clone().add(direction.multiplyScalar(2.5));
      
      // Offset to bottom right
      const offset = new THREE.Vector3(0.8, -0.6, 0);
      offset.applyQuaternion(camera.quaternion);
      targetPos.add(offset);

      ref.current.position.lerp(targetPos, 0.1);
      ref.current.lookAt(camera.position);
    }
  });

  if (phase === 'welcome' || phase === 'complete') return null;

  const count = completedTopics.size;
  const progressPercent = (count / 8) * 100;

  return (
    <group ref={ref}>
      <Plane args={[1.2, 0.4]}>
        <meshBasicMaterial color="#0f172a" transparent opacity={0.7} />
      </Plane>
      <Text position={[0, 0.1, 0.01]} fontSize={0.05} color="#22d3ee" fontWeight="bold">
        BRIEFING PROGRESS: {count}/8
      </Text>
      
      {/* Progress Bar */}
      <group position={[0, -0.05, 0.01]}>
        <Plane args={[0.8, 0.05]} position={[0, 0, 0]}>
          <meshBasicMaterial color="#334155" />
        </Plane>
        <Plane 
          args={[0.8 * (count / 8), 0.05]} 
          position={[-0.4 * (1 - count / 8), 0, 0.001]}
        >
          <meshBasicMaterial color="#0ea5e9" />
        </Plane>
      </group>

      <Text position={[0, -0.15, 0.01]} fontSize={0.03} color="white">
        {phase.toUpperCase()} PHASE
      </Text>
    </group>
  );
}

import { useEffect } from 'react';
import { sessionManager } from '../../services/SessionManager';

export function TrainingSafetyController() {
  const { phase, completedTopics, passed, setViraMessage } = useTrainingSafetyStore();

  // Track progress and update Vira messages
  useEffect(() => {
    if (phase === 'briefing' && completedTopics.size === 8) {
       setViraMessage("Briefing selesai. Silakan kembali ke Kiosk untuk memulai Pre-Test.");
    }
  }, [completedTopics.size, phase, setViraMessage]);

  // Telemetry integration (Optional)
  useEffect(() => {
    if (completedTopics.size > 0) {
      const lastTopic = Array.from(completedTopics).pop();
      if (lastTopic) {
        sessionManager.trackStepComplete(lastTopic, 10);
      }
    }
  }, [completedTopics.size]);

  return null;
}
