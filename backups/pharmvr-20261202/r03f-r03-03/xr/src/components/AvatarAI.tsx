import React from 'react';
import { Billboard, Text, Float } from '@react-three/drei';

export default function AvatarAI({ position, name }: { position: [number, number, number], name: string }) {
  return (
    <group position={position}>
      {/* Avatar Capsule Premium */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <mesh castShadow>
          <capsuleGeometry args={[0.3, 1, 4, 16]} />
          <meshStandardMaterial 
            color="#ffffff" 
            emissive="#3b82f6" 
            emissiveIntensity={0.5} 
            roughness={0.1}
            metalness={0.8}
          />
        </mesh>
      </Float>
      
      {/* Label Nama Float di Atas */}
      <Billboard follow={true}>
        <Text 
          position={[0, 1.8, 0]} 
          fontSize={0.3} 
          color="#2563eb" 
          fontWeight="bold"
          anchorY="bottom"
          outlineWidth={0.02}
          outlineColor="white"
        >
          Halo, {name}!
        </Text>
      </Billboard>
    </group>
  );
}
