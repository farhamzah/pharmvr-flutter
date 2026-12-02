import React from 'react';
import KnowledgeHotspot from '../hotspot/KnowledgeHotspot';

export type CoatingHotspot = {
  id: string;
  title: string;
  shortDescription: string;
  cpobRelevance: string;
  riskIfIgnored: string;
  category: string;
  position: [number, number, number];
};

export const COATING_HOTSPOTS: CoatingHotspot[] = [
  {
    id: 'line_clearance',
    title: 'Line Clearance',
    shortDescription: 'Area, pan, spray line, tank, label, dan dokumen harus bebas sisa batch sebelumnya.',
    cpobRelevance: 'Line clearance mencegah mix-up dan kontaminasi silang sebelum batch coating dimulai.',
    riskIfIgnored: 'Batch sebelumnya dapat tercampur atau status ruangan tidak dapat dipertanggungjawabkan saat audit.',
    category: 'gmp_status',
    position: [-3.72, 1.55, 2.0],
  },
  {
    id: 'core_tablet_bin',
    title: 'Core Tablet Bin',
    shortDescription: 'Tablet inti hasil Tabletting harus released dan sesuai BMR sebelum masuk coating pan.',
    cpobRelevance: 'Material identity dan batch traceability harus diverifikasi sebelum proses lanjutan.',
    riskIfIgnored: 'Tablet inti salah status atau salah batch dapat masuk proses coating dan membuat batch tidak valid.',
    category: 'material_control',
    position: [-1.82, 1.2, 1.78],
  },
  {
    id: 'coating_pan_drum',
    title: 'Coating Pan / Drum',
    shortDescription: 'Coating pan memutar tablet agar larutan coating tersebar merata.',
    cpobRelevance: 'Pan speed harus dikendalikan agar tablet tidak menumpuk, pecah, atau terlapisi tidak merata.',
    riskIfIgnored: 'Pan speed tidak sesuai dapat menyebabkan coating tidak merata, sticking, twinning, atau abrasi.',
    category: 'process_parameter',
    position: [-0.62, 1.2, 1.0],
  },
  {
    id: 'inspection_door',
    title: 'Tablet Bed',
    shortDescription: 'Tablet bed harus bergerak merata di dalam pan selama spraying dan drying.',
    cpobRelevance: 'Bed movement dan bed temperature mendukung coating uniformity dan mencegah overwetting.',
    riskIfIgnored: 'Tablet bed tidak stabil dapat menyebabkan sticking, twinning, chipping, atau warna tidak merata.',
    category: 'containment',
    position: [0.0, 1.72, 1.18],
  },
  {
    id: 'spray_nozzle',
    title: 'Spray Nozzle',
    shortDescription: 'Spray nozzle mengatomisasi larutan coating ke permukaan tablet.',
    cpobRelevance: 'Posisi, tekanan, dan pola semprot harus tepat agar lapisan coating merata.',
    riskIfIgnored: 'Nozzle tersumbat atau arah semprot salah dapat menyebabkan mottling, overwetting, atau sticking.',
    category: 'spray_system',
    position: [-0.86, 1.54, 0.86],
  },
  {
    id: 'spray_rate',
    title: 'Coating HMI Parameters',
    shortDescription: 'HMI mengontrol pan speed, spray rate, atomizing air, inlet/exhaust temperature, coating time, dan weight gain.',
    cpobRelevance: 'Parameter proses harus mengikuti BMR dan dipantau selama coating.',
    riskIfIgnored: 'Parameter salah dapat menyebabkan overwetting, poor spray pattern, atau coating defect.',
    category: 'process_parameter',
    position: [1.78, 1.58, 0.7],
  },
  {
    id: 'solution_tank',
    title: 'Coating Solution Tank',
    shortDescription: 'Tank menyimpan larutan coating yang disiapkan sesuai formula.',
    cpobRelevance: 'Larutan harus homogen, berlabel, dan digunakan sesuai status approved.',
    riskIfIgnored: 'Larutan salah, tidak homogen, atau tidak berlabel dapat menyebabkan ketidaksesuaian mutu batch.',
    category: 'material_control',
    position: [-2.72, 1.34, -0.82],
  },
  {
    id: 'dosing_pump',
    title: 'Dosing Pump',
    shortDescription: 'Dosing pump mengatur aliran larutan coating dari tank ke spray nozzle.',
    cpobRelevance: 'Pompa harus terkalibrasi agar laju semprot sesuai parameter proses.',
    riskIfIgnored: 'Pompa tidak terkalibrasi dapat menyebabkan spray rate tidak akurat dan mutu tidak konsisten.',
    category: 'instrumentation',
    position: [-1.72, 1.34, -0.48],
  },
  {
    id: 'solution_line',
    title: 'Solution Line',
    shortDescription: 'Hose menghubungkan tank, pump, dan spray nozzle.',
    cpobRelevance: 'Jalur harus tersambung benar, bersih, tidak bocor, dan sesuai status cleaning.',
    riskIfIgnored: 'Hose bocor atau salah sambung dapat menyebabkan kontaminasi atau kegagalan proses.',
    category: 'material_flow',
    position: [-1.34, 1.52, 0.42],
  },
  {
    id: 'inlet_air',
    title: 'Inlet Air',
    shortDescription: 'Inlet air membawa udara panas/terkondisi untuk membantu pengeringan coating.',
    cpobRelevance: 'Suhu inlet harus dipantau agar drying sesuai parameter proses.',
    riskIfIgnored: 'Suhu inlet tidak sesuai dapat menyebabkan coating terlalu basah atau terlalu cepat kering.',
    category: 'air_handling',
    position: [1.05, 2.5, -0.62],
  },
  {
    id: 'exhaust_air_filter',
    title: 'Exhaust Air / Filter',
    shortDescription: 'Exhaust air mengeluarkan udara lembap dan vapor dari ruang coating.',
    cpobRelevance: 'Exhaust dan filter menjaga kontrol udara proses dan kelembapan.',
    riskIfIgnored: 'Exhaust tidak optimal dapat mengganggu drying dan menyebabkan akumulasi kelembapan.',
    category: 'air_handling',
    position: [-1.05, 2.5, -0.62],
  },
  {
    id: 'pan_speed',
    title: 'Pan Speed',
    shortDescription: 'Pan speed memengaruhi pergerakan tablet di dalam drum.',
    cpobRelevance: 'Kecepatan harus cukup untuk mencampur tablet merata tanpa merusak tablet.',
    riskIfIgnored: 'Terlalu tinggi menyebabkan abrasi; terlalu rendah menyebabkan coating tidak merata.',
    category: 'process_parameter',
    position: [1.58, 1.16, 1.08],
  },
  {
    id: 'drying_phase',
    title: 'Drying Phase',
    shortDescription: 'Drying memastikan lapisan coating mencapai kondisi sesuai sebelum tablet dikeluarkan.',
    cpobRelevance: 'Drying merupakan bagian kritis untuk stabilitas lapisan coating.',
    riskIfIgnored: 'Drying kurang menyebabkan tablet lengket; drying berlebihan memengaruhi kualitas lapisan.',
    category: 'process_parameter',
    position: [0.42, 2.18, -0.56],
  },
  {
    id: 'qc_sampling',
    title: 'QC Sampling',
    shortDescription: 'QC sampling memeriksa tampilan coating, weight gain, uniformity, dan defect.',
    cpobRelevance: 'QC sampling memastikan batch memenuhi spesifikasi sebelum dilanjutkan.',
    riskIfIgnored: 'Defect coating dapat terlewat dan memengaruhi mutu produk.',
    category: 'quality_control',
    position: [2.62, 1.16, 0.62],
  },
  {
    id: 'visual_coating_defect',
    title: 'Visual Coating Defect',
    shortDescription: 'Defect coating dapat berupa mottling, peeling, sticking, twinning, chipping, atau warna tidak merata.',
    cpobRelevance: 'Visual defect menunjukkan kemungkinan deviasi parameter proses.',
    riskIfIgnored: 'Defect visual perlu investigasi sebelum batch lanjut.',
    category: 'quality_control',
    position: [3.18, 1.72, -0.36],
  },
  {
    id: 'cleaning_status',
    title: 'Cleaning Status',
    shortDescription: 'Status cleaning memastikan mesin sudah dibersihkan dari batch sebelumnya.',
    cpobRelevance: 'Cleaning status mendukung pencegahan kontaminasi silang.',
    riskIfIgnored: 'Cleaning tidak sesuai dapat menyebabkan kontaminasi silang.',
    category: 'gmp_status',
    position: [-2.72, 1.76, -3.08],
  },
  {
    id: 'calibration_logbook',
    title: 'BMR / SOP Station',
    shortDescription: 'BMR/SOP mencatat solution lot, parameter coating, IPC, deviation, dan status lanjut proses.',
    cpobRelevance: 'Data proses harus valid, tertelusur, dan terdokumentasi untuk audit trail.',
    riskIfIgnored: 'BMR tidak lengkap membuat batch tidak dapat direkonsiliasi atau dilepas ke proses berikutnya.',
    category: 'documentation',
    position: [1.92, 1.76, -3.08],
  },
  {
    id: 'stainless_steel_material',
    title: 'Material Stainless Steel 316L',
    shortDescription: 'Seluruh permukaan kontak produk pada mesin coating terbuat dari Stainless Steel 316L pharmaceutical grade.',
    cpobRelevance: 'SS 316L tahan korosi, tidak reaktif terhadap bahan aktif/coating, mudah dibersihkan, dan memenuhi persyaratan CPOB untuk peralatan produksi farmasi.',
    riskIfIgnored: 'Material non-SS 316L dapat menyebabkan korosi, kontaminasi logam, reaksi dengan bahan aktif, dan kesulitan validasi cleaning.',
    category: 'equipment_material',
    position: [0.42, 0.62, 0.92],
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  process_parameter: '#93c5fd',
  containment: '#c4b5fd',
  spray_system: '#fca5a5',
  material_control: '#fcd34d',
  instrumentation: '#bfdbfe',
  material_flow: '#fb7185',
  air_handling: '#67e8f9',
  quality_control: '#86efac',
  gmp_status: '#fde68a',
  documentation: '#fbbf24',
  equipment_material: '#a5b4fc',
};

type CoatingKnowledgeHotspotsProps = {
  onOpenHotspot: (hotspot: CoatingHotspot) => void;
  labelsEnabled?: boolean;
};

export const CoatingKnowledgeHotspots: React.FC<CoatingKnowledgeHotspotsProps> = ({
  onOpenHotspot,
  labelsEnabled = true,
}) => (
  <group>
    {COATING_HOTSPOTS.map((hotspot) => (
      <KnowledgeHotspot
        key={hotspot.id}
        id={`coating_${hotspot.id}`}
        sceneId="coating"
        position={hotspot.position}
        title={hotspot.title}
        shortDescription={hotspot.shortDescription}
        description={hotspot.shortDescription}
        cpobRelevance={hotspot.cpobRelevance}
        riskIfIgnored={hotspot.riskIfIgnored}
        category={hotspot.category}
        color={CATEGORY_COLORS[hotspot.category] || '#7dd3fc'}
        labelsEnabled={labelsEnabled}
        scale={0.34}
        hitAreaSize={1.2}
        onOpen={() => onOpenHotspot(hotspot)}
      />
    ))}
  </group>
);

export default CoatingKnowledgeHotspots;
