/**
 * StandardCleanroomShell — Template Ruangan Cleanroom CPOB/GMP
 *
 * Komponen reusable utama yang menyediakan shell/ruang dasar cleanroom
 * untuk semua scene produksi PharmVR. Mesin, panel edukasi, teleport point,
 * dan task scene dimasukkan sebagai children.
 *
 * USAGE:
 *   <StandardCleanroomShell roomName="TABLETTING ROOM" roomClass="Controlled Area">
 *     <TabletPress />
 *     <EducationPanel />
 *   </StandardCleanroomShell>
 *
 * PERFORMA:
 * - Semua grid/panel lines memoised.
 * - Tidak ada PointLight/SpotLight berat — hanya emissive material.
 * - Quarter-cylinder coved corners dengan 8 segments.
 * - Total geometry count terkendali untuk WebXR/mobile.
 *
 * REFERENSI CPOB/GMP:
 * - Lantai epoxy seamless, dinding sandwich panel modular, plafon T-grid.
 * - Coved corner (hospital corner) pada semua pertemuan permukaan.
 * - HEPA filter supply di plafon, return air grille di dinding bawah.
 * - Magnehelic gauge untuk monitoring differential pressure.
 * - Thermohygrometer untuk monitoring suhu & kelembaban.
 * - Signage nama ruangan dan klasifikasi area.
 */

import React, { useMemo } from 'react';
import { Text, RoundedBox } from '@react-three/drei';

// ─── Shared Components ──────────────────────────────────────────────────────

import CleanroomFloor from '../../cleanroom/CleanroomFloor';
import CleanroomLight from '../../cleanroom/CleanroomLight';
import HVACSupply from '../../cleanroom/HVACSupply';
import HVACReturn from '../../cleanroom/HVACReturn';
import MagnehelicGauge from '../../equipment/MagnehelicGauge';
import Thermohygrometer from '../../equipment/Thermohygrometer';

import CleanroomWall from '../environment/CleanroomWall';
import CleanroomCeiling from '../environment/CleanroomCeiling';
import CovedCorner from '../environment/CovedCorner';

import { PHARMA_COLORS } from '../materials/pharmaMaterials';

// ─── Types ──────────────────────────────────────────────────────────────────

type StandardCleanroomShellProps = {
  /** Lebar ruangan — sumbu X (meter). Default: 8 */
  width?: number;
  /** Kedalaman ruangan — sumbu Z (meter). Default: 7 */
  depth?: number;
  /** Tinggi ruangan — sumbu Y (meter). Default: 4 */
  height?: number;
  /** Nama ruangan untuk signage. Default: 'CLEANROOM' */
  roomName?: string;
  /** Klasifikasi area untuk signage. Default: 'GMP PRODUCTION AREA' */
  roomClass?: string;
  /** Tampilkan coved corner. Default: true */
  showCovedCorners?: boolean;
  /** Tampilkan cove pertemuan lantai-dinding. Default: true */
  showFloorWallCoves?: boolean;
  /** Tampilkan cove pertemuan dinding-plafon. Default: true */
  showCeilingCoves?: boolean;
  /** Tampilkan cove vertikal pertemuan dinding-dinding. Default: false */
  showVerticalCorners?: boolean;
  /** Tampilkan HVAC supply & return. Default: true */
  showHVAC?: boolean;
  /** Tampilkan lampu plafon. Default: true */
  showLights?: boolean;
  /** Tampilkan magnehelic gauge. Default: false */
  showMagnehelic?: boolean;
  /** Tampilkan thermohygrometer. Default: false */
  showThermohygrometer?: boolean;
  /** Tambahkan backing box solid di luar shell visual. Default: false */
  showSolidEnvelope?: boolean;
  /** Warna backing solid. */
  solidEnvelopeColor?: string;
  /** Konten scene (mesin, panel, teleport, dll.) */
  children?: React.ReactNode;
};

// ─── Auto-layout Helpers ────────────────────────────────────────────────────

