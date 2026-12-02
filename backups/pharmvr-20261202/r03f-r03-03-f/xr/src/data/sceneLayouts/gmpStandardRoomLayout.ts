import type { Transform3, VrSceneLayout } from '../../types/vrSceneLayout';

export type GmpHotspotPanelPlacement = 'auto' | 'wall' | 'low-wall' | 'ceiling' | 'floor' | 'corner' | 'machine' | 'door';

export type GmpHotspotLayout = {
  id: string;
  title: string;
  subtitle: string;
  shortText: string;
  riskText: string;
  eventName: string;
  position: Transform3['position'];
  panelOffset?: Transform3['position'];
  panelPlacement?: GmpHotspotPanelPlacement;
  panelScale?: number;
  markerScale?: number;
};

export type GmpLearningStepCue = {
  step: string;
  title: string;
  subtitle: string;
  position: Transform3['position'];
  rotation: number;
  color: string;
};

export const gmpStandardRoomSceneSlug = 'gmp_standard_room';
export const gmpStandardRoomCmsContentKey = 'cpob_12_aspects';

export const gmpStandardRoomBounds = {
  minX: -4.05,
  maxX: 4.05,
  minY: 0.78,
  maxY: 2.72,
  minZ: -3.45,
  maxZ: 3.35,
};

export const gmpStandardRoomGuidedFlowGroups = [
  'Mulai',
  'Inspeksi',
  '12 Aspek',
  'Checklist',
  'Tinjauan',
];

export const gmpStandardRoomLearningStepCues: GmpLearningStepCue[] = [
  { step: '01', title: 'MULAI DI SINI', subtitle: 'Akses / Airlock', position: [0, 0.078, 2.72], rotation: 0, color: '#22d3ee' },
  { step: '02', title: 'STATUS', subtitle: 'Tekanan + akses', position: [-2.45, 0.08, 1.74], rotation: -0.2, color: '#38bdf8' },
  { step: '03', title: 'PERALATAN', subtitle: 'Kesiapan alat', position: [0, 0.082, 0.44], rotation: 0, color: '#a7f3d0' },
  { step: '04', title: '12 ASPEK', subtitle: 'Panel CPOB/GMP', position: [2.68, 0.08, 1.2], rotation: 0.42, color: '#67e8f9' },
  { step: '05', title: 'CEK SIAP', subtitle: 'Lalu tinjauan', position: [-2.9, 0.08, -0.32], rotation: -0.38, color: '#86efac' },
];

