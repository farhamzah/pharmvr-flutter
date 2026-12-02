import {useRoomEquipment} from '../production-kit/roomEquipmentPreview';
import React from 'react';
import { Box, RoundedBox, Text, Billboard, Cylinder, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { useQCStore } from '../../stores/useQCStore';

// --- SHARED UTILITIES & DECORATIONS ---

export const LabHotspot: React.FC<{ 
  position: [number, number, number], 
  title: string, 
  description: string,
  sop?: string,
  gmp?: string,
  quizId?: string,
  testId?: string
}> = ({ position, title, description, sop, gmp, quizId, testId }) => {
  const [active, setActive] = React.useState(false);
  const { setShowQuiz, completeTest } = useRoomEquipment(useQCStore);
  
  return (
    <group position={position}>
      <mesh 
        onPointerOver={() => setActive(true)} 
        onPointerOut={() => setActive(false)} 
        onClick={() => setActive(!active)}
      >
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshBasicMaterial color="#3b82f6" transparent opacity={0.6} />
      </mesh>
      <mesh scale={0.4}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshBasicMaterial color="white" />
      </mesh>
      
      {active && (
        <Billboard position={[0, 0.45, 0]}>
          <group>
            {/* Premium Glass Background */}
            <RoundedBox args={[1.2, 0.8, 0.02]} radius={0.03}>
              <meshStandardMaterial color="#0f172a" transparent opacity={0.9} />
            </RoundedBox>
            <mesh position={[0, 0, -0.01]}>
              <planeGeometry args={[1.22, 0.82]} />
              <meshBasicMaterial color="#0ea5e9" transparent opacity={0.2} />
            </mesh>

            {/* Header */}
            <Text position={[0, 0.32, 0.03]} fontSize={0.06} color="#ffffff" fontWeight="bold" textAlign="center">{title}</Text>
            
            {/* Function Section */}
            <group position={[-0.55, 0.2, 0.03]}>
              <Text fontSize={0.03} color="#94a3b8" fontWeight="bold" anchorX="left">FUNCTION:</Text>
              <Text position={[0, -0.06, 0]} fontSize={0.035} color="white" maxWidth={1.1} anchorX="left">{description}</Text>
            </group>

            {/* SOP & GMP Section */}
            <group position={[-0.55, -0.05, 0.03]}>
              <Text fontSize={0.03} color="#22c55e" fontWeight="bold" anchorX="left">SOP STEPS:</Text>
              <Text position={[0, -0.06, 0]} fontSize={0.03} color="#cbd5e1" maxWidth={1.1} anchorX="left">{sop || "Follow standard laboratory protocol."}</Text>
              
              <Text position={[0, -0.18, 0]} fontSize={0.03} color="#facc15" fontWeight="bold" anchorX="left">GMP WARNING:</Text>
              <Text position={[0, -0.24, 0]} fontSize={0.03} color="#cbd5e1" maxWidth={1.1} anchorX="left">{gmp || "Ensure equipment is calibrated before use."}</Text>
            </group>

            {/* Interactive Footer */}
            <group position={[0, -0.32, 0.03]}>
              <mesh 
                position={[-0.3, 0, 0]} 
                onClick={(e) => { 
                  e.stopPropagation(); 
                  if (testId) completeTest(testId); 
                  setActive(false); 
                }}
              >
                <boxGeometry args={[0.4, 0.08, 0.01]} /><meshStandardMaterial color="#1e3a8a" />
                <Text position={[0, 0, 0.01]} fontSize={0.03} color="white" fontWeight="bold">START TEST</Text>
              </mesh>
              <mesh 
                position={[0.3, 0, 0]} 
                onClick={(e) => { 
                  e.stopPropagation(); 
                  if (quizId) setShowQuiz(true, quizId); 
                  setActive(false); 
                }}
              >
                <boxGeometry args={[0.4, 0.08, 0.01]} /><meshStandardMaterial color="#166534" />
                <Text position={[0, 0, 0.01]} fontSize={0.03} color="white" fontWeight="bold">QUIZ</Text>
              </mesh>
            </group>
          </group>
        </Billboard>
      )}
    </group>
  );
};

const GloveBox: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow>
      <boxGeometry args={[0.24, 0.12, 0.08]} />
      <meshStandardMaterial color="#3b82f6" />
    </mesh>
    <mesh position={[0, 0.061, 0]}>
      <planeGeometry args={[0.15, 0.06]} />
      <meshStandardMaterial color="#1e3a8a" />
    </mesh>
    <Text position={[0, 0.062, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.015} color="white">NITRILE GLOVES</Text>
  </group>
);

const TissueBox: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh castShadow>
      <boxGeometry args={[0.15, 0.1, 0.15]} />
      <meshStandardMaterial color="#22c55e" />
    </mesh>
    <mesh position={[0, 0.051, 0]}>
      <circleGeometry args={[0.04, 16]} />
      <meshStandardMaterial color="#f1f5f9" />
    </mesh>
    <Text position={[0, 0.052, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.015} color="#166534" fontWeight="bold">KIMWIPES</Text>
  </group>
);

const PipetteTips: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh castShadow><boxGeometry args={[0.12, 0.08, 0.1]} /><meshStandardMaterial color="#94a3b8" transparent opacity={0.6} /></mesh>
    <group position={[0, 0.02, 0]}>
      {[-0.04, 0, 0.04].map(x => [-0.03, 0.03].map(z => (
        <mesh key={`${x}-${z}`} position={[x, 0, z]}>
          <cylinderGeometry args={[0.005, 0.002, 0.04]} /><meshStandardMaterial color="#38bdf8" />
        </mesh>
      )))}
    </group>
    <mesh position={[0, -0.04, 0]}><boxGeometry args={[0.12, 0.01, 0.1]} /><meshStandardMaterial color="#3b82f6" /></mesh>
  </group>
);

