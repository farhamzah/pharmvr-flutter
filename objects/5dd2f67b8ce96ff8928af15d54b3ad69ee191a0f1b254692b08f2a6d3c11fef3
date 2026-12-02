import React from 'react';
import { Text, Box, Cylinder, Sphere, Billboard, RoundedBox } from '@react-three/drei';
import { COLORS } from './MixingConstants';
import { useMixingStore } from '../../stores/useMixingStore';

// --- INDUSTRIAL MATERIAL PROPS ---

export const StainlessTable: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    {/* Table Top (Heavy Duty Brushed Stainless) */}
    <RoundedBox position={[0, 0.8, 0]} args={[1.8, 0.08, 1.0]} radius={0.02} smoothness={4} castShadow>
       <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
    </RoundedBox>
    
    {/* Under-shelf for Tools */}
    <mesh position={[0, 0.35, 0]} castShadow>
       <boxGeometry args={[1.7, 0.03, 0.9]} />
       <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
    </mesh>

    {/* Legs with Reinforced Brackets */}
    {[[-0.8, -0.4], [-0.8, 0.4], [0.8, -0.4], [0.8, 0.4]].map(([x, z], i) => (
       <group key={i} position={[x, 0.4, z]}>
          <mesh><cylinderGeometry args={[0.04, 0.04, 0.8, 16]} /><meshStandardMaterial color="#94a3b8" metalness={0.9} /></mesh>
          {/* Support Brackets */}
          <mesh position={[0, 0.35, 0]} rotation={[0, 0, x > 0 ? -0.5 : 0.5]}>
             <boxGeometry args={[0.2, 0.02, 0.02]} /><meshStandardMaterial color="#64748b" />
          </mesh>
          {/* Leveling Feet (Black Rubber/Steel) */}
          <mesh position={[0, -0.4, 0]}><cylinderGeometry args={[0.05, 0.06, 0.04, 16]} /><meshStandardMaterial color="#1e293b" /></mesh>
       </group>
    ))}
  </group>
);

export const IndustrialTrolley: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.1, 0]}><boxGeometry args={[1.0, 0.05, 0.7]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
    <mesh position={[0, 0.5, 0]}><boxGeometry args={[1.0, 0.05, 0.7]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
    <mesh position={[-0.45, 0.5, 0]} rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.02, 0.02, 0.8]} /><meshStandardMaterial color="#334155" /></mesh>
    {[[-0.4, -0.3], [-0.4, 0.3], [0.4, -0.3], [0.4, 0.3]].map(([x, z], i) => (
       <mesh key={i} position={[x, 0.05, z]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.04]} /><meshStandardMaterial color="#1e293b" /></mesh>
    ))}
  </group>
);

export const ExcipientContainer: React.FC<{ 
  position: [number, number, number], 
  label: string, 
  subLabel: string, 
  materialId: string,
  batchNo: string,
  function: string
}> = ({ position, label, subLabel, materialId, batchNo, function: func }) => {
  const { verifyMaterial, verifiedMaterials } = useMixingStore();
  const isVerified = verifiedMaterials.includes(materialId);
  
  return (
    <group position={position} onClick={() => verifyMaterial(materialId)}>
      {/* Canister Body (Industrial Tapered Stainless) */}
      <mesh position={[0, 0.2, 0]} castShadow>
         <cylinderGeometry args={[0.16, 0.14, 0.4, 32]} />
         <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.05} />
      </mesh>
      {/* Structural Ribs */}
      {[0.1, 0.3].map(y => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI/2, 0, 0]}>
           <torusGeometry args={[0.161, 0.005, 8, 32]} />
           <meshStandardMaterial color="#94a3b8" />
        </mesh>
      ))}
      
      {/* Lid with Heavy Duty Clamp Ring */}
      <group position={[0, 0.4, 0]}>
         <mesh><cylinderGeometry args={[0.17, 0.17, 0.05, 32]} /><meshStandardMaterial color="#cbd5e1" metalness={1} /></mesh>
         <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.175, 0.01, 8, 32]} />
            <meshStandardMaterial color="#475569" metalness={1} />
         </mesh>
         <mesh position={[0.18, 0, 0]} rotation={[0, 0, 0.4]}>
            <boxGeometry args={[0.02, 0.06, 0.04]} /><meshStandardMaterial color="#334155" />
         </mesh>
      </group>

      {/* Industrial GMP Label (Front-Facing) */}
      <group position={[0, 0.22, 0.162]}>
         <mesh><planeGeometry args={[0.22, 0.28]} /><meshStandardMaterial color="#ffffff" /></mesh>
         {/* Verification Border */}
         <mesh position={[0, 0, -0.001]}><planeGeometry args={[0.23, 0.29]} /><meshBasicMaterial color={isVerified ? "#22c55e" : "#e2e8f0"} /></mesh>
         
         <Text position={[0, 0.11, 0.001]} fontSize={0.018} color="#1e3a8a" fontWeight="bold" maxWidth={0.2}>{label}</Text>
         <Text position={[-0.1, 0.06, 0.001]} fontSize={0.014} color="#475569" anchorX="left">CAT: {func}</Text>
         <Text position={[-0.1, 0.02, 0.001]} fontSize={0.014} color="#475569" anchorX="left">LOT: {batchNo}</Text>
         
         <group position={[0, -0.06, 0.001]}>
            <mesh><planeGeometry args={[0.18, 0.04]} /><meshBasicMaterial color={isVerified ? "#dcfce7" : "#fef2f2"} /></mesh>
            <Text position={[0, 0, 0.001]} fontSize={0.014} color={isVerified ? "#166534" : "#991b1b"} fontWeight="bold">
               {isVerified ? "IDENTITY VERIFIED" : "PENDING QC"}
            </Text>
         </group>
         
         {/* Detailed Barcode */}
         <group position={[0, -0.11, 0.001]}>
            {Array.from({ length: 12 }).map((_, i) => (
               <mesh key={i} position={[-0.08 + i * 0.015, 0, 0]}><planeGeometry args={[0.005 + Math.random()*0.008, 0.03]} /><meshBasicMaterial color="black" /></mesh>
            ))}
         </group>
      </group>
    </group>
  );
};

