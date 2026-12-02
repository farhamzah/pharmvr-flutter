import type { Transform3, VrSceneLayout } from '../../types/vrSceneLayout';

export type GranulationHotspotLayout = {
  id: string;
  title: string;
  subtitle: string;
  shortText: string;
  riskText: string;
  eventName: string;
  position: Transform3['position'];
  panelOffset?: Transform3['position'];
  panelNormal?: Transform3['position'];
  panelPlacement: 'wall' | 'floor' | 'machine' | 'checkpoint';
  cppCue?: string;
};

export const granulationSceneSlug = 'granulation';
export const granulationContentKey = 'granulation_room_readiness';

export const granulationRoomBounds = {
  minX: -6.8,
  maxX: 6.8,
  minY: 0.75,
  maxY: 3.5,
  minZ: -4.8,
  maxZ: 4.8,
};

export const granulationFlowCues = [
  {
    id: 'personnel-flow',
    label: 'ALUR PERSONEL',
    position: [0, 0.035, 3.05] as Transform3['position'],
    rotationY: 0,
    color: '#38bdf8',
  },
  {
    id: 'material-flow',
    label: 'ALUR MATERIAL',
    position: [-2.2, 0.035, -1.05] as Transform3['position'],
    rotationY: -0.28,
    color: '#facc15',
  },
  {
    id: 'ipc-flow',
    label: 'IPC / QA CHECKPOINT',
    position: [0, 0.035, -2.85] as Transform3['position'],
    rotationY: 0,
    color: '#22c55e',
  },
];