const SOPBinder: React.FC<{ position: [number, number, number], rotation?: [number, number, number], color?: string, title: string }> = ({ position, rotation = [0, 0, 0], color = "#1e3a8a", title }) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow><boxGeometry args={[0.05, 0.3, 0.25]} /><meshStandardMaterial color={color} /></mesh>
    <mesh position={[0.026, 0, 0]} rotation={[0, Math.PI/2, 0]}><planeGeometry args={[0.2, 0.25]} /><meshStandardMaterial color="white" /></mesh>
    <Text position={[0, 0, 0.126]} fontSize={0.02} color="white" fontWeight="bold" rotation={[0, 0, -Math.PI/2]}>{title}</Text>
  </group>
);

const WasteBin: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh castShadow><cylinderGeometry args={[0.15, 0.12, 0.4, 16]} /><meshStandardMaterial color="#334155" /></mesh>
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.16, 0.16, 0.02]} /><meshStandardMaterial color="#475569" /></mesh>
    <Text position={[0, 0.1, 0.151]} rotation={[0, 0, 0]} fontSize={0.04} color="#ef4444" fontWeight="bold">BIOHAZARD</Text>
  </group>
);

// --- LABORATORY BENCH & CABINETS (GMP INDUSTRIAL GRADE) ---

export const LaboratoryBench: React.FC<{ 
  position: [number, number, number], 
  args: [number, number, number],
  rotation?: [number, number, number],
  type?: 'WALL' | 'ISLAND' | 'DESK'
}> = ({ position, args, rotation = [0, 0, 0], type = 'WALL' }) => (
  <group position={position} rotation={rotation}>
    {/* Benchtop (Chemical-Resistant Phenolic Resin - Dark Navy/Black) */}
    <RoundedBox args={[args[0], 0.04, args[2]]} radius={0.005} smoothness={4} position={[0, 0.85, 0]} castShadow receiveShadow>
      <meshStandardMaterial 
        color={type === 'DESK' ? "#1e293b" : "#0f172a"} 
        metalness={0.02} 
        roughness={0.9} 
      />
    </RoundedBox>
    
    {/* Cabinet Structure (Modular Stainless Steel Panels) */}
    <group position={[0, 0.41, 0]}>
       {/* Main Body */}
       <mesh castShadow>
         <boxGeometry args={[args[0] - 0.02, 0.82, args[2] - 0.05]} />
         <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
       </mesh>
       
       {/* Vertical Panel Seams */}
       {args[0] > 1.2 && (
         <mesh position={[0, 0, args[2]/2 - 0.025]}>
           <boxGeometry args={[0.005, 0.82, 0.01]} />
           <meshBasicMaterial color="#94a3b8" />
         </mesh>
       )}

       {/* Drawers & Front Panels (Stainless Aesthetic) */}
       <group position={[0, 0, args[2]/2 - 0.02]}>
         {/* Top Drawer Row */}
         <group position={[0, 0.25, 0]}>
           {[-args[0]/4, args[0]/4].map((x, i) => (
             <group key={i} position={[x, 0, 0]}>
                <mesh><planeGeometry args={[args[0]/2 - 0.05, 0.2]} /><meshStandardMaterial color="#e2e8f0" metalness={0.4} /></mesh>
                <mesh position={[0, 0, 0.005]}><boxGeometry args={[0.15, 0.01, 0.02]} /><meshStandardMaterial color="#94a3b8" metalness={1} /></mesh>
                <Text position={[-args[0]/6, -0.07, 0.005]} fontSize={0.012} color="#475569" fontWeight="bold">
                   {i === 0 ? "SAMPLES" : "TOOLS"}
                 </Text>
             </group>
           ))}
         </group>
         {/* Bottom Cabinet Doors */}
         <group position={[0, -0.15, 0]}>
           {[-args[0]/4, args[0]/4].map((x, i) => (
             <group key={i} position={[x, 0, 0]}>
                <mesh><planeGeometry args={[args[0]/2 - 0.05, 0.5]} /><meshStandardMaterial color="#e2e8f0" metalness={0.4} /></mesh>
                <mesh position={[args[0]/5 * (i===0?1:-1), 0, 0.005]}><boxGeometry args={[0.01, 0.12, 0.02]} /><meshStandardMaterial color="#94a3b8" metalness={1} /></mesh>
             </group>
           ))}
         </group>
       </group>
    </group>

    {/* Plinth Base (Hygienic recessed kickplate) */}
    <mesh position={[0, 0.025, -0.025]} castShadow>
      <boxGeometry args={[args[0], 0.05, args[2] - 0.1]} />
      <meshStandardMaterial color="#475569" metalness={0.5} />
    </mesh>

    {/* Cable Tray (Rear) */}
    {type !== 'ISLAND' && (
      <group position={[0, 0.8, -args[2]/2 - 0.04]}>
        <mesh><boxGeometry args={[args[0], 0.08, 0.08]} /><meshStandardMaterial color="#334155" /></mesh>
      </group>
    )}
  </group>
);

