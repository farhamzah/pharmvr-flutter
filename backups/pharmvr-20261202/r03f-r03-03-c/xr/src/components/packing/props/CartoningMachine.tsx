import React, { useRef, useState } from 'react';
import { Text, Box, Cylinder, Sphere, Plane, RoundedBox, Billboard } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { COLORS } from './SecondaryPackingEnvironment';
import { useSecondaryPackingStore } from '../../../stores/useSecondaryPackingStore';
import { LineClearanceCheckpoint, EducationalHotspot } from '../ui/PackingPanels';
import { PharmaCarton, BlisterStrip } from './PharmaProduct';

// --- INDUSTRIAL COMPONENTS ---

const PhotoSensor: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh><boxGeometry args={[0.02, 0.06, 0.02]} /><meshStandardMaterial color="#1e293b" /></mesh>
    <mesh position={[0, 0.02, 0.011]}><sphereGeometry args={[0.006, 8, 8]} /><meshBasicMaterial color="#ef4444" /></mesh>
  </group>
);

const PneumaticActuator: React.FC<{ position: [number, number, number], rotation?: [number, number, number], active?: boolean }> = ({ position, rotation = [0, 0, 0], active = false }) => (
  <group position={position} rotation={rotation}>
    {/* Cylinder Body */}
    <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.3]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} /></mesh>
    {/* Piston Rod */}
    <mesh position={[0, 0, active ? 0.15 : 0.05]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 0.3]} /><meshStandardMaterial color="#cbd5e1" metalness={1} /></mesh>
    {/* Blue Tube Connection */}
    <mesh position={[0, 0.04, -0.1]}><cylinderGeometry args={[0.005, 0.005, 0.08]} /><meshStandardMaterial color="#3b82f6" /></mesh>
  </group>
);

