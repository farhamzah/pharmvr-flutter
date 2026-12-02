import React, { useRef, useState } from 'react';
import { Text, Billboard, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Interactive } from '@react-three/xr';
import { PHARMA_COLORS } from '../materials/pharmaMaterials';
import * as THREE from 'three';

export type KnowledgeHotspotProps = {
  id: string;
  title: string;
  description: string;
  cpobAspect?: string;
  position: [number, number, number];
  onOpen?: (id: string) => void;
};

export const KnowledgeHotspot: React.FC<KnowledgeHotspotProps> = ({
  id, title, description, cpobAspect, position, onOpen
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (ringRef.current && !isOpen) {
      const s = 1 + Math.sin(clock.elapsedTime * 4) * 0.15;
      ringRef.current.scale.set(s, s, s);
    }
  });

  const handleOpen = () => {
    if (!isOpen) {
      console.log(`HOTSPOT_OPENED: { id: "${id}", sceneId: "lobby", timestamp: "${new Date().toISOString()}" }`);
      setIsOpen(true);
      if (onOpen) onOpen(id);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <group position={position}>
      {!isOpen ? (
        <Interactive onSelect={handleOpen}>
          <group 
            onClick={handleOpen}
            onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
          >
            {/* Pulsing ring */}
            <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
              <ringGeometry args={[0.1, 0.15, 32]} />
              <meshBasicMaterial color={PHARMA_COLORS.signageCyan} transparent opacity={hovered ? 0.8 : 0.4} />
            </mesh>
            
            {/* Center dot */}
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.08, 32]} />
              <meshBasicMaterial color={PHARMA_COLORS.signageBlue} />
            </mesh>
            
            {/* Floating 'i' */}
            <Billboard position={[0, 0.25, 0]}>
              <Text fontSize={0.15} color={hovered ? '#ffffff' : PHARMA_COLORS.signageCyan} fontWeight="bold">
                i
              </Text>
            </Billboard>

            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.4, 16]} />
              <meshBasicMaterial visible={false} />
            </mesh>
          </group>
        </Interactive>
      ) : (
        <Billboard position={[0, 0.7, 0]}>
          <group>
            {/* Panel Background */}
            <RoundedBox args={[1.6, 1.0, 0.04]} radius={0.03}>
              <meshStandardMaterial color={PHARMA_COLORS.panelDark} roughness={0.4} />
            </RoundedBox>

            {/* Title */}
            <Text position={[0, 0.4, 0.021]} fontSize={0.08} color={PHARMA_COLORS.signageCyan} fontWeight="bold">
              {title.toUpperCase()}
            </Text>
            
            {/* Divider */}
            <mesh position={[0, 0.32, 0.021]}><planeGeometry args={[1.4, 0.005]} /><meshBasicMaterial color={PHARMA_COLORS.accentStrip} /></mesh>

            {/* Description */}
            <Text position={[-0.7, 0.25, 0.021]} fontSize={0.06} color="#ffffff" maxWidth={1.4} anchorX="left" anchorY="top" lineHeight={1.5}>
              {description}
            </Text>

            {/* CPOB Aspect / Risk */}
            {cpobAspect && (
              <Text position={[-0.7, -0.05, 0.021]} fontSize={0.05} color={PHARMA_COLORS.warningYellow} maxWidth={1.4} anchorX="left" anchorY="top" lineHeight={1.4}>
                {`Relevansi / Risiko CPOB:\n${cpobAspect}`}
              </Text>
            )}

            {/* Close Button */}
            <Interactive onSelect={handleClose}>
              <group position={[0, -0.35, 0.021]} onClick={handleClose}>
                <RoundedBox args={[0.6, 0.15, 0.02]} radius={0.02}>
                  <meshStandardMaterial color={PHARMA_COLORS.signageGreen} />
                </RoundedBox>
                <Text position={[0, 0, 0.015]} fontSize={0.06} color="#ffffff" anchorX="center" anchorY="middle" fontWeight="bold">
                  SAYA MENGERTI
                </Text>
              </group>
            </Interactive>
          </group>
        </Billboard>
      )}
    </group>
  );
};

export default KnowledgeHotspot;