export const LabChair: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    {/* Industrial Lab Stool */}
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.25, 0.25, 0.05]} /><meshStandardMaterial color="#334155" /></mesh>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.025, 0.025, 0.6]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} /></mesh>
    {/* Adjustable Seat */}
    <RoundedBox args={[0.38, 0.08, 0.38]} radius={0.04} position={[0, 0.6, 0]}>
      <meshStandardMaterial color="#1e293b" roughness={0.6} />
    </RoundedBox>
  </group>
);

export const TeleportRing: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={[position[0], 0.02, position[2]]}>
    <mesh rotation={[-Math.PI/2, 0, 0]}>
      <ringGeometry args={[0.2, 0.22, 32]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
    </mesh>
    <mesh rotation={[-Math.PI/2, 0, 0]}>
      <circleGeometry args={[0.06, 16]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
    </mesh>
  </group>
);

// --- CLEANROOM CEILING COMPONENTS (GMP COMPLIANT) ---

const CeilingPanel: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {/* Cleanroom Tile (Antistatic Surface) */}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.18, 0.58]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.05} />
    </mesh>
    {/* Exposed Ceiling Grid (Hygienic T-Bar) */}
    <mesh position={[0, -0.001, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.59, 0.6, 4, 1, Math.PI / 4]} />
      <meshBasicMaterial color="#cbd5e1" />
    </mesh>
  </group>
);

const RecessedLight: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {/* LED Light Panel (Softened Diffuser) */}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.1, 0.5]} />
      <meshBasicMaterial color="#cbd5e1" />
    </mesh>
    {/* Frame */}
    <mesh position={[0, -0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.55, 0.58, 4, 1, Math.PI / 4]} />
      <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.1} />
    </mesh>
    {/* Volumetric Soft Light Source (Reduced Intensity for comfort) */}
    <pointLight position={[0, -0.5, 0]} intensity={0.15} distance={8} color="#f0f9ff" />
  </group>
);

const HVACSupply: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {/* Square Supply Diffuser */}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.5, 0.5]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.2} />
    </mesh>
    {[0.1, 0.18].map((s, i) => (
      <mesh key={i} position={[0, -0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[s, s + 0.01, 4, 1, Math.PI / 4]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>
    ))}
  </group>
);

const HVACReturn: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {/* Rectangular Return Air Grille */}
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.8, 0.4]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.4} />
    </mesh>
    {Array.from({ length: 8 }).map((_, i) => (
      <mesh key={i} position={[0, -0.005, -0.16 + i * 0.045]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.7, 0.01]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>
    ))}
  </group>
);

const Sprinkler: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {/* Fire Sprinkler Head */}
    <mesh rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.04, 16]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} /></mesh>
    <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.005, 0.005, 0.06]} /><meshStandardMaterial color="#ef4444" /></mesh>
    <Sphere args={[0.015]} position={[0, -0.06, 0]}><meshStandardMaterial color="#ef4444" /></Sphere>
  </group>
);

const SmokeDetector: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {/* Industrial Smoke Detector */}
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.08, 0.08, 0.03, 32]} /><meshStandardMaterial color="#f8fafc" roughness={0.3} /></mesh>
    <mesh position={[0, -0.02, 0.04]}><circleGeometry args={[0.005, 16]} /><meshBasicMaterial color="#22c55e" /></mesh>
  </group>
);

const ReturnAirGrille: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh><planeGeometry args={[0.4, 0.6]} /><meshStandardMaterial color="#cbd5e1" metalness={0.6} /></mesh>
    {/* Slots */}
    {Array.from({ length: 12 }).map((_, i) => (
      <mesh key={i} position={[0, -0.25 + i * 0.045, 0.001]}>
        <planeGeometry args={[0.35, 0.015]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>
    ))}
  </group>
);