const MachineModule: React.FC<{ 
  position: [number, number, number], 
  width: number, 
  label: string, 
  children?: React.ReactNode,
  hasGuard?: boolean
}> = ({ position, width, label, children, hasGuard = true }) => (
  <group position={position}>
    {/* Chassis Base */}
    <mesh position={[0, -0.45, 0]} castShadow receiveShadow>
      <boxGeometry args={[width - 0.05, 0.9, 0.9]} />
      <meshStandardMaterial color={COLORS.stainless} metalness={0.9} roughness={0.15} />
    </mesh>
    {/* Modular Joint Line */}
    <mesh position={[width/2, -0.45, 0]}><boxGeometry args={[0.01, 0.9, 0.91]} /><meshStandardMaterial color="#64748b" /></mesh>
    
    {/* Station Label */}
    <group position={[0, 0.5, 0.46]}>
       <mesh><planeGeometry args={[width * 0.6, 0.1]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
       <Text position={[0, 0, 0.01]} fontSize={0.04} color="white" fontWeight="bold">{label}</Text>
    </group>

    {/* Safety Guard (Acrylic) */}
    {hasGuard && (
      <group position={[0, 0.45, 0.1]}>
         {/* Guard Frame */}
         <mesh position={[0, 0.45, 0]}><boxGeometry args={[width, 0.04, 0.8]} /><meshStandardMaterial color="#1e293b" /></mesh>
         <mesh position={[width/2, 0, 0]}><boxGeometry args={[0.04, 0.9, 0.8]} /><meshStandardMaterial color="#1e293b" /></mesh>
         <mesh position={[-width/2, 0, 0]}><boxGeometry args={[0.04, 0.9, 0.8]} /><meshStandardMaterial color="#1e293b" /></mesh>
         {/* Transparent Panel */}
         <mesh position={[0, 0, 0.4]} renderOrder={5}>
            <planeGeometry args={[width - 0.05, 0.9]} />
            <meshStandardMaterial color="#eef2f6" transparent opacity={0.25} metalness={0.1} roughness={0} />
         </mesh>
      </group>
    )}
    
    {/* Leveling Feet */}
    <mesh position={[-width/3, -0.92, 0]}><cylinderGeometry args={[0.05, 0.06, 0.05]} /><meshStandardMaterial color="#0f172a" /></mesh>
    <mesh position={[width/3, -0.92, 0]}><cylinderGeometry args={[0.05, 0.06, 0.05]} /><meshStandardMaterial color="#0f172a" /></mesh>

    {children}
  </group>
);

// --- MODULE 1: INFEED ---
const InfeedModule: React.FC = () => (
  <MachineModule position={[-5.2, 0, 0]} width={1.6} label="BLISTER INFEED" hasGuard={false}>
    <group position={[0, 0, 0]}>
       <PhotoSensor position={[0.4, 0.08, 0.18]} />
       {/* Incoming Blisters */}
       <BlisterStrip position={[-0.4, 0.01, 0]} />
       <BlisterStrip position={[0.2, 0.01, 0]} rotation={[0, 0.1, 0]} />
    </group>
  </MachineModule>
);

// --- MODULE 2: CARTON MAGAZINE ---
const CartonMagazine: React.FC = () => (
  <MachineModule position={[-1.8, 0, 0.2]} width={1.2} label="CARTON MAGAZINE">
    <group position={[0, 0.1, 0]}>
       {/* 1. INDUSTRIAL FEEDER RACK (45 Degrees) */}
       <group position={[0, 0.5, -0.3]} rotation={[Math.PI / 4, 0, 0]}>
          {/* Dual Rail Frame (Stainless) */}
          <mesh position={[0.1, 0, 0]}><boxGeometry args={[0.03, 1.5, 0.03]} /><meshStandardMaterial color={COLORS.stainless} metalness={1} /></mesh>
          <mesh position={[-0.1, 0, 0]}><boxGeometry args={[0.03, 1.5, 0.03]} /><meshStandardMaterial color={COLORS.stainless} metalness={1} /></mesh>
          
          {/* Top Backrest / Guide */}
          <mesh position={[0, 0.7, 0.02]}><boxGeometry args={[0.25, 0.1, 0.02]} /><meshStandardMaterial color="#1e293b" /></mesh>

          {/* Realistic Flat Carton Stack (Dus Pipih) */}
          {Array.from({ length: 30 }).map((_, i) => (
             <group key={i} position={[0, -0.68 + i * 0.007, 0.06]}>
                <mesh castShadow>
                   <boxGeometry args={[0.18, 0.003, 0.12]} />
                   <meshStandardMaterial color="#ffffff" roughness={0.4} />
                </mesh>
                {/* Folding Line Visuals */}
                <mesh position={[0.04, 0.002, 0]} rotation={[-Math.PI/2, 0, 0]}><planeGeometry args={[0.001, 0.12]} /><meshBasicMaterial color="#cbd5e1" /></mesh>
                <mesh position={[-0.04, 0.002, 0]} rotation={[-Math.PI/2, 0, 0]}><planeGeometry args={[0.001, 0.12]} /><meshBasicMaterial color="#cbd5e1" /></mesh>
                {/* Batch/Label Stripe on side */}
                <mesh position={[0, 0, 0.061]}><planeGeometry args={[0.08, 0.002]} /><meshBasicMaterial color="#1e40af" /></mesh>
             </group>
          ))}

          {/* Compressed Pusher Plate (Top of stack) */}
          <mesh position={[0, -0.68 + 30 * 0.007 + 0.02, 0.06]}>
             <boxGeometry args={[0.2, 0.03, 0.14]} />
             <meshStandardMaterial color="#334155" metalness={0.5} />
          </mesh>
       </group>

       {/* 2. PRECISION PICKER ASSEMBLY (Bottom) */}
       <group position={[0, -0.05, 0.1]}>
          <mesh><boxGeometry args={[0.25, 0.08, 0.2]} /><meshStandardMaterial color="#1e293b" /></mesh>
          {/* Dynamic Vacuum Cups */}
          {[-0.06, 0.06].map(x => (
             <group key={x} position={[x, 0.05, 0]}>
                <mesh><cylinderGeometry args={[0.015, 0.02, 0.03]} /><meshStandardMaterial color="#475569" /></mesh>
                {/* Blue Pneumatic Tube */}
                <mesh position={[0, 0.04, -0.05]} rotation={[0.5, 0, 0]}><cylinderGeometry args={[0.003, 0.003, 0.1]} /><meshStandardMaterial color="#3b82f6" /></mesh>
             </group>
          ))}
          <PneumaticActuator position={[0, -0.1, -0.1]} rotation={[Math.PI/2, 0, 0]} active />
       </group>

       {/* 3. STATION LABELING */}
       <Billboard position={[0, 1.4, 0]} follow={true}>
          <mesh><planeGeometry args={[0.5, 0.08]} /><meshStandardMaterial color="#1e3a8a" transparent opacity={0.8} /></mesh>
          <Text position={[0, 0, 0.01]} fontSize={0.03} color="white" fontWeight="bold">CARTON MAGAZINE</Text>
       </Billboard>

       <EducationalHotspot position={[0, 1.5, 0.1]} id="magazine_info" title="Carton Magazine" description="Sistem feeder ini menggunakan vakum (suction cups) untuk menarik satu lembar dus pipih dan membukanya sebelum masuk ke chamber." />
    </group>
  </MachineModule>
);

// --- MODULE 3: LEAFLET FEEDER ---
const LeafletFeeder: React.FC = () => (
  <MachineModule position={[-0.8, 0, -0.2]} width={0.8} label="LEAFLET FEEDER">
    <group position={[0, 0.2, 0]}>
       {/* 1. COMPACT LEAFLET TRAY */}
       <group position={[0, 0.4, 0]}>
          {/* Side Support Walls */}
          <mesh position={[0.13, 0, 0]}><boxGeometry args={[0.01, 0.6, 0.2]} /><meshStandardMaterial color={COLORS.stainless} metalness={1} /></mesh>
          <mesh position={[-0.13, 0, 0]}><boxGeometry args={[0.01, 0.6, 0.2]} /><meshStandardMaterial color={COLORS.stainless} metalness={1} /></mesh>
          
          {/* Tumpukan Leaflet (Folded Paper Visual) */}
          {Array.from({ length: 30 }).map((_, i) => (
             <mesh key={i} position={[0, -0.25 + i * 0.005, 0]}>
                <boxGeometry args={[0.24, 0.002, 0.15]} />
                <meshStandardMaterial color="#ffffff" roughness={0.6} />
             </mesh>
          ))}
       </group>

       {/* 2. FEEDING WHEEL / ROLLER */}
       <group position={[0, 0.1, 0.12]}>
          <mesh rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.04, 0.04, 0.26]} /><meshStandardMaterial color="#334155" metalness={0.8} /></mesh>
          {/* Rubber Friction Bands */}
          {[-0.08, 0, 0.08].map(x => (
             <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.045, 0.045, 0.03]} /><meshStandardMaterial color="#0f172a" /></mesh>
          ))}
       </group>

       {/* 3. GUIDE PATH TO CHAMBER */}
       <mesh position={[0, 0.05, 0.25]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[0.26, 0.01, 0.15]} />
          <meshStandardMaterial color={COLORS.stainless} metalness={1} />
       </mesh>

       {/* 4. STATION LABEL */}
       <Billboard position={[0, 1.2, 0]} follow={true}>
          <mesh><planeGeometry args={[0.4, 0.06]} /><meshStandardMaterial color="#1e3a8a" transparent opacity={0.8} /></mesh>
          <Text position={[0, 0, 0.01]} fontSize={0.025} color="white" fontWeight="bold">LEAFLET FEEDER</Text>
       </Billboard>

       <EducationalHotspot position={[0, 1.4, 0.2]} id="leaflet_info" title="Leaflet Feeder" description="Unit ini melipat dan memasukkan brosur (leaflet) ke dalam dus secara otomatis." />
    </group>
  </MachineModule>
);

