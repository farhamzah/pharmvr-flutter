import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Plane, Text, Edges, Cylinder, Torus, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { useAirlockStore } from '../../../stores/useAirlockStore';
import { AIRLOCK_COLORS, AIRLOCK_DIMENSIONS } from '../../../data/airlockConstants';

// --- MATERIALS ---
const airlockMats = {
  wall: new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    roughness: 0.1,
    metalness: 0.05,
    envMapIntensity: 1
  }),
  floor: new THREE.MeshStandardMaterial({
    color: '#E2E8F0',
    roughness: 0.2,
    metalness: 0.1
  }),
  stainless: new THREE.MeshStandardMaterial({
    color: '#D1D5DB',
    metalness: 0.9,
    roughness: 0.1
  }),
  darkStainless: new THREE.MeshStandardMaterial({
    color: '#4B5563',
    metalness: 0.95,
    roughness: 0.05
  }),
  glass: new THREE.MeshStandardMaterial({
    color: '#BAE6FD',
    transparent: true,
    opacity: 0.3,
    roughness: 0,
    metalness: 1
  }),
  ledBlue: new THREE.MeshBasicMaterial({
    color: '#38BDF8',
    transparent: true,
    opacity: 0.8
  }),
  wallBase: new THREE.MeshStandardMaterial({
    color: AIRLOCK_COLORS.blue,
    roughness: 0.3
  }),
  ventGrille: new THREE.MeshStandardMaterial({
    color: '#F3F4F6',
    roughness: 0.5
  }),
  glowBlue: new THREE.MeshBasicMaterial({
    color: '#0EA5E9',
    transparent: true,
    opacity: 0.6,
  })
};

// --- SUB-COMPONENTS ---

function CircularVent({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      {/* Outer ring */}
      <Torus args={[0.3, 0.02, 16, 32]} material={airlockMats.stainless} />
      {/* Inner fins (simulated with cylinders) */}
      {Array.from({ length: 12 }).map((_, i) => (
        <Box
          key={i}
          args={[0.01, 0.5, 0.02]}
          rotation={[0, 0, (i / 12) * Math.PI * 2]}
          material={airlockMats.darkStainless}
        />
      ))}
      {/* Center cap */}
      <Cylinder args={[0.05, 0.05, 0.04, 16]} rotation={[Math.PI / 2, 0, 0]} material={airlockMats.stainless} />
    </group>
  );
}

function SanitizerDispenser({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Recessed Alcove */}
      <Box args={[0.5, 0.8, 0.15]} material={airlockMats.stainless}>
        <Edges color="#9CA3AF" />
      </Box>
      {/* Dispenser Unit */}
      <group position={[0, 0, 0.05]}>
        <Box args={[0.35, 0.6, 0.1]} material={airlockMats.wall}>
          <Edges color="#E5E7EB" />
        </Box>
        {/* Dispenser Window/Logo */}
        <Box args={[0.2, 0.3, 0.01]} position={[0, 0.1, 0.051]} material-color="#111">
          <Text position={[0, 0, 0.01]} fontSize={0.03} color="white">SANITIZE</Text>
          <Text position={[0, -0.08, 0.01]} fontSize={0.08} color="white">✋</Text>
        </Box>
        {/* Dispenser Slot */}
        <Box args={[0.2, 0.05, 0.05]} position={[0, -0.2, 0.03]} material-color="#333" />
      </group>
    </group>
  );
}

function AirlockFloor() {
  const { width, length } = AIRLOCK_DIMENSIONS;
  return (
    <group>
      {/* Floor Surface */}
      <Plane args={[width, length]} rotation={[-Math.PI / 2, 0, 0]} material={airlockMats.floor} receiveShadow />

      {/* Stylized Floor Marking: STAND HERE */}
      <group position={[0, 0.01, 0]}>
        {/* Rounded Rect Border */}
        <Box args={[1.4, 0.001, 1.4]} position={[0, 0, 0]}>
          <Edges color={AIRLOCK_COLORS.blue} />
        </Box>
        <Text
          position={[0, 0.005, 0.5]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.1}
          color={AIRLOCK_COLORS.blue}
          fontWeight="bold"
        >
          STAND HERE
        </Text>
        {/* Stylized Footprints */}
        <group position={[0, 0.005, 0]}>
          <Box args={[0.18, 0.001, 0.35]} position={[-0.2, 0, 0]} rotation={[0, 0, 0]} material-color={AIRLOCK_COLORS.blue} />
          <Box args={[0.18, 0.001, 0.35]} position={[0.2, 0, 0]} rotation={[0, 0, 0]} material-color={AIRLOCK_COLORS.blue} />
        </group>
      </group>

      {/* Large Blue Directional Arrows */}
      <group position={[0, 0.01, -1.2]}>
        <Plane args={[0.3, 0.1]} rotation={[-Math.PI / 2, 0, 0]} material-color={AIRLOCK_COLORS.blue} />
        <Box args={[0.15, 0.001, 0.4]} position={[0, 0, -0.15]} material-color={AIRLOCK_COLORS.blue} />
      </group>
      <group position={[0, 0.01, 1.2]} rotation={[0, Math.PI, 0]}>
        <Plane args={[0.3, 0.1]} rotation={[-Math.PI / 2, 0, 0]} material-color={AIRLOCK_COLORS.blue} />
        <Box args={[0.15, 0.001, 0.4]} position={[0, 0, -0.15]} material-color={AIRLOCK_COLORS.blue} />
      </group>
    </group>
  );
}

