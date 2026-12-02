import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';

/**
 * LobbyCpobOverview — 12 Aspects of CPOB/GMP in a 3x4 grid.
 * Mounted on a wall panel. Pure visual, no interaction needed.
 */

const CPOB_ASPECTS = [
  { num: 1, name: 'Sistem Mutu', icon: '🏛️' },
  { num: 2, name: 'Personalia', icon: '👥' },
  { num: 3, name: 'Bangunan &\nFasilitas', icon: '🏗️' },
  { num: 4, name: 'Peralatan', icon: '⚙️' },
  { num: 5, name: 'Produksi', icon: '🏭' },
  { num: 6, name: 'Cara\nPenyimpanan', icon: '📦' },
  { num: 7, name: 'Pengawasan\nMutu', icon: '🔬' },
  { num: 8, name: 'Inspeksi Diri\n& Audit', icon: '📋' },
  { num: 9, name: 'Keluhan &\nPenarikan', icon: '⚠️' },
  { num: 10, name: 'Dokumentasi', icon: '📄' },
  { num: 11, name: 'Kegiatan\nAlih Daya', icon: '🤝' },
  { num: 12, name: 'Kualifikasi\n& Validasi', icon: '✅' },
];

const COLS = 3;
const CELL_W = 1.3;
const CELL_H = 0.55;
const GAP = 0.08;

export const LobbyCpobOverview: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0] }) => {
  return (
    <group position={position} rotation={rotation}>
      {/* Panel Background */}
      <RoundedBox args={[4.4, 3.4, 0.08]} radius={0.04}>
        <meshStandardMaterial color={PHARMA_COLORS.panelDark} roughness={0.4} />
      </RoundedBox>

      {/* Title */}
      <Text position={[0, 1.45, 0.05]} fontSize={0.14} color={PHARMA_COLORS.panelHeader} fontWeight="bold">
        12 ASPEK CPOB / GMP
      </Text>
      <mesh position={[0, 1.32, 0.05]}>
        <planeGeometry args={[4.0, 0.005]} />
        <meshBasicMaterial color={PHARMA_COLORS.accentStrip} />
      </mesh>

      {/* Grid of aspects */}
      <group position={[0, 0.1, 0.05]}>
        {CPOB_ASPECTS.map((aspect, idx) => {
          const col = idx % COLS;
          const row = Math.floor(idx / COLS);
          const x = -(COLS - 1) * (CELL_W + GAP) / 2 + col * (CELL_W + GAP);
          const y = 0.85 - row * (CELL_H + GAP);

          return (
            <group key={idx} position={[x, y, 0]}>
              <RoundedBox args={[CELL_W, CELL_H, 0.02]} radius={0.02}>
                <meshStandardMaterial color={PHARMA_COLORS.signageBlue} roughness={0.5} />
              </RoundedBox>
              {/* Number badge */}
              <mesh position={[-CELL_W / 2 + 0.15, CELL_H / 2 - 0.1, 0.015]}>
                <circleGeometry args={[0.09, 16]} />
                <meshBasicMaterial color={PHARMA_COLORS.signageCyan} />
              </mesh>
              <Text
                position={[-CELL_W / 2 + 0.15, CELL_H / 2 - 0.1, 0.02]}
                fontSize={0.065}
                color="#ffffff"
                fontWeight="bold"
                anchorX="center"
                anchorY="middle"
              >
                {String(aspect.num)}
              </Text>
              {/* Name */}
              <Text
                position={[0.05, -0.02, 0.015]}
                fontSize={0.06}
                color="#ffffff"
                maxWidth={CELL_W - 0.35}
                textAlign="center"
                anchorX="center"
                anchorY="middle"
                lineHeight={1.2}
              >
                {aspect.name}
              </Text>
            </group>
          );
        })}
      </group>
    </group>
  );
};
