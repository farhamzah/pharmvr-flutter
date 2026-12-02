import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { PHARMA_COLORS } from '../../shared/materials/pharmaMaterials';

export function TrainingOrganizationChart({ position = [0, 0, 0], rotation = [0, 0, 0] }: { position?: [number, number, number], rotation?: [number, number, number] }) {
  const drawNode = (label: string, x: number, y: number, w: number, color: string) => (
    <group position={[x, y, 0]} key={label}>
      <RoundedBox args={[w, 0.35, 0.02]} radius={0.02}>
        <meshStandardMaterial color={color} roughness={0.5} />
      </RoundedBox>
      <Text position={[0, 0, 0.015]} fontSize={0.07} color="#ffffff" fontWeight="bold" textAlign="center" maxWidth={w - 0.1}>
        {label}
      </Text>
    </group>
  );

  const drawLine = (x: number, y: number, w: number, h: number) => (
    <mesh position={[x, y, -0.01]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color={PHARMA_COLORS.stainlessDark} />
    </mesh>
  );

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[4.8, 3.4, 0.05]} radius={0.04}>
        <meshStandardMaterial color={PHARMA_COLORS.panelDark} roughness={0.4} />
      </RoundedBox>

      <Text position={[0, 1.45, 0.03]} fontSize={0.14} color={PHARMA_COLORS.panelHeader} fontWeight="bold">
        STRUKTUR ORGANISASI INDUSTRI FARMASI
      </Text>
      <mesh position={[0, 1.32, 0.03]}><planeGeometry args={[4.4, 0.005]} /><meshBasicMaterial color={PHARMA_COLORS.accentStrip} /></mesh>

      <group position={[0, 0.2, 0.03]}>
        {/* Top Level */}
        {drawNode("PLANT MANAGER", 0, 0.8, 1.8, PHARMA_COLORS.panelHeader)}
        {drawLine(0, 0.5, 0.02, 0.6)}
        {drawLine(0, 0.2, 3.6, 0.02)} // Horizontal branch

        {/* Mid Level */}
        {drawLine(-1.8, 0.0, 0.02, 0.4)}
        {drawNode("QA MANAGER", -1.8, -0.2, 1.5, PHARMA_COLORS.signageBlue)}

        {drawLine(0, 0.0, 0.02, 0.4)}
        {drawNode("PRODUCTION MGR", 0, -0.2, 1.5, PHARMA_COLORS.signageGreen)}

        {drawLine(1.8, 0.0, 0.02, 0.4)}
        {drawNode("QC MANAGER", 1.8, -0.2, 1.5, PHARMA_COLORS.signageCyan)}

        {/* Rules Text */}
        <Text position={[0, -1.0, 0]} fontSize={0.08} color={PHARMA_COLORS.warningYellow} fontWeight="bold">
          PRINSIP INDEPENDENSI CPOB:
        </Text>
        <Text position={[0, -1.3, 0]} fontSize={0.07} color="#ffffff" maxWidth={4.2} textAlign="center" lineHeight={1.4}>
          Kepala Bagian Manajemen Mutu (QA), Pengawasan Mutu (QC), dan Produksi harus independen satu sama lain. QC dan QA memiliki wewenang penuh untuk menolak bahan atau produk yang tidak memenuhi syarat tanpa intervensi Produksi.
        </Text>
      </group>
    </group>
  );
}