// --- MODULE 4: CARTONING CHAMBER ---
const CartoningChamber: React.FC = () => (
  <MachineModule position={[0, 0, 0]} width={2.4} label="CARTONING CHAMBER">
     <group position={[0, 0.1, 0]}>
        {/* Complex Mechanical Rail System */}
        <mesh position={[0, 0, 0]}><boxGeometry args={[2.4, 0.05, 0.4]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <PneumaticActuator position={[-0.8, 0.1, -0.1]} rotation={[Math.PI/2, 0, 0]} />
        <PneumaticActuator position={[0, 0.1, -0.1]} rotation={[Math.PI/2, 0, 0]} active />
        <PneumaticActuator position={[0.8, 0.1, -0.1]} rotation={[Math.PI/2, 0, 0]} />
        
        <EducationalHotspot position={[0, 1.2, 0]} id="cartoning_info" title="Cartoning Chamber" description="Area kritis di mana produk, leaflet, dan dus bertemu untuk digabungkan secara presisi." />
     </group>
  </MachineModule>
);

// --- MODULE 6: HMI & LIGHT TOWER ---
const HMIModule: React.FC = () => (
  <group position={[1.5, 0.4, 0.6]}>
    {/* Mounting Bracket */}
    <mesh position={[0, 0, -0.1]} rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.03, 0.03, 0.6]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
    <group position={[0.3, 0, 0]} rotation={[0, -0.4, 0]}>
       <mesh><boxGeometry args={[0.6, 0.4, 0.05]} /><meshStandardMaterial color="#334155" /></mesh>
       <mesh position={[0, 0, 0.026]}><planeGeometry args={[0.55, 0.35]} /><meshStandardMaterial color="#020617" /></mesh>
       <group position={[0, 0, 0.028]}>
          <Text position={[0, 0.12, 0]} fontSize={0.03} color="#38bdf8" fontWeight="bold">CARTONING LINE HMI</Text>
          <Text position={[-0.2, 0.05, 0]} fontSize={0.02} color="white" anchorX="left">Batch: B24-X12</Text>
          <Text position={[-0.2, 0.0, 0]} fontSize={0.02} color="white" anchorX="left">Product: TAB-500</Text>
          <Text position={[-0.2, -0.05, 0]} fontSize={0.02} color="#4ade80" anchorX="left">Status: READY</Text>
          <Text position={[-0.2, -0.1, 0]} fontSize={0.02} color="white" anchorX="left">Speed: 60 cpm</Text>
          <Text position={[0.1, -0.05, 0]} fontSize={0.02} color="#facc15" anchorX="left">Count: 00125</Text>
       </group>
       {/* Emergency Stop */}
       <group position={[0.22, -0.12, 0.03]}>
          <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.01]} /><meshStandardMaterial color="yellow" /></mesh>
          <mesh position={[0, 0, 0.01]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 0.02]} /><meshStandardMaterial color="red" /></mesh>
       </group>
    </group>
    {/* Light Tower (on top of machine) */}
    <group position={[-1.5, 1.2, -0.6]}>
       <mesh><cylinderGeometry args={[0.01, 0.01, 0.8]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
       <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.035, 0.035, 0.1]} /><meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.2} /></mesh>
       <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.035, 0.035, 0.1]} /><meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={0.2} /></mesh>
       <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.035, 0.035, 0.1]} /><meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1} /></mesh>
    </group>
    <EducationalHotspot position={[0.3, 0.6, 0]} id="hmi_info" title="HMI Control" description="Antarmuka utama operator untuk mengontrol kecepatan, batch record, dan memantau status mesin." />
  </group>
);

