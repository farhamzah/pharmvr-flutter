import React, { useState } from 'react';
import { Interactive } from '@react-three/xr';
import { Text, Html } from '@react-three/drei';
import * as THREE from 'three';

interface FloorDotProps {
  position: [number, number, number];
  label: string;
  onClick?: () => void;
}

export default function FloorDot({ position, label, onClick }: FloorDotProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <Interactive
      onSelect={onClick}
      onHover={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <group position={position}>
        {/* Outer Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
          <ringGeometry args={[0.18, 0.2, 32]} />
          <meshBasicMaterial color={hovered ? "#00d4ff" : "#0369a1"} transparent opacity={0.6} />
        </mesh>
        
        {/* Inner Circle */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <circleGeometry args={[0.15, 32]} />
          <meshBasicMaterial color={hovered ? "#00d4ff" : "#0369a1"} transparent opacity={hovered ? 0.4 : 0.15} />
        </mesh>

        {/* Info Icon */}
        <Text
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.003, 0]}
          fontSize={0.12}
          color={hovered ? "#ffffff" : "#0369a1"}
          fontWeight="bold"
        >
          ℹ
        </Text>

        {/* Label Tooltip */}
        {hovered && (
          <group position={[0, 0.5, 0]}>
            {/* Background plane */}
            <mesh>
              <planeGeometry args={[label.length * 0.065 + 0.1, 0.14]} />
              <meshBasicMaterial color="#0369a1" transparent opacity={0.85} />
            </mesh>
            <Text
              position={[0, 0, 0.001]}
              fontSize={0.08}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
            >
              {label}
            </Text>
          </group>
        )}
      </group>
    </Interactive>
  );
}