export const MeasuringScale: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
     {/* Scale Base Unit */}
     <RoundedBox position={[0, 0.03, 0]} args={[0.45, 0.08, 0.45]} radius={0.02} smoothness={4}>
        <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
     </RoundedBox>
     {/* Precision Weighing Pan */}
     <group position={[0, 0.075, 0]}>
        <mesh><cylinderGeometry args={[0.19, 0.19, 0.015, 32]} /><meshStandardMaterial color="#f1f5f9" metalness={1} roughness={0.05} /></mesh>
        <mesh position={[0, -0.01, 0]}><cylinderGeometry args={[0.15, 0.15, 0.01, 32]} /><meshStandardMaterial color="#94a3b8" /></mesh>
     </group>
     {/* High-Contrast LCD Console */}
     <group position={[0, 0.04, 0.24]} rotation={[-Math.PI/4, 0, 0]}>
        <mesh><boxGeometry args={[0.22, 0.1, 0.03]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <mesh position={[0, 0, 0.016]}><planeGeometry args={[0.18, 0.06]} /><meshStandardMaterial color="#020617" /></mesh>
        <Text position={[0.07, 0, 0.02]} fontSize={0.035} color="#4ade80" fontWeight="bold" anchorX="right">0.000</Text>
        <Text position={[0.08, -0.01, 0.02]} fontSize={0.015} color="#4ade80" anchorX="left">kg</Text>
     </group>
  </group>
);

export const IndustrialScoop: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
     {/* Scoop Bowl */}
     <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI/2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.12, 32, 1, true, 0, Math.PI]} />
        <meshStandardMaterial color="#cbd5e1" side={2} metalness={0.9} />
     </mesh>
     <mesh position={[0, -0.015, 0]} rotation={[Math.PI/2, 0, 0]}><circleGeometry args={[0.03, 32]} /><meshStandardMaterial color="#cbd5e1" side={2} /></mesh>
     {/* Handle */}
     <mesh position={[0.1, 0, 0]} rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.008, 0.008, 0.1]} /><meshStandardMaterial color="#94a3b8" metalness={0.9} /></mesh>
  </group>
);

export const ProductDrum: React.FC<{ position: [number, number, number], label: string }> = ({ position, label }) => (
  <group position={position}>
     {/* Heavy Duty Plastic/Steel Hybrid Drum */}
     <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.9, 32]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.2} metalness={0.3} />
     </mesh>
     {/* Reinforcement Rings */}
     {[0.2, 0.45, 0.7].map(y => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI/2, 0, 0]}>
           <torusGeometry args={[0.321, 0.01, 8, 32]} />
           <meshStandardMaterial color="#0f172a" />
        </mesh>
     ))}
     {/* Drum Lid with Locking Clamp */}
     <group position={[0, 0.9, 0]}>
        <mesh><cylinderGeometry args={[0.33, 0.33, 0.06, 32]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} /></mesh>
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI/2, 0, 0]}><torusGeometry args={[0.335, 0.012, 8, 32]} /><meshStandardMaterial color="#475569" metalness={1} /></mesh>
     </group>
     
     {/* Large Status Label */}
     <Billboard position={[0, 1.05, 0]}>
        <group>
           <mesh><planeGeometry args={[0.7, 0.25]} /><meshStandardMaterial color="#059669" opacity={0.9} transparent /></mesh>
           <Text position={[0, 0.02, 0.01]} fontSize={0.05} color="white" fontWeight="bold" textAlign="center">{label}</Text>
           <Text position={[0, -0.08, 0.01]} fontSize={0.025} color="#dcfce7">QUALITY RELEASED</Text>
        </group>
     </Billboard>
  </group>
);

export const ProcessArrow: React.FC<{ position: [number, number, number], rotation?: [number, number, number], label: string }> = ({ position, rotation = [0, 0, 0], label }) => (
  <group position={position} rotation={rotation}>
     <mesh rotation={[-Math.PI/2, 0, 0]}>
        <planeGeometry args={[1.5, 0.3]} />
        <meshBasicMaterial color="#facc15" transparent opacity={0.3} />
     </mesh>
     <Text position={[0, 0.01, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.08} color="#eab308" fontWeight="bold">{label} →</Text>
  </group>
);
