import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Billboard, RoundedBox, Text } from '@react-three/drei';
import { useAppStore } from '../../stores/useAppStore';
import { TrackingEvents } from '../../core/events/trackingService';

interface KnowledgeHotspotProps {
  id: string;
  sceneId: string;
  position: [number, number, number];
  title: string;
  shortDescription?: string;
  description: string;
  cpobRelevance: string;
  riskIfIgnored: string;
  category?: string;
  onOpen?: (payload: {
    id: string;
    title: string;
    category?: string;
    sceneId: string;
  }) => void;
  color?: string;
  labelsEnabled?: boolean;
  scale?: number;
  hitAreaSize?: number;
}

const KnowledgeHotspot: React.FC<KnowledgeHotspotProps> = ({
  id,
  sceneId,
  position,
  title,
  shortDescription,
  description,
  cpobRelevance,
  riskIfIgnored,
  category,
  onOpen,
  color = '#7dd3fc',
  labelsEnabled = true,
  scale = 1,
  hitAreaSize = 0.44,
}) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [open, setOpen] = useState(false);
  const { setActiveHotspot, addVisitedMarker, visitedMarkers } = useAppStore();
  const isVisited = visitedMarkers.includes(id);

  useFrame(({ clock }) => {
    if (!ringRef.current || open) return;
    const s = 1 + Math.sin(clock.elapsedTime * 3) * 0.12;
    ringRef.current.scale.set(s, s, s);
  });

  const handleClick = (event?: ThreeEvent<MouseEvent>) => {
    event?.stopPropagation();
    setActiveHotspot(id);
    addVisitedMarker(id);
    setOpen(true);
    onOpen?.({ id, title, category, sceneId });
    TrackingEvents.hotspotOpened(sceneId, id);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <group position={position} scale={scale}>
      <Billboard>
        <mesh
          onClick={handleClick}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            setHovered(false);
            document.body.style.cursor = 'default';
          }}
        >
          <planeGeometry args={[hitAreaSize, hitAreaSize]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </Billboard>
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={handleClick}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(event) => {
          event.stopPropagation();
          setHovered(false);
          document.body.style.cursor = 'default';
        }}
      >
        <ringGeometry args={[0.08, 0.105, 28]} />
        <meshBasicMaterial
          color={isVisited ? '#22c55e' : color}
          transparent
          opacity={hovered ? 0.85 : 0.52}
        />
      </mesh>

      <mesh position={[0, 0.11, 0]} onClick={handleClick}>
        <sphereGeometry args={[0.04, 14, 14]} />
        <meshStandardMaterial
          color={isVisited ? '#22c55e' : color}
          emissive={isVisited ? '#22c55e' : color}
          emissiveIntensity={hovered ? 0.9 : 0.35}
        />
      </mesh>

      {labelsEnabled && (hovered || open) && (
        <Billboard position={[0, 0.28, 0]}>
          <Text fontSize={0.036} color={hovered ? '#ffffff' : '#dbeafe'} fontWeight="bold" maxWidth={1.1} textAlign="center">
            {title}
          </Text>
          {isVisited && (
            <Text position={[0, -0.055, 0]} fontSize={0.026} color="#86efac">
              Sudah dibaca
            </Text>
          )}
        </Billboard>
      )}

      {open && (
        <Billboard position={[0, 0.78, 0]}>
          <group>
            <RoundedBox args={[1.55, 1.0, 0.045]} radius={0.035}>
              <meshStandardMaterial color="#0f172a" roughness={0.48} transparent opacity={0.88} />
            </RoundedBox>
            <mesh position={[0, 0.44, 0.031]}>
              <planeGeometry args={[1.55, 0.105]} />
              <meshBasicMaterial color="#0ea5e9" />
            </mesh>
            <Text position={[0, 0.44, 0.04]} fontSize={0.044} color="#ffffff" fontWeight="bold" maxWidth={1.42} textAlign="center">
              {title.toUpperCase()}
            </Text>
            {category && (
              <Text position={[0, 0.32, 0.04]} fontSize={0.026} color="#93c5fd" maxWidth={1.42} textAlign="center">
                {category}
              </Text>
            )}
            <Text position={[-0.68, 0.22, 0.04]} fontSize={0.032} color="#e2e8f0" anchorX="left" anchorY="top" maxWidth={1.36} lineHeight={1.15}>
              {shortDescription || description}
            </Text>
            <Text position={[-0.68, -0.02, 0.04]} fontSize={0.027} color="#bfdbfe" anchorX="left" anchorY="top" maxWidth={1.36} lineHeight={1.1}>
              {`CPOB/GMP: ${cpobRelevance}`}
            </Text>
            <Text position={[-0.68, -0.24, 0.04]} fontSize={0.026} color="#facc15" anchorX="left" anchorY="top" maxWidth={1.36} lineHeight={1.1}>
              {`Risiko: ${riskIfIgnored}`}
            </Text>
            <group position={[0, -0.4, 0.05]} onClick={handleClose}>
              <RoundedBox args={[0.7, 0.13, 0.03]} radius={0.02}>
                <meshStandardMaterial color="#16a34a" roughness={0.4} />
              </RoundedBox>
              <Text position={[0, 0, 0.03]} fontSize={0.032} color="#ffffff" fontWeight="bold">
                SAYA MENGERTI
              </Text>
            </group>
          </group>
        </Billboard>
      )}

      <pointLight
        position={[0, 0.11, 0]}
        intensity={hovered ? 0.18 : 0.06}
        distance={1.2}
        color={color}
      />
    </group>
  );
};

export default KnowledgeHotspot;