const RoomStatusPanel: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    {/* Background */}
    <mesh><planeGeometry args={[0.6, 0.4]} /><meshStandardMaterial color="#0f172a" /></mesh>
    {/* Status Indicator */}
    <group position={[0, 0.05, 0.01]}>
      <mesh position={[-0.22, 0, 0]}><circleGeometry args={[0.02, 16]} /><meshBasicMaterial color="#22c55e" /></mesh>
      <Text position={[0.02, 0, 0]} fontSize={0.035} color="#22c55e" fontWeight="bold" anchorX="center">IN OPERATION</Text>
    </group>
    {/* Location Label */}
    <Text position={[0, -0.08, 0.01]} fontSize={0.02} color="#cbd5e1">QC LAB - AREA A10</Text>
    {/* Instrumentation */}
    <group position={[0, -0.15, 0.01]}>
      <Text position={[-0.15, 0, 0]} fontSize={0.025} color="#22c55e" fontWeight="bold">22.0°C</Text>
      <Text position={[0.15, 0, 0]} fontSize={0.025} color="#ffffff" fontWeight="bold">50% RH</Text>
    </group>
  </group>
);
const GMPDoors: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    {/* Cleanroom Door Assembly (Integrated Frame, Header & Depth) */}
    <group position={[0, 1.05, -0.04]}>
      {/* Side and Top Frames (Brushed Stainless Steel / Light Grey Metal) */}
      <group>
        {/* Left Casing */}
        <mesh position={[-0.5, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 2.15, 0.16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.2} />
        </mesh>
        {/* Right Casing */}
        <mesh position={[0.5, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 2.15, 0.16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.2} />
        </mesh>
        {/* Top Header Frame (Clear & Horizontal) */}
        <mesh position={[0, 1.075, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.08, 0.18]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.2} />
        </mesh>
      </group>

      {/* Frame Reveal & Depth Shadows */}
      <mesh position={[0, 0, 0.01]}>
        <boxGeometry args={[0.96, 2.1, 0.14]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.4} />
      </mesh>

      {/* Door Leaf (Industrial Cleanroom Finish - Dark Muted Blue Matte) */}
      <group position={[0, 0, 0.06]}>
        {/* Main Body with Structural Mass */}
        <mesh castShadow>
          <boxGeometry args={[0.94, 2.1, 0.06]} />
          <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.1} />
        </mesh>
        {/* Perimeter Airtight Rubber Seal */}
        <mesh position={[0, 0, -0.032]}>
          <boxGeometry args={[0.96, 2.12, 0.01]} />
          <meshBasicMaterial color="#111827" />
        </mesh>

        {/* High-Fidelity Narrow Vision Panel (Reinforced Safety Glass) */}
        <group position={[0.22, 0.35, 0.032]}>
          {/* Glass with Blue-Grey Tint */}
          <mesh>
            <boxGeometry args={[0.12, 0.7, 0.01]} />
            <meshPhysicalMaterial color="#94a3b8" transparent opacity={0.3} transmission={1} roughness={0} thickness={0.05} />
          </mesh>
          {/* External Stainless Frame (Flush) */}
          <mesh position={[0, 0, 0.005]}>
            <boxGeometry args={[0.14, 0.72, 0.01]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.1} />
          </mesh>
        </group>

        {/* Stainless Steel Vertical Pull Handle (Proportionate) */}
        <group position={[-0.38, -0.1, 0.05]}>
           <mesh rotation={[0, 0, 0]}><cylinderGeometry args={[0.016, 0.016, 0.45]} /><meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.05} /></mesh>
           <mesh position={[0, 0.225, -0.03]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.06]} /><meshStandardMaterial color="#94a3b8" metalness={0.9} /></mesh>
           <mesh position={[0, -0.225, -0.03]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.06]} /><meshStandardMaterial color="#94a3b8" metalness={0.9} /></mesh>
        </group>

        {/* Industrial Hydraulic Door Closer (Articulated Arm & Body Assembly) */}
        <group position={[0.2, 0.98, 0.06]}>
          {/* Main Closer Body (Mounted to Door Leaf) */}
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.05, 0.05]} />
            <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, -0.02]}><boxGeometry args={[0.22, 0.04, 0.01]} /><meshBasicMaterial color="#000000" transparent opacity={0.3} /></mesh>

          {/* Articulated Linkage Arm (Two-Part Assembly) */}
          <group position={[-0.08, 0, -0.03]}>
             {/* Primary Arm (Pivot Joint to Closer) */}
             <mesh rotation={[0.5, 1.1, 0]}>
                <cylinderGeometry args={[0.006, 0.006, 0.2, 12]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.8} />
             </mesh>
             {/* Pivot Joint Hub */}
             <mesh position={[-0.15, 0.05, -0.12]}>
                <cylinderGeometry args={[0.01, 0.01, 0.02, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
             </mesh>
             {/* Secondary Arm (Connecting to Top Frame) */}
             <mesh position={[-0.07, 0.05, -0.14]} rotation={[Math.PI/2, 0, 0]}>
                <cylinderGeometry args={[0.005, 0.005, 0.15, 12]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.8} />
             </mesh>
             {/* Frame Mounting Bracket */}
             <mesh position={[0, 0.05, -0.18]}>
                <boxGeometry args={[0.04, 0.02, 0.04]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
             </mesh>
          </group>
        </group>

        {/* Brushed Stainless Steel Kick Plate */}
        <mesh position={[0, -0.85, 0.032]}>
          <planeGeometry args={[0.94, 0.35]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
        </mesh>
      </group>

      {/* Entrance Header Signage (Matte Premium Finish) */}
      <group position={[0, 1.35, 0.08]}>
         {/* Signage Panel with Realistic Depth & Border */}
         <mesh castShadow>
           <boxGeometry args={[1.2, 0.25, 0.04]} />
           <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.5} />
         </mesh>
         {/* Subtle Border Reveal */}
         <mesh position={[0, 0, -0.025]}>
           <boxGeometry args={[1.22, 0.27, 0.01]} />
           <meshStandardMaterial color="#94a3b8" metalness={0.5} />
         </mesh>
         <mesh position={[0, 0, -0.03]}><boxGeometry args={[1.24, 0.29, 0.01]} /><meshBasicMaterial color="#000000" transparent opacity={0.2} /></mesh>
         
         <group position={[0, 0.02, 0.025]}>
            <Text fontSize={0.06} color="white" fontWeight="bold">QUALITY CONTROL LABORATORY</Text>
            <Text position={[0, -0.06, 0]} fontSize={0.025} color="#ffffff" fontWeight="bold">CONTROLLED AREA</Text>
         </group>
      </group>

      {/* Threshold Floor Joint */}
      <mesh position={[0, -1.06, 0.08]}>
        <boxGeometry args={[1.08, 0.015, 0.12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
      </mesh>
    </group>

    {/* Unified Facility Monitoring & Access Control Panel (Premium Cleanroom Suite) */}
    <group position={[-0.8, 1.35, 0.05]}>
       {/* 1. Mounting Plate (Brushed Stainless Steel with Beveled Edge & Shadow) */}
       <group position={[0, -0.2, -0.01]}>
         <mesh castShadow>
           <boxGeometry args={[0.34, 0.95, 0.02]} />
           <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.2} />
         </mesh>
         <mesh position={[0, 0, -0.015]}><boxGeometry args={[0.36, 0.97, 0.01]} /><meshBasicMaterial color="#000000" transparent opacity={0.15} /></mesh>
       </group>

       {/* 2. Digital Environmental Monitor (Thermohygrometer) */}
       <group position={[0, 0.18, 0.01]}>
          <mesh><boxGeometry args={[0.26, 0.16, 0.02]} /><meshStandardMaterial color="#1e293b" metalness={0.4} /></mesh>
          <mesh position={[0, 0, 0.011]}><planeGeometry args={[0.24, 0.14]} /><meshBasicMaterial color="#0f172a" /></mesh>
          <group position={[0, 0, 0.012]}>
             <Text position={[0, 0.035, 0]} fontSize={0.024} color="#4ade80" fontWeight="bold">22.0 °C</Text>
             <Text position={[0, -0.02, 0]} fontSize={0.024} color="#38bdf8" fontWeight="bold">50% RH</Text>
             <Text position={[0, -0.055, 0]} fontSize={0.01} color="#94a3b8">ENVIRONMENTAL STATUS</Text>
          </group>
       </group>
       
       {/* 3. Magnehelic Pressure Indicator (Differential Pressure) */}
       <group position={[0, -0.08, 0.01]}>
          <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 0.03, 32]} /><meshStandardMaterial color="#cbd5e1" metalness={0.7} /></mesh>
          <mesh position={[0, 0, 0.016]}><circleGeometry args={[0.08, 32]} /><meshBasicMaterial color="#000000" /></mesh>
          <group position={[0, 0, 0.017]}>
             <Text position={[0, 0.01, 0]} fontSize={0.035} color="#4ade80" fontWeight="bold">+15 Pa</Text>
             <Text position={[0, -0.04, 0]} fontSize={0.01} color="white">ROOM PRESSURE</Text>
             {/* Analog-style tick marks (Simulated) */}
             <mesh position={[0, -0.02, 0]}><planeGeometry args={[0.08, 0.002]} /><meshBasicMaterial color="#334155" /></mesh>
          </group>
       </group>

       {/* 4. Biometric Security Access Reader (Card & Pin) */}
       <group position={[0, -0.34, 0.01]}>
          <mesh><boxGeometry args={[0.12, 0.18, 0.04]} /><meshStandardMaterial color="#1e293b" metalness={0.5} /></mesh>
          {/* Status LED (Green - ACCESS READY) */}
          <mesh position={[0, 0.055, 0.021]}><planeGeometry args={[0.08, 0.03]} /><meshBasicMaterial color="#14532d" /></mesh>
          <mesh position={[-0.03, 0.055, 0.022]}><circleGeometry args={[0.008, 16]} /><meshBasicMaterial color="#22c55e" /></mesh>
          <Text position={[0.015, 0.055, 0.022]} fontSize={0.012} color="#4ade80" fontWeight="bold">READY</Text>
          {/* Keypad/Scanner simulation */}
          <mesh position={[0, -0.03, 0.021]}><planeGeometry args={[0.08, 0.08]} /><meshStandardMaterial color="#334155" /></mesh>
          <Text position={[0, -0.075, 0.022]} fontSize={0.01} color="white" fontWeight="bold">SCAN CARD</Text>
       </group>

       {/* 5. Facility Room Status Panel */}
       <group position={[0, -0.56, 0.01]}>
          <mesh><planeGeometry args={[0.28, 0.12]} /><meshStandardMaterial color="#064e3b" /></mesh>
          <mesh position={[0, 0, -0.001]}><planeGeometry args={[0.3, 0.14]} /><meshStandardMaterial color="#0f172a" /></mesh>
          <group position={[0, 0, 0.01]}>
             <Text position={[0, 0.025, 0]} fontSize={0.02} color="#4ade80" fontWeight="bold">QC LABORATORY</Text>
             <Text position={[0, -0.02, 0]} fontSize={0.018} color="#4ade80" fontWeight="normal">IN OPERATION</Text>
          </group>
       </group>

       {/* Regulatory Notice */}
       <Text position={[0, -0.72, 0]} fontSize={0.014} color="#475569" fontWeight="bold">AUTHORIZED PERSONNEL ONLY</Text>
    </group>
  </group>
);


const WallPaneling: React.FC<{ args: [number, number], position: [number, number, number], rotation?: [number, number, number], accent?: boolean }> = ({ args, position, rotation = [0, 0, 0], accent = false }) => (
  <group position={position} rotation={rotation}>
    {/* Cleanroom Wall Panel (Sandwich Panel System) */}
    <mesh receiveShadow>
      <planeGeometry args={args} />
      <meshStandardMaterial color={accent ? "#f1f5f9" : "#f8fafc"} roughness={0.4} metalness={0.05} />
    </mesh>
    
    {/* Vertical Joint Reveal (Beveled Seams) */}
    {Array.from({ length: Math.ceil(args[0] / 1.2) + 1 }).map((_, i) => (
      <group key={`v-${i}`} position={[-args[0] / 2 + i * 1.2, 0, 0.005]}>
        <mesh><boxGeometry args={[0.008, args[1], 0.01]} /><meshStandardMaterial color="#cbd5e1" metalness={0.3} /></mesh>
        <mesh position={[0, 0, -0.005]}><boxGeometry args={[0.02, args[1], 0.01]} /><meshBasicMaterial color="#000000" transparent opacity={0.1} /></mesh>
      </group>
    ))}
    
    {/* Horizontal Joint Reveal (at 2.4m height) */}
    {args[1] > 2.4 && (
      <group position={[0, -args[1] / 2 + 2.4, 0.006]}>
        <mesh><boxGeometry args={[args[0], 0.006, 0.008]} /><meshStandardMaterial color="#cbd5e1" metalness={0.3} /></mesh>
        <mesh position={[0, -0.01, -0.005]}><boxGeometry args={[args[0], 0.02, 0.01]} /><meshBasicMaterial color="#000000" transparent opacity={0.1} /></mesh>
      </group>
    )}

    {/* Integral Hygienic Coved Skirting (Realistic 3D Radius Profile) */}
    <group position={[0, -args[1] / 2, 0.005]}>
      {/* Vertical Skirting Face (Stainless/Aluminium Finish) */}
      <mesh position={[0, 0.06, 0.015]}>
        <boxGeometry args={[args[0], 0.12, 0.01]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.2} />
      </mesh>
      
      {/* Top Radius Transition (Hygienic Slope) */}
      <mesh position={[0, 0.125, 0.005]} rotation={[-Math.PI / 4, 0, 0]}>
        <planeGeometry args={[args[0], 0.025]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.3} roughness={0.1} />
      </mesh>

      {/* Bottom Coved Curve (Floor-to-Wall Radius) */}
      <mesh position={[0, 0, 0.015]} rotation={[-Math.PI / 4, 0, 0]}>
        <planeGeometry args={[args[0], 0.05]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.2} roughness={0.4} />
      </mesh>

      {/* Contact Shadow on Floor (Subtle Ambient Occlusion) */}
      <mesh position={[0, 0.001, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[args[0], 0.12]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.1} />
      </mesh>
    </group>

    {/* Top Hygienic Cove (Ceiling Transition) */}
    <mesh position={[0, args[1] / 2 - 0.01, 0.02]} rotation={[Math.PI / 4, 0, 0]}>
      <planeGeometry args={[args[0], 0.05]} />
      <meshStandardMaterial color="#f1f5f9" roughness={0.1} />
    </mesh>
  </group>
);

const SafetyStation: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    {/* Emergency Shower & Eyewash (Industrial Yellow/Stainless) */}
    <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.02, 0.02, 2.4]} /><meshStandardMaterial color="#94a3b8" metalness={1} /></mesh>
    {/* Shower Head */}
    <group position={[0, 2.3, 0.4]}>
      <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.1, 0.15, 0.05]} /><meshStandardMaterial color="#eab308" /></mesh>
      <mesh position={[0, 0, -0.2]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.4]} /><meshStandardMaterial color="#94a3b8" /></mesh>
      {/* Pull Handle */}
      <mesh position={[0.2, -0.4, -0.1]}><cylinderGeometry args={[0.005, 0.005, 0.8]} /><meshStandardMaterial color="#ef4444" /></mesh>
    </group>
    {/* Eyewash Unit */}
    <group position={[0, 1.1, 0.3]}>
      <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.15, 0.12, 0.1]} /><meshStandardMaterial color="#94a3b8" /></mesh>
      <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.2, 0.02, 0.05]} /><meshStandardMaterial color="#eab308" /></mesh>
      <Text position={[0, 0.25, 0]} fontSize={0.03} color="#22c55e" fontWeight="bold">EMERGENCY EYEWASH</Text>
    </group>
    {/* Fire Extinguisher */}
    <group position={[0.5, 0.8, -0.05]}>
       <mesh castShadow><capsuleGeometry args={[0.06, 0.25]} /><meshStandardMaterial color="#ef4444" /></mesh>
       <mesh position={[0, 0.18, 0]}><boxGeometry args={[0.02, 0.08, 0.02]} /><meshStandardMaterial color="#334155" /></mesh>
       <Text position={[0, -0.2, 0]} fontSize={0.02} color="#ef4444" fontWeight="bold">FIRE EXTINGUISHER</Text>
    </group>
  </group>
);

