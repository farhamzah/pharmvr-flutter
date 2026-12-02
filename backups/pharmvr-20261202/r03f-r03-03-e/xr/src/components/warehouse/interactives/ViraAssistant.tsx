import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Text, Box, Plane } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import * as THREE from 'three';
import { useWarehouseStore, TrainingStep } from '../../../stores/useWarehouseStore';
import ViraChatUI from './ViraChatUI';

const VIRA_DIALOGS: Record<TrainingStep, string[]> = {
  intro: [
    "Selamat datang! Saya VIRA. Kita akan belajar mengelola material sesuai CPOB.",
    "CPOB menjamin obat dibuat secara konsisten dan memenuhi standar mutu.",
    "Siap memulai misi hari ini?"
  ],
  receiving: [
    "Pertama, kita ke Receiving Dock. Semua bahan yang datang harus diperiksa kesesuaiannya.",
    "Pastikan truk pengirim bersih dan material tidak diletakkan langsung di lantai.",
    "Coba dekati palet material tersebut."
  ],
  inspection: [
    "Sekarang inspeksi fisiknya. Periksa apakah ada kerusakan pada segel atau kemasan.",
    "Kerusakan fisik bisa menyebabkan kontaminasi mikroba atau oksidasi.",
    "Klik pada kemasan untuk melakukan inspeksi."
  ],
  documentation: [
    "Penting! Cek Certificate of Analysis (CoA) dan Nomor Batch.",
    "CoA adalah bukti bahwa supplier telah menguji bahan ini sesuai spesifikasi.",
    "Verifikasi nomor batch pada dokumen vs label."
  ],
  quarantine: [
    "Hasil pemeriksaan awal OK. Sesuai CPOB, barang harus masuk Area Karantina.",
    "Beri label KUNING (Quarantine) agar tidak tertukar dengan bahan yang sudah rilis.",
    "Pindahkan material ke kotak kuning di lantai."
  ],
  sampling: [
    "Bahan dikarantina, saatnya sampling oleh tim QC.",
    "Pastikan kita menggunakan APD lengkap di dalam booth steril ini.",
    "Klik 'Perform Sampling' untuk memulai pengambilan sampel."
  ],
  qa_release: [
    "Hasil uji lab sudah keluar dan memenuhi syarat mutu.",
    "QA Manager sekarang memberikan status APPROVED (Rilis).",
    "Ganti label menjadi HIJAU (Approved)."
  ],
  storage: [
    "Langkah terakhir, simpan bahan di Rak Approved sesuai prinsip FEFO.",
    "FEFO (First Expired First Out) memastikan bahan yang cepat kadaluarsa dipakai lebih dulu.",
    "Simpan material di lokasi rak yang bercahaya hijau."
  ],
  summary: [
    "Luar biasa! Anda telah menjalankan prosedur penerimaan material dengan benar.",
    "Ingat, ketelitian di gudang adalah kunci keamanan obat bagi pasien.",
    "Mari kita lihat ringkasan performa Anda."
  ]
};

function ViraDialog({ step, scaffolding }: { step: TrainingStep, scaffolding: number }) {
  const dialogs = VIRA_DIALOGS[step] || ["..."];
  // Scaffolding logic: 
  // Level 0: Show all sentences (Modeling)
  // Level 1: Show only the last sentence (Coaching/Hint)
  // Level 2: Show generic hint (Independent)
  let text = "";
  if (scaffolding === 0) text = dialogs.join(" ");
  else if (scaffolding === 1) text = dialogs[dialogs.length - 1];
  else text = "Anda tahu apa yang harus dilakukan selanjutnya? Cek checklist Anda.";

  return (
    <Text
      position={[0, 0.1, 0.02]}
      fontSize={0.04}
      color="white"
      maxWidth={1.5}
      textAlign="center"
      anchorX="center"
      anchorY="middle"
      lineHeight={1.4}
    >
      {text}
    </Text>
  );
}

export default function ViraAssistant({ position = [0, 2, 0] }: { position?: [number, number, number] }) {
  const currentStep = useWarehouseStore(state => state.currentStep);
  const isChatOpen = useWarehouseStore(state => state.isChatOpen);
  const setChatOpen = useWarehouseStore(state => state.setChatOpen);
  const scaffoldingLevel = useWarehouseStore(state => state.scaffoldingLevel);
  
  const orbRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (orbRef.current) {
      orbRef.current.position.y = position[1] + Math.sin(state.clock.getElapsedTime() * 1.2) * 0.15;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += 0.01;
      ring1Ref.current.rotation.x += 0.005;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= 0.015;
      ring2Ref.current.rotation.y += 0.008;
    }
  });

  const dialogText = VIRA_DIALOGS[currentStep] || "...";

  return (
    <group position={position}>
      {/* VIRA | Holographic AI Guide */}
      <group ref={orbRef}>
        <Sphere args={[0.25, 32, 32]}>
          <MeshDistortMaterial
            color="#00e5ff"
            speed={4}
            distort={0.3}
            radius={1}
            emissive="#00e5ff"
            emissiveIntensity={2}
            transparent
            opacity={0.7}
          />
        </Sphere>
        
        {/* Holographic Rings */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[0.4, 0.01, 16, 100]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0.4} />
        </mesh>
        <mesh ref={ring2Ref}>
          <torusGeometry args={[0.35, 0.008, 16, 100]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.3} />
        </mesh>

        <Billboard position={[0, 0.45, 0]}>
          <Text fontSize={0.05} color="#00e5ff" fontWeight="bold">VIRA | Virtual GMP Guide</Text>
        </Billboard>

        {/* Dialog Bubble - VR Refactored */}
        {!isChatOpen && (
          <group position={[0, 0.9, 0]}>
            <Billboard>
              {/* Glass Panel */}
              <Box args={[1.7, 0.7, 0.02]} position={[0, 0, -0.01]}>
                <meshStandardMaterial color="#051218" transparent opacity={0.75} roughness={0.1} />
              </Box>
              {/* Cyan Border */}
              <Box args={[1.71, 0.71, 0.01]} position={[0, 0, -0.02]}>
                <meshBasicMaterial color="#00e5ff" transparent opacity={0.3} />
              </Box>
              
              <ViraDialog step={currentStep} scaffolding={scaffoldingLevel} />

              {/* ASK VIRA Button - VR Optimized */}
              <Interactive onSelect={() => setChatOpen(true)}>
                <group 
                  position={[0, -0.22, 0.03]} 
                  onClick={() => setChatOpen(true)}
                  onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                  onPointerOut={() => { document.body.style.cursor = 'default'; }}
                >
                  <Plane args={[0.8, 0.12]} material-color="#00e5ff" />
                  <Text fontSize={0.035} color="#0f172a" fontWeight="bold">TANYA VIRA (AI)</Text>
                </group>
              </Interactive>
            </Billboard>
          </group>
        )}
      </group>

      {/* Chat UI */}
      <Billboard>
        <ViraChatUI position={[0, 0.8, 0]} />
      </Billboard>
    </group>
  );
}

function Billboard({ children, position = [0, 0, 0] }: { children: React.ReactNode, position?: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ camera }) => {
    if (ref.current) {
      ref.current.lookAt(camera.position);
    }
  });
  return <group ref={ref} position={position}>{children}</group>;
}
