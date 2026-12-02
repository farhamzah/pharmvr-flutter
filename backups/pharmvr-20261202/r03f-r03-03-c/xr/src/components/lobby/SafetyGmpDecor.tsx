import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';

// ─── FIRE SAFETY STATION ──────────────────────────────────────────────────────
function FireSafetyStation({ position, rotation }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Kotak APAR merah */}
      <mesh position={[0, 0, -0.02]} castShadow>
        <boxGeometry args={[0.5, 0.7, 0.06]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.3} />
      </mesh>
      {/* Kaca box */}
      <mesh position={[0, 0.05, 0.01]}>
        <planeGeometry args={[0.38, 0.55]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.15} metalness={0.9} roughness={0.05} />
      </mesh>
      {/* Tabung APAR */}
      <mesh position={[0, 0.05, 0.05]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.42, 16]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
      {/* Header label */}
      <Text position={[0, 0.29, 0.06]} fontSize={0.055} color="#ffffff" fontWeight="bold" anchorX="center">
        APAR CO₂
      </Text>
      {/* Keterangan edukatif */}
      <Text position={[0, -0.25, 0.06]} fontSize={0.038} color="#fef2f2" anchorX="center" maxWidth={0.45} textAlign="center" lineHeight={1.3}>
        {"Untuk Api Kelas B & C\n(Kimia & Listrik)\nJangan gunakan di area\nberoksigen rendah"}
      </Text>
      {/* Alarm box */}
      <mesh position={[0.42, 0.1, 0]}>
        <boxGeometry args={[0.12, 0.12, 0.04]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
      <Text position={[0.42, 0.1, 0.03]} fontSize={0.025} color="#ffffff" fontWeight="bold" anchorX="center" textAlign="center">
        {"ALARM\nMANUAL"}
      </Text>
    </group>
  );
}

function ExitSign({ position, rotation }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Box Hijau Terang */}
      <mesh castShadow>
        <boxGeometry args={[0.9, 0.3, 0.08]} />
        <meshStandardMaterial color="#16a34a" emissive="#16a34a" emissiveIntensity={0.6} />
      </mesh>
      {/* Teks Putih Tebal */}
      <Text position={[0, 0, 0.045]} fontSize={0.16} color="#ffffff" fontWeight="bold">EXIT ➔</Text>
    </group>
  );
}

// ─── FIRST AID STATION ────────────────────────────────────────────────────────
function FirstAidStation({ position, rotation }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[0.45, 0.55, 0.08]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      {/* Palang hijau */}
      <mesh position={[0, 0.05, 0.045]}>
        <boxGeometry args={[0.22, 0.06, 0.01]} />
        <meshBasicMaterial color="#16a34a" />
      </mesh>
      <mesh position={[0, 0.05, 0.046]}>
        <boxGeometry args={[0.06, 0.22, 0.01]} />
        <meshBasicMaterial color="#16a34a" />
      </mesh>
      <Text position={[0, -0.12, 0.05]} fontSize={0.05} color="#15803d" fontWeight="bold" anchorX="center">
        FIRST AID
      </Text>
      <Text position={[0, -0.22, 0.05]} fontSize={0.028} color="#475569" anchorX="center" maxWidth={0.4} textAlign="center" lineHeight={1.3}>
        {"P3K / Pertolongan Pertama\nLaporkan ke HSE Officer\next. 112"}
      </Text>
    </group>
  );
}