const SafetySignage: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    {/* PPE Required Sign (Blue) */}
    <group position={[-0.3, 0, 0]}>
       <mesh><planeGeometry args={[0.2, 0.2]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
       <mesh position={[0, 0, -0.005]}><planeGeometry args={[0.22, 0.22]} /><meshBasicMaterial color="white" /></mesh>
       <Text position={[0, 0.02, 0.01]} fontSize={0.015} color="white" fontWeight="bold">PPE{"\n"}REQUIRED</Text>
    </group>
    {/* GMP Controlled Area (Green) */}
    <group position={[0, 0, 0]}>
       <mesh><planeGeometry args={[0.2, 0.2]} /><meshStandardMaterial color="#166534" /></mesh>
       <mesh position={[0, 0, -0.005]}><planeGeometry args={[0.22, 0.22]} /><meshBasicMaterial color="white" /></mesh>
       <Text position={[0, 0, 0.01]} fontSize={0.012} color="white" fontWeight="bold" textAlign="center">GMP{"\n"}CONTROLLED{"\n"}AREA</Text>
    </group>
    {/* Authorized Only (Red) */}
    <group position={[0.3, 0, 0]}>
       <mesh><planeGeometry args={[0.2, 0.2]} /><meshStandardMaterial color="#991b1b" /></mesh>
       <mesh position={[0, 0, -0.005]}><planeGeometry args={[0.22, 0.22]} /><meshBasicMaterial color="white" /></mesh>
       <Text position={[0, 0, 0.01]} fontSize={0.012} color="white" fontWeight="bold" textAlign="center">AUTHORIZED{"\n"}PERSONNEL{"\n"}ONLY</Text>
    </group>
  </group>
);

