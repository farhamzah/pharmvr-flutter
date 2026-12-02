import React from 'react';
import { Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import * as THREE from 'three';

const flowSteps = [
  { title: "1. FORMULASI", desc: "Penimbangan bahan baku &\npenentuan formula zat aktif." },
  { title: "2. GRANULASI", desc: "Pencampuran serbuk &\npembentukan massa granul." },
  { title: "3. PENCETAKAN", desc: "Proses kempa menjadi tablet\natau pengisian kapsul." },
  { title: "4. COATING", desc: "Penyalutan tablet untuk\nstabilitas & estetika." },
  { title: "5. QC TESTING", desc: "Uji sterilitas, kadar zat,\n& waktu hancur produk." },
  { title: "6. PENGEMASAN", desc: "Blistering & pengemasan\nke dalam dus (sekunder)." },
];

export default function ProcessFlowMural({ position = [-5.8, 1.8, 2.5], rotation = [0, Math.PI / 2, 0] }: { position?: [number, number, number], rotation?: [number, number, number] }) {
  const [selectedStep, setSelectedStep] = React.useState<number | null>(null);

  return (
    <group position={position} rotation={rotation}>
      {/* Background Mural */}
      <mesh receiveShadow>
        <planeGeometry args={[5, 2.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.1} transparent opacity={0.9} />
      </mesh>
      
      {/* Header */}
      <mesh position={[0, 1.1, 0.01]}>
        <planeGeometry args={[5, 0.3]} />
        <meshStandardMaterial color="#0369a1" />
      </mesh>
      <Text position={[0, 1.1, 0.02]} fontSize={0.15} color="white" fontWeight="bold">
        ALUR PRODUKSI OBAT — INDUSTRIAL PHARMACY
      </Text>
      
      <Text position={[0, 0.85, 0.02]} fontSize={0.06} color="#475569" fontWeight="medium">
        Klik setiap langkah untuk mempelajari prosedur standar CPOB
      </Text>

      {/* Steps Grid */}
      <group position={[-2, 0.15, 0.02]}>
        {flowSteps.map((step, i) => {
          const x = (i % 3) * 2;
          const y = i >= 3 ? -0.85 : 0.25;
          const isActive = selectedStep === i;
          
          return (
            <group key={i} position={[x, y, 0]}>
              <Interactive onSelect={() => setSelectedStep(i)}>
                <mesh 
                  onClick={() => setSelectedStep(i)}
                  onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                  onPointerOut={() => { document.body.style.cursor = 'default'; }}
                >
                  <circleGeometry args={[0.25, 32]} />
                  <meshStandardMaterial color={isActive ? "#0ea5e9" : "#0369a1"} emissive={isActive ? "#0ea5e9" : "#000000"} emissiveIntensity={0.5} />
                </mesh>
              </Interactive>

              <Text position={[0, 0, 0.01]} fontSize={0.12} color="white" fontWeight="bold">
                {i + 1}
              </Text>
              
              <Text position={[0, -0.35, 0]} fontSize={0.09} color="#1e3a5f" fontWeight="bold">
                {step.title}
              </Text>
            </group>
          );
        })}
      </group>

      {/* DETAIL OVERLAY */}
      {selectedStep !== null && (
        <group position={[0, 0, 0.2]}>
          <mesh onClick={() => setSelectedStep(null)}>
            <planeGeometry args={[4.8, 2.3]} />
            <meshBasicMaterial color="#0f172a" transparent opacity={0.85} />
          </mesh>
          <Text position={[0, 0.6, 0.01]} fontSize={0.18} color="#38bdf8" fontWeight="bold">
            {flowSteps[selectedStep].title}
          </Text>
          <Text position={[0, 0, 0.01]} fontSize={0.1} color="white" textAlign="center" maxWidth={4.2} lineHeight={1.5}>
            {flowSteps[selectedStep].desc}
          </Text>
          <Text 
            position={[0, -0.7, 0.01]} 
            fontSize={0.07} 
            color="#94a3b8" 
            onClick={() => setSelectedStep(null)}
            onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
          >
            [ KLIK MANA SAJA UNTUK MENUTUP ]
          </Text>
        </group>
      )}

      {/* Footer */}
      <Text position={[0, -1.1, 0.02]} fontSize={0.05} color="#64748b">
        BPOM RI  •  WHO-GMP  •  ISO 14001 ENVIRONMENTAL SYSTEM
      </Text>
    </group>
  );
}