export const gmpStandardRoomHotspots: GmpHotspotLayout[] = [
  {
    id: 'floor-surface',
    title: 'Permukaan Lantai / Floor Surface',
    subtitle: 'CPOB/GMP - Cleanable Surface',
    shortText: 'Lantai halus dan mudah dibersihkan membantu higiene area produksi dan pengendalian kontaminasi.',
    riskText: 'Amati apakah permukaan lantai mudah dibersihkan dan tidak menjadi tempat residu atau partikel tertinggal.',
    eventName: 'gmp_standard_room.floor_inspected',
    position: [-1.55, 0.12, 1.58],
    panelPlacement: 'floor',
    markerScale: 0.86,
  },
  {
    id: 'wall-surface',
    title: 'Permukaan Dinding / Wall Surface',
    subtitle: 'CPOB/GMP - Modular Wall Panel',
    shortText: 'Dinding halus dan bersih mendukung sanitasi, inspeksi visual, dan kontrol debu pada ruang produksi.',
    riskText: 'Perhatikan sambungan dan permukaan. Area kasar dapat menjadi titik sulit dibersihkan.',
    eventName: 'gmp_standard_room.wall_inspected',
    position: [-4.32, 1.55, -0.8],
    panelPlacement: 'wall',
    markerScale: 0.82,
  },
  {
    id: 'coved-corner',
    title: 'Sudut Lengkung / Coved Corner',
    subtitle: 'CPOB/GMP - Dust Reduction',
    shortText: 'Sudut lengkung (coved corner) membantu mengurangi penumpukan debu dan memudahkan pembersihan.',
    riskText: 'Bandingkan hubungan lantai, dinding, dan plafon. Sudut tajam lebih sulit dijangkau saat sanitasi.',
    eventName: 'gmp_standard_room.coved_corner_inspected',
    position: [3.62, 0.54, -3.91],
    panelPlacement: 'corner',
    markerScale: 1.15,
  },
  {
    id: 'ceiling-lighting',
    title: 'Plafon dan Pencahayaan / Ceiling and Lighting',
    subtitle: 'CPOB/GMP - Inspection Visibility',
    shortText: 'Pencahayaan yang baik membantu inspeksi, sedangkan desain plafon perlu mudah dibersihkan.',
    riskText: 'Area yang gelap atau sulit terlihat dapat menyembunyikan residu, kerusakan, atau status ruang yang keliru.',
    eventName: 'gmp_standard_room.ceiling_lighting_inspected',
    position: [0.95, 3.62, -1.62],
    panelPlacement: 'ceiling',
    markerScale: 0.78,
  },
  {
    id: 'hvac-supply',
    title: 'Suplai Udara / HVAC Supply',
    subtitle: 'CPOB/GMP - Filtered Air Supply',
    shortText: 'Suplai udara terkontrol mendukung kondisi ruang dan pengendalian partikel di area produksi.',
    riskText: 'Cari arah aliran udara. Penempatan suplai yang buruk dapat membuat area kerja kurang terlindungi.',
    eventName: 'gmp_standard_room.hvac_supply_inspected',
    position: [-3.78, 3.48, -3.28],
    panelPlacement: 'ceiling',
    markerScale: 0.82,
  },
  {
    id: 'return-grille',
    title: 'Grille Udara Balik / Return Grille',
    subtitle: 'CPOB/GMP - Air Removal Path',
    shortText: 'Return grille membantu jalur udara balik sehingga ventilasi ruang lebih seimbang.',
    riskText: 'Hubungkan posisi supply dan return. Grille yang terhalang dapat menimbulkan zona stagnan.',
    eventName: 'gmp_standard_room.return_grille_inspected',
    position: [4.18, 0.96, -2.1],
    panelPlacement: 'low-wall',
    markerScale: 0.82,
  },
  {
    id: 'pressure-gauge',
    title: 'Tekanan Ruang / Pressure Gauge',
    subtitle: 'CPOB/GMP - Differential Pressure',
    shortText: 'Indikator tekanan membantu memantau perbedaan tekanan ruang untuk mendukung arah aliran udara.',
    riskText: 'Baca statusnya. Tekanan yang tidak sesuai dapat mengganggu kontrol kontaminasi antar area.',
    eventName: 'gmp_standard_room.pressure_gauge_checked',
    position: [1.225, 1.41, 3.845],
    panelOffset: [0.32, 0.04, -0.58],
    panelPlacement: 'wall',
    markerScale: 0.48,
  },
  {
    id: 'pressure-cascade',
    title: 'Kaskade Tekanan / Pressure Cascade',
    subtitle: 'CPOB/GMP - Room Pressure Hierarchy',
    shortText: 'Kaskade tekanan membantu mengarahkan aliran udara antar ruang sesuai tingkat kontrol area.',
    riskText: 'Pahami hubungan area. Arah aliran yang keliru dapat meningkatkan risiko kontaminasi silang.',
    eventName: 'gmp_standard_room.pressure_cascade_reviewed',
    position: [-2.62, 1.42, 3.785],
    panelPlacement: 'wall',
    markerScale: 0.78,
  },
  {
    id: 'door-airlock',
    title: 'Pintu dan Airlock / Door and Airlock',
    subtitle: 'CPOB/GMP - Controlled Entry',
    shortText: 'Akses terkendali membantu mengatur alur personel atau material dan menjaga pemisahan area.',
    riskText: 'Disiplin pintu penting. Pembukaan tidak terkendali dapat mengganggu kaskade tekanan.',
    eventName: 'gmp_standard_room.door_airlock_inspected',
    position: [-1.05, 1.45, 3.745],
    panelPlacement: 'door',
  },
  {
    id: 'room-signage',
    title: 'Label Status Ruangan / Room Signage',
    subtitle: 'CPOB/GMP - Status Communication',
    shortText: 'Label status ruang membantu komunikasi identitas ruang, kesiapan operasional, dan kontrol akses.',
    riskText: 'Status yang tidak jelas dapat memicu salah ruang, salah aktivitas, atau risiko mix-up.',
    eventName: 'gmp_standard_room.signage_reviewed',
    position: [1.78, 2.42, -3.85],
    panelPlacement: 'wall',
    markerScale: 0.62,
  },
  {
    id: 'equipment-readiness',
    title: 'Kesiapan Peralatan / Equipment Readiness',
    subtitle: 'CPOB/GMP - Ready for Production',
    shortText: 'Peralatan perlu bersih, teridentifikasi, dan siap digunakan sebelum aktivitas produksi dimulai.',
    riskText: 'Peralatan yang belum diverifikasi dapat memicu risiko kontaminasi, salah operasi, atau celah dokumentasi.',
    eventName: 'gmp_standard_room.equipment_readiness_checked',
    position: [0, 1.58, -0.22],
    panelPlacement: 'machine',
  },
  {
    id: 'line-clearance',
    title: 'Line Clearance / Checklist Kesiapan Ruang',
    subtitle: 'CPOB/GMP - Pre-Operation Readiness',
    shortText: 'Line clearance memastikan area, label, dokumen, dan peralatan siap sebelum kegiatan berikutnya.',
    riskText: 'Jika dilewati, sisa material, label, atau catatan batch sebelumnya dapat tertinggal di area kerja.',
    eventName: 'gmp_standard_room.readiness_checklist_completed',
    position: [-3.78, 1.35, 1.76],
    panelPlacement: 'wall',
    markerScale: 0.76,
  },
];