export const granulationHotspots: GranulationHotspotLayout[] = [
  {
    id: 'gran-line-clearance',
    title: 'Line Clearance Ruang',
    subtitle: 'CPOB - area bebas residu batch sebelumnya',
    shortText: 'Pastikan area, label, alat bantu, dan dokumen batch sebelumnya sudah dibersihkan sebelum proses granulasi dimulai.',
    riskText: 'Line clearance yang lemah dapat menyebabkan mix-up, kontaminasi silang, atau penggunaan dokumen yang salah.',
    eventName: 'granulation.line_clearance_inspected',
    position: [-5.55, 1.58, 4.56],
    panelNormal: [0, 0, -1],
    panelPlacement: 'wall',
  },
  {
    id: 'gran-material-transfer',
    title: 'Alur Material',
    subtitle: 'CPOB - material approved dan tertelusur',
    shortText: 'Material harus berstatus approved, sesuai BMR, dan berpindah melalui jalur yang jelas menuju HSG.',
    riskText: 'Material tanpa verifikasi dapat memicu salah bahan, salah batch, atau deviasi proses.',
    eventName: 'granulation.material_flow_inspected',
    position: [-2.25, 1.24, -2.6],
    panelOffset: [0.36, 0.12, 0.72],
    panelPlacement: 'checkpoint',
  },
  {
    id: 'gran-hsg-bowl',
    title: 'HSG Bowl',
    subtitle: 'CPP - kapasitas muat dan waktu pencampuran',
    shortText: 'Bowl HSG menampung campuran serbuk sebelum binder ditambahkan dan proses granulasi basah berjalan.',
    riskText: 'Overload bowl atau waktu pencampuran yang tidak sesuai dapat mengubah distribusi binder dan ukuran granul.',
    eventName: 'granulation.hsg_bowl_inspected',
    position: [-4.56, 1.82, -0.92],
    panelOffset: [0.62, -0.2, 0.5],
    panelPlacement: 'machine',
    cppCue: 'load, mix time, endpoint',
  },
  {
    id: 'gran-hsg-impeller',
    title: 'HSG Impeller',
    subtitle: 'CPP - kecepatan impeller',
    shortText: 'Impeller menggerakkan massa basah, chopper membantu memecah aglomerat agar distribusi granul lebih terkendali.',
    riskText: 'Kecepatan impeller yang salah dapat menghasilkan granul terlalu besar, terlalu rapuh, atau tidak homogen.',
    eventName: 'granulation.hsg_impeller_inspected',
    position: [-4.88, 1.5, -0.82],
    panelOffset: [0.66, -0.04, 0.48],
    panelPlacement: 'machine',
    cppCue: 'impeller rpm, mixing time',
  },
  {
    id: 'gran-hsg-chopper',
    title: 'HSG Chopper',
    subtitle: 'CPP - kecepatan chopper',
    shortText: 'Chopper memecah aglomerat selama wet granulation agar distribusi binder dan ukuran granul lebih terkendali.',
    riskText: 'Chopper terlalu lambat atau terlalu cepat dapat mengubah ukuran granul dan endpoint proses.',
    eventName: 'granulation.hsg_chopper_inspected',
    position: [-2.52, 1.68, -1.1],
    panelOffset: [-0.62, -0.1, 0.52],
    panelPlacement: 'machine',
    cppCue: 'chopper rpm, agglomerate control',
  },
  {
    id: 'gran-hsg-binder',
    title: 'Binder Addition',
    subtitle: 'CPP - laju dan pola penambahan binder',
    shortText: 'Binder perlu ditambahkan dengan laju terkendali agar pembentukan granul konsisten.',
    riskText: 'Binder berlebih atau tidak merata dapat menyebabkan overwetting, sticking, atau ukuran granul tidak seragam.',
    eventName: 'granulation.hsg_binder_inspected',
    position: [-3.28, 2.1, -0.78],
    panelOffset: [0.42, -0.24, 0.44],
    panelPlacement: 'machine',
    cppCue: 'binder rate, wet mass endpoint',
  },
  {
    id: 'gran-hsg-discharge',
    title: 'HSG Discharge',
    subtitle: 'CPOB - transfer granul basah',
    shortText: 'Discharge memindahkan granul basah menuju wet sieve dengan kontrol kebersihan dan identitas batch.',
    riskText: 'Transfer yang tidak terkendali dapat memicu kehilangan material, kontaminasi, atau salah label.',
    eventName: 'granulation.hsg_discharge_inspected',
    position: [-2.36, 1.22, -0.76],
    panelOffset: [-0.58, 0.02, 0.54],
    panelPlacement: 'machine',
  },
  {
    id: 'gran-wet-sieve',
    title: 'Wet Granule Sieve',
    subtitle: 'IPC - ukuran awal granul basah',
    shortText: 'Ayakan basah membantu menyeragamkan massa granul sebelum masuk ke tahap pengeringan.',
    riskText: 'Screen rusak atau ukuran mesh tidak sesuai dapat membuat granul tidak konsisten.',
    eventName: 'granulation.wet_sieve_inspected',
    position: [0.95, 1.86, 1.42],
    panelOffset: [-0.56, -0.12, 0.44],
    panelPlacement: 'machine',
    cppCue: 'mesh integrity, transfer speed',
  },
  {
    id: 'gran-fbd-bowl',
    title: 'FBD Product Bowl',
    subtitle: 'CPP - bed depth dan distribusi udara',
    shortText: 'Product bowl FBD menahan granul basah selama proses pengeringan dengan udara terkontrol.',
    riskText: 'Bed terlalu padat atau aliran udara tidak merata dapat menyebabkan granul belum kering atau over-dried.',
    eventName: 'granulation.fbd_bowl_inspected',
    position: [3.74, 1.62, -1.18],
    panelOffset: [-0.52, -0.12, 0.44],
    panelPlacement: 'machine',
    cppCue: 'bed depth, fluidization',
  },
  {
    id: 'gran-fbd-airflow-filter',
    title: 'FBD Airflow, Exhaust, dan Filter',
    subtitle: 'CPP - suhu, airflow, dust control',
    shortText: 'Suhu inlet, airflow, exhaust, dan filter harus terkendali agar drying mencapai kadar lembab target dengan debu tetap tertahan.',
    riskText: 'Airflow tidak stabil atau filter bermasalah dapat menyebabkan granul belum kering, over-dried, atau paparan debu.',
    eventName: 'granulation.fbd_airflow_filter_inspected',
    position: [3.86, 3.08, -1.14],
    panelOffset: [-0.5, -0.36, 0.4],
    panelPlacement: 'machine',
    cppCue: 'temperature, airflow, filter integrity',
  },
  {
    id: 'gran-dry-sieve',
    title: 'Dry Granule Sieve',
    subtitle: 'IPC - distribusi ukuran granul kering',
    shortText: 'Dry sieve membantu menghasilkan granul kering yang lebih seragam sebelum final mixing.',
    riskText: 'Granul terlalu besar atau fines berlebih dapat mempengaruhi flowability dan keseragaman campuran.',
    eventName: 'granulation.dry_sieve_inspected',
    position: [6.25, 1.86, 1.42],
    panelOffset: [-0.72, -0.12, 0.42],
    panelPlacement: 'machine',
    cppCue: 'mesh size, fines control',
  },
  {
    id: 'gran-ipc-documentation',
    title: 'IPC dan Batch Record',
    subtitle: 'CPOB - evidence dan ketertelusuran',
    shortText: 'IPC seperti kadar lembab, ukuran granul, dan BMR memastikan keputusan proses memiliki bukti terdokumentasi.',
    riskText: 'Data IPC atau BMR yang tidak lengkap membuat status batch tidak dapat dipertanggungjawabkan.',
    eventName: 'granulation.ipc_documentation_inspected',
    position: [0, 1.38, -2.92],
    panelOffset: [0.44, 0.04, 0.64],
    panelPlacement: 'checkpoint',
    cppCue: 'LOD/moisture, sieve result, BMR',
  },
];