/** Generate posisi lampu otomatis berdasarkan dimensi ruangan */
function autoLightPositions(w: number, d: number): [number, number][] {
  const positions: [number, number][] = [];
  const cols = Math.max(2, Math.round(w / 3));
  const rows = Math.max(2, Math.round(d / 3));
  const xStep = w / (cols + 1);
  const zStep = d / (rows + 1);

  for (let c = 1; c <= cols; c++) {
    for (let r = 1; r <= rows; r++) {
      positions.push([
        -w / 2 + c * xStep,
        -d / 2 + r * zStep,
      ]);
    }
  }
  return positions;
}

/** Generate posisi HEPA supply otomatis */
function autoHVACSupplyPositions(w: number, d: number): [number, number][] {
  const positions: [number, number][] = [];
  const cols = Math.max(1, Math.round(w / 4));
  const rows = Math.max(1, Math.round(d / 4));
  const xStep = w / (cols + 1);
  const zStep = d / (rows + 1);

  for (let c = 1; c <= cols; c++) {
    for (let r = 1; r <= rows; r++) {
      positions.push([
        -w / 2 + c * xStep,
        -d / 2 + r * zStep,
      ]);
    }
  }
  return positions;
}

// ─── Component ──────────────────────────────────────────────────────────────

const StandardCleanroomShell: React.FC<StandardCleanroomShellProps> = ({
  width = 8,
  depth = 7,
  height = 4,
  roomName = 'CLEANROOM',
  roomClass = 'GMP PRODUCTION AREA',
  showCovedCorners = true,
  showFloorWallCoves = true,
  showCeilingCoves = true,
  showVerticalCorners = false,
  showHVAC = true,
  showLights = true,
  showMagnehelic = false,
  showThermohygrometer = false,
  showSolidEnvelope = false,
  solidEnvelopeColor = '#eef4f5',
  children,
}) => {
  const halfW = width / 2;
  const halfD = depth / 2;
  const solidThickness = 0.12;

  // Memoised fixture positions
  const lightPos = useMemo(() => autoLightPositions(width, depth), [width, depth]);
  const hvacPos = useMemo(() => autoHVACSupplyPositions(width, depth), [width, depth]);

  return (
    <group>
      {showSolidEnvelope && (
        <group>
          <mesh position={[0, -solidThickness / 2, 0]} receiveShadow>
            <boxGeometry args={[width + solidThickness, solidThickness, depth + solidThickness]} />
            <meshStandardMaterial color={PHARMA_COLORS.floorEpoxy} roughness={0.48} metalness={0.02} />
          </mesh>
          <mesh position={[0, height + solidThickness / 2, 0]}>
            <boxGeometry args={[width + solidThickness, solidThickness, depth + solidThickness]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.72} metalness={0} />
          </mesh>
          <mesh position={[0, height / 2, -halfD - solidThickness / 2]} receiveShadow>
            <boxGeometry args={[width + solidThickness * 2, height, solidThickness]} />
            <meshStandardMaterial color={solidEnvelopeColor} roughness={0.72} metalness={0.01} />
          </mesh>
          <mesh position={[0, height / 2, halfD + solidThickness / 2]} receiveShadow>
            <boxGeometry args={[width + solidThickness * 2, height, solidThickness]} />
            <meshStandardMaterial color={solidEnvelopeColor} roughness={0.72} metalness={0.01} />
          </mesh>
          <mesh position={[-halfW - solidThickness / 2, height / 2, 0]} receiveShadow>
            <boxGeometry args={[solidThickness, height, depth + solidThickness * 2]} />
            <meshStandardMaterial color={solidEnvelopeColor} roughness={0.72} metalness={0.01} />
          </mesh>
          <mesh position={[halfW + solidThickness / 2, height / 2, 0]} receiveShadow>
            <boxGeometry args={[solidThickness, height, depth + solidThickness * 2]} />
            <meshStandardMaterial color={solidEnvelopeColor} roughness={0.72} metalness={0.01} />
          </mesh>
        </group>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          1. LANTAI — Epoxy GMP
          ═══════════════════════════════════════════════════════════════════ */}
      <CleanroomFloor
        width={width}
        depth={depth}
        color={PHARMA_COLORS.floorEpoxy}
      />

      {/* ═══════════════════════════════════════════════════════════════════
          2. EMPAT DINDING — Modular Sandwich Panel
          ═══════════════════════════════════════════════════════════════════ */}
      {/* Back wall (Z negatif) */}
      <CleanroomWall
        width={width}
        height={height}
        position={[0, height / 2, -halfD]}
      />
      {/* Front wall (Z positif) */}
      <CleanroomWall
        width={width}
        height={height}
        position={[0, height / 2, halfD]}
        rotation={[0, Math.PI, 0]}
      />
      {/* Left wall (X negatif) */}
      <CleanroomWall
        width={depth}
        height={height}
        position={[-halfW, height / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
      />
      {/* Right wall (X positif) */}
      <CleanroomWall
        width={depth}
        height={height}
        position={[halfW, height / 2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      />

      {/* ═══════════════════════════════════════════════════════════════════
          3. PLAFON — T-Grid Panel
          ═══════════════════════════════════════════════════════════════════ */}
      <CleanroomCeiling
        width={width}
        depth={depth}
        height={height}
      />

      {/* ═══════════════════════════════════════════════════════════════════
          4. COVED CORNERS — Hospital Corner CPOB/GMP
          ═══════════════════════════════════════════════════════════════════ */}
      {showCovedCorners && (
        <>
          {/* Floor-wall junctions (4 sisi) */}
          {showFloorWallCoves && (
            <>
              <CovedCorner length={depth} radius={0.08} position={[-halfW + 0.002, 0.002, 0]} type="floor-wall" />
              <CovedCorner length={depth} radius={0.08} position={[halfW - 0.002, 0.002, 0]} type="floor-wall" rotation={[0, 0, Math.PI / 2]} />
              <CovedCorner length={width} radius={0.08} position={[0, 0.002, -halfD + 0.002]} type="floor-wall" rotation={[0, Math.PI / 2, Math.PI / 2]} />
              <CovedCorner length={width} radius={0.08} position={[0, 0.002, halfD - 0.002]} type="floor-wall" rotation={[0, Math.PI / 2, 0]} />
            </>
          )}

          {/* Wall-ceiling junctions (4 sisi) */}
          {showCeilingCoves && (
            <>
              <CovedCorner length={depth} radius={0.07} position={[-halfW + 0.002, height - 0.002, 0]} type="wall-ceiling" rotation={[0, 0, -Math.PI / 2]} />
              <CovedCorner length={depth} radius={0.07} position={[halfW - 0.002, height - 0.002, 0]} type="wall-ceiling" rotation={[0, 0, Math.PI]} />
              <CovedCorner length={width} radius={0.07} position={[0, height - 0.002, -halfD + 0.002]} type="wall-ceiling" rotation={[0, Math.PI / 2, -Math.PI / 2]} />
              <CovedCorner length={width} radius={0.07} position={[0, height - 0.002, halfD - 0.002]} type="wall-ceiling" rotation={[0, Math.PI / 2, Math.PI]} />
            </>
          )}

          {/* Vertical wall-wall junctions (optional; off by default to keep scenes calm) */}
          {showVerticalCorners && (
            <>
              <CovedCorner length={height} radius={0.06} position={[-halfW + 0.002, height / 2, -halfD + 0.002]} type="vertical-corner" rotation={[0, 0, Math.PI / 2]} />
              <CovedCorner length={height} radius={0.06} position={[halfW - 0.002, height / 2, -halfD + 0.002]} type="vertical-corner" rotation={[0, Math.PI / 2, Math.PI / 2]} />
              <CovedCorner length={height} radius={0.06} position={[-halfW + 0.002, height / 2, halfD - 0.002]} type="vertical-corner" rotation={[0, -Math.PI / 2, Math.PI / 2]} />
              <CovedCorner length={height} radius={0.06} position={[halfW - 0.002, height / 2, halfD - 0.002]} type="vertical-corner" rotation={[0, Math.PI, Math.PI / 2]} />
            </>
          )}
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          5. LAMPU PLAFON — Recessed LED Panel
          ═══════════════════════════════════════════════════════════════════ */}
      {showLights && lightPos.map((pos, i) => (
        <CleanroomLight
          key={`light-${i}`}
          position={[pos[0], height - 0.01, pos[1]]}
          width={0.6}
          length={1.2}
        />
      ))}

      {/* ═══════════════════════════════════════════════════════════════════
          6. HVAC — Supply Diffuser (plafon) + Return Grille (dinding)
          ═══════════════════════════════════════════════════════════════════ */}
      {showHVAC && (
        <>
          {/* HEPA supply diffusers di plafon */}
          {hvacPos.map((pos, i) => (
            <HVACSupply
              key={`hepa-${i}`}
              position={[pos[0], height - 0.01, pos[1]]}
              size={0.6}
              label="HEPA FILTER"
            />
          ))}

          {/* Return air grilles di dinding kanan bawah */}
          <HVACReturn
            position={[halfW - 0.01, 0.5, -halfD / 2]}
            rotation={[0, -Math.PI / 2, 0]}
            type="return"
            label="RETURN AIR"
          />
          <HVACReturn
            position={[halfW - 0.01, 0.5, halfD / 2]}
            rotation={[0, -Math.PI / 2, 0]}
            type="return"
            label="RETURN AIR"
          />
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          7. MAGNEHELIC GAUGE — Differential Pressure Monitor
          ═══════════════════════════════════════════════════════════════════ */}
      {showMagnehelic && (
        <MagnehelicGauge
          position={[-halfW + 0.02, 1.6, halfD - 1.0]}
          rotation={[0, Math.PI / 2, 0]}
          label="DIFFERENTIAL PRESSURE"
          value={15}
          unit="Pa"
          status="normal"
        />
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          8. THERMOHYGROMETER — Temperature & Humidity Monitor
          ═══════════════════════════════════════════════════════════════════ */}
      {showThermohygrometer && (
        <Thermohygrometer
          position={[-halfW + 0.02, 1.1, halfD - 1.0]}
          rotation={[0, Math.PI / 2, 0]}
          temperature={22.5}
          humidity={45}
          status="normal"
        />
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          9. SIGNAGE — Nama Ruangan & Klasifikasi Area
          ═══════════════════════════════════════════════════════════════════ */}
      <group position={[0, height - 0.6, -halfD + 0.06]}>
        {/* Background panel */}
        <RoundedBox args={[3.0, 0.55, 0.04]} radius={0.02} castShadow>
          <meshStandardMaterial
            color={PHARMA_COLORS.panelDark}
            roughness={0.4}
          />
        </RoundedBox>

        {/* Accent line bawah */}
        <mesh position={[0, -0.24, 0.021]}>
          <planeGeometry args={[2.85, 0.012]} />
          <meshBasicMaterial color={PHARMA_COLORS.signageCyan} />
        </mesh>

        {/* Nama ruangan */}
        <Text
          position={[0, 0.06, 0.022]}
          fontSize={0.12}
          color={PHARMA_COLORS.panelText}
          fontWeight="bold"
          anchorX="center"
          anchorY="middle"
          maxWidth={2.8}
        >
          {roomName}
        </Text>

        {/* Klasifikasi area */}
        <Text
          position={[0, -0.1, 0.022]}
          fontSize={0.05}
          color={PHARMA_COLORS.panelHeader}
          anchorX="center"
          anchorY="middle"
          maxWidth={2.8}
        >
          {roomClass}
        </Text>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════
          10. CHILDREN — Konten Scene Spesifik
              (mesin, panel edukasi, teleport point, task, dll.)
          ═══════════════════════════════════════════════════════════════════ */}
      {children}
    </group>
  );
};

export default StandardCleanroomShell;
