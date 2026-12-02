import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Text, RoundedBox } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import * as THREE from 'three';

interface DocumentShowcaseProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  subtitle: string;
  color?: string;
}

export default function GmpDocumentShowcase({ 
  position, 
  rotation = [0, 0, 0], 
  title, 
  subtitle,
  color = "#ffffff"
}: DocumentShowcaseProps) {
  const [hovered, setHovered] = useState(false);
  const docRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (docRef.current) {
      // Gentle floating animation
      docRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8) * 0.05;
    }
  });

  return (
    <group position={position} rotation={rotation} ref={docRef}>
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.2}>
        <Interactive 
          onHover={() => setHovered(true)} 
          onBlur={() => setHovered(false)}
          onSelect={() => console.log(`Inspecting ${title}`)}
        >
          <group 
            onPointerOver={() => setHovered(true)} 
            onPointerOut={() => setHovered(false)}
          >
            {/* Paper Base */}
            <RoundedBox args={[0.4, 0.6, 0.02]} radius={0.01} smoothness={4} castShadow>
              <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
            </RoundedBox>

            {/* Header Stripe */}
            <mesh position={[0, 0.22, 0.012]}>
              <planeGeometry args={[0.35, 0.08]} />
              <meshStandardMaterial color="#0369a1" />
            </mesh>

            {/* Dummy Text Lines */}
            {[0.1, 0, -0.1, -0.2].map((y, i) => (
              <mesh key={i} position={[0, y, 0.012]}>
                <planeGeometry args={[0.3, 0.02]} />
                <meshStandardMaterial color="#e2e8f0" />
              </mesh>
            ))}

            {/* Highlight when hovered */}
            {hovered && (
              <mesh position={[0, 0, -0.01]}>
                <planeGeometry args={[0.45, 0.65]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.2} />
              </mesh>
            )}
          </group>
        </Interactive>
      </Float>

      {/* Label Text */}
      <group position={[0, -0.45, 0]}>
        <Text fontSize={0.07} color="white" fontWeight="bold" anchorY="top">
          {title}
        </Text>
        <Text position={[0, -0.08, 0]} fontSize={0.03} color="#94a3b8" anchorY="top">
          {subtitle}
        </Text>
      </group>

      {/* Interaction Hint */}
      {hovered && (
        <Text position={[0, 0.4, 0]} fontSize={0.03} color="#38bdf8" fontWeight="bold">
          DEKATKAN UNTUK INSPEKSI
        </Text>
      )}
    </group>
  );
}
