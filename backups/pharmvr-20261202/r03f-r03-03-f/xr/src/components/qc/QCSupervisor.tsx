import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useQCStore } from '../../stores/useQCStore';

export const QCSupervisor: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const { supervisorText, currentStepIndex } = useQCStore();
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const armRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    
    // 1. Idle Breathing
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.sin(t * 1.5) * 0.003;
    }

    // 2. Dynamic Head LookAt (Follow User Camera)
    if (headRef.current) {
      const camPos = state.camera.position.clone();
      const headGlobalPos = new THREE.Vector3();
      headRef.current.getWorldPosition(headGlobalPos);
      
      const direction = camPos.sub(headGlobalPos).normalize();
      const yaw = Math.atan2(direction.x, direction.z);
      const pitch = -Math.asin(direction.y);
      
      // Clamp rotation to natural human limits
      const clampedYaw = Math.max(-Math.PI/3, Math.min(Math.PI/3, yaw - Math.PI)); 
      const clampedPitch = Math.max(-0.2, Math.min(0.4, pitch));
      
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, clampedYaw, 0.05);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, clampedPitch, 0.05);
    }

    // 3. Context-Aware Gestures
    if (armRef.current) {
      if (currentStepIndex === 0) {
        // Pointing at Sample Receiving
        armRef.current.rotation.z = -Math.PI/4 + Math.sin(t * 3) * 0.02;
        armRef.current.rotation.y = -Math.PI/4;
      } else {
        // Relaxed or subtle coaching gesture
        armRef.current.rotation.z = -Math.PI/8 + Math.sin(t * 1.2) * 0.03;
        armRef.current.rotation.y = 0;
      }
    }
  });

  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      {/* --- SEMI-REALISTIC ANALYST AVATAR --- */}
      <group ref={bodyRef} position={[0, 0, 0]}>
        {/* Legs - Dark Navy Professional Pants */}
        <mesh position={[-0.12, 0.45, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.7, 4, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        <mesh position={[0.12, 0.45, 0]} castShadow>
          <capsuleGeometry args={[0.08, 0.7, 4, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        
        {/* Lab Shoes */}
        <mesh position={[-0.12, 0.06, 0.06]}><boxGeometry args={[0.09, 0.06, 0.2]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <mesh position={[0.12, 0.06, 0.06]}><boxGeometry args={[0.09, 0.06, 0.2]} /><meshStandardMaterial color="#1e293b" /></mesh>

        {/* Torso - Structured Lab Coat */}
        <group position={[0, 1.25, 0]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.2, 0.7, 4, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          {/* Collar Detail */}
          <mesh position={[0, 0.35, 0.05]} rotation={[0.4, 0, 0]}>
            <boxGeometry args={[0.25, 0.1, 0.1]} />
            <meshStandardMaterial color="#f1f5f9" />
          </mesh>
          {/* Blue ID Card */}
          <mesh position={[0.12, 0.2, 0.18]} rotation={[0, 0, 0.1]}>
            <planeGeometry args={[0.06, 0.08]} />
            <meshStandardMaterial color="#3b82f6" />
          </mesh>
        </group>
        
        {/* Right Arm (Gesture Arm) */}
        <group ref={armRef} position={[-0.25, 1.5, 0]}>
          <mesh position={[0, -0.25, 0.05]} rotation={[Math.PI/12, 0, 0]}>
            <capsuleGeometry args={[0.06, 0.45, 4, 12]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          {/* Blue Nitrile Glove */}
          <group position={[0, -0.5, 0.1]}>
            <mesh><sphereGeometry args={[0.05, 16, 16]} /><meshStandardMaterial color="#3b82f6" /></mesh>
            <mesh position={[0, -0.04, 0.04]} rotation={[0.5, 0, 0]}><capsuleGeometry args={[0.01, 0.04]} /><meshStandardMaterial color="#3b82f6" /></mesh>
          </group>
        </group>

        {/* Left Arm (Side) */}
        <group position={[0.25, 1.5, 0]}>
          <mesh position={[0, -0.3, 0]}>
            <capsuleGeometry args={[0.06, 0.5, 4, 12]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, -0.55, 0]}><sphereGeometry args={[0.05, 16, 16]} /><meshStandardMaterial color="#3b82f6" /></mesh>
        </group>

        {/* Head & Neck */}
        <group ref={headRef} position={[0, 1.7, 0]}>
          <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.045, 0.05, 0.1]} /><meshStandardMaterial color="#fecaca" /></mesh>
          {/* Realistic-ish Head Shape */}
          <mesh castShadow>
            <sphereGeometry args={[0.13, 32, 32]} />
            <meshStandardMaterial color="#fecaca" roughness={0.5} />
          </mesh>
          {/* Hair Cap / Cover */}
          <mesh position={[0, 0.06, 0]}>
            <sphereGeometry args={[0.135, 32, 16, 0, Math.PI * 2, 0, Math.PI / 1.7]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          {/* Professional Goggles */}
          <group position={[0, 0.03, 0.11]}>
            <mesh><boxGeometry args={[0.2, 0.05, 0.02]} /><meshPhysicalMaterial color="white" transparent opacity={0.3} transmission={1} roughness={0} /></mesh>
            <mesh position={[0, 0, -0.01]}><boxGeometry args={[0.21, 0.06, 0.01]} /><meshStandardMaterial color="#94a3b8" metalness={0.5} /></mesh>
          </group>
          {/* Eyes (Simple but expressive) */}
          <mesh position={[-0.04, 0.03, 0.12]}><sphereGeometry args={[0.008]} /><meshBasicMaterial color="#0f172a" /></mesh>
          <mesh position={[0.04, 0.03, 0.12]}><sphereGeometry args={[0.008]} /><meshBasicMaterial color="#0f172a" /></mesh>
          {/* Surgical Mask (Standard GMP) */}
          <mesh position={[0, -0.06, 0.1]}>
            <RoundedBox args={[0.14, 0.08, 0.03]} radius={0.01}><meshStandardMaterial color="#e0f2fe" /></RoundedBox>
          </mesh>
        </group>
      </group>

      {/* --- INSTRUCTION BUBBLE (Glassmorphism) --- */}
      {/* --- INSTRUCTION BUBBLE (Small tidy speech bubble) --- */}
      <Billboard position={[0, 2.05, 0]} follow={true}>
        <group>
          <RoundedBox args={[0.9, 0.22, 0.02]} radius={0.02}>
            <meshStandardMaterial 
              color="#0f172a" 
              transparent 
              opacity={0.8} 
              metalness={0.1} 
              roughness={0.2} 
            />
          </RoundedBox>
          <Text 
            position={[0, 0, 0.03]} 
            fontSize={0.035} 
            color="white" 
            maxWidth={0.8} 
            textAlign="center"
            fontWeight="bold"
          >
            {supervisorText}
          </Text>
          {/* Pointer */}
          <mesh position={[0, -0.13, 0]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.03, 0.06, 3]} />
            <meshStandardMaterial color="#0f172a" transparent opacity={0.8} />
          </mesh>
        </group>
      </Billboard>

      <Text position={[0, 1.95, 0]} fontSize={0.04} color="#94a3b8" fontWeight="bold">QC SUPERVISOR</Text>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.3, 0.32, 32]} /><meshBasicMaterial color="#94a3b8" transparent opacity={0.4} />
      </mesh>
    </group>
  );
};