export const granulationLayout: VrSceneLayout = {
  sceneSlug: granulationSceneSlug,
  title: 'Granulation Room / Ruang Granulasi',
  templateKey: 'production_cleanroom_granulation',
  version: '0.1.0',
  locale: 'id-en',
  roomBounds: granulationRoomBounds,
  components: [
    {
      id: 'gran-learning-outcome',
      type: 'learning_panel',
      variant: 'obe_outcome',
      title: 'Tujuan Pembelajaran',
      body: 'Mahasiswa mampu menjelaskan kesiapan ruang, alur material, parameter kritis HSG/FBD, IPC, dan dokumentasi granulasi sesuai CPOB.',
      transform: { position: [0, 2.35, -4.72], rotation: [0, 0, 0], scale: [1, 1, 1] },
      sortOrder: 10,
    },
    {
      id: 'gran-readiness-checklist',
      type: 'checklist_panel',
      variant: 'granulation_readiness',
      title: 'Cek Kesiapan Granulasi',
      transform: { position: [-5.9, 1.35, 1.7], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
      interaction: {
        eventName: 'granulation.readiness_checklist_completed',
        evidenceEventType: 'checklist_item_completed',
        requiredForCompletion: true,
      },
      sortOrder: 20,
    },
    {
      id: 'gran-ipc-station',
      type: 'qa_qc_checkpoint',
      title: 'IPC / QA Checkpoint',
      transform: { position: [0, 1.1, -3.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
      content: {
        checks: ['moisture_content', 'granule_size', 'batch_record'],
      },
      sortOrder: 30,
    },
    ...granulationHotspots.map((hotspot, index) => ({
      id: hotspot.id,
      type: 'hotspot_marker' as const,
      variant: hotspot.panelPlacement,
      title: hotspot.title,
      subtitle: hotspot.subtitle,
      body: hotspot.shortText,
      transform: {
        position: hotspot.position,
        scale: [1, 1, 1] as Transform3['scale'],
      },
      content: {
        riskText: hotspot.riskText,
        cppCue: hotspot.cppCue ?? '',
      },
      interaction: {
        eventName: hotspot.eventName,
        evidenceEventType: 'hotspot_inspected',
        requiredForCompletion: true,
      },
      sortOrder: 100 + index,
    })),
    ...granulationFlowCues.map((cue, index) => ({
      id: cue.id,
      type: 'floor_arrow' as const,
      variant: 'process_flow',
      title: cue.label,
      transform: {
        position: cue.position,
        rotation: [-Math.PI / 2, 0, cue.rotationY] as Transform3['rotation'],
        scale: [1, 1, 1] as Transform3['scale'],
      },
      style: {
        color: cue.color,
      },
      sortOrder: 250 + index,
    })),
  ],
  learningFlow: [
    {
      id: 'briefing',
      title: 'Vira briefing',
      evidenceEventTypes: ['briefing_viewed', 'vira_briefing_completed'],
      sortOrder: 10,
    },
    {
      id: 'line-clearance',
      title: 'Line clearance and room status',
      requiredComponentIds: ['gran-line-clearance', 'gran-readiness-checklist'],
      evidenceEventTypes: ['hotspot_inspected', 'checklist_item_completed'],
      sortOrder: 20,
    },
    {
      id: 'inspect-hsg-fbd',
      title: 'Inspect HSG, sieves, and FBD',
      requiredComponentIds: [
        'gran-hsg-bowl',
        'gran-hsg-impeller',
        'gran-hsg-chopper',
        'gran-hsg-binder',
        'gran-wet-sieve',
        'gran-fbd-bowl',
        'gran-fbd-airflow-filter',
        'gran-dry-sieve',
      ],
      evidenceEventTypes: ['hotspot_inspected'],
      sortOrder: 30,
    },
    {
      id: 'ipc-documentation',
      title: 'IPC and batch record evidence',
      requiredComponentIds: ['gran-ipc-documentation', 'gran-ipc-station'],
      evidenceEventTypes: ['hotspot_inspected', 'step_completed'],
      sortOrder: 40,
    },
    {
      id: 'mini-review',
      title: 'Mini review and reflection',
      evidenceEventTypes: ['mini_review_opened', 'mini_review_answered', 'reflection_completed', 'scene_completed'],
      sortOrder: 50,
    },
  ],
  metadata: {
    moduleCode: 'PH-PRD-02',
    canonicalSlug: granulationSceneSlug,
    contentKey: granulationContentKey,
    productionPathRole: 'tablet_manufacturing_granulation',
    learningDesign: {
      obe: 'Identify cleanroom readiness, equipment readiness, CPP, IPC, and documentation controls in wet granulation.',
      constructiveAlignment: 'Hotspot inspection, checklist, mini-review, reflection, and evidence events align to the production-path competency.',
      tpack: 'Interactive 3D equipment, HMI panels, and evidence-backed prompts connect process knowledge with immersive technology.',
      camil: 'Spatial inspection and active manipulation support embodied pharmaceutical process learning.',
    },
  },
};

export default granulationLayout;
