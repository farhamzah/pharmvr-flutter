import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface PharmaCartonProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  isOpen?: boolean;
  isReject?: boolean;
  isFinished?: boolean;
  isEmpty?: boolean;
  label?: string;
  onClick?: () => void;
}

export const PharmaCarton: React.FC<PharmaCartonProps> = ({ 
  position = [0, 0, 0], 
  rotation = [0, 0, 0],
  isOpen = false,
  isReject = false,
  isFinished = false,
  isEmpty = false,
  label = "TAB-500",
  onClick
}) => {
  // Real-world scale: 12cm x 6cm x 4cm -> 0.12, 0.06, 0.04 in Three.js
  const size: [number, number, number] = [0.12, 0.06, 0.04];
  
  return (
    <group position={position} rotation={rotation} onClick={onClick}>
      {/* Main Box Body (Premium Matte Finish) */}
      <RoundedBox args={size} radius={0.005} smoothness={4} castShadow>
        <meshStandardMaterial 
          color={isReject ? "#fee2e2" : "#ffffff"} 
          roughness={0.15} 
          metalness={0.02}
        />
      </RoundedBox>

      {/* Corporate Branding Stripe */}
      <mesh position={[0, size[1]/2 - 0.012, size[2]/2 + 0.001]}>
        <planeGeometry args={[0.11, 0.02]} />
        <meshStandardMaterial color="#1e40af" />
      </mesh>

      {/* Labeling & Regulatory Data */}
      <group position={[0, 0, size[2]/2 + 0.002]}>
        <Text
          position={[0, 0.01, 0]}
          fontSize={0.014}
          color="#1e3a8a"
          fontWeight="bold"
        >
          {label}
        </Text>
        <Text
          position={[-0.035, -0.012, 0]}
          fontSize={0.007}
          color="#475569"
          fontWeight="bold"
          anchorX="left"
        >
          {`BN  : B24-X12\nMFG : 05/2026\nEXP : 05/2028`}
        </Text>
      </group>

      {/* Tamper-Evident Seal / Hologram */}
      {isFinished && (
        <mesh position={[size[0]/2 - 0.02, 0, size[2]/2 + 0.002]}>
          <circleGeometry args={[0.008, 16]} />
          <meshStandardMaterial color="#22c55e" metalness={1} roughness={0} emissive="#22c55e" emissiveIntensity={0.5} />
          <Text position={[0, 0, 0.001]} fontSize={0.006} color="white" fontWeight="bold">PASS</Text>
        </mesh>
      )}

      {/* Flap Detail (Visualizing isOpen) */}
      {isOpen && (
        <group position={[size[0]/2, 0, 0]} rotation={[0, 0.5, 0]}>
           <mesh position={[0.01, 0, 0]}>
             <boxGeometry args={[0.02, 0.058, 0.002]} />
             <meshStandardMaterial color="#f1f5f9" />
           </mesh>
           {/* Leaflet Peek */}
           <mesh position={[0, 0, 0]}>
             <boxGeometry args={[0.01, 0.05, 0.01]} />
             <meshStandardMaterial color="#ffffff" />
           </mesh>
        </group>
      )}

      {/* Reject Marking */}
      {isReject && (
        <mesh position={[0, size[1]/2 + 0.001, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[0.04, 0.04]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.8} />
          <Text position={[0, 0, 0.001]} fontSize={0.02} color="white" fontWeight="bold">X</Text>
        </mesh>
      )}
    </group>
  );
};

export const BlisterStrip: React.FC<{ position?: [number, number, number], rotation?: [number, number, number] }> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0]
}) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Silver Base Strip */}
      <mesh castShadow>
        <boxGeometry args={[0.08, 0.002, 0.04]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
      </mesh>
      
      {/* 10 Tablets (2 rows of 5) */}
      {[-2, -1, 0, 1, 2].map(x => [-1, 1].map(z => (
        <mesh key={`${x}-${z}`} position={[x * 0.014, 0.004, z * 0.01]}>
          <cylinderGeometry args={[0.005, 0.005, 0.006, 16]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      )))}
    </group>
  );
};