// --- MODULE 7: CODING UNIT ---
const CodingModule: React.FC = () => (
  <MachineModule position={[1.8, 0, 0]} width={1.2} label="CODING UNIT">
     <group position={[0, 0.1, 0]}>
        <mesh position={[0, 0.2, 0.2]}><boxGeometry args={[0.15, 0.2, 0.15]} /><meshStandardMaterial color="#1e293b" /></mesh>
        {/* Coding Head Nozzle */}
        <mesh position={[0, 0.15, 0.12]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.01, 0.01, 0.05]} /><meshStandardMaterial color="black" /></mesh>
        <Text position={[0.2, 0.4, 0.45]} fontSize={0.03} color="#1e293b" fontWeight="bold">CODING HEAD</Text>
        <EducationalHotspot position={[0, 0.8, 0]} id="coding_info" title="Coding Unit" description="Pencetakan data variabel seperti No. Batch, Tanggal Manufaktur, dan Expired Date pada sisi kemasan." />
     </group>
  </MachineModule>
);

// --- MODULE 8: VISION INSPECTION ---
const VisionModule: React.FC = () => (
  <MachineModule position={[3, 0, 0]} width={1.2} label="VISION INSPECTION">
     <group position={[0, 0.1, 0]}>
        {/* Camera Bracket */}
        <mesh position={[0, 0.4, 0.2]}><boxGeometry args={[0.05, 0.4, 0.05]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
        <mesh position={[0, 0.2, 0.12]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.03, 0.04, 0.1]} /><meshStandardMaterial color="#0f172a" /></mesh>
        {/* Ring Light */}
        <mesh position={[0, 0.2, 0.06]} rotation={[Math.PI/2, 0, 0]}><ringGeometry args={[0.04, 0.05, 32]} /><meshBasicMaterial color="#fff" /></mesh>
        {/* Mini Monitor */}
        <group position={[0, 0.5, 0]} rotation={[0, -0.4, 0]}>
           <mesh><boxGeometry args={[0.25, 0.18, 0.02]} /><meshStandardMaterial color="#1e293b" /></mesh>
           <Text position={[0, 0, 0.012]} fontSize={0.025} color="#4ade80" fontWeight="bold">CODE OK\nPASS</Text>
        </group>
        <EducationalHotspot position={[0, 0.8, 0]} id="vision_info" title="Vision Camera" description="Sistem inspeksi otomatis untuk memverifikasi kejelasan dan kebenaran data koding yang dicetak." />
     </group>
  </MachineModule>
);

