import React from 'react';
import {Box,Cylinder,Sphere} from '@react-three/drei';
import {WarehouseText as Text} from '../WarehouseText';
import { getWarehouseMaterials } from './WarehouseMaterials';

const mats = getWarehouseMaterials('medium');

export function FireExtinguisher({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Red Body */}
      <Cylinder args={[0.08, 0.08, 0.4]} material={mats.fireExtinguisher} />
      {/* Top nozzle area */}
      <Box args={[0.02, 0.1, 0.1]} position={[0, 0.2, 0]} material={mats.stainless} />
      {/* Sign */}
      <Box args={[0.2, 0.2, 0.01]} position={[0, 0.4, -0.01]} material={mats.safetyRed} />
      <Text font="/assets/fonts/Inter.woff" position={[0, 0.4, 0.01]} fontSize={0.05} color="white" fontWeight="bold">FIRE</Text>
    </group>
  );
}

export function CCTV({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <Box args={[0.1, 0.1, 0.2]} material={mats.stainless} />
      <Sphere args={[0.04]} position={[0, 0, 0.1]} material={mats.digitalScreen} />
      <Box args={[0.05, 0.2, 0.05]} position={[0, 0.1, -0.05]} material={mats.stainless} />
    </group>
  );
}

export function SafetyBollard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Cylinder args={[0.08, 0.08, 1]} position={[0, 0.5, 0]} material={mats.safetyYellow}>
        <meshBasicMaterial color="#eab308" />
      </Cylinder>
      {/* Stripe */}
      <Cylinder args={[0.082, 0.082, 0.1]} position={[0, 0.8, 0]}>
        <meshBasicMaterial color="#1e293b" />
      </Cylinder>
      <Cylinder args={[0.082, 0.082, 0.1]} position={[0, 0.4, 0]}>
        <meshBasicMaterial color="#1e293b" />
      </Cylinder>
    </group>
  );
}

export function QASupervisorOffice() {
  return (
    <group position={[16, 0, -6]}>
      {/* Glass Walls */}
      <Box args={[6, 3, 0.1]} position={[0, 1.5, 3]} material={mats.glass} />
      <Box args={[0.1, 3, 6]} position={[-3, 1.5, 0]} material={mats.glass} />
      
      {/* Frames */}
      <Box args={[6.1, 0.1, 0.15]} position={[0, 3, 3]} material={mats.stainless} />
      <Box args={[6.1, 0.1, 0.15]} position={[0, 0.05, 3]} material={mats.stainless} />
      <Box args={[0.15, 3, 0.15]} position={[3, 1.5, 3]} material={mats.stainless} />
      <Box args={[0.15, 3, 0.15]} position={[-3, 1.5, 3]} material={mats.stainless} />

      <Text font="/assets/fonts/Inter.woff" position={[0, 3.5, 3.01]} fontSize={0.3} color="#0ea5e9" fontWeight="bold">
        QA SUPERVISOR OFFICE
      </Text>
    </group>
  );
}

export function VentilationDuct({ position, length = 10 }: { position: [number, number, number], length?: number }) {
  return (
    <group position={position}>
      <Box args={[length, 0.6, 0.8]} material={mats.duct} />
      {/* Vents */}
      {Array.from({ length: Math.floor(length / 2) }).map((_, i) => (
        <Box key={i} args={[0.4, 0.2, 0.82]} position={[-length/2 + 1 + i*2, -0.2, 0]} material={mats.stainless} />
      ))}
    </group>
  );
}

export function RollerShutter({ position, width = 4, height = 4 }: { position: [number, number, number], width?: number, height?: number }) {
  return (
    <group position={position}>
      {/* Horizontal slats */}
      {Array.from({ length: 15 }).map((_, i) => (
        <Box key={i} args={[width, 0.25, 0.1]} position={[0, i * 0.26, 0]} material={mats.stainless} />
      ))}
      {/* Side tracks */}
      <Box args={[0.2, height, 0.2]} position={[-width/2, height/2, 0]} material={mats.stainless} />
      <Box args={[0.2, height, 0.2]} position={[width/2, height/2, 0]} material={mats.stainless} />
      {/* Top housing */}
      <Box args={[width + 0.4, 0.5, 0.4]} position={[0, height, 0]} material={mats.stainless} />
    </group>
  );
}
