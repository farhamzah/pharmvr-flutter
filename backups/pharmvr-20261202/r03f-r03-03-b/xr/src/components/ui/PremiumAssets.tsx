import React from 'react';
import { Text, Box, Cylinder, Billboard, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Premium Architectural Assets for PharmVR
 * Standardized components for cleanroom environments
 */

const SHARED_COLORS = {
  stainless: '#94a3b8',
  stainlessHigh: '#f1f5f9',
  successGreen: '#22c55e',
  blueInfo: '#0ea5e9',
};

export const PremiumLabel: React.FC<{ 
  position: [number, number, number], 
  text: string, 
  subText?: string, 
  width?: number 
}> = ({ position, text, subText, width = 1 }) => (
  <group position={position}>
    <Billboard>
      <mesh>
        <planeGeometry args={[width, 0.4]} />
        <meshStandardMaterial color="#0ea5e9" emissive="#0ea5e9" emissiveIntensity={0.5} transparent opacity={0.9} />
      </mesh>
      <Text position={[0, 0.05, 0.01]} fontSize={0.08} color="white" fontWeight="bold">
        {text}
      </Text>
      {subText && (
        <Text position={[0, -0.08, 0.01]} fontSize={0.04} color="#e2e8f0">
          {subText}
        </Text>
      )}
    </Billboard>
  </group>
);

export const PremiumDoor: React.FC<{ 
  position: [number, number, number], 
  rotation?: [number, number, number], 
  label: string,
  subLabel?: string
}> = ({ position, rotation = [0, 0, 0], label, subLabel }) => (
  <group position={position} rotation={rotation}>
     {/* Outer Frame (Wall Recess) */}
     <mesh position={[0, 1.2, 0]} castShadow>
        <boxGeometry args={[2.5, 2.6, 0.15]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.4} />
     </mesh>
     
     {/* Door Leaf (The actual door) */}
     <group position={[0, 1.2, 0.06]}>
        <mesh castShadow>
           <boxGeometry args={[2.3, 2.5, 0.06]} />
           <meshStandardMaterial color={SHARED_COLORS.stainless} metalness={0.9} roughness={0.15} />
        </mesh>
        
        {/* Large Viewing Window (Cleanroom Standard) */}
        <mesh position={[0, 0.3, 0.031]} renderOrder={5}>
           <planeGeometry args={[1.0, 1.4]} />
           <meshPhysicalMaterial 
             color="#e2e8f0" 
             transparent 
             opacity={0.3} 
             transmission={0.9} 
             thickness={0.05} 
             roughness={0}
             depthWrite={false}
           />
        </mesh>
        {/* Window Gasket/Frame */}
        <mesh position={[0, 0.3, 0.032]}>
           <boxGeometry args={[1.05, 1.45, 0.005]} />
           <meshStandardMaterial color="#475569" metalness={1} />
        </mesh>

        {/* Kick Plate (Stainless Steel) */}
        <mesh position={[0, -1.0, 0.031]}>
           <planeGeometry args={[2.2, 0.4]} />
           <meshStandardMaterial color="#94a3b8" metalness={1} roughness={0.05} />
        </mesh>

        {/* Industrial Vertical Pull Handle */}
        <group position={[0.95, 0, 0.04]}>
           <mesh rotation={[0, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.6]} /><meshStandardMaterial color="#334155" metalness={1} /></mesh>
           <mesh position={[0, 0.28, -0.04]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 0.08]} /><meshStandardMaterial color="#334155" /></mesh>
           <mesh position={[0, -0.28, -0.04]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 0.08]} /><meshStandardMaterial color="#334155" /></mesh>
        </group>
     </group>

     {/* Electronic Status Indicator (LED) */}
     <mesh position={[1.4, 1.8, 0.1]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color={SHARED_COLORS.successGreen} emissive={SHARED_COLORS.successGreen} emissiveIntensity={2} />
     </mesh>

     {/* Identification Signage Above Door */}
     <group position={[0, 2.8, 0.1]}>
        <mesh><planeGeometry args={[2.2, 0.4]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
        <Text position={[0, 0.05, 0.01]} fontSize={0.12} color="white" fontWeight="bold">{label}</Text>
        {subLabel && (
          <Text position={[0, -0.08, 0.01]} fontSize={0.06} color="#94a3b8">{subLabel}</Text>
        )}
     </group>
  </group>
);
