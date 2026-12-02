import React, { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Interactive } from '@react-three/xr';
import * as THREE from 'three';
import { useAppStore } from '../../stores/useAppStore';

interface TeleportMarkerProps {
  position: [number, number, number];
  areaId?: string;
  onTeleport?: (position: [number, number, number]) => void;
}

export default function TeleportMarker({ position, areaId, onTeleport }: TeleportMarkerProps) {
  const [hovered, setHovered] = useState(false);
  const setCurrentArea = useAppStore((state) => state.setCurrentArea);
  const setTeleportTarget = useAppStore((state) => state.setTeleportTarget);
  const visitedMarkers = useAppStore((state) => state.visitedMarkers);
  const addVisitedMarker = useAppStore((state) => state.addVisitedMarker);
  
  const markerId = `${position[0]},${position[1]},${position[2]}`;
  const isVisited = visitedMarkers.includes(markerId);
  
  const ringRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    
    if (ringRef.current) {
      ringRef.current.rotation.z = time * 0.3;
      const s = (hovered ? 1.15 : 1) + Math.sin(time * 2) * 0.03;
      ringRef.current.scale.set(s, s, s);
    }
    
    if (glowRef.current) {
      const s = (hovered ? 1.2 : 1) + Math.sin(time * 3) * 0.05;
      glowRef.current.scale.set(s, s, 1);
      const mat = glowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (hovered ? 0.6 : 0.3) + Math.sin(time * 2) * 0.05;
    }
  });

  const handleSelect = () => {
    addVisitedMarker(markerId);
    if (areaId) setCurrentArea(areaId as any);
    if (onTeleport) onTeleport(position);
    else setTeleportTarget(position);
  };

  return (
    <Interactive
      onSelect={handleSelect}
      onHover={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <group position={position}>
        {/* INVISIBLE INTERACTION HITBOX */}
        <mesh 
          onClick={(e) => { e.stopPropagation(); handleSelect(); }}
          onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
        >
          <cylinderGeometry args={[0.7, 0.7, 0.15, 16]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>

        {/* 1. OUTER GLASS RING (CYBER-TECH STYLE) */}
        <mesh ref={ringRef} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.35, 0.4, 64, 1, 0, Math.PI * 1.5]} />
          <meshBasicMaterial 
            color={hovered ? "#34d399" : (isVisited ? "#1e40af" : "#38bdf8")} 
            transparent 
            opacity={isVisited ? 0.4 : 0.8} 
            side={THREE.DoubleSide} 
          />
        </mesh>

        {/* 2. SECOND RING (OFFSET ROTATION) */}
        <mesh 
            position={[0, 0.012, 0]} 
            rotation={[-Math.PI / 2, 0, Math.PI]}
            onUpdate={(self) => { self.rotation.z += 0.5 }}
        >
          <ringGeometry args={[0.3, 0.32, 64, 1, 0, Math.PI * 0.8]} />
          <meshBasicMaterial 
            color={hovered ? "#10b981" : (isVisited ? "#1e3a8a" : "#0ea5e9")} 
            transparent 
            opacity={isVisited ? 0.2 : 0.4} 
            side={THREE.DoubleSide} 
          />
        </mesh>

        {/* 3. SOFT INNER GLOW (DISC) */}
        <mesh ref={glowRef} position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.45, 32]} />
          <meshBasicMaterial 
            color={hovered ? "#10b981" : (isVisited ? "#1e3a8a" : "#0369a1")} 
            transparent 
            opacity={isVisited ? 0.1 : 0.3} 
          />
        </mesh>

        {/* 4. CENTER INDICATOR DOT */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 32]} />
          <meshBasicMaterial color={hovered ? "#ffffff" : "#7dd3fc"} />
        </mesh>

        {/* 5. HOVER BEAM (INDICATOR) */}
        {hovered && (
          <mesh position={[0, 1.0, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 2.0, 8]} />
            <meshBasicMaterial color="#34d399" transparent opacity={0.3} />
          </mesh>
        )}

        {/* 6. SUBTLE FLOOR SHADOW */}
        <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.55, 32]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.15} />
        </mesh>
      </group>
    </Interactive>
  );
}