// ─── HAND HYGIENE STATION ─────────────────────────────────────────────────────
function HandHygieneStation({ position, rotation, isWallMounted = false }: { position: [number, number, number], rotation?: [number, number, number], isWallMounted?: boolean }) {
  return (
    <group position={position} rotation={rotation}>
      {!isWallMounted && (
        <mesh position={[0, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.04, 0.8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
        </mesh>
      )}
      {/* Dispenser */}
      <RoundedBox args={[0.18, 0.28, 0.14]} radius={0.03} position={[0, 0.15, 0]}>
        <meshStandardMaterial color="#f0f9ff" roughness={0.1} metalness={0.1} />
      </RoundedBox>
      {/* Tombol/nozzle */}
      <mesh position={[0, 0.04, 0.075]}>
        <cylinderGeometry args={[0.015, 0.02, 0.04, 8]} />
        <meshStandardMaterial color="#0ea5e9" />
      </mesh>
      {/* Label utama */}
      <Text position={[0, 0.45, 0]} fontSize={0.07} color="#0369a1" fontWeight="bold" anchorX="center" textAlign="center">
        {"SANITASI\nTANGAN"}
      </Text>
      {/* 6 langkah WHO */}
      <Text position={[0, -0.1, 0.08]} fontSize={0.028} color="#334155" anchorX="center" maxWidth={0.35} textAlign="center" lineHeight={1.3}>
        {"6 Langkah WHO:\n1. Gosok telapak\n2. Gosok punggung\n3. Gosok sela jari\n4. Kunci jari\n5. Gosok ibu jari\n6. Gosok ujung jari"}
      </Text>
    </group>
  );
}

function WallInfoPanel({
  position, rotation, title, subtitle, items, accentColor = "#0369a1", width = 1.6, height = 2.4
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  subtitle?: string;
  items: { label: string; desc: string }[];
  accentColor?: string;
  width?: number;
  height?: number;
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* 1. GLASS PANEL BACKGROUND — Premium Look */}
      <mesh receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial 
          color="#f0f9ff" 
          transparent 
          opacity={0.85} 
          roughness={0.05} 
          metalness={0.2} 
        />
      </mesh>

      {/* 2. EDGE-LIT FRAME — Futuristic Accent */}
      <mesh position={[0, 0, -0.005]}>
        <planeGeometry args={[width + 0.04, height + 0.04]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.4} />
      </mesh>

      {/* 3. HEADER GLASS BAR */}
      <mesh position={[0, height / 2 - 0.15, 0.01]}>
        <planeGeometry args={[width, 0.3]} />
        <meshStandardMaterial color={accentColor} />
      </mesh>

      {/* --- CONTENT (ENHANCED READABILITY) --- */}
      
      {/* Title — Larger for VR */}
      <Text position={[0, height / 2 - 0.15, 0.02]} fontSize={0.12} color="#ffffff" fontWeight="bold" anchorX="center" maxWidth={width - 0.2}>
        {title}
      </Text>
      
      {/* Subtitle */}
      {subtitle && (
        <Text position={[0, height / 2 - 0.35, 0.02]} fontSize={0.075} color={accentColor} anchorX="center" fontWeight="bold" maxWidth={width - 0.2}>
          {subtitle}
        </Text>
      )}

      {/* Item List — Spacing adjusted for larger font */}
      {items.map((item, i) => (
        <group key={i} position={[-(width / 2 - 0.12), height / 2 - 0.6 - i * 0.35, 0.02]}>
          {/* Status Indicator / Icon placeholder */}
          <mesh position={[0, 0.04, 0]}>
            <circleGeometry args={[0.025, 16]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.5} />
          </mesh>
          
          {/* Item Label — Bold & Clear */}
          <Text position={[0.08, 0.04, 0]} fontSize={0.09} color="#0f172a" fontWeight="bold" anchorX="left" maxWidth={width - 0.3}>
            {item.label}
          </Text>
          
          {/* Item Description — Better line height for reading */}
          <Text position={[0.08, -0.08, 0]} fontSize={0.065} color="#334155" anchorX="left" maxWidth={width - 0.3} lineHeight={1.4}>
            {item.desc}
          </Text>
          
          {/* Subtle separator line */}
          <mesh position={[width / 2 - 0.2, -0.22, 0]}>
            <planeGeometry args={[width - 0.25, 0.002]} />
            <meshBasicMaterial color="#cbd5e1" transparent opacity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}


// ─── CCTV CAMERA ──────────────────────────────────────────────────────────────
function CCTVDome({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.08, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f0f4f8" />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial color="#1e293b" roughness={0} metalness={1} />
      </mesh>
      {/* Recording indicator */}
      <mesh position={[0.06, 0.04, 0.02]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

// ─── CCTV LABEL ───────────────────────────────────────────────────────────────
function CCTVLabel({ position, rotation }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <planeGeometry args={[0.8, 0.16]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <Text position={[0, 0.02, 0.005]} fontSize={0.05} color="#f8fafc" fontWeight="bold" anchorX="center">
        ⦿ AREA TEREKAM CCTV
      </Text>
      <Text position={[0, -0.04, 0.005]} fontSize={0.032} color="#94a3b8" anchorX="center">
        24 Jam / 7 Hari
      </Text>
    </group>
  );
}

// ─── ISO ZONE SIGN ────────────────────────────────────────────────────────────
function IsoZoneSign({ position, rotation, zone, isoClass, color = "#0369a1" }: {
  position: [number, number, number];
  rotation?: [number, number, number];
  zone: string;
  isoClass: string;
  color?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[1.1, 0.35, 0.04]} radius={0.02} castShadow>
        <meshStandardMaterial color={color} />
      </RoundedBox>
      <Text position={[0, 0.07, 0.025]} fontSize={0.09} color="#ffffff" fontWeight="bold" anchorX="center">
        {zone}
      </Text>
      <Text position={[0, -0.06, 0.025]} fontSize={0.06} color="#e0f2fe" anchorX="center">
        {isoClass}
      </Text>
    </group>
  );
}

// ─── DIGITAL CLOCK / INFO DISPLAY ─────────────────────────────────────────────
function DigitalInfoDisplay({ position, rotation }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Frame */}
      <RoundedBox args={[1.1, 0.55, 0.06]} radius={0.03} castShadow>
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.2} />
      </RoundedBox>
      {/* Screen */}
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[1.0, 0.44]} />
        <meshStandardMaterial color="#0c4a6e" emissive="#0369a1" emissiveIntensity={0.15} />
      </mesh>
      <Text position={[-0.42, 0.13, 0.042]} fontSize={0.1} color="#38bdf8" fontWeight="bold" anchorX="left">
        10:25 WIB
      </Text>
      <Text position={[-0.42, 0.02, 0.042]} fontSize={0.042} color="#7dd3fc" anchorX="left">
        Senin, 06 Mei 2026
      </Text>
      <mesh position={[0, -0.07, 0.041]}>
        <planeGeometry args={[0.9, 0.01]} />
        <meshBasicMaterial color="#0369a1" />
      </mesh>
      <Text position={[0, -0.12, 0.042]} fontSize={0.038} color="#bae6fd" anchorX="center" maxWidth={0.9} textAlign="center">
        PharmVR Training Center  |  GMP Compliant Facility
      </Text>
    </group>
  );
}

// ─── 5S POSTER ────────────────────────────────────────────────────────────────
function FiveSPoster({ position, rotation }: { position: [number, number, number]; rotation?: [number, number, number] }) {
  const steps = [
    { j: 'SEIRI', i: 'RINGKAS', desc: 'Pilah barang penting & tidak', color: '#dc2626' },
    { j: 'SEITON', i: 'RAPI', desc: 'Simpan di tempat yang benar', color: '#ea580c' },
    { j: 'SEISO', i: 'RESIK', desc: 'Bersihkan area kerja setiap hari', color: '#059669' },
    { j: 'SEIKETSU', i: 'RAWAT', desc: 'Standarisasi kebersihan area', color: '#0369a1' },
    { j: 'SHITSUKE', i: 'RAJIN', desc: 'Jadikan budaya & kebiasaan', color: '#7c3aed' },
  ];

  return (
    <group position={position} rotation={rotation}>
      {/* Poster Board */}
      <mesh receiveShadow>
        <planeGeometry args={[0.8, 1.3]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} />
      </mesh>
      
      {/* Header Panel */}
      <mesh position={[0, 0.55, 0.01]}>
        <planeGeometry args={[0.8, 0.2]} />
        <meshStandardMaterial color="#1e3a5f" />
      </mesh>
      <Text position={[0, 0.58, 0.02]} fontSize={0.08} color="#ffffff" fontWeight="bold">
        BUDAYA 5S / 5R
      </Text>
      <Text position={[0, 0.5, 0.02]} fontSize={0.035} color="#cbd5e1" fontWeight="bold">
        PABRIK FARMASI STANDAR GMP
      </Text>

      {/* Steps Grid */}
      <group position={[-0.32, 0.3, 0.01]}>
        {steps.map((step, idx) => (
          <group key={idx} position={[0, -idx * 0.2, 0]}>
            {/* Number/Icon Bubble */}
            <mesh position={[0, 0, 0]}>
              <circleGeometry args={[0.04, 32]} />
              <meshStandardMaterial color={step.color} />
            </mesh>
            <Text position={[0, 0, 0.01]} fontSize={0.04} color="white" fontWeight="bold">
              {idx + 1}
            </Text>

            {/* Labels */}
            <group position={[0.08, 0, 0]}>
              <Text position={[0, 0.04, 0]} fontSize={0.05} color={step.color} fontWeight="bold" anchorX="left">
                {step.j} — {step.i}
              </Text>
              <Text position={[0, -0.02, 0]} fontSize={0.03} color="#475569" anchorX="left" maxWidth={0.5}>
                {step.desc}
              </Text>
            </group>
          </group>
        ))}
      </group>

      {/* Footer Branding */}
      <mesh position={[0, -0.58, 0.01]}>
        <planeGeometry args={[0.8, 0.1]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      <Text position={[0, -0.58, 0.02]} fontSize={0.025} color="#64748b" fontWeight="bold">
        ZERO ACCIDENT • ZERO DEFECT • ZERO WASTE
      </Text>
    </group>
  );
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────
export default function SafetyGmpDecor() {
  return (
    <group>
      {/* 1. APAR Fire Safety Stations — 4 Points (Permenaker No. 04/1980) */}
      <FireSafetyStation position={[-4.5, 1.2, 7.8]} rotation={[0, Math.PI / 2, 0]} />
      <FireSafetyStation position={[3.5, 1.2, 7.5]} rotation={[0, -Math.PI / 2, 0]} />
      <FireSafetyStation position={[-5.5, 1.2, 0.0]} rotation={[0, Math.PI / 2, 0]} />
      <FireSafetyStation position={[-5.5, 1.2, -4.5]} rotation={[0, Math.PI / 2, 0]} />

      <ExitSign position={[0, 3.0, 8.25]} rotation={[0, Math.PI, 0]} />

      <FirstAidStation position={[-5.6, 1.4, -3.5]} rotation={[0, Math.PI / 2, 0]} />
      <FirstAidStation position={[-5.6, 1.4, 2.5]} rotation={[0, Math.PI / 2, 0]} />
      <FirstAidStation position={[3.6, 1.4, 5.0]} rotation={[0, -Math.PI / 2, 0]} />

      <HandHygieneStation position={[2.8, 1.1, 7.0]} />
      <HandHygieneStation position={[-2.8, 1.1, 7.0]} />
      <HandHygieneStation position={[4.2, 1.1, -1.5]} />
      <HandHygieneStation position={[-4.8, 1.1, -4.8]} isWallMounted={true} rotation={[0, Math.PI / 2, 0]} />

      <WallInfoPanel
        position={[7.7, 1.8, 2.0]}
        rotation={[0, -Math.PI / 2, 0]}
        title="PRINSIP CPOB"
        subtitle="Cara Pembuatan Obat yang Baik"
        accentColor="#0369a1"
        items={[
          { label: "Personalia Terlatih", desc: "Setiap petugas wajib memiliki\nkompetensi & sertifikasi GMP" },
          { label: "Peralatan Tervalidasi", desc: "Semua alat harus dikualifikasi\nIQ, OQ, dan PQ sebelum digunakan" },
          { label: "Dokumentasi Lengkap", desc: "Setiap proses wajib terdokumentasi\ndalam SOP, Batch Record & Log Book" },
          { label: "Kontaminasi Silang = 0", desc: "Pisahkan alur bahan baku,\nproduk antara, dan produk jadi" },
          { label: "CAPA & Deviation", desc: "Setiap penyimpangan wajib\ndilaporkan dan ditindaklanjuti" },
        ]}
      />

      <WallInfoPanel
        position={[-7.7, 1.8, 2.0]}
        rotation={[0, Math.PI / 2, 0]}
        title="K3 / HSE SAFETY"
        subtitle="Health, Safety & Environment"
        accentColor="#059669"
        items={[
          { label: "Gunakan APD Wajib", desc: "Masker, sarung tangan, &\nbaju gowning di area produksi" },
          { label: "Laporkan Bahaya", desc: "Segera laporkan potensi bahaya\nkepada HSE Officer: ext. 118" },
          { label: "Jalur Darurat Bebas", desc: "Jangan blokir jalur evakuasi,\npintu darurat & tangga" },
          { label: "Prinsip 5S / 5R", desc: "Terapkan Ringkas, Rapi, Resik,\nRawat, dan Rajin setiap hari" },
          { label: "Safety First Culture", desc: "Zero Accident adalah budaya\nbukan hanya target angka" },
        ]}
      />

      <IsoZoneSign
        position={[4.8, 2.6, -2.0]}
        rotation={[0, -Math.PI / 2, 0]}
        zone="RUANG BERSIH KELAS C"
        isoClass="ISO 8 — Partikel ≤ 3.520.000/m³"
        color="#0369a1"
      />
      <IsoZoneSign
        position={[4.8, 2.6, 4.0]}
        rotation={[0, -Math.PI / 2, 0]}
        zone="RUANG BERSIH KELAS D"
        isoClass="ISO 9 — Area Antara / Gowning"
        color="#059669"
      />

      <CCTVDome position={[-2.8, 3.2, -3.5]} />
      <CCTVDome position={[2.8, 3.2, -3.5]} />
      <CCTVDome position={[0, 3.2, 2.0]} />

      <CCTVLabel position={[0, 3.0, -4.5]} rotation={[0, 0, 0]} />
      <CCTVLabel position={[0, 3.0, 7.5]} rotation={[0, Math.PI, 0]} />

      <DigitalInfoDisplay position={[3.2, 2.35, -4.0]} rotation={[0, -Math.PI / 2, 0]} />
      <FiveSPoster position={[-5.78, 1.6, -2.3]} rotation={[0, Math.PI / 2, 0]} />

    </group>
  );
}
