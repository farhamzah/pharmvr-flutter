/**
 * CleanroomCeiling — Standar Plafon Cleanroom CPOB/GMP
 *
 * Plafon modular T-grid dengan panel standar 1200×1200mm.
 * Dirancang agar lampu (CleanroomLight) dan diffuser HVAC
 * (HVACSupply) bisa ditempelkan sebagai children atau sibling.
 *
 * Referensi CPOB/GMP:
 * - Plafon harus flush, rata, mudah dibersihkan.
 * - T-grid aluminium menyangga panel mineral fiber atau PVC.
 * - Recessed fitting untuk lampu dan HEPA filter.
 *
 * USAGE:
 *   <CleanroomCeiling width={8} depth={7} height={4} />
 */

import React, { useMemo } from 'react';
import * as THREE from 'three';

type CleanroomCeilingProps = {
  /** Lebar plafon — sumbu X (meter) */
  width?: number;
  /** Kedalaman plafon — sumbu Z (meter) */
  depth?: number;
  /** Ketinggian pemasangan plafon — sumbu Y (meter) */
  height?: number;
  /** Posisi offset */
  position?: [number, number, number];
};

/** Standar panel 1200mm */
const PANEL_SIZE = 1.2;

/** Warna-warna plafon GMP */
const CEILING_COLOR = '#fafafa';    // Putih lembut, tidak menyilaukan
const GRID_COLOR = '#d4d4d8';      // T-bar aluminium abu-abu muda
const GRID_CROSS_COLOR = '#e4e4e7'; // Cross-tee sedikit lebih terang

const CleanroomCeiling: React.FC<CleanroomCeilingProps> = ({
  width = 8,
  depth = 7,
  height = 4,
  position = [0, 0, 0],
}) => {
  // T-grid lines — memoised
  const gridLines = useMemo(() => {
    const lines: React.ReactElement[] = [];
    const halfW = width / 2;
    const halfD = depth / 2;

    // Main runners (sepanjang Z) — T-bar utama
    for (let x = -halfW; x <= halfW; x += PANEL_SIZE) {
      lines.push(
        <mesh key={`mr-${x}`} position={[x, -0.006, 0]}>
          <boxGeometry args={[0.025, 0.012, depth]} />
          <meshStandardMaterial color={GRID_COLOR} metalness={0.4} roughness={0.5} />
        </mesh>
      );
    }

    // Cross-tees (sepanjang X) — penghubung antar runner
    for (let z = -halfD; z <= halfD; z += PANEL_SIZE) {
      lines.push(
        <mesh key={`ct-${z}`} position={[0, -0.006, z]}>
          <boxGeometry args={[width, 0.01, 0.02]} />
          <meshStandardMaterial color={GRID_CROSS_COLOR} metalness={0.3} roughness={0.6} />
        </mesh>
      );
    }

    return lines;
  }, [width, depth]);

  return (
    <group position={[position[0], position[1] + height, position[2]]}>
      {/* Panel plafon utama */}
      <mesh rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <boxGeometry args={[width, depth, 0.08]} />
        <meshStandardMaterial
          color={CEILING_COLOR}
          roughness={0.85}
          metalness={0.0}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* T-grid system */}
      {gridLines}
    </group>
  );
};

export default CleanroomCeiling;
