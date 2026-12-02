import React from 'react';
import { Text, RoundedBox, Billboard } from '@react-three/drei';
import { useMixingStore } from '../../stores/useMixingStore';

import { COLORS } from './MixingConstants';
import { MixingEducationPanel } from './ui/MixingEducationPanel';
import { MixingQuizPanel } from './ui/MixingQuizPanel';
import { 
  StainlessTable, 
  IndustrialTrolley, 
  ExcipientContainer, 
  MeasuringScale, 
  IndustrialScoop, 
  ProductDrum, 
  ProcessArrow 
} from './MixingMaterials';
import { PremiumLabel } from '../ui/PremiumAssets';
import CleanroomDoor from '../cleanroom/CleanroomDoor';
import CleanroomFloor from '../cleanroom/CleanroomFloor';
import CleanroomCeiling from '../cleanroom/CleanroomCeiling';
import CleanroomLight from '../cleanroom/CleanroomLight';
import HVACSupply from '../cleanroom/HVACSupply';
import { cleanroomTheme } from '../cleanroom/cleanroomTheme';



const Hotspot: React.FC<{ position: [number, number, number], title: string, description: string }> = ({ position, title, description }) => {
  const [active, setActive] = React.useState(false);
  return (
    <group position={position}>
      <mesh onPointerOver={() => setActive(true)} onPointerOut={() => setActive(false)} onClick={() => setActive(!active)}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.6} />
      </mesh>
      <mesh scale={0.5}>
         <sphereGeometry args={[0.02, 16, 16]} />
         <meshBasicMaterial color="#06b6d4" />
      </mesh>
      {active && (
        <Billboard position={[0.2, 0.2, 0]}>
           <group>
              <mesh>
                 <planeGeometry args={[1.0, 0.4]} />
                 <meshBasicMaterial color="#0c112b" transparent opacity={0.9} />
              </mesh>
              <mesh position={[0, 0, -0.001]}>
                 <planeGeometry args={[1.02, 0.42]} />
                 <meshBasicMaterial color="#06b6d4" />
              </mesh>
              <Text position={[0, 0.1, 0.01]} fontSize={0.06} color="#22d3ee" fontWeight="bold" maxWidth={0.9}>{title}</Text>
              <Text position={[0, -0.05, 0.01]} fontSize={0.035} color="white" maxWidth={0.8} textAlign="center">{description}</Text>
           </group>
        </Billboard>
      )}
    </group>
  );
};



