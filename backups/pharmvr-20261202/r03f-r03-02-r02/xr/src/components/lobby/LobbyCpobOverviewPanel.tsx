import React, { useState } from 'react';
import { Text, RoundedBox, Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useXR } from '@react-three/xr';
import { PHARMA_COLORS } from '../shared/materials/pharmaMaterials';
import UnifiedInteractable from '../navigation/UnifiedInteractable';

type CpobAspect = {
  num: number;
  name: string;
  definition: string;
  location: string;
};

const CPOB_ASPECTS: CpobAspect[] = [
  { num: 1, name: 'Sistem Mutu', definition: 'Landasan filosofis manajemen mutu untuk menjamin obat diproduksi secara konsisten, aman, dan efektif.', location: 'QA Office, SOP, Change Control, dan Review Dokumen.' },
  { num: 2, name: 'Personalia', definition: 'SDM kompeten dengan pemahaman perilaku higienis, pelatihan, dan gowning yang tepat.', location: 'Training Room, Hygiene Area, Gowning Room.' },
  { num: 3, name: 'Bangunan &\nFasilitas', definition: 'Desain fasilitas untuk mencegah kontaminasi silang dan memudahkan proses pembersihan.', location: 'Lobby, Airlock, Cleanroom Shell, HVAC, Zoning.' },
  { num: 4, name: 'Peralatan', definition: 'Alat produksi dan pengujian yang terkualifikasi, divalidasi, dan dirawat berkala.', location: 'Mesin Produksi, Alat QC, Calibration Label, Logbook.' },
  { num: 5, name: 'Produksi', definition: 'Eksekusi proses pembuatan sesuai prosedur tertulis (Batch Record) yang disetujui.', location: 'Weighing, Granulation, Mixing, Tabletting, Coating.' },
  { num: 6, name: 'Penyimpanan\n& Distribusi', definition: 'Kondisi penyimpanan terkontrol untuk menjaga mutu bahan sebelum dan sesudah diproduksi.', location: 'Warehouse, Area Karantina, Rak Bahan Baku.' },
  { num: 7, name: 'Pengawasan\nMutu (QC)', definition: 'Pengujian independen untuk rilis bahan awal, in-process, dan produk jadi.', location: 'QC Lab, Uji Disolusi, Uji Kadar, Wet Chemistry.' },
  { num: 8, name: 'Inspeksi Diri\n& Audit', definition: 'Audit internal berkala untuk evaluasi dan perbaikan sistem secara proaktif.', location: 'QA Office (Laporan Audit & CAPA).' },
  { num: 9, name: 'Keluhan &\nPenarikan', definition: 'Prosedur investigasi keluhan kualitas dan penarikan obat yang cacat dari peredaran.', location: 'QA Office (Formulir Keluhan Pelanggan).' },
  { num: 10, name: 'Dokumentasi', definition: 'Bukti tertulis seluruh aktivitas pembuatan obat untuk memastikan Data Integrity.', location: 'Batch Record, Logbook Mesin, Label Status.' },
  { num: 11, name: 'Kegiatan\nAlih Daya', definition: 'Kontrak perjanjian mutu yang jelas untuk semua aktivitas yang disubkontrakkan.', location: 'QA Office / Purchasing / PPIC.' },
  { num: 12, name: 'Kualifikasi\n& Validasi', definition: 'Bukti ilmiah dan terdokumentasi bahwa fasilitas, alat, dan proses bekerja konsisten.', location: 'Engineering, Mesin Tabletting, HVAC.' },
];

const COLS = 3;
const ROWS = 4;
const CELL_W = 1.35;
const CELL_H = 0.48;
const GAP_X = 0.08;
const GAP_Y = 0.06;

const GRID_H = ROWS * CELL_H + (ROWS - 1) * GAP_Y;
const GRID_TOP = 0.35 + GRID_H / 2 - CELL_H / 2;

