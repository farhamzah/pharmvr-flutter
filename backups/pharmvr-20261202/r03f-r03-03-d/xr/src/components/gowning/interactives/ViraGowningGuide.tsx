import React from 'react';
import { Box, Sphere, Text, Billboard } from '@react-three/drei';
import { useGowningStore, GowningStep } from '../../../stores/useGowningStore';

const VIRA_DIALOGUES: Record<GowningStep, string> = {
  ENTERED: "Selamat datang di Gowning Room. Silakan ganti sepatu Anda di bench terlebih dahulu.",
  SHOE_CHANGE: "Bagus. Sekarang lanjutkan ke station Hand Hygiene untuk cuci tangan.",
  HAND_HYGIENE: "Bagus. Sekarang lanjutkan ke station Hand Hygiene untuk cuci tangan.",
  PPE_HAIR: "Gunakan Hair Cover terlebih dahulu untuk mencegah rambut menjadi sumber kontaminasi.",
  PPE_MASK: "Selanjutnya, gunakan Face Mask untuk menutup hidung dan mulut.",
  PPE_GOWN: "Gunakan Coverall Gown untuk menutupi tubuh Anda.",
  PPE_GLOVES: "Terakhir, gunakan sarung tangan steril (Gloves).",
  MIRROR_CHECK: "APD sudah lengkap. Lakukan inspeksi akhir di depan kaca, lalu menuju pintu produksi.",
  QUIZ: "Silakan jawab pertanyaan CPOB di panel pintu untuk verifikasi akhir.",
  PASSED: "Luar biasa! Pintu produksi telah terbuka. Silakan masuk."
};

export function ViraGowningGuide({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) {
  const currentStep = useGowningStore(state => state.currentStep);
  const errorCount = useGowningStore(state => state.errorCount);

  return (
    <group position={position} rotation={rotation}>
      {/* VIRA Hologram Body (Abstract/Clean) */}
      <Sphere args={[0.2, 16, 16]} position={[0, 1.4, 0]}>
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.8} emissive="#0ea5e9" emissiveIntensity={0.2} />
      </Sphere>
      <Box args={[0.3, 0.8, 0.2]} position={[0, 0.9, 0]}>
        <meshStandardMaterial color="#f8fafc" transparent opacity={0.6} />
      </Box>

      {/* Speech Bubble */}
      <Billboard position={[0, 1.8, 0]}>
        <Box args={[2.5, 0.6, 0.01]} position={[0, 0, -0.01]}>
          <meshBasicMaterial color="#0f172a" transparent opacity={0.8} />
        </Box>
        <Box args={[2.52, 0.62, 0.005]} position={[0, 0, -0.02]}>
          <meshBasicMaterial color="#38bdf8" />
        </Box>
        
        <Text position={[0, 0.15, 0]} fontSize={0.08} color="#38bdf8" fontWeight="bold">VIRA (AI Guide)</Text>
        <Text position={[0, -0.05, 0]} fontSize={0.07} color="white" maxWidth={2.3} textAlign="center">
          {errorCount > 0 && currentStep !== 'PASSED' 
            ? "Perhatian: Terdapat kesalahan urutan. Pastikan mengikuti prosedur dari atas ke bawah."
            : VIRA_DIALOGUES[currentStep]}
        </Text>
      </Billboard>
    </group>
  );
}