// --- MODULE 9: CHECKWEIGHER ---
const CheckweigherModule: React.FC = () => (
  <MachineModule position={[4.2, 0, 0]} width={1.2} label="CHECKWEIGHER">
     <group position={[0, 0, 0]}>
        {/* Independent Load Cell Base */}
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[1.0, 0.05, 0.35]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} /></mesh>
        {/* Digital Display */}
        <group position={[0, 0.2, 0.4]} rotation={[-0.2, 0, 0]}>
           <mesh><boxGeometry args={[0.3, 0.15, 0.04]} /><meshStandardMaterial color="#334155" /></mesh>
           <Text position={[0, 0, 0.022]} fontSize={0.035} color="#4ade80" fontWeight="bold">248.3 g</Text>
        </group>
        <EducationalHotspot position={[0, 0.8, 0]} id="weigher_info" title="Checkweigher" description="Verifikasi berat produk akhir untuk memastikan isi (blister & leaflet) lengkap dalam kemasan." />
     </group>
  </MachineModule>
);

// --- MODULE 10: REJECT GATE ---
const RejectModule: React.FC = () => (
  <MachineModule position={[5.4, 0, 0]} width={1.2} label="REJECT GATE" hasGuard={false}>
     <group position={[0, 0, 0]}>
        {/* Side Pusher */}
        <PneumaticActuator position={[0, 0.1, -0.3]} rotation={[0, 0, 0]} />
        <mesh position={[0, 0.1, -0.1]}><boxGeometry args={[0.2, 0.1, 0.02]} /><meshStandardMaterial color="#ef4444" /></mesh>
        {/* Reject Path */}
        <mesh position={[0, -0.01, 0.4]} rotation={[-Math.PI/2, 0, 0]}><planeGeometry args={[0.8, 0.6]} /><meshStandardMaterial color="#475569" /></mesh>
        <EducationalHotspot position={[0, 0.8, 0]} id="reject_info" title="Reject Handling" description="Pemisahan otomatis produk yang tidak lolos inspeksi (salah berat/koding) ke area karantina." />
     </group>
  </MachineModule>
);