// --- MAIN ENVIRONMENT ASSEMBLY ---
export const DryMixingEnvironment: React.FC = () => {
  const { verifyMaterial, verifiedMaterials, addExcipient, setMessage, status } = useMixingStore();
  
  return (
    <group>
      {/* 1. FLOOR — Reusable CleanroomFloor */}
      <CleanroomFloor width={10.2} depth={10.2} color={cleanroomTheme.floorColor} />

      {/* Safety Yellow Zone Marking */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <ringGeometry args={[3.18, 3.2, 64]} />
        <meshBasicMaterial color="#d8a640" transparent opacity={0.24} depthWrite={false} />
      </mesh>

      {/* Floor coved strips hidden for now: they read as pipe-like white bars on the cleanroom floor. */}

      {/* 2. MODULAR CLEANROOM SANDWICH PANEL WALLS (4m) */}
      <group>
        {/* Back Wall */}
        <mesh position={[0, 2, -5]}><boxGeometry args={[10, 4, 0.1]} /><meshStandardMaterial color={COLORS.wall} /></mesh>
        {/* Front Wall */}
        <mesh position={[0, 2, 5]}><boxGeometry args={[10, 4, 0.1]} /><meshStandardMaterial color={COLORS.wall} /></mesh>
        
        {/* Left Wall with Inlet Door */}
        <group position={[-5, 2, 0]} rotation={[0, Math.PI / 2, 0]}>
           <mesh><boxGeometry args={[10, 4, 0.1]} /><meshStandardMaterial color={COLORS.wall} /></mesh>
           {/* Vertical Panel Joints */}
           {[-4, -2, 0, 2, 4].map(x => (
              <mesh key={x} position={[x, 0, 0.051]}><planeGeometry args={[0.008, 4]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
           ))}
           <CleanroomDoor position={[-2, -2, 0.07]} label="FINAL MIXING ROOM" subLabel="Controlled Production Area" width={1.2} doorType="single" hasWindow hasHandle status="restricted" />
        </group>

        {/* Right Wall with Outlet Door */}
        <group position={[5, 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
           <mesh><boxGeometry args={[10, 4, 0.1]} /><meshStandardMaterial color={COLORS.wall} /></mesh>
           {/* Vertical Panel Joints */}
           {[-4, -2, 0, 2, 4].map(x => (
              <mesh key={x} position={[x, 0, 0.051]}><planeGeometry args={[0.008, 4]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
           ))}
           <CleanroomDoor position={[2, -2, 0.07]} label="FINAL MIXING ROOM" subLabel="Controlled Production Area" width={1.2} doorType="single" hasWindow hasHandle status="available" />
           
           {/* Return Air Grilles (Lower Wall) */}
           {[-3, 0, 3].map(x => (
              <group key={x} position={[x, -1.6, 0.052]}>
                 <mesh><planeGeometry args={[0.6, 0.3]} /><meshStandardMaterial color="#94a3b8" transparent opacity={0.5} /></mesh>
                 <mesh position={[0, 0, 0.001]}><ringGeometry args={[0.28, 0.32, 4, 1]} /><meshBasicMaterial color="#94a3b8" /></mesh>
              </group>
           ))}
        </group>
      </group>

      {/* 3. CEILING — Reusable CleanroomCeiling + CleanroomLight + HVACSupply */}
      <CleanroomCeiling
        width={10.2}
        depth={10.2}
        position={[0, 4, 0]}
        showGrid={true}
        panelSize={1.2}
      />

      {/* LED Panels on ceiling */}
      {[-3.6, -1.2, 1.2, 3.6].map(x =>
        [-3.6, 1.2, 3.6].map(z => (
          <CleanroomLight
            key={`light-${x}-${z}`}
            position={[x, 4 - 0.01, z]}
            width={1.1}
            length={0.55}
          />
        ))
      )}

      {/* HVAC Supply Diffusers */}
      {[[-2.4, -2.4], [-2.4, 2.4], [2.4, -2.4], [2.4, 2.4]].map((pos, i) => (
        <HVACSupply
          key={`hvac-${i}`}
          position={[pos[0], 4 - 0.01, pos[1]]}
          size={0.6}
          label="HEPA FILTER"
        />
      ))}

      {/* 4. MATERIALS & STAGING */}
      {/* Dried Granules Entry (Inlet Area) */}
      <group position={[-3.5, 0.01, -3.5]} onClick={() => verifyMaterial("DRIED_GRANULES")}>
         <IndustrialTrolley position={[0, 0, 0]} rotation={[0, 0.5, 0]} />
         <mesh position={[0, 0.6, 0]} castShadow>
            <RoundedBox args={[0.8, 0.8, 0.8]} radius={0.1}>
               <meshStandardMaterial 
                 color={verifiedMaterials.includes("DRIED_GRANULES") ? "#22c55e" : COLORS.stainless} 
                 metalness={0.8} 
                 roughness={0.1}
               />
            </RoundedBox>
         </mesh>
         <PremiumLabel position={[0, 1.35, 0]} text="Dried Granules" subText="Verify Material" width={0.5} />
         <Hotspot position={[0, 0.8, 0.45]} title="Dried Granules" description="Granul dari pengeringan FBD. Pastikan kadar air (LOD) sudah sesuai spesifikasi." />
      </group>

      {/* Excipient Weighing & Prep Station */}
      <group position={[3.8, 0.01, -1.2]} rotation={[0, -Math.PI/2, 0]}>
         <StainlessTable position={[0, 0, 0]} />
         <PremiumLabel position={[0, 1.45, 0]} text="Lubricant Station" subText="Glidant Addition" width={0.62} />
         <group position={[-0.45, 0.8, 0]} onClick={() => { verifyMaterial("MAGNESIUM_STEARATE"); addExcipient("MG_STEARATE"); }}>
            <ExcipientContainer 
               position={[0, 0, 0]} 
               label="Mg Stearate" 
               subLabel="Lubricant" 
               materialId="MAGNESIUM_STEARATE"
               batchNo="EXC-MGS-2024"
               function="Lubricant"
            />
            <Hotspot position={[0, 0.5, 0]} title="Mg Stearate" description="Ditambahkan di akhir blending untuk mencegah granul menempel pada punch saat kompresi." />
         </group>
         <group position={[0.45, 0.8, 0]} onClick={() => { verifyMaterial("AEROSIL"); addExcipient("AEROSIL"); }}>
            <ExcipientContainer 
               position={[0, 0, 0]} 
               label="Aerosil" 
               subLabel="Glidant" 
               materialId="AEROSIL"
               batchNo="EXC-AER-2024"
               function="Glidant"
            />
            <Hotspot position={[0, 0.5, 0]} title="Aerosil" description="Meningkatkan sifat alir (flowability) granul ke dalam die." />
         </group>
         <group position={[0, 0.8, 0.2]}>
            <MeasuringScale position={[0, 0, 0]} />
         </group>
      </group>

      {/* Final Blend Output (Outlet Area) */}
      <group position={[3.5, 0.01, 3.5]} onClick={() => { if (status === 'COMPLETED') setMessage("Final blend siap dikirim ke Tabletting.", "success"); }}>
         <IndustrialTrolley position={[0, 0, 0]} rotation={[0, -0.3, 0]} />
         <ProductDrum position={[0, 0.1, 0]} label="FINAL BLEND\nBatch: FMX-001" />
         <PremiumLabel position={[0, 1.15, 0]} text="Final Blend Bin" subText={status === 'COMPLETED' ? "READY" : "WAITING"} width={0.5} />
      </group>

      {/* 5. UI, SOP & MONITORING */}
      <SOPBoard />
      <BMRPanel />
      <MixingEducationPanel />
      <MixingQuizPanel />
      <FacilityGauges />
      
      {/* Room Identification */}
      <PremiumLabel 
        position={[0, 3.4, -4.94]} 
        text="RUANG PENCAMPURAN AKHIR"
        subText="FINAL MIXING - AREA 04"
        width={1.4} 
      />
    </group>
  );
};

const FacilityGauges: React.FC = () => (
  <group position={[-4.94, 2.2, 3]} rotation={[0, Math.PI / 2, 0]}>
     {/* Magnehelic Differential Pressure Gauge */}
     <group position={[0, 0.5, 0]}>
        <mesh position={[0, 0, -0.02]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 0.04, 32]} /><meshStandardMaterial color="#334155" /></mesh>
        <mesh position={[0, 0, 0]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.11, 0.11, 0.01, 32]} /><meshStandardMaterial color="#fff" /></mesh>
        <Text position={[0, -0.04, 0.01]} fontSize={0.02} color="black" fontWeight="bold">Pa</Text>
        <Text position={[0, 0.02, 0.01]} fontSize={0.05} color="#1e3a8a" fontWeight="bold">+15.2</Text>
        <Text position={[0, -0.18, 0]} fontSize={0.04} color="#64748b" fontWeight="bold">DP</Text>
     </group>
     
     {/* Digital Thermohygrometer */}
     <group position={[0, -0.5, 0]}>
        <mesh><boxGeometry args={[0.4, 0.6, 0.05]} /><meshStandardMaterial color="#1e293b" /></mesh>
        <mesh position={[0, 0, 0.026]}><planeGeometry args={[0.35, 0.55]} /><meshStandardMaterial color="#020617" /></mesh>
        <Text position={[0, 0.18, 0.03]} fontSize={0.03} color="#94a3b8">TEMP</Text>
        <Text position={[0, 0.08, 0.03]} fontSize={0.08} color="#4ade80" fontWeight="bold">21.8°C</Text>
        <Text position={[0, -0.08, 0.03]} fontSize={0.03} color="#94a3b8">HUM</Text>
        <Text position={[0, -0.18, 0.03]} fontSize={0.08} color="#4ade80" fontWeight="bold">42% RH</Text>
     </group>
  </group>
);
const SOPBoard: React.FC = () => (
  <group position={[4.94, 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
     <mesh><boxGeometry args={[1.5, 2.2, 0.05]} /><meshStandardMaterial color="#1e293b" /></mesh>
     <mesh position={[0, 0, 0.026]}><planeGeometry args={[1.4, 2.1]} /><meshStandardMaterial color="#f8fafc" /></mesh>
     <Text position={[0, 0.95, 0.03]} fontSize={0.055} color="#1e3a8a" fontWeight="bold">SOP: FINAL MIXING PROCESS</Text>
     <group position={[-0.65, 0.8, 0.03]}>
        {[
          "1. Periksa kebersihan ruang & alat.",
          "2. Verifikasi identitas material granul.",
          "3. Timbang eksipien (Mg Stearate, Aerosil).",
          "4. Masukkan granul ke dalam IBC Bin.",
          "5. Kunci pengaman (Clamping) IBC Bin.",
          "6. Tutup safety guard area mixing.",
          "7. Set parameter speed & waktu final mixing.",
          "8. Jalankan final mixing sesuai timer BMR.",
          "9. Transfer final blend ke bin produk."
        ].map((text, i) => (
           <Text key={i} position={[0, -i * 0.18, 0]} fontSize={0.035} color="#334155" anchorX="left" maxWidth={1.3}>
              {text}
           </Text>
        ))}
     </group>
     <mesh position={[0, -0.95, 0.03]}><planeGeometry args={[1.3, 0.1]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
     <Text position={[0, -0.95, 0.04]} fontSize={0.025} color="#64748b" fontWeight="bold">DOC NO: PharmVR/SOP/MIX/001-C</Text>
  </group>
);

const BMRPanel: React.FC = () => (
  <group position={[-4.94, 2, 1.5]} rotation={[0, Math.PI / 2, 0]}>
     <mesh><boxGeometry args={[1.2, 1.6, 0.05]} /><meshStandardMaterial color="#0f172a" /></mesh>
     <mesh position={[0, 0, 0.026]}><planeGeometry args={[1.1, 1.5]} /><meshStandardMaterial color="#ffffff" /></mesh>
     <Text position={[0, 0.65, 0.03]} fontSize={0.046} color="#b91c1c" fontWeight="bold">IPC / BMR STATION</Text>
     <group position={[-0.5, 0.5, 0.03]}>
        {[
          ["Batch No:", "FMX-001"],
          ["Product:", "Glibenclamide 5mg"],
          ["Target Weight:", "250.0 kg"],
          ["Base Granule:", "248.5 kg"],
          ["Mg Stearate:", "1.0 kg"],
          ["Aerosil:", "0.5 kg"]
        ].map(([label, val], i) => (
           <group key={i} position={[0, -i * 0.12, 0]}>
              <Text position={[0, 0, 0]} fontSize={0.03} color="#475569" anchorX="left">{label}</Text>
              <Text position={[0.4, 0, 0]} fontSize={0.03} color="#1e293b" anchorX="left" fontWeight="bold">{val}</Text>
           </group>
        ))}
     </group>
     <mesh position={[0, -0.6, 0.03]}><planeGeometry args={[1.0, 0.15]} /><meshStandardMaterial color="#f1f5f9" /></mesh>
     <Text position={[0, -0.6, 0.04]} fontSize={0.025} color="#059669" fontWeight="bold">BMR STATUS: IN-PROCESS</Text>
  </group>
);
