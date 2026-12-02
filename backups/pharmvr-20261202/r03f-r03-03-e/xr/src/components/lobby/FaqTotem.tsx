import React, { useState } from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import * as THREE from 'three';

const faqData = [
  { q: "Bagaimana cara berpindah tempat?", a: "Klik (atau tekan pelatuk kontroler) pada area lantai yang ingin Anda tuju untuk berpindah secara instan." },
  { q: "Apa itu CPOB/GMP?", a: "Standar industri farmasi untuk memastikan produk obat senantiasa memenuhi persyaratan mutu dan aman dikonsumsi." },
  { q: "Mengapa sterilitas sangat penting?", a: "Untuk mencegah kontaminasi mikroba atau partikel asing yang dapat membahayakan keselamatan pasien." },
  { q: "Apa fungsi Batch Record?", a: "Dokumen bukti tertulis dari seluruh langkah produksi untuk menjamin ketertelusuran (traceability) setiap produk." },
  { q: "Kapan saya bisa masuk ke area produksi?", a: "Setelah Anda menyelesaikan modul Gowning dan mendapatkan sertifikasi readiness dari sistem." },
];

export default function FaqTotem({ position = [-4.5, 0, 2.5], rotation = [0, Math.PI / 2, 0] }: { position?: [number, number, number], rotation?: [number, number, number] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  return (
    <group position={position} rotation={rotation}>
      {/* Main Totem Structure */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[0.8, 1.8, 0.1]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.1} metalness={0.05} />
      </mesh>
      
      {/* Header */}
      <mesh position={[0, 1.7, 0.055]}>
        <planeGeometry args={[0.8, 0.2]} />
        <meshStandardMaterial color="#0284c7" />
      </mesh>
      <Text position={[0, 1.7, 0.06]} fontSize={0.07} color="white" fontWeight="bold">
        PHARMVR FAQ
      </Text>

      {/* Questions List */}
      <group position={[0, 1.45, 0.06]}>
        {faqData.map((item, i) => (
          <Interactive key={i} onSelect={() => setSelectedIndex(i)}>
            <group 
              position={[0, -i * 0.15, 0]}
              onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { document.body.style.cursor = 'default'; }}
              onClick={() => setSelectedIndex(i)}
            >
              <mesh>
                <planeGeometry args={[0.75, 0.12]} />
                <meshStandardMaterial 
                  color={selectedIndex === i ? "#dbeafe" : "#ffffff"} 
                  transparent 
                  opacity={selectedIndex === i ? 1 : 0.8}
                />
              </mesh>
              <Text 
                position={[-0.35, 0, 0.005]} 
                fontSize={0.035} 
                color={selectedIndex === i ? "#0369a1" : "#1e293b"} 
                anchorX="left"
                maxWidth={0.7}
              >
                {`${i + 1}. ${item.q}`}
              </Text>
            </group>
          </Interactive>
        ))}
      </group>

      {/* Answer Panel */}
      <group position={[0, 0.35, 0.06]}>
        <mesh>
          <planeGeometry args={[0.75, 0.4]} />
          <meshStandardMaterial color="#0c4a6e" />
        </mesh>
        <Text 
          position={[0, 0.12, 0.01]} 
          fontSize={0.03} 
          color="#bae6fd" 
          fontWeight="bold"
        >
          JAWABAN:
        </Text>
        <Text 
          position={[0, -0.02, 0.01]} 
          fontSize={0.038} 
          color="#ffffff" 
          maxWidth={0.7}
          textAlign="center"
          lineHeight={1.4}
        >
          {selectedIndex !== null ? faqData[selectedIndex].a : "Pilih pertanyaan di atas untuk melihat jawaban."}
        </Text>
      </group>

      {/* Base */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.9, 0.04, 0.4]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}