export const gmpStandardRoomLayout: VrSceneLayout = {
  sceneSlug: gmpStandardRoomSceneSlug,
  title: 'GMP Standard Room / Ruang Standar CPOB',
  templateKey: 'standard_cleanroom_shell',
  version: '0.1.0',
  locale: 'id-en',
  roomBounds: gmpStandardRoomBounds,
  components: [
    {
      id: 'opening-briefing',
      type: 'learning_panel',
      variant: 'outcome',
      title: 'Tujuan Utama',
      transform: { position: [0, 1.94, -3.81], rotation: [0, 0, 0], scale: [1, 1, 1] },
      content: {
        body: 'Identifikasi elemen ruang bersih dan jelaskan fungsi CPOB/GMP.',
      },
      sortOrder: 10,
    },
    {
      id: 'guided-flow',
      type: 'learning_panel',
      variant: 'guided_flow',
      title: 'Alur Belajar',
      transform: { position: [0, 1.03, -3.81], rotation: [0, 0, 0], scale: [1, 1, 1] },
      content: {
        steps: gmpStandardRoomGuidedFlowGroups,
      },
      sortOrder: 20,
    },
    {
      id: 'cpob-aspects-panel',
      type: 'cms_panel',
      variant: 'cpob_aspects_grid',
      title: '12 Aspek CPOB / GMP',
      transform: { position: [3.55, 1.82, 1.18], rotation: [0, 0, 0], scale: [1, 1, 1] },
      content: {
        contentKey: gmpStandardRoomCmsContentKey,
        locale: 'id',
        fallback: true,
      },
      sortOrder: 30,
    },
    {
      id: 'readiness-checklist',
      type: 'checklist_panel',
      variant: 'gmp_readiness',
      title: 'Cek CPOB',
      transform: { position: [-4.18, 1.46, 0.45], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
      interaction: {
        evidenceEventType: 'checklist_item_completed',
        requiredForCompletion: true,
      },
      sortOrder: 40,
    },
    {
      id: 'pressure-gauge-monitor',
      type: 'pressure_gauge',
      title: 'Tekanan Ruang',
      transform: { position: [1.045, 1.5, 3.965], rotation: [0, Math.PI, 0], scale: [1, 1, 1] },
      sortOrder: 50,
    },
    {
      id: 'equipment-island',
      type: 'equipment_island',
      title: 'Pulau Peralatan',
      transform: { position: [0, 0, -0.82], rotation: [0, 0, 0], scale: [0.88, 0.88, 0.88] },
      sortOrder: 60,
    },
    ...gmpStandardRoomHotspots.map((hotspot, index) => ({
      id: hotspot.id,
      type: 'hotspot_marker' as const,
      variant: hotspot.panelPlacement ?? 'auto',
      title: hotspot.title,
      subtitle: hotspot.subtitle,
      body: hotspot.shortText,
      transform: {
        position: hotspot.position,
        scale: [hotspot.markerScale ?? 1, hotspot.markerScale ?? 1, hotspot.markerScale ?? 1] as Transform3['scale'],
      },
      content: {
        riskText: hotspot.riskText,
        panelPlacement: hotspot.panelPlacement ?? 'auto',
      },
      interaction: {
        eventName: hotspot.eventName,
        evidenceEventType: 'hotspot_inspected',
        requiredForCompletion: true,
      },
      sortOrder: 100 + index,
    })),
  ],
  learningFlow: [
    {
      id: 'inspect-room',
      title: 'Inspect cleanroom elements',
      subtitle: 'Open all core room element hotspots.',
      requiredComponentIds: gmpStandardRoomHotspots.map((hotspot) => hotspot.id),
      evidenceEventTypes: ['hotspot_inspected'],
      sortOrder: 10,
    },
    {
      id: 'readiness-checklist',
      title: 'Complete readiness checklist',
      requiredComponentIds: ['readiness-checklist'],
      evidenceEventTypes: ['checklist_item_completed', 'step_completed'],
      sortOrder: 20,
    },
    {
      id: 'mini-review',
      title: 'Complete mini review',
      requiredComponentIds: ['mini-review-panel'],
      evidenceEventTypes: ['mini_review_opened', 'mini_review_answered', 'reflection_completed', 'step_completed'],
      sortOrder: 30,
    },
  ],
  metadata: {
    moduleCode: 'PH-CPOB-00',
    canonicalSlug: gmpStandardRoomSceneSlug,
    contentKey: gmpStandardRoomCmsContentKey,
    note: 'Initial composer contract. Rendering is still mostly source-driven for safety.',
  },
};