function AirlockCeiling() {
  const { width, length, height } = AIRLOCK_DIMENSIONS;
  const ledRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (ledRef.current) {
      const t = clock.getElapsedTime();
      const pulse = 0.6 + Math.sin(t * 1.2) * 0.2;
      ledRef.current.children.forEach((child: any) => {
        if (child.material) child.material.opacity = pulse;
      });
    }
  });

  return (
    <group position={[0, height, 0]}>
      {/* Ceiling Surface */}
      <Plane args={[width, length]} rotation={[Math.PI / 2, 0, 0]} material={airlockMats.wall} />

      {/* Recessed Lighting Glow (Perimeter) */}
      <group ref={ledRef}>
        <Box args={[width - 0.2, 0.05, 0.05]} position={[0, -0.05, (length / 2) - 0.1]} material={airlockMats.ledBlue} />
        <Box args={[width - 0.2, 0.05, 0.05]} position={[0, -0.05, -(length / 2) + 0.1]} material={airlockMats.ledBlue} />
        <Box args={[0.05, 0.05, length - 0.2]} position={[(width / 2) - 0.1, -0.05, 0]} material={airlockMats.ledBlue} />
        <Box args={[0.05, 0.05, length - 0.2]} position={[-(width / 2) + 0.1, -0.05, 0]} material={airlockMats.ledBlue} />
      </group>

      {/* Circular Vents */}
      <CircularVent position={[0, -0.02, 1.0]} />
      <CircularVent position={[0, -0.02, -1.0]} />

      {/* Main Square Light */}
      <Box args={[0.6, 0.02, 0.6]} position={[0, -0.01, 0]} material-color="#FFFFFF" />
      <pointLight position={[0, -0.2, 0]} intensity={1.2} distance={10} color="#FFFFFF" />
    </group>
  );
}

