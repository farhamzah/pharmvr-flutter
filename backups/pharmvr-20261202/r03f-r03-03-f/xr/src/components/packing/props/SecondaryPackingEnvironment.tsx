import React, { useRef } from 'react';
import { Text, Box, Cylinder, Plane, RoundedBox, Billboard } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TeleportPoint, EducationalHotspot } from '../ui/PackingPanels';
import { PremiumDoor } from '../../ui/PremiumAssets';
import CovedCorner from '../../cleanroom/CovedCorner';

export const COLORS = {
  floor: '#d7dde4', 
  wall: '#f8fafc',  
  coved: '#e2e8f0',
  stainless: '#94a3b8',
  stainlessHigh: '#f1f5f9',
  glass: '#94a3b8',
  glassOpacity: 0.15,
  safetyYellow: '#facc15',
  blueInfo: '#0ea5e9',
  marking: '#0ea5e9',
  markingOpacity: 0.25,
  hvac: '#e2e8f0',
  successGreen: '#22c55e',
  belt: '#334155',
  pallet: '#1d4ed8',
  shipperBox: '#d97706'
};

// --- FACILITY MONITORING COMPONENTS ---

const FacilityGauges: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    {/* Magnehelic Pressure Gauge (Small near door) */}
    <group position={[0, 0.5, 0]} rotation={[0, 0, 0]}>
       <mesh position={[0, 0, -0.02]}><cylinderGeometry args={[0.1, 0.1, 0.04, 32]} /><meshStandardMaterial color="#334155" /></mesh>
       <mesh position={[0, 0, 0.001]}><cylinderGeometry args={[0.09, 0.09, 0.01, 32]} /><meshStandardMaterial color="#fff" /></mesh>
       {/* Scale & Needle */}
       <group position={[0, 0, 0.007]}>
          <mesh rotation={[0, 0, 0.5]}><boxGeometry args={[0.005, 0.07, 0.005]} /><meshStandardMaterial color="red" /></mesh>
          {Array.from({ length: 11 }).map((_, i) => (
             <mesh key={i} position={[0, 0, 0]} rotation={[0, 0, -1 + i * 0.2]}>
                <mesh position={[0, 0.08, 0]}><boxGeometry args={[0.003, 0.015, 0.001]} /><meshBasicMaterial color="black" /></mesh>
             </mesh>
          ))}
          <Text position={[0, -0.04, 0.001]} fontSize={0.02} color="black" fontWeight="bold">Pa</Text>
       </group>
       <Text position={[0, -0.15, 0]} fontSize={0.04} color="#1e3a8a" fontWeight="bold">+15 Pa</Text>
    </group>
    
    {/* Digital Thermohygrometer (Premium Industrial) */}
    <group position={[0.3, 0.1, 0]}>
       <mesh><boxGeometry args={[0.28, 0.4, 0.05]} /><meshStandardMaterial color="#1e293b" metalness={0.7} /></mesh>
       <mesh position={[0, 0, 0.026]}><planeGeometry args={[0.24, 0.35]} /><meshStandardMaterial color="#020617" /></mesh>
       <group position={[0, 0, 0.028]}>
          <Text position={[0, 0.12, 0]} fontSize={0.03} color="#94a3b8">TEMPERATURE</Text>
          <Text position={[0, 0.06, 0]} fontSize={0.06} color="#4ade80" fontWeight="bold">22.4°C</Text>
          <Text position={[0, -0.04, 0]} fontSize={0.03} color="#94a3b8">HUMIDITY</Text>
          <Text position={[0, -0.1, 0]} fontSize={0.06} color="#4ade80" fontWeight="bold">45% RH</Text>
       </group>
    </group>

    {/* Hand Sanitizer Dispenser (Near Entrance) */}
    <group position={[-0.3, 0, 0]}>
       <mesh castShadow><boxGeometry args={[0.15, 0.3, 0.1]} /><meshStandardMaterial color="#f8fafc" /></mesh>
       <mesh position={[0, 0.1, 0.051]}><planeGeometry args={[0.1, 0.08]} /><meshStandardMaterial color="#0ea5e9" /></mesh>
       <mesh position={[0, -0.12, 0.05]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.01, 0.01, 0.06]} /><meshStandardMaterial color="#94a3b8" /></mesh>
       <Text position={[0, 0.1, 0.052]} fontSize={0.02} color="white" fontWeight="bold">SANITIZE</Text>
    </group>
  </group>
);

