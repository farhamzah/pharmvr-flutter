import React from 'react';
import { Box, Text, Plane, Cylinder, Billboard } from '@react-three/drei';
import * as THREE from 'three';

interface ZoneMarkerProps {
  position: [number, number, number];
  size: [number, number];
  color: string;
  label: string;
  textColor?: string;
}

export function ZoneMarker({ position, size, color, label, textColor = '#ffffff' }: ZoneMarkerProps) {
  return (
    <group position={position}>
      {/* Area Carpet */}
      <Plane args={size} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </Plane>
      {/* Border */}
      <Plane args={[size[0], 0.1]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, size[1]/2]}>
        <meshBasicMaterial color={color} />
      </Plane>
      <Plane args={[size[0], 0.1]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -size[1]/2]}>
        <meshBasicMaterial color={color} />
      </Plane>
      <Plane args={[0.1, size[1]]} rotation={[-Math.PI / 2, 0, 0]} position={[size[0]/2, 0.03, 0]}>
        <meshBasicMaterial color={color} />
      </Plane>
      <Plane args={[0.1, size[1]]} rotation={[-Math.PI / 2, 0, 0]} position={[-size[0]/2, 0.03, 0]}>
        <meshBasicMaterial color={color} />
      </Plane>
      
      {/* 3D Label hanging above */}
      <Text position={[0, 4, 0]} fontSize={0.6} color={textColor} fontWeight="bold" anchorX="center" anchorY="middle">
        {label}
      </Text>
    </group>
  );
}

import { getWarehouseMaterials } from '../architecture/WarehouseMaterials';

const mats = getWarehouseMaterials('medium');

