import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { PHARMA_COLORS } from '../../shared/materials/pharmaMaterials';

const SOPS = [
  { id: 1, title: 'SOP Personalia', desc: 'Hanya personel berwenang yang boleh masuk area produksi. Wajib sehat dan melapor jika sakit.' },
  { id: 2, title: 'SOP Hygiene', desc: 'Cuci tangan sesuai prosedur WHO sebelum memakai sarung tangan.' },
  { id: 3, title: 'SOP Gowning', desc: 'Kenakan pakaian kerja, hairnet, masker, dan cover shoe sesuai urutan (Head-to-Toe).' },
  { id: 4, title: 'SOP Dokumentasi', desc: 'Isi Batch Record saat itu juga (Real-time). Jangan menunda pengisian.' },
  { id: 5, title: 'SOP Line Clearance', desc: 'Pastikan ruangan bersih dari material dan dokumen produk sebelumnya sebelum mulai batch baru.' },
];

export function TrainingSOPPanel({ position = [0, 0, 0], rotation = [0, 0, 0] }: { position?: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[4.8, 3.4, 0.05]} radius={0.04}>
        <meshStandardMaterial color={PHARMA_COLORS.panelDark} roughness={0.4} />
      </RoundedBox>

      <Text position={[0, 1.45, 0.03]} fontSize={0.14} color={PHARMA_COLORS.panelHeader} fontWeight="bold">
        SOP UMUM PABRIK FARMASI
      </Text>
      <mesh position={[0, 1.32, 0.03]}><planeGeometry args={[4.4, 0.005]} /><meshBasicMaterial color={PHARMA_COLORS.accentStrip} /></mesh>

      <group position={[0, 0.9, 0.03]}>
        {SOPS.map((sop, i) => (
          <group key={sop.id} position={[-2.1, -i * 0.5, 0]}>
            <Text position={[0, 0, 0]} fontSize={0.09} color={PHARMA_COLORS.signageCyan} fontWeight="bold" anchorX="left">
              {sop.id}. {sop.title}
            </Text>
            <Text position={[0, -0.15, 0]} fontSize={0.07} color="#ffffff" anchorX="left" maxWidth={4.2} lineHeight={1.3}>
              {sop.desc}
            </Text>
          </group>
        ))}
      </group>
    </group>
  );
}