// --- MODULE 11: OUTFEED ---
const OutfeedModule: React.FC = () => (
  <group position={[7, 0, 0]}>
     <group position={[0, 0.3, 0.4]} rotation={[0, -0.4, 0]}>
        <mesh><boxGeometry args={[0.5, 0.1, 0.02]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
        <Text position={[0, 0, 0.012]} fontSize={0.03} color="white" fontWeight="bold">TO INSPECTION</Text>
     </group>
  </group>
);

// --- MAIN MACHINE ASSEMBLY ---
export const CartoningMachine: React.FC = () => {
  const { status, machineSpeed, wrongCartonIndex, wrongCartonSelected } = useSecondaryPackingStore();
  const productRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const isRunning = status === 'RUNNING';
    if (!isRunning) return;
    const speed = (machineSpeed || 60) / 100 * delta;
    
    if (productRef.current) {
      productRef.current.children.forEach((child, i) => {
        const isWrong = i === wrongCartonIndex;
        const atRejectStation = child.position.x > 5.2 && child.position.x < 5.6;
        
        if (isWrong && atRejectStation && !wrongCartonSelected) {
          // Reject behavior
          child.position.z += speed * 4;
          child.position.y -= speed * 2;
          child.rotation.x += delta * 5;
        } else {
          child.position.x += speed;
        }
        
        // Reset products
        if (child.position.x > 8) {
          child.position.x = -6;
          child.position.z = 0;
          child.position.y = 0.03;
          child.rotation.set(0, 0, 0);
        }
      });
    }
  });

  return (
    <group position={[0, 0.95, 0]}>
      {/* 1. Chassis & Body Modules */}
      <InfeedModule />
      <CartonMagazine />
      <LeafletFeeder />
      <CartoningChamber />
      <HMIModule />
      <CodingModule />
      <VisionModule />
      <CheckweigherModule />
      <RejectModule />
      <OutfeedModule />

      {/* 2. CONTINUOUS CONVEYOR BELT (End-to-End) */}
      <group position={[1, 0, 0]}>
         {/* Belt Surface (Dark Matte Industrial) */}
         <mesh position={[0, -0.01, 0]} receiveShadow>
            <boxGeometry args={[15, 0.05, 0.4]} />
            <meshStandardMaterial color="#0f172a" roughness={0.7} />
         </mesh>
         {/* Continuous Guard Rails (Brushed Stainless) */}
         <mesh position={[0, 0.04, 0.22]}><boxGeometry args={[15, 0.1, 0.02]} /><meshStandardMaterial color={COLORS.stainless} metalness={1} roughness={0.1} /></mesh>
         <mesh position={[0, 0.04, -0.22]}><boxGeometry args={[15, 0.1, 0.02]} /><meshStandardMaterial color={COLORS.stainless} metalness={1} roughness={0.1} /></mesh>
         
         {/* Structural Support Legs for Conveyor */}
         {[-6, -3, 0, 3, 6, 8].map(x => (
            <mesh key={x} position={[x-1, -0.47, 0]}><cylinderGeometry args={[0.02, 0.02, 0.9]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
         ))}
      </group>

      {/* 3. Product Flow (Simulation) */}
      <group ref={productRef}>
        {Array.from({ length: 12 }).map((_, i) => (
           <group key={i} position={[-6 + i * 1.2, 0.03, 0]}>
              {i < 3 ? (
                <BlisterStrip />
              ) : (
                <PharmaCarton label={i % 4 === 0 ? "TAB-500" : "TAB-500"} isReject={i === wrongCartonIndex} />
              )}
           </group>
        ))}
      </group>

      {/* Global Line Clearance Point */}
      <LineClearanceCheckpoint position={[-4, 0.1, 0]} id="conveyorEmpty" label="Main Conveyor" />
    </group>
  );
};