const SOPStand: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.4, 0]} rotation={[-Math.PI/4, 0, 0]}>
       <boxGeometry args={[0.4, 0.5, 0.02]} />
       <meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.8} />
    </mesh>
    <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.02, 0.02, 1]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
    <mesh position={[0, -0.55, 0]}><cylinderGeometry args={[0.15, 0.15, 0.02]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
    <Text position={[0, 0.42, 0.02]} rotation={[-Math.PI/4, 0, 0]} fontSize={0.022} color="#1e293b" maxWidth={0.35} textAlign="center" fontWeight="bold">
      SOP PACK-SEC-01\nStandard Operating Procedure\nSecondary Packing Line
    </Text>
  </group>
);

const FloorMarking: React.FC<{ position: [number, number, number], size: [number, number], label: string }> = ({ position, size, label }) => (
  <group position={position}>
    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI/2, 0, 0]}>
      <planeGeometry args={size} />
      <meshBasicMaterial color={COLORS.marking} transparent opacity={0.12} depthWrite={false} />
    </mesh>
    <mesh position={[0, 0.007, 0]} rotation={[-Math.PI/2, 0, Math.PI/4]}>
       <ringGeometry args={[size[0]/2 - 0.01, size[0]/2, 4, 1]} />
       <meshBasicMaterial color={COLORS.blueInfo} transparent opacity={0.22} depthWrite={false} />
    </mesh>
    <Text position={[0, 0.016, size[1]/2 + 0.12]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.1} color={COLORS.blueInfo} fontWeight="bold">
      {label}
    </Text>
  </group>
);
// --- INDUSTRIAL COMPONENTS ---

const SquareHVAC: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {/* Square Supply Diffuser with Step Detail */}
    <mesh position={[0, 0, 0]}><planeGeometry args={[0.8, 0.8]} /><meshStandardMaterial color={COLORS.hvac} /></mesh>
    {[0.7, 0.45, 0.2].map((s, i) => (
       <mesh key={s} position={[0, 0, 0.002 + i * 0.001]}><ringGeometry args={[s-0.03, s, 4, 1]} /><meshBasicMaterial color="#94a3b8" /></mesh>
    ))}
    <mesh position={[0, 0, 0.005]}><planeGeometry args={[0.12, 0.12]} /><meshStandardMaterial color="#64748b" /></mesh>
  </group>
);

const CeilingReturnGrille: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh><planeGeometry args={[0.8, 0.4]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
    {[-0.3, -0.1, 0.1, 0.3].map(x => (
       <mesh key={x} position={[x, 0, 0.001]}><planeGeometry args={[0.01, 0.35]} /><meshBasicMaterial color="#64748b" /></mesh>
    ))}
  </group>
);

const SmokeDetector: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.04, 32]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[0.03, 0.01, 0.03]}><sphereGeometry args={[0.008, 8, 8]} /><meshBasicMaterial color="red" /></mesh>
  </group>
);

const Sprinkler: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
     <mesh><cylinderGeometry args={[0.01, 0.01, 0.04]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} /></mesh>
     <mesh position={[0, -0.02, 0]}><sphereGeometry args={[0.015, 8, 8]} /><meshStandardMaterial color="red" /></mesh>
  </group>
);