// --- MAIN ROOM COMPONENT ---

export const QCLabRoom: React.FC = () => {
  return (
    <group>
      {/* 1. SEAMLESS EPOXY FLOOR (Hygienic Light Grey-Blue Clinical Grade) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14.2, 10.2]} />
        <meshPhysicalMaterial 
          color="#cbd5e1" 
          roughness={0.4} 
          metalness={0.02}
          reflectivity={0.1}
          clearcoat={0.05}
          clearcoatRoughness={0.8}
          envMapIntensity={0.2}
        />
      </mesh>
      {/* Floor AO & Shadow Layer (Soft Ambient Contact) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <planeGeometry args={[14.2, 10.2]} />
        <meshStandardMaterial color="#64748b" transparent opacity={0.05} />
      </mesh>
      
      {/* 2. MODULAR CLEANROOM CEILING SYSTEM (Symmetrical Grid) */}
      <group position={[0, 3.5, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[14, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.1} />
        </mesh>
        
        {/* Precise Grid Layout (T-Bar Panels) */}
        {[-6, -4, -2, 0, 2, 4, 6].map(x => (
          [-4, -2, 0, 2, 4].map(z => {
            // Lighting Layout (Symmetrical rows)
            const isLight = (Math.abs(x) === 4 || x === 0) && (Math.abs(z) === 2);
            // HVAC Supply (Center & Outer edges)
            const isSupply = (Math.abs(x) === 2 || Math.abs(x) === 6) && (z === 0);
            // HVAC Return (Corners)
            const isReturn = (Math.abs(x) === 6 || x === 0) && (Math.abs(z) === 4);
            
            if (isLight) return <RecessedLight key={`${x}-${z}`} position={[x, -0.01, z]} />;
            if (isSupply) return <HVACSupply key={`${x}-${z}`} position={[x, -0.01, z]} />;
            if (isReturn) return <HVACReturn key={`${x}-${z}`} position={[x, -0.01, z]} />;
            return <CeilingPanel key={`${x}-${z}`} position={[x, -0.005, z]} />;
          })
        ))}

        {/* Technical Safety Fixtures (Symmetrical) */}
        <SmokeDetector position={[3, -0.015, 1]} />
        <SmokeDetector position={[-3, -0.015, -1]} />
        <Sprinkler position={[2, -0.015, 3]} />
        <Sprinkler position={[-2, -0.015, -3]} />
        <Sprinkler position={[5, -0.015, -4]} />
        <Sprinkler position={[-5, -0.015, 4]} />

        {/* Perimeter Hygiene Seal (Top Coved Corner) */}
        <mesh position={[0, -0.01, -4.99]} rotation={[Math.PI/4, 0, 0]}><planeGeometry args={[14, 0.05]} /><meshStandardMaterial color="#ffffff" /></mesh>
        <mesh position={[0, -0.01, 4.99]} rotation={[-Math.PI/4, 0, 0]}><planeGeometry args={[14, 0.05]} /><meshStandardMaterial color="#ffffff" /></mesh>
      </group>
      
      {/* 3. WALLS & PARTITIONS */}
      <group>
        {/* Rear Wall - Primary Branding */}
        <group position={[0, 1.75, -5]}>
          <WallPaneling args={[14, 3.5]} position={[0, 0, 0]} />
          <group position={[0, 1.2, 0.01]}>
             <Text fontSize={0.25} color="#1e3a8a" fontWeight="bold">QUALITY CONTROL LABORATORY</Text>
             <Text position={[0, -0.15, 0]} fontSize={0.06} color="#64748b">PHYSICAL, CHEMICAL, AND MICROBIOLOGICAL TESTING AREA</Text>
          </group>
          <SafetyStation position={[6.2, -0.9, 0.2]} rotation={[0, -Math.PI/2, 0]} />
        </group>
        
        {/* Front Wall with Cleanroom Door */}
        <group position={[0, 1.75, 5]} rotation={[0, Math.PI, 0]}>
          <WallPaneling args={[14, 3.5]} position={[0, 0, 0]} accent />
          <GMPDoors position={[0, -1.75, 0.05]} />
          <ReturnAirGrille position={[5, -1.15, 0.01]} />
        </group>

        {/* Left Wall (Instrument Suite) */}
        <group position={[-7, 1.75, 0]} rotation={[0, Math.PI / 2, 0]}>
           <WallPaneling args={[10, 3.5]} position={[0, 0, 0]} />
           <ReturnAirGrille position={[0, -1.15, 0.01]} />
        </group>
        
        {/* Right Wall (Modern Lab Glass Partition) */}
        <group position={[7, 1.75, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <WallPaneling args={[10, 3.5]} position={[0, 0, 0]} accent />
          {/* Large Observation Window with Beveled Frame */}
          <group position={[0, 0, 0.02]}>
            <mesh>
              <planeGeometry args={[8, 2.2]} />
              <meshPhysicalMaterial color="#e0f2fe" transparent opacity={0.15} transmission={1} roughness={0.05} thickness={0.05} />
            </mesh>
            <mesh position={[0, 0, -0.01]}>
              <boxGeometry args={[8.15, 2.35, 0.06]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.2} />
            </mesh>
            <Text position={[0, 1.25, 0.02]} fontSize={0.045} color="#1e3a8a" fontWeight="bold" anchorY="bottom">
              ANALYTICAL DEVELOPMENT WING
            </Text>
          </group>
          {/* Wall Instrumentation */}
          <RoomStatusPanel position={[-4, 0.5, 0.05]} />
          <SafetySignage position={[4, 0.5, 0.05]} />
          <ReturnAirGrille position={[4, -1.15, 0.01]} />
          <ReturnAirGrille position={[-4, -1.15, 0.01]} />
        </group>

        {/* Corner Ambient Occlusion (Subtle depth) */}
        {[[-6.98, -4.98], [6.98, -4.98], [-6.98, 4.98], [6.98, 4.98]].map((pos, i) => (
          <mesh key={i} position={[pos[0], 1.75, pos[1]]}>
            <boxGeometry args={[0.05, 3.5, 0.05]} />
            <meshBasicMaterial color="#000000" transparent opacity={0.05} />
          </mesh>
        ))}
      </group>

      {/* 4. INTEGRATED HYGIENIC TRANSITIONS */}
      <group>
        <mesh position={[0, 0.01, -4.985]} rotation={[-Math.PI / 4, 0, 0]}><planeGeometry args={[14, 0.08]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
        <mesh position={[0, 0.01, 4.985]} rotation={[Math.PI / 4, 0, 0]}><planeGeometry args={[14, 0.08]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
        <mesh position={[-6.985, 0.01, 0]} rotation={[0, Math.PI/2, Math.PI/4]}><planeGeometry args={[10, 0.08]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
        <mesh position={[6.985, 0.01, 0]} rotation={[0, -Math.PI/2, -Math.PI/4]}><planeGeometry args={[10, 0.08]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
      </group>

      {/* 5. LABORATORY BENCH LAYOUT (PREMIUM WORKFLOW) */}
      
      {/* LEFT WALL: Sample Receiving & Processing */}
      <LaboratoryBench position={[-6.3, 0, 2.8]} args={[1.5, 0.04, 0.8]} rotation={[0, Math.PI/2, 0]} />
      <LaboratoryBench position={[-6.3, 0, 0.8]} args={[2.0, 0.04, 0.8]} rotation={[0, Math.PI/2, 0]} />
      <LaboratoryBench position={[-6.3, 0, -1.5]} args={[1.8, 0.04, 0.8]} rotation={[0, Math.PI/2, 0]} type="DESK" />
      <LabChair position={[-5.3, 0, -1.5]} rotation={[0, Math.PI/2, 0]} />

      {/* REAR WALL: HPLC/UPLC Analytical Suite */}
      <LaboratoryBench position={[-4.5, 0, -4.3]} args={[3.5, 0.04, 0.8]} />
      <LaboratoryBench position={[0, 0, -4.3]} args={[3.5, 0.04, 0.8]} />
      <LaboratoryBench position={[4.5, 0, -4.3]} args={[3.5, 0.04, 0.8]} />

      {/* CENTRAL ISLAND: Physical Testing Island */}
      <LaboratoryBench position={[0, 0, 0]} args={[4.2, 0.04, 1.3]} type="ISLAND" />

      {/* RIGHT WALL: Wet Chemistry & Instrumentation */}
      <LaboratoryBench position={[6.3, 0, 0]} args={[4.0, 0.04, 0.8]} rotation={[0, -Math.PI/2, 0]} />
      <LabChair position={[5.3, 0, 1.0]} rotation={[0, -Math.PI/2, 0]} />

      {/* 6. TELEPORT RINGS */}
      <TeleportRing position={[-5, 0, 2.8]} />
      <TeleportRing position={[-5, 0, 0.8]} />
      <TeleportRing position={[-5, 0, -1.5]} />
      <TeleportRing position={[0, 0, -1.3]} />
      <TeleportRing position={[-4.5, 0, -3.2]} />
      <TeleportRing position={[4.5, 0, -3.2]} />
      <TeleportRing position={[5, 0, 0]} />
      <TeleportRing position={[0, 0, 4]} />
    </group>
  );
};

