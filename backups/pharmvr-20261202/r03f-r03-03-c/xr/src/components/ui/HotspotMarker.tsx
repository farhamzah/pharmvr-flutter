import React, { useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Interactive } from '@react-three/xr';
import { Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../../stores/useAppStore';

interface HotspotMarkerProps {
  id: string;
  position: [number, number, number];
  title: string;
  description?: string;
}

export default function HotspotMarker({ id, position, title, description }: HotspotMarkerProps) {
  const [hovered, setHovered] = useState(false);
  const setActiveHotspot = useAppStore((state) => state.setActiveHotspot);
  const activeHotspot = useAppStore((state) => state.activeHotspot);
  
  const isActive = activeHotspot === id;
  const markerRef = React.useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (markerRef.current && !isActive) {
      // Floating animation when not active
      markerRef.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2) * 0.05;
    }
  });

  const handleSelect = () => {
    setActiveHotspot(isActive ? null : id); // Toggle active state
  };

  return (
    <group position={position}>
      {/* Floating Marker (?) */}
      {!isActive && (
        <Interactive
          onSelect={handleSelect}
          onHover={() => setHovered(true)}
          onBlur={() => setHovered(false)}
        >
          <Billboard follow={true} lockX={false} lockY={false} lockZ={false}>
            <group 
              ref={markerRef}
              onClick={handleSelect}
              onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
              userData={{ interactive: true, onClick: handleSelect }}
            >
              <mesh>
                <circleGeometry args={[0.15, 32]} />
                <meshStandardMaterial 
                  color={hovered ? "#38bdf8" : "#0284c7"} 
                  transparent 
                  opacity={0.8} 
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh position={[0, 0, -0.01]}>
                <circleGeometry args={[0.17, 32]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
              </mesh>
              <Text position={[0, 0, 0.01]} fontSize={0.15} color="white" fontWeight="bold" anchorX="center" anchorY="middle">
                ?
              </Text>
            </group>
          </Billboard>
        </Interactive>
      )}

      {/* Expanded Info Panel */}
      {isActive && (
        <Billboard follow={true}>
          <group position={[0, 0.5, 0]}>
            {/* Panel Background */}
            <mesh>
              <planeGeometry args={[1.5, 0.8]} />
              <meshStandardMaterial color="#0f172a" transparent opacity={0.9} />
            </mesh>
            <mesh position={[0, 0, -0.01]}>
              <planeGeometry args={[1.54, 0.84]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
            
            {/* Title */}
            <Text position={[0, 0.25, 0.01]} fontSize={0.12} color="#38bdf8" fontWeight="bold">
              {title}
            </Text>
            
            {/* Description */}
            <Text position={[0, 0, 0.01]} fontSize={0.06} color="#e2e8f0" maxWidth={1.3} textAlign="center">
              {description || "Informasi detail mengenai area ini."}
            </Text>

            {/* Close Button */}
            <Interactive onSelect={handleSelect}>
              <group 
                position={[0, -0.25, 0.02]} 
                onClick={handleSelect}
                onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                onPointerOut={() => { document.body.style.cursor = 'default'; }}
                userData={{ interactive: true, onClick: handleSelect }}
              >
                <mesh>
                  <planeGeometry args={[0.5, 0.15]} />
                  <meshStandardMaterial color="#ef4444" />
                </mesh>
                <Text position={[0, 0, 0.01]} fontSize={0.07} color="white" fontWeight="bold">
                  TUTUP
                </Text>
              </group>
            </Interactive>
          </group>
        </Billboard>
      )}
    </group>
  );
}