const ProcessArrow: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
     <mesh position={[0, 0.006, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <planeGeometry args={[0.6, 0.2]} />
        <meshBasicMaterial color={COLORS.blueInfo} transparent opacity={0.22} depthWrite={false} />
     </mesh>
     <mesh position={[0.35, 0.007, 0]} rotation={[-Math.PI/2, 0, -Math.PI/2]}>
        <ringGeometry args={[0.02, 0.16, 3, 1]} />
        <meshBasicMaterial color={COLORS.blueInfo} transparent opacity={0.22} depthWrite={false} />
     </mesh>
  </group>
);

// --- PREMIUM ARCHITECTURAL COMPONENTS ---


export const SecondaryPackingEnvironment: React.FC = () => {
  return (
    <group>
      {/* 1. PREMIUM EPOXY FLOOR & GMP COVED CORNERS */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 16]} />
        <meshStandardMaterial color={COLORS.floor} roughness={0.82} metalness={0} />
      </mesh>
      
      {/* Removed/fixed white floor strip causing pipe-like artifact. */}
      <CovedCorner length={26} radius={0.15} position={[0, 0, -8]} rotation={[0, Math.PI / 2, Math.PI / 2]} color={COLORS.coved} />
      <CovedCorner length={26} radius={0.15} position={[0, 0, 8]} rotation={[0, Math.PI / 2, 0]} color={COLORS.coved} />
      <CovedCorner length={16} radius={0.15} position={[-13, 0, 0]} rotation={[0, 0, 0]} color={COLORS.coved} />
      <CovedCorner length={16} radius={0.15} position={[13, 0, 0]} rotation={[0, 0, Math.PI / 2]} color={COLORS.coved} />

      {/* 2. MODULAR CLEANROOM SANDWICH PANEL WALLS (4m) */}
      <group position={[0, 2, -6.5]}>
         <mesh><boxGeometry args={[26, 4, 0.1]} /><meshStandardMaterial color={COLORS.wall} /></mesh>
         {/* Vertical Panel Joints (Modular Look) */}
         {[-12, -9.5, -7, -4.5, -2, 0.5, 3, 5.5, 8, 10.5, 13].map(x => (
            <mesh key={x} position={[x, 0, 0.051]}><planeGeometry args={[0.008, 4]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
         ))}
         <mesh position={[0, 0.4, 0.051]}><planeGeometry args={[26, 0.008]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
         
         {/* Lower Wall Return Air Grilles */}
         {[-11, -6, 6, 11].map(x => (
            <group key={x} position={[x, -1.6, 0.052]}>
               <mesh><planeGeometry args={[1, 0.4]} /><meshStandardMaterial color="#94a3b8" transparent opacity={0.5} /></mesh>
               <mesh position={[0, 0, 0.001]}><ringGeometry args={[0.48, 0.52, 4, 1]} /><meshBasicMaterial color="#94a3b8" /></mesh>
            </group>
         ))}
      </group>

      {/* Personnel Entrance Side */}
      <group position={[-13, 2, 0]} rotation={[0, Math.PI / 2, 0]}>
         <mesh><boxGeometry args={[16, 4, 0.1]} /><meshStandardMaterial color={COLORS.wall} /></mesh>
         {[-6, -3, 0, 3, 6].map(x => (
            <mesh key={x} position={[x, 0, 0.051]}><planeGeometry args={[0.008, 4]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
         ))}
         <mesh position={[0, 0.4, 0.051]}><planeGeometry args={[16, 0.008]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
         
         <group position={[0, 1.8, 0.06]}>
            <RoundedBox args={[4.8, 1.0, 0.02]} radius={0.06}><meshStandardMaterial color="#1e3a8a" /></RoundedBox>
            <Text position={[0, 0.25, 0.02]} fontSize={0.2} color="white" fontWeight="bold">PACKING SEKUNDER</Text>
            <Text position={[0, 0.02, 0.02]} fontSize={0.1} color="#94a3b8" fontWeight="bold">SECONDARY PACKAGING</Text>
            <mesh position={[0, -0.15, 0.01]}><planeGeometry args={[4.2, 0.01]} /><meshBasicMaterial color="#334155" /></mesh>
            <Text position={[0, -0.3, 0.02]} fontSize={0.08} color="#facc15" fontWeight="bold">GMP AREA - AUTHORIZED PERSONNEL ONLY</Text>
         </group>
         
         <PremiumDoor position={[5, -2, 0]} label="ENTRANCE" />
         
         <FacilityGauges position={[3.2, 0.6, 0.06]} rotation={[0, 0, 0]} />
         <SOPStand position={[2.5, -1, 1.8]} rotation={[0, -0.6, 0]} />
      </group>

      {/* Warehouse Exit Side */}
      <group position={[13, 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
         <mesh><boxGeometry args={[16, 4, 0.1]} /><meshStandardMaterial color={COLORS.wall} /></mesh>
         <PremiumDoor position={[5.5, -2, 0]} label="WAREHOUSE" />
      </group>

      {/* 3. ULTRA-PREMIUM T-GRID CEILING SYSTEM (Industrial Cleanroom) */}
      <group position={[0, 4, 0]}>
         {/* Main Ceiling Surface (Anti-static White) */}
         <mesh rotation={[Math.PI/2, 0, 0]}>
            <planeGeometry args={[26.2, 16.2]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.05} />
         </mesh>

         {/* Physically Modeled T-Bar Grid (3D Depth) */}
         <group>
            {Array.from({ length: 15 }).map((_, i) => (
               <mesh key={`h-${i}`} position={[0, -0.005, -8.4 + i * 1.2]}>
                  <boxGeometry args={[26, 0.015, 0.015]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
               </mesh>
            ))}
            {Array.from({ length: 22 }).map((_, i) => (
               <mesh key={`v-${i}`} position={[-12.6 + i * 1.2, -0.005, 0]}>
                  <boxGeometry args={[0.015, 0.015, 16]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
               </mesh>
            ))}
         </group>

         {/* Recessed Components Layer */}
         <group rotation={[Math.PI/2, 0, 0]} position={[0, -0.01, 0]}>
            {/* Rectangular LED Panels (Recessed Effect) */}
            {[-10.2, -5.4, -0.6, 4.2, 9].map(x => [-4.8, 0, 4.8].map(z => (
               <group key={`${x}-${z}`} position={[x, z, 0]}>
                  {/* Outer Frame */}
                  <mesh position={[0, 0, 0.001]}><planeGeometry args={[1.16, 0.61]} /><meshStandardMaterial color="#94a3b8" /></mesh>
                  {/* Recessed Lamp Surface */}
                  <mesh position={[0, 0, 0.005]}>
                     <planeGeometry args={[1.1, 0.55]} />
                     <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={3.5} />
                  </mesh>
               </group>
            )))}

            {/* High-Detail Square Supply HVAC Diffusers */}
            {[-7.8, -3, 1.8, 6.6, 11.4].map(x => (
               <group key={x} position={[x, -2.4, 0.001]}>
                  <SquareHVAC position={[0, 0, 0]} />
               </group>
            ))}

            {/* Rectangular Ceiling Return Air Grilles */}
            {[-7.8, 1.8, 11.4].map(x => (
               <group key={x} position={[x, 2.4, 0.001]}>
                  <CeilingReturnGrille position={[0, 0, 0]} />
               </group>
            ))}

            {/* Safety, Sensors & Sprinklers */}
            {[-10, 0, 10].map(x => (
               <group key={x}>
                  <group position={[x, -6.6, 0.001]} rotation={[-Math.PI/2, 0, 0]}>
                     <SmokeDetector position={[0, 0, 0]} />
                  </group>
                  <group position={[x, 6.6, 0.001]} rotation={[-Math.PI/2, 0, 0]}>
                     <Sprinkler position={[0, 0, 0]} />
                  </group>
               </group>
            ))}

            {/* Maintenance Access Panels (Manholes) */}
            {[-6, 6].map(x => (
               <group key={x} position={[x, 0, 0.001]}>
                  <mesh><ringGeometry args={[0.3, 0.31, 4, 1]} /><meshBasicMaterial color="#cbd5e1" /></mesh>
                  <mesh position={[0, 0, -0.001]}><planeGeometry args={[0.5, 0.5]} /><meshStandardMaterial color="#f1f5f9" /></mesh>
               </group>
            ))}
         </group>
      </group>

      {/* 4. HIGH-FIDELITY FLOOR MARKINGS & PROCESS FLOW */}
      <group>
         {/* Main Zone Circles */}
         <FloorMarking position={[-11, 0, 1.5]} size={[2.5, 2.5]} label="1 PERSONNEL ENTRANCE" />
         <ProcessArrow position={[-9, 0, 1.5]} />
         
         <FloorMarking position={[-7.5, 0, 2.2]} size={[3, 2.5]} label="2 LINE CLEARANCE AREA" />
         <ProcessArrow position={[-5, 0, 1.8]} />
         
         <FloorMarking position={[-2, 0, 1.8]} size={[3.5, 2.5]} label="3 CARTONING LINE 01" />
         <ProcessArrow position={[1, 0, 1.8]} />
         
         <FloorMarking position={[3, 0, 1.8]} size={[3, 2.5]} label="4 CODING & VISION" />
         <ProcessArrow position={[5.5, 0, 1.8]} />
         
         <FloorMarking position={[6.5, 0, 1.5]} size={[3, 2.5]} label="5 CHECKWEIGHER" />
         <ProcessArrow position={[6.5, 0, 2.8]} rotation={[0, Math.PI/2, 0]} />
         
         {/* Support Zones */}
         <FloorMarking position={[4.5, 0, 4]} size={[3, 2.5]} label="6 MANUAL INSPECTION" />
         <FloorMarking position={[0, 0, 5.2]} size={[4, 3]} label="7 DOCUMENT CENTER" />
         
         <FloorMarking position={[8.5, 0, 4.2]} size={[4.8, 4.8]} label="8 FINISHED GOODS AREA" />
         <ProcessArrow position={[11, 0, 1.5]} rotation={[0, -Math.PI/2, 0]} />
         
         <FloorMarking position={[12, 0, 1]} size={[2, 2]} label="9 WAREHOUSE EXIT" />

         {/* Visual Flow Arrows linking areas */}
         <ProcessArrow position={[-1, 0, 5.2]} rotation={[0, 0, 0]} />
         <ProcessArrow position={[2.5, 0, 4.5]} rotation={[0, Math.PI/4, 0]} />
      </group>
      {/* 2. SOP STAND (Entrance Documentation) */}
      <group position={[-10, 0, 4.5]} rotation={[0, Math.PI / 4, 0]}>
         <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.9]} />
            <meshStandardMaterial color={COLORS.stainless} />
         </mesh>
         <mesh castShadow receiveShadow position={[0, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.02]} />
            <meshStandardMaterial color="#334155" />
         </mesh>
         {/* Tilted Reading Surface */}
         <group position={[0, 0.9, 0]} rotation={[-0.4, 0, 0]}>
            <mesh castShadow>
               <boxGeometry args={[0.45, 0.02, 0.35]} />
               <meshStandardMaterial color={COLORS.stainless} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.015, 0]}>
               <planeGeometry args={[0.38, 0.3]} />
               <meshStandardMaterial color="white" />
            </mesh>
            <Text position={[0, 0.016, 0]} fontSize={0.025} color="#1e293b" rotation={[-Math.PI/2, 0, 0]} fontWeight="bold">
               SOP: SECONDARY PACKING\nREV: 2024.01
            </Text>
         </group>
         <EducationalHotspot 
           position={[0, 1.2, 0]} 
           id="sop_info" 
           title="SOP Stand" 
           description="Baca SOP sebelum menjalankan proses. SOP harus versi terbaru dan tersedia di area kerja." 
         />
      </group>

      {/* 8. UNIVERSAL TELEPORT SYSTEM (9 Points with Step Sync) */}
      <group>
        <TeleportPoint 
          index={0} label="Entrance" stepIndex={0}
          position={[0, 0, 8]} targetPos={[0, 1.7, 8]} targetLook={[0, 1.4, 0]} 
        />
        <TeleportPoint 
          index={1} label="Line Clearance" stepIndex={0}
          position={[-6, 0, 1.8]} targetPos={[-6, 1.7, 1.8]} targetLook={[-6, 1.4, 0]} 
        />
        <TeleportPoint 
          index={2} label="Cartoning" stepIndex={1}
          position={[-2, 0, 1.8]} targetPos={[-2, 1.7, 1.8]} targetLook={[-2, 1.4, 0]} 
        />
        <TeleportPoint 
          index={3} label="Coding & Vision" stepIndex={2}
          position={[2, 0, 1.8]} targetPos={[2, 1.7, 1.8]} targetLook={[2, 1.4, 0]} 
        />
        <TeleportPoint 
          index={4} label="Checkweigher" stepIndex={3}
          position={[5, 0, 1.8]} targetPos={[5, 1.7, 1.8]} targetLook={[5, 1.4, 0]} 
        />
        <TeleportPoint 
          index={5} label="Inspection" stepIndex={4}
          position={[2, 0, 4]} targetPos={[2, 1.7, 4]} targetLook={[4.5, 1.4, 3.8]} 
        />
        <TeleportPoint 
          index={6} label="Documents" stepIndex={5}
          position={[0, 0, 3.5]} targetPos={[0, 1.7, 3.5]} targetLook={[0, 1.4, 5.2]} 
        />
        <TeleportPoint 
          index={7} label="Finished Goods" stepIndex={6}
          position={[5.5, 0, 6]} targetPos={[5.5, 1.7, 6]} targetLook={[8, 1.4, 4.2]} 
        />
        <TeleportPoint 
          index={8} label="Exit" stepIndex={6}
          position={[0, 0, -8]} targetPos={[0, 1.7, -8]} targetLook={[0, 1.4, -12]} 
        />
      </group>
    </group>
  );
};