function AirlockWalls() {
  const { width, length, height } = AIRLOCK_DIMENSIONS;
  const xPos = width / 2;
  const zPos = length / 2;

  return (
    <group>
      {/* Side Walls */}
      <group position={[-xPos, height / 2, 0]}>
        <Box args={[0.1, height, length]} material={airlockMats.wall} />
        {/* Blue Base Trim (Curved Coving look) */}
        <Box args={[0.12, 0.2, length]} position={[0, -height / 2 + 0.1, 0]} material={airlockMats.wallBase} />
        {/* Handrail */}
        <Cylinder args={[0.025, 0.025, length - 0.6]} position={[0.08, -height / 2 + 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={airlockMats.stainless} />
      </group>

      <group position={[xPos, height / 2, 0]}>
        <Box args={[0.1, height, length]} material={airlockMats.wall} />
        <Box args={[0.12, 0.2, length]} position={[0, -height / 2 + 0.1, 0]} material={airlockMats.wallBase} />
        <Cylinder args={[0.025, 0.025, length - 0.6]} position={[-0.08, -height / 2 + 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={airlockMats.stainless} />

        {/* Sanitizer Dispenser on Right Wall */}
        <SanitizerDispenser position={[-0.06, 0.1, 0]} rotation={[0, -Math.PI / 2, 0]} />
      </group>

      {/* Front & Back Walls with Doors */}
      <group position={[0, height / 2, -zPos]}>
        <Box args={[width, height, 0.1]} material={airlockMats.wall} />
        <Box args={[width, 0.2, 0.12]} position={[0, -height / 2 + 0.1, 0]} material={airlockMats.wallBase} />
      </group>

      <group position={[0, height / 2, zPos]}>
        <Box args={[width, height, 0.1]} material={airlockMats.wall} />
        <Box args={[width, 0.2, 0.12]} position={[0, -height / 2 + 0.1, 0]} material={airlockMats.wallBase} />
      </group>

      {/* Wall Decals: PERSONNEL AIR LOCK */}
      <group position={[xPos - 0.06, 2.2, 1.0]} rotation={[0, -Math.PI / 2, 0]}>
        <Text fontSize={0.15} color={AIRLOCK_COLORS.blue} fontWeight="bold" anchorX="center">PERSONNEL</Text>
        <Text fontSize={0.15} color={AIRLOCK_COLORS.blue} fontWeight="bold" position={[0, -0.18, 0]} anchorX="center">AIR LOCK</Text>
        <Text fontSize={0.08} color={AIRLOCK_COLORS.blue} position={[0, -0.38, 0]} anchorX="center">CONTROLLED ACCESS</Text>

        <group position={[0, -0.6, 0]}>
          <Box args={[0.1, 0.1, 0.01]} position={[-0.2, 0, 0]} material-color={AIRLOCK_COLORS.red} />
          <Box args={[0.1, 0.1, 0.01]} position={[0, 0, 0]} material-color={AIRLOCK_COLORS.blue} />
          <Box args={[0.1, 0.1, 0.01]} position={[0.2, 0, 0]} material-color={AIRLOCK_COLORS.blue} />
        </group>
      </group>
    </group>
  );
}

function SlidingDoor({ position, rotation, isOpen, label, side }: { position: [number, number, number], rotation?: [number, number, number], isOpen: boolean, label: string, side: 'in' | 'out' }) {
  const leftPanelRef = useRef<THREE.Group>(null);
  const rightPanelRef = useRef<THREE.Group>(null);
  const { phase } = useAirlockStore();

  useFrame((state, delta) => {
    const targetOffset = isOpen ? 0.75 : 0;
    if (leftPanelRef.current) leftPanelRef.current.position.x = THREE.MathUtils.lerp(leftPanelRef.current.position.x, -targetOffset, delta * 3);
    if (rightPanelRef.current) rightPanelRef.current.position.x = THREE.MathUtils.lerp(rightPanelRef.current.position.x, targetOffset, delta * 3);
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Substantial Brushed Metal Frame */}
      <Box args={[1.8, 2.7, 0.25]} position={[0, 1.35, 0]} material={airlockMats.stainless}>
        <Edges color="#9CA3AF" />
      </Box>

      {/* Door Panels */}
      <group position={[0, 1.35, 0]}>
        <group ref={leftPanelRef}>
          <Box args={[0.8, 2.6, 0.1]} position={[-0.4, 0, 0]} material={airlockMats.wall}>
            <Edges color="#D1D5DB" />
            <Box args={[0.25, 1.2, 0.12]} position={[0, 0.2, 0]} material={airlockMats.glass} />
          </Box>
        </group>
        <group ref={rightPanelRef}>
          <Box args={[0.8, 2.6, 0.1]} position={[0.4, 0, 0]} material={airlockMats.wall}>
            <Edges color="#D1D5DB" />
            <Box args={[0.25, 1.2, 0.12]} position={[0, 0.2, 0]} material={airlockMats.glass} />
          </Box>
        </group>
      </group>

      {/* Header Label */}
      <group position={[0, 2.8, 0.15]}>
        <Text fontSize={0.06} color={AIRLOCK_COLORS.blue} fontWeight="bold">{label}</Text>
      </group>

      {/* Top Sensor / Light Bar */}
      <Box args={[0.8, 0.04, 0.1]} position={[0, 2.6, 0.15]} material={airlockMats.darkStainless} />
    </group>
  );
}

function AirlockCoving() {
  const { width, length, height } = AIRLOCK_DIMENSIONS;
  const x = width / 2;
  const z = length / 2;

  return (
    <group>
      {/* Floor-Wall Coving: Rounded Blue Trim */}
      <group position={[0, 0.1, z - 0.06]}>
        <Box args={[width, 0.2, 0.12]} material={airlockMats.wallBase} />
      </group>
      <group position={[0, 0.1, -z + 0.06]}>
        <Box args={[width, 0.2, 0.12]} material={airlockMats.wallBase} />
      </group>
      <group position={[x - 0.06, 0.1, 0]}>
        <Box args={[0.12, 0.2, length]} material={airlockMats.wallBase} />
      </group>
      <group position={[-x + 0.06, 0.1, 0]}>
        <Box args={[0.12, 0.2, length]} material={airlockMats.wallBase} />
      </group>

      {/* Ceiling-Wall Blue LED Glow Strip */}
      <group position={[0, height - 0.05, z - 0.1]}>
        <Box args={[width, 0.1, 0.1]} material={airlockMats.ledBlue} />
      </group>
      <group position={[0, height - 0.05, -z + 0.1]}>
        <Box args={[width, 0.1, 0.1]} material={airlockMats.ledBlue} />
      </group>
    </group>
  );
}

function AirlockLighting() {
  return (
    <group>
      <ambientLight intensity={0.7} />
      <directionalLight position={[0, 10, 0]} intensity={0.5} />
      <pointLight position={[0, 2.5, 0]} intensity={1.0} distance={10} color="#FFFFFF" />

      {/* Blue environmental glow */}
      <rectAreaLight
        width={3}
        height={4}
        intensity={2}
        color="#38BDF8"
        position={[0, 3.1, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </group>
  );
}

// --- MAIN EXPORT ---

export function AirlockArchitecture() {
  const { doorInOpen, doorOutOpen } = useAirlockStore();

  return (
    <group>
      <AirlockFloor />
      <AirlockCeiling />
      <AirlockWalls />
      <AirlockCoving />
      <AirlockLighting />

      {/* Door In (Gowning Side) at Z = 2 */}
      <SlidingDoor
        position={[0, 0, 2]}
        isOpen={doorInOpen}
        label="FROM GOWNING ROOM"
        side="in"
      />

      {/* Door Out (Production Side) at Z = -2 */}
      <SlidingDoor
        position={[0, 0, -2]}
        rotation={[0, Math.PI, 0]}
        isOpen={doorOutOpen}
        label="TO PRODUCTION CORRIDOR"
        side="out"
      />
    </group>
  );
}
