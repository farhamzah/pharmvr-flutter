/**
 * CleanroomWall — Standar Dinding Cleanroom CPOB/GMP
 *
 * Dinding modular cleanroom farmasi dengan panel line halus,
 * accent strip, dan baseboard. Warna default off-white (#f1f5f9),
 * bukan putih menyilaukan.
 *
 * Referensi CPOB/GMP:
 * - Dinding harus rata, halus, tidak berpori, tahan bahan kimia pembersih.
 * - Panel sandwich modular (1200mm standar) dengan seal joint.
 * - Warna terang agar kontaminasi mudah terlihat.
 *
 * USAGE:
 *   <CleanroomWall width={8} height={4} position={[0, 2, -5]} />
 *   <CleanroomWall width={6} height={3.2} includeWallPanelLines={false} />
 */

import React, { useMemo } from 'react';
import * as THREE from 'three';

type CleanroomWallProps = {
  /** Lebar dinding (meter) */
  width?: number;
  /** Tinggi dinding (meter) */
  height?: number;
  /** Posisi tengah dinding */
  position?: [number, number, number];
  /** Rotasi dinding */
  rotation?: [number, number, number];
  /** Tampilkan garis panel modular vertikal */
  includeWallPanelLines?: boolean;
};

/** Jarak antar panel modular standar (1200mm = 1.2m) */
const PANEL_WIDTH = 1.2;

/** Warna-warna standar GMP */
const WALL_COLOR = '#f1f5f9';       // Off-white, tidak menyilaukan
const ACCENT_COLOR = '#1e3a8a';     // Navy strip di ketinggian ~1m
const BASEBOARD_COLOR = '#64748b';  // Skirting abu-abu
const PANEL_LINE_COLOR = '#e2e8f0'; // Garis panel sangat halus

const CleanroomWall: React.FC<CleanroomWallProps> = ({
  width = 8,
  height = 4,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  includeWallPanelLines = true,
}) => {
  // Generate panel lines — memoised untuk performa
  const panelLines = useMemo(() => {
    if (!includeWallPanelLines) return null;
    const lines: React.ReactElement[] = [];
    const halfW = width / 2;

    // Garis vertikal setiap 1.2m (panel modular standar)
    for (let x = -halfW + PANEL_WIDTH; x < halfW; x += PANEL_WIDTH) {
      lines.push(
        <mesh key={`pv-${x}`} position={[x, 0, 0.003]}>
          <planeGeometry args={[0.004, height]} />
          <meshBasicMaterial color={PANEL_LINE_COLOR} transparent opacity={0.5} />
        </mesh>
      );
    }

    // Satu garis horizontal tengah (seal joint horizontal)
    lines.push(
      <mesh key="ph-mid" position={[0, 0.15, 0.003]}>
        <planeGeometry args={[width, 0.003]} />
        <meshBasicMaterial color={PANEL_LINE_COLOR} transparent opacity={0.35} />
      </mesh>
    );

    return lines;
  }, [width, height, includeWallPanelLines]);

  return (
    <group position={position} rotation={rotation}>
      {/* Panel dinding utama */}
      <mesh receiveShadow castShadow>
        <boxGeometry args={[width, height, 0.08]} />
        <meshStandardMaterial
          color={WALL_COLOR}
          roughness={0.75}
          metalness={0.02}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Garis panel modular */}
      {panelLines}

      {/* Accent strip — garis horizontal navy di ketinggian ~1m dari lantai */}
      <mesh position={[0, -height / 2 + 1.05, 0.005]}>
        <planeGeometry args={[width, 0.04]} />
        <meshBasicMaterial color={ACCENT_COLOR} />
      </mesh>

      {/* Baseboard / skirting — penutup pertemuan dinding-lantai */}
      <mesh position={[0, -height / 2 + 0.05, 0.008]}>
        <boxGeometry args={[width, 0.1, 0.015]} />
        <meshStandardMaterial color={BASEBOARD_COLOR} roughness={0.6} />
      </mesh>
    </group>
  );
};

export default CleanroomWall;
