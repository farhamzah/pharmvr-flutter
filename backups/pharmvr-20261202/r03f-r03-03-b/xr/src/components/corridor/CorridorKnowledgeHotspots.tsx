import React from 'react';
import KnowledgeHotspot from '../hotspot/KnowledgeHotspot';

export type CorridorHotspot = {
  id: string;
  title: string;
  shortDescription: string;
  cpobRelevance: string;
  riskIfIgnored: string;
  category: string;
  position: [number, number, number];
};

export const CORRIDOR_HOTSPOTS: CorridorHotspot[] = [
  {
    id: 'coved_corner',
    title: 'Coved Corner',
    shortDescription: 'Lengkungan pada sambungan dinding-lantai dan dinding-plafon agar area mudah dibersihkan.',
    cpobRelevance: 'Bangunan dan fasilitas harus mudah dibersihkan dan tidak menahan debu.',
    riskIfIgnored: 'Debu dan residu dapat terkumpul di sudut tajam dan menjadi sumber kontaminasi.',
    category: 'facility_design',
    position: [-1.42, 0.12, 1.6],
  },
  {
    id: 'pressure_cascade',
    title: 'Pressure Cascade',
    shortDescription: 'Perbedaan tekanan antar ruang membantu mengarahkan aliran udara dari area lebih bersih.',
    cpobRelevance: 'Kontrol tekanan ruang mendukung pencegahan kontaminasi silang.',
    riskIfIgnored: 'Udara dari area kurang bersih dapat masuk ke area proses.',
    category: 'hvac_pressure',
    position: [-1.58, 1.5, 2.55],
  },
  {
    id: 'supply_air',
    title: 'Supply Air',
    shortDescription: 'Udara terfilter disuplai dari plafon untuk menjaga kualitas udara ruang produksi.',
    cpobRelevance: 'HVAC harus menyediakan udara yang sesuai dengan kebutuhan kelas ruang.',
    riskIfIgnored: 'Partikel dan kontaminan udara tidak terkendali.',
    category: 'hvac_airflow',
    position: [0, 2.78, -0.8],
  },
  {
    id: 'return_air',
    title: 'Return Air',
    shortDescription: 'Return air menarik udara keluar ruangan untuk menjaga pola aliran dan tekanan.',
    cpobRelevance: 'Aliran udara harus terkendali dan tidak mengganggu area bersih.',
    riskIfIgnored: 'Aliran udara dapat stagnan dan membawa kontaminan ke area kritis.',
    category: 'hvac_airflow',
    position: [1.55, 0.55, -3.4],
  },
  {
    id: 'room_class',
    title: 'Room Class',
    shortDescription: 'Kelas ruang menentukan batas kebersihan, pemantauan, dan perilaku personel.',
    cpobRelevance: 'Area produksi harus diklasifikasikan sesuai risiko proses.',
    riskIfIgnored: 'Aktivitas proses dapat dilakukan di kelas ruang yang tidak sesuai.',
    category: 'classification',
    position: [-1.58, 2.35, -1.9],
  },
  {
    id: 'temperature_humidity',
    title: 'Temperature & RH',
    shortDescription: 'Suhu dan kelembaban dipantau untuk menjaga stabilitas proses dan kenyamanan kerja.',
    cpobRelevance: 'Kondisi lingkungan harus dipantau dan terdokumentasi.',
    riskIfIgnored: 'Material sensitif dapat berubah sifat atau proses menjadi tidak stabil.',
    category: 'environment_monitoring',
    position: [1.58, 1.55, -2.0],
  },
  {
    id: 'particle_count',
    title: 'Particle Count',
    shortDescription: 'Jumlah partikel udara menjadi indikator kebersihan ruang produksi.',
    cpobRelevance: 'Monitoring partikel mendukung verifikasi kelas kebersihan ruang.',
    riskIfIgnored: 'Kontaminasi partikulat tidak terdeteksi sebelum memengaruhi produk.',
    category: 'environment_monitoring',
    position: [0.85, 1.7, -5.8],
  },
  {
    id: 'hvac_filter',
    title: 'HVAC Filter',
    shortDescription: 'Filter HVAC membantu memastikan udara masuk sudah tersaring sesuai kebutuhan ruang.',
    cpobRelevance: 'Sistem HVAC dan filter harus terawat, tervalidasi, dan dipantau.',
    riskIfIgnored: 'Udara masuk dapat membawa partikel atau kontaminan.',
    category: 'hvac_airflow',
    position: [0.65, 2.78, -8.6],
  },
  {
    id: 'magnehelic_gauge',
    title: 'Magnehelic Gauge',
    shortDescription: 'Gauge ini menunjukkan differential pressure antar ruang.',
    cpobRelevance: 'Monitoring tekanan membantu memastikan pressure cascade tetap sesuai.',
    riskIfIgnored: 'Perubahan tekanan tidak terdeteksi dan aliran udara bisa terbalik.',
    category: 'instrumentation',
    position: [-1.58, 1.28, -6.1],
  },
  {
    id: 'thermohygrometer',
    title: 'Thermohygrometer',
    shortDescription: 'Instrumen digital untuk membaca suhu dan kelembaban ruang.',
    cpobRelevance: 'Suhu dan RH perlu dipantau sesuai limit operasional.',
    riskIfIgnored: 'Deviasi lingkungan terlambat diketahui dan tidak terdokumentasi.',
    category: 'instrumentation',
    position: [1.58, 1.28, -6.1],
  },
  {
    id: 'gmp_signage',
    title: 'GMP Signage',
    shortDescription: 'Signage membantu personel mengenali area, arah alur, dan aturan masuk.',
    cpobRelevance: 'Identifikasi area dan instruksi harus jelas untuk mengurangi human error.',
    riskIfIgnored: 'Personel salah masuk area atau melanggar prosedur.',
    category: 'gmp_behavior',
    position: [1.56, 2.35, -9.6],
  },
  {
    id: 'personnel_flow',
    title: 'Personnel Flow',
    shortDescription: 'Alur personel dipisahkan dan dikendalikan untuk mencegah kontaminasi silang.',
    cpobRelevance: 'Pergerakan personel harus mengikuti zoning dan prosedur masuk.',
    riskIfIgnored: 'Personel membawa kontaminan dari area berbeda.',
    category: 'flow_control',
    position: [0.65, 0.2, -12.0],
  },
  {
    id: 'material_flow',
    title: 'Material Flow',
    shortDescription: 'Alur material harus jelas agar bahan, produk antara, dan produk jadi tidak tertukar.',
    cpobRelevance: 'Material flow harus mencegah mix-up dan kontaminasi silang.',
    riskIfIgnored: 'Material tertukar, status bahan salah, atau kontaminasi silang terjadi.',
    category: 'flow_control',
    position: [-1.95, 1.0, -16.75],
  },
  {
    id: 'monitoring_logbook',
    title: 'Monitoring Logbook',
    shortDescription: 'Hasil pemantauan lingkungan perlu dicatat dan ditinjau.',
    cpobRelevance: 'Dokumentasi real-time dan akurat adalah prinsip utama CPOB.',
    riskIfIgnored: 'Deviasi lingkungan tidak memiliki jejak dokumentasi.',
    category: 'documentation',
    position: [0, 1.35, -14.5],
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  facility_design: '#93c5fd',
  hvac_pressure: '#67e8f9',
  hvac_airflow: '#a7f3d0',
  classification: '#c4b5fd',
  environment_monitoring: '#fde68a',
  instrumentation: '#bfdbfe',
  gmp_behavior: '#fda4af',
  flow_control: '#86efac',
  documentation: '#fcd34d',
};

type CorridorKnowledgeHotspotsProps = {
  visitedHotspots: string[];
  onOpenHotspot: (hotspot: CorridorHotspot) => void;
  labelsEnabled?: boolean;
};

export const CorridorKnowledgeHotspots: React.FC<CorridorKnowledgeHotspotsProps> = ({
  onOpenHotspot,
  labelsEnabled = true,
}) => (
  <group>
    {CORRIDOR_HOTSPOTS.map((hotspot) => (
      <KnowledgeHotspot
        key={hotspot.id}
        id={hotspot.id}
        sceneId="production_corridor"
        position={hotspot.position}
        title={hotspot.title}
        shortDescription={hotspot.shortDescription}
        description={hotspot.shortDescription}
        cpobRelevance={hotspot.cpobRelevance}
        riskIfIgnored={hotspot.riskIfIgnored}
        category={hotspot.category}
        color={CATEGORY_COLORS[hotspot.category] || '#7dd3fc'}
        labelsEnabled={labelsEnabled}
        scale={0.42}
        onOpen={() => onOpenHotspot(hotspot)}
      />
    ))}
  </group>
);

export default CorridorKnowledgeHotspots;