export const LobbyCpobOverviewPanel: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  readingConfirmation?: { disabled: boolean; status: string; onConfirm?: () => void };
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], readingConfirmation }) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const activeAspect = activeIdx !== null ? CPOB_ASPECTS[activeIdx] : null;
  const width = useThree(state => state.size.width);
  const { isPresenting } = useXR();
  const mobileReading = Boolean(readingConfirmation) && width < 600 && !isPresenting;
  const isolate = (event: React.SyntheticEvent) => event.stopPropagation();

  return (
    <group position={position} rotation={rotation}>
      {/* Panel Background */}
      <RoundedBox args={[4.8, 4.2, 0.08]} radius={0.05}>
        <meshStandardMaterial color="#07111f" roughness={0.34} metalness={0.16} emissive="#082f49" emissiveIntensity={0.06} />
      </RoundedBox>

      {/* Title */}
      <Text position={[0, 1.7, 0.06]} fontSize={0.14} color={PHARMA_COLORS.panelHeader} fontWeight="bold">
        12 ASPEK CPOB / GMP
      </Text>
      <mesh position={[0, 1.57, 0.06]}>
        <planeGeometry args={[4.4, 0.008]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} />
      </mesh>

      {/* Grid — uniform 3×4, ALL cells identical size */}
      <group position={[0, 0, 0.05]}>
        {CPOB_ASPECTS.map((aspect, idx) => {
          const col = idx % COLS;
          const row = Math.floor(idx / COLS);

          const x = -(COLS - 1) * (CELL_W + GAP_X) / 2 + col * (CELL_W + GAP_X);
          const y = GRID_TOP - row * (CELL_H + GAP_Y);

          const isSelected = activeIdx === idx;

          return (
            <group key={idx} position={[x, y, 0]}>
              <UnifiedInteractable id={`cpob-aspect-${aspect.num}`} label={aspect.name.replace('\n', ' ')} onSelect={() => setActiveIdx(idx === activeIdx ? null : idx)} dwellMs={3000}>
                  <RoundedBox args={[CELL_W, CELL_H, 0.02]} radius={0.02}>
                    <meshStandardMaterial
                      color={isSelected ? PHARMA_COLORS.signageCyan : PHARMA_COLORS.signageBlue}
                      roughness={0.5}
                      emissive={isSelected ? PHARMA_COLORS.signageCyan : '#000000'}
                      emissiveIntensity={0.2}
                    />
                  </RoundedBox>

                  {/* Number badge — same size for ALL numbers */}
                  <mesh position={[-CELL_W / 2 + 0.14, CELL_H / 2 - 0.1, 0.015]}>
                    <circleGeometry args={[0.08, 16]} />
                    <meshBasicMaterial color={isSelected ? '#ffffff' : PHARMA_COLORS.panelDark} />
                  </mesh>
                  <Text
                    position={[-CELL_W / 2 + 0.14, CELL_H / 2 - 0.1, 0.022]}
                    fontSize={0.05}
                    color={isSelected ? PHARMA_COLORS.signageCyan : '#ffffff'}
                    fontWeight="bold"
                    anchorX="center"
                    anchorY="middle"
                  >
                    {String(aspect.num)}
                  </Text>

                  {/* Name — centered in cell, consistent for all */}
                  <Text
                    position={[0.04, -0.02, 0.015]}
                    fontSize={0.055}
                    color="#ffffff"
                    maxWidth={CELL_W - 0.35}
                    textAlign="center"
                    anchorX="center"
                    anchorY="middle"
                    lineHeight={1.25}
                  >
                    {aspect.name}
                  </Text>
              </UnifiedInteractable>
            </group>
          );
        })}
      </group>

      {/* Explicit Training-only confirmation; default Lobby has no evidence action. */}
      {activeAspect && readingConfirmation && !mobileReading && (
        <group position={[0, -1.8, 0.06]}>
          <UnifiedInteractable
            id="cpob-confirm-reading"
            label="Saya sudah membaca"
            allowedModes={['desktop', 'mobile', 'headset-controller']}
            disabled={readingConfirmation.disabled || !readingConfirmation.onConfirm}
            onSelect={() => {
              if (!readingConfirmation.disabled) readingConfirmation.onConfirm?.();
            }}
          >
            <RoundedBox args={[3.3, 0.48, 0.04]} radius={0.03}>
              <meshStandardMaterial color={readingConfirmation.disabled ? '#475569' : '#0369a1'} />
            </RoundedBox>
            <Text position={[0, 0.06, 0.035]} fontSize={0.11} color="#ffffff" anchorX="center" anchorY="middle">
              Saya sudah membaca
            </Text>
          </UnifiedInteractable>
          <Text position={[0, -0.15, 0.095]} fontSize={0.063} color="#e2e8f0" anchorX="center" maxWidth={4.2} textAlign="center">
            {readingConfirmation.status}
          </Text>
        </group>
      )}

      {activeAspect && readingConfirmation && mobileReading && (
        <Html fullscreen style={{ pointerEvents: 'none' }}>
          <section role="dialog" aria-label="Detail poster CPOB" data-training-poster-detail
            onPointerDown={isolate} onPointerUp={isolate} onPointerCancel={isolate}
            onClick={isolate} onDoubleClick={isolate} onTouchStart={isolate} onTouchEnd={isolate} onTouchCancel={isolate}
            onWheel={isolate} onKeyDown={event => { event.stopPropagation(); if (event.key === 'Escape') setActiveIdx(null); }}
            style={{ position: 'absolute', left: 12, right: 12, bottom: 12, maxHeight: '70vh', overflowY: 'auto',
              boxSizing: 'border-box', padding: 16, background: '#07111f', border: '1px solid #38bdf8', borderRadius: 8,
              color: '#e2e8f0', fontFamily: 'sans-serif', fontSize: 16, lineHeight: 1.5, pointerEvents: 'auto' }}>
            <h2 style={{ fontSize: '1.1em', margin: '0 0 12px' }}>{activeAspect.num}. {activeAspect.name.replace('\n', ' ')}</h2>
            <p>{activeAspect.definition}</p>
            <p>{activeAspect.location}</p>
            <button type="button" data-training-confirm-reading
              disabled={readingConfirmation.disabled || !readingConfirmation.onConfirm}
              onClick={event => { event.stopPropagation(); if (!readingConfirmation.disabled) readingConfirmation.onConfirm?.(); }}
              style={{ minHeight: 48, width: '100%', padding: 10, font: 'inherit', color: '#ffffff', background: '#0369a1', border: '1px solid #38bdf8', borderRadius: 4 }}>
              Saya sudah membaca
            </button>
            <p role="status" aria-live="polite">{readingConfirmation.status}</p>
            <button type="button" onClick={event => { event.stopPropagation(); setActiveIdx(null); }}
              style={{ minHeight: 48, width: '100%', padding: 10, font: 'inherit', color: '#e2e8f0', background: '#1e293b', border: '1px solid #94a3b8', borderRadius: 4 }}>
              Tutup detail
            </button>
          </section>
        </Html>
      )}

      {/* Details Panel (Bottom) */}
      <group position={[0, -1.08, 0.05]}>
        <RoundedBox args={[4.4, 0.85, 0.025]} radius={0.02}>
          <meshStandardMaterial color="#0a1628" roughness={0.6} />
        </RoundedBox>

        {activeAspect ? (
          <>
            <Text
              position={[-2.0, 0.26, 0.018]}
              fontSize={0.095}
              color={PHARMA_COLORS.signageCyan}
              fontWeight="bold"
              anchorX="left"
            >
              {activeAspect.num}. {activeAspect.name.replace('\n', ' ')}
            </Text>
            <Text
              position={[-2.0, 0.04, 0.018]}
              fontSize={0.07}
              color="#e2e8f0"
              maxWidth={4.1}
              anchorX="left"
              lineHeight={1.35}
            >
              {activeAspect.definition}
            </Text>
            <Text
              position={[-2.0, -0.24, 0.018]}
              fontSize={0.062}
              color={PHARMA_COLORS.warningYellow}
              maxWidth={4.1}
              anchorX="left"
            >
              📍 {activeAspect.location}
            </Text>
          </>
        ) : (
          <Text
            position={[0, 0, 0.018]}
            fontSize={0.08}
            color="#64748b"
            anchorX="center"
            anchorY="middle"
            maxWidth={4.0}
            textAlign="center"
          >
            Klik salah satu aspek untuk melihat detail.
          </Text>
        )}
      </group>
    </group>
  );
};