export function ColdRoom() {
  return (
    <group position={[14, 0, 9]}>
      {/* Floor - Light Blue Clean Epoxy */}
      <Plane args={[8, 6]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <meshStandardMaterial color="#e0f2fe" roughness={0.1} />
      </Plane>
      
      {/* Insulated Walls - Thicker */}
      <Box args={[8, 4, 0.4]} position={[0, 2, -3]} material={mats.wall} />
      <Box args={[0.4, 4, 6]} position={[-4, 2, 0]} material={mats.wall} />
      
      {/* Premium Glass Panels with Frames */}
      <group position={[0, 2, 3]}>
        <Box args={[8, 4, 0.1]} material={mats.glass} />
        <Box args={[8.1, 0.1, 0.15]} position={[0, 2, 0]} material={mats.stainless} />
        <Box args={[8.1, 0.1, 0.15]} position={[0, -2, 0]} material={mats.stainless} />
      </group>
      
      <Box args={[0.1, 4, 6]} position={[4, 2, 0]} material={mats.glass} />
      
      {/* Ceiling */}
      <Box args={[8, 0.2, 6]} position={[0, 4, 0]} material={mats.wall} />
      
      {/* Large Digital Display */}
      <group position={[-4.2, 2.5, 1]} rotation={[0, -Math.PI/2, 0]}>
        <Box args={[1.2, 0.6, 0.1]} material={mats.digitalScreen} />
        <Text position={[0, 0.15, 0.06]} fontSize={0.15} color="#00e5ff" fontWeight="bold">2.4 °C</Text>
        <Text position={[0, -0.1, 0.06]} fontSize={0.08} color="#22c55e">STABLE</Text>
      </group>

      <Text position={[0, 4.5, 3.1]} fontSize={0.4} color="#0ea5e9" fontWeight="bold">COLD CHAIN STORAGE</Text>
    </group>
  );
}

export function SamplingRoom() {
  return (
    <group position={[-16, 0, 0]}>
      {/* Clean Room Structure */}
      <Box args={[6, 3.5, 0.2]} position={[0, 1.75, -3]} material={mats.wall} />
      <Box args={[0.2, 3.5, 6]} position={[3, 1.75, 0]} material={mats.glass} />
      <Box args={[6, 0.2, 6]} position={[0, 3.5, 0]} material={mats.wall} />
      
      {/* Stainless Sampling Table */}
      <group position={[0, 1, 0]}>
        <Box args={[2, 0.1, 1.2]} material={mats.stainless} />
        <Cylinder args={[0.05, 0.05, 1]} position={[-0.9, -0.5, -0.5]} material={mats.stainless} />
        <Cylinder args={[0.05, 0.05, 1]} position={[0.9, -0.5, -0.5]} material={mats.stainless} />
        <Cylinder args={[0.05, 0.05, 1]} position={[-0.9, -0.5, 0.5]} material={mats.stainless} />
        <Cylinder args={[0.05, 0.05, 1]} position={[0.9, -0.5, 0.5]} material={mats.stainless} />
      </group>

      {/* SOP Board */}
      <group position={[0, 2, -2.85]}>
        <Box args={[1.5, 2, 0.05]} material={mats.wall} />
        <Text position={[0, 0.8, 0.03]} fontSize={0.1} color="#0f172a" fontWeight="bold">SAMPLING SOP</Text>
        <Text position={[0, 0, 0.03]} fontSize={0.06} color="#334155" maxWidth={1.2}>
          1. Wear full PPE\n2. Clean booth check\n3. Verify container\n4. Take sample\n5. Label under test
        </Text>
      </group>
      
      {/* APD/PPE Icons Billboard */}
      <Billboard position={[2, 2.5, 0]}>
        <Box args={[0.6, 0.6, 0.01]} material={mats.safetyBlue} />
        <Text position={[0, 0, 0.02]} fontSize={0.05} color="white">REQUIRED\nPPE</Text>
      </Billboard>

      <Text position={[0, 4.5, 0]} fontSize={0.5} color="#38bdf8" fontWeight="bold">SAMPLING BOOTH (HEPA FILTERED)</Text>
    </group>
  );
}

export function RejectedCage() {
  return (
    <group position={[-15, 0, 10]}>
      {/* Fence (Mesh style with frame) */}
      <group position={[0, 1.5, -3]}>
        <Box args={[6, 3, 0.1]}>
          <meshStandardMaterial {...mats.rackPost} wireframe />
        </Box>
        <Box args={[6.1, 0.1, 0.15]} position={[0, 1.5, 0]} material={mats.rackPost} />
        <Box args={[6.1, 0.1, 0.15]} position={[0, -1.5, 0]} material={mats.rackPost} />
      </group>
      
      <group position={[3, 1.5, 0]}>
        <Box args={[0.1, 3, 6]}>
          <meshStandardMaterial {...mats.rackPost} wireframe />
        </Box>
      </group>
      
      {/* Signage */}
      <group position={[0, 2.5, -2.9]}>
        <Box args={[1.5, 0.6, 0.05]} material={mats.safetyRed} />
        <Text position={[0, 0, 0.03]} fontSize={0.2} color="white" fontWeight="bold">REJECTED\nLOCKED AREA</Text>
      </group>

      <Text position={[0, 4.5, 0]} fontSize={0.5} color="#ef4444" fontWeight="bold">REJECTED MATERIAL CAGE</Text>
    </group>
  );
}

export function QADesk() {
  return (
    <group position={[12, 0, -10]}>
      {/* Modern Desk */}
      <Box args={[2.5, 0.1, 1.2]} position={[0, 0.9, 0]} material={mats.stainless} />
      <Box args={[2.4, 0.8, 1.1]} position={[0, 0.4, 0]} material={mats.wall} />
      
      {/* Branding */}
      <Text position={[0, 0.5, 0.56]} fontSize={0.15} color="#0ea5e9" fontWeight="bold">PHARMVR QA RELEASE</Text>
      
      {/* Dual Monitor Setup */}
      <group position={[0, 1.3, -0.3]}>
        <Box args={[0.8, 0.5, 0.05]} position={[-0.45, 0, 0]} rotation={[0, 0.2, 0]} material={mats.digitalScreen} />
        <Box args={[0.8, 0.5, 0.05]} position={[0.45, 0, 0]} rotation={[0, -0.2, 0]} material={mats.digitalScreen} />
        <Text position={[-0.45, 0, 0.03]} rotation={[0, 0.2, 0]} fontSize={0.05} color="#0ea5e9">PENDING: 12</Text>
        <Text position={[0.45, 0, 0.03]} rotation={[0, -0.2, 0]} fontSize={0.05} color="#22c55e">RELEASED: 86</Text>
      </group>

      <Text position={[0, 3, 0]} fontSize={0.4} color="#0ea5e9" fontWeight="bold">QUALITY ASSURANCE STATION</Text>
    </group>
  );
}

export function QASupervisorOffice() {
  return (
    <group position={[12, 0, -13.5]}>
      {/* Premium Glass Walls */}
      <Box args={[6, 4, 0.1]} position={[0, 2, 1.5]} material={mats.glass} />
      <Box args={[0.1, 4, 3]} position={[-3, 2, 0]} material={mats.glass} />
      <Box args={[0.1, 4, 3]} position={[3, 2, 0]} material={mats.glass} />
      
      {/* Ceiling */}
      <Box args={[6, 0.1, 3]} position={[0, 4, 0]} material={mats.wall} />
      
      {/* Office Furniture */}
      <Box args={[2, 0.75, 0.8]} position={[0, 0.375, -0.5]} material={mats.wall} />
      <Box args={[2.2, 0.05, 1]} position={[0, 0.75, -0.5]} material={mats.stainless} />
      
      <Text position={[0, 2.5, 1.55]} fontSize={0.3} color="#0ea5e9" fontWeight="bold">QA SUPERVISOR</Text>
    </group>
  );
}

export function ThermoHygrometer({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={new THREE.Euler(...rotation)}>
      <Box args={[0.3, 0.5, 0.05]}>
        <meshStandardMaterial color="#1e293b" />
      </Box>
      <Box args={[0.25, 0.2, 0.01]} position={[0, 0.1, 0.03]} material={mats.digitalScreen} />
      <Text position={[0, 0.12, 0.04]} fontSize={0.06} color="#22c55e" fontWeight="bold">24.5°C</Text>
      <Text position={[0, 0.05, 0.04]} fontSize={0.04} color="#38bdf8">48% RH</Text>
      <Text position={[0, -0.15, 0.03]} fontSize={0.03} color="#94a3b8">CALIBRATED</Text>
    </group>
  );
}

// Direction Arrows
export function FlowArrow({ position, rotation, color }: { position: [number, number, number], rotation: [number, number, number], color: string }) {
  return (
    <group position={position} rotation={new THREE.Euler(...rotation)}>
      <Plane args={[1, 0.3]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <meshBasicMaterial color={color} transparent opacity={0.4} />
      </Plane>
      <Plane args={[0.5, 0.5]} rotation={[-Math.PI / 2, 0, Math.PI / 4]} position={[0.4, 0.01, 0]}>
        <meshBasicMaterial color={color} transparent opacity={0.4} />
      </Plane>
    </group>
  );
}
