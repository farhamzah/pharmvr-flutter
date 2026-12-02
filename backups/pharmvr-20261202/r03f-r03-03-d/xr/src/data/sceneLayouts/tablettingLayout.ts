import type { Transform3, VrSceneLayout } from '../../types/vrSceneLayout';

export type TablettingHotspotLayout = {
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

export const tablettingSceneSlug = 'tabletting';
export const tablettingContentKey = 'tabletting_room_readiness';

export const tablettingRoomBounds = {
  minX: -6.0,
  maxX: 6.0,
  minY: 0.75,
  maxY: 3.35,
  minZ: -4.0,
  maxZ: 4.0,
};

export const tablettingFlowCues = [
  {
    id: 'tabletting-material-flow',
    label: 'FINAL BLEND -> HOPPER',
    position: [-2.35, 0.035, -1.45] as Transform3['position'],
    rotationY: -Math.PI / 2,
    color: '#facc15',
  },
  {
    id: 'tabletting-compression-flow',
    label: 'COMPRESSION -> TABLET DISCHARGE',
    position: [1.4, 0.035, -1.02] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#38bdf8',
  },
  {
    id: 'tabletting-ipc-flow',
    label: 'IPC / BMR RELEASE CHECK',
    position: [3.72, 0.035, -1.88] as Transform3['position'],
    rotationY: 0,
    color: '#22c55e',
  },
];

export const tablettingHotspots: TablettingHotspotLayout[] = [
  {
    id: 'tabletting-line-clearance',
    title: 'Line Clearance',
    subtitle: 'CPOB - area bebas batch sebelumnya',
    shortText: 'Pastikan ruang, press, hopper, tooling, bin, label, dan dokumen tidak membawa sisa batch sebelumnya.',
    riskText: 'Line clearance yang dilewati dapat menyebabkan mix-up, kontaminasi silang, dan BMR tidak dapat diaudit.',
    eventName: 'tabletting.line_clearance_inspected',
    position: [-5.88, 1.55, 3.0],
    panelNormal: [1, 0, 0],
    panelPlacement: 'wall',
    cppCue: 'line clearance, contamination prevention',
  },
  {
    id: 'tabletting-final-blend-bin',
    title: 'Final Blend Bin',
    subtitle: 'Material dari Final Mixing',
    shortText: 'Final blend harus released, berlabel Batch TAB-001, dan sesuai BMR sebelum masuk hopper tablet press.',
    riskText: 'Material tanpa verifikasi identitas dapat membuat batch salah produk atau salah status proses.',
    eventName: 'tabletting.final_blend_bin_inspected',
    position: [-3.25, 1.28, -1.55],
    panelOffset: [0.64, 0.12, 0.58],
    panelPlacement: 'checkpoint',
    cppCue: 'batch/product identity, controlled material flow',
  },
  {
    id: 'tabletting-hopper-feed-frame',
    title: 'Hopper / Feed Frame',
    subtitle: 'Material feeding menuju die table',
    shortText: 'Hopper dan feed frame menjaga aliran final blend stabil menuju die sebelum kompresi.',
    riskText: 'Feed tidak stabil dapat memicu variasi bobot tablet dan deviasi IPC.',
    eventName: 'tabletting.hopper_feed_frame_inspected',
    position: [-1.10, 2.48, -1.34],
    panelOffset: [0.82, -0.2, 0.48],
    panelPlacement: 'machine',
    cppCue: 'powder flow, feed consistency',
  },
  {
    id: 'tabletting-turret',
    title: 'Rotary Turret',
    subtitle: 'CPP - die table rotation',
    shortText: 'Turret membawa punch/die melewati filling, pre-compression, main compression, dan ejection.',
    riskText: 'Turret speed yang tidak sesuai dapat memengaruhi dwell time, bobot, dan kekerasan tablet.',
    eventName: 'tabletting.turret_inspected',
    position: [-0.65, 1.7, -1.08],
    panelOffset: [0.82, 0, 0.5],
    panelPlacement: 'machine',
    cppCue: 'turret speed, dwell time',
  },
  {
    id: 'tabletting-punch-die-tooling',
    title: 'Punch / Die Tooling',
    subtitle: 'CPOB - tooling clean and installed',
    shortText: 'Punch dan die harus bersih, sesuai produk, terpasang benar, dan tercatat sebelum start.',
    riskText: 'Tooling salah atau kotor dapat menyebabkan tablet cacat, kontaminasi, dan kerusakan press.',
    eventName: 'tabletting.tooling_inspected',
    position: [-0.15, 1.42, -0.52],
    panelOffset: [0.72, 0.08, 0.44],
    panelPlacement: 'machine',
    cppCue: 'tooling verification, equipment readiness',
  },
  {
    id: 'tabletting-compression-force',
    title: 'Compression Force',
    subtitle: 'CPP - force window',
    shortText: 'Compression force dikontrol pada rentang BMR agar bobot, hardness, thickness, dan friability tetap sesuai.',
    riskText: 'Force terlalu rendah dapat meningkatkan friability; terlalu tinggi dapat memicu capping atau lamination.',
    eventName: 'tabletting.compression_force_inspected',
    position: [0.92, 1.18, -0.92],
    panelOffset: [-0.72, 0.12, 0.44],
    panelPlacement: 'machine',
    cppCue: 'compression force, hardness, friability',
  },
  {
    id: 'tabletting-pre-press-roll',
    title: 'Pre-Press Roll',
    subtitle: 'CPP - pre-compression force',
    shortText: 'Pre-press roll memberi kompresi awal ringan agar granul mulai membentuk compact sebelum main compression.',
    riskText: 'Pre-compression yang tidak sesuai dapat memengaruhi deaerasi granul, capping, dan kestabilan bobot tablet.',
    eventName: 'tabletting.pre_press_roll_inspected',
    position: [-1.14, 1.82, -0.53],
    panelOffset: [0.58, 0.16, 0.38],
    panelPlacement: 'machine',
    cppCue: 'pre-compression force, deaeration, capping prevention',
  },
  {
    id: 'tabletting-main-press-roll',
    title: 'Main Press Roll',
    subtitle: 'CPP - main compression force',
    shortText: 'Main press roll membentuk tablet akhir dan mengendalikan hardness, thickness, friability, serta risiko lamination.',
    riskText: 'Main compression force terlalu rendah atau tinggi dapat menyebabkan tablet rapuh, capping, lamination, atau out-of-spec hardness.',
    eventName: 'tabletting.main_press_roll_inspected',
    position: [-0.20, 1.82, -0.53],
    panelOffset: [0.58, 0.16, 0.38],
    panelPlacement: 'machine',
    cppCue: 'main compression force, hardness, thickness, friability',
  },
  {
    id: 'tabletting-output-chute',
    title: 'Tablet Output Chute',
    subtitle: 'Tablet discharge menuju deduster',
    shortText: 'Tablet keluar melalui chute tertutup menuju deduster/metal detector dengan alur material terkendali.',
    riskText: 'Chute terbuka atau salah arah dapat menimbulkan kehilangan produk dan kontaminasi.',
    eventName: 'tabletting.output_chute_inspected',
    position: [0.82, 0.76, -1.22],
    panelOffset: [0.44, 0.2, 0.42],
    panelPlacement: 'machine',
    cppCue: 'controlled discharge, material flow',
  },
  {
    id: 'tabletting-reject-bin',
    title: 'Reject Bin',
    subtitle: 'Deviation and reject awareness',
    shortText: 'Reject bin menampung tablet yang gagal metal detection, berat, atau visual check dan harus direkonsiliasi.',
    riskText: 'Reject yang diabaikan membuat yield, investigasi deviasi, dan rekonsiliasi batch tidak akurat.',
    eventName: 'tabletting.reject_bin_inspected',
    position: [2.85, 0.92, -0.35],
    panelOffset: [-0.58, 0.18, 0.48],
    panelPlacement: 'checkpoint',
    cppCue: 'reject control, deviation awareness',
  },
  {
    id: 'tabletting-ipc-station',
    title: 'IPC Station',
    subtitle: 'Weight, hardness, thickness, friability',
    shortText: 'IPC memastikan tablet memenuhi bobot, hardness, thickness, visual defect, dan konsep friability sebelum lanjut coating.',
    riskText: 'Melewati IPC dapat membuat tablet out-of-spec masuk proses berikutnya.',
    eventName: 'tabletting.ipc_station_inspected',
    position: [4.92, 1.62, -1.78],
    panelOffset: [-0.72, 0.04, 0.48],
    panelPlacement: 'checkpoint',
    cppCue: 'IPC, tablet quality attributes',
  },
  {
    id: 'tabletting-bmr-documentation',
    title: 'BMR Documentation',
    subtitle: 'Batch traceability',
    shortText: 'BMR mencatat batch, tooling, parameter press, IPC, reject count, operator, dan keputusan lanjut proses.',
    riskText: 'BMR tidak lengkap membuat status batch tidak dapat dipertanggungjawabkan saat audit.',
    eventName: 'tabletting.bmr_documentation_inspected',
    position: [0, 1.72, 3.88],
    panelNormal: [0, 0, -1],
    panelPlacement: 'wall',
    cppCue: 'BMR, audit trail, traceability',
  },
  {
    id: 'tabletting-cleaning-readiness',
    title: 'Cleaning / Readiness Status',
    subtitle: 'Equipment clean, calibrated, ready',
    shortText: 'Status cleaning, kalibrasi, guard, dan readiness press harus jelas sebelum kompresi dimulai.',
    riskText: 'Status alat yang tidak jelas dapat memicu kontaminasi, deviasi keselamatan, dan temuan audit.',
    eventName: 'tabletting.cleaning_readiness_inspected',
    position: [-5.88, 1.6, 1.2],
    panelNormal: [1, 0, 0],
    panelPlacement: 'wall',
    cppCue: 'cleaning status, equipment readiness',
  },
];

export const tablettingLayout: VrSceneLayout = {
  sceneSlug: tablettingSceneSlug,
  title: 'Tabletting Room / Ruang Kompresi Tablet',
  templateKey: 'production_cleanroom_tabletting',
  version: '0.1.0',
  locale: 'id-en',
  roomBounds: tablettingRoomBounds,
  components: [
    {
      id: 'tabletting-learning-outcome',
      type: 'learning_panel',
      variant: 'obe_outcome',
      title: 'Tujuan Pembelajaran',
      body: 'Mahasiswa mampu menjelaskan parameter kritis rotary tablet press, tooling verification, IPC tablet, reject awareness, dan BMR sebelum coating.',
      transform: { position: [0, 2.85, -3.94], rotation: [0, 0, 0], scale: [1, 1, 1] },
      sortOrder: 10,
    },
    {
      id: 'tabletting-readiness-checklist',
      type: 'checklist_panel',
      variant: 'tabletting_readiness',
      title: 'Cek Kesiapan Tabletting',
      transform: { position: [-5.88, 1.35, 0.55], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
      interaction: {
        eventName: 'tabletting.readiness_checklist_completed',
        evidenceEventType: 'checklist_item_completed',
        requiredForCompletion: true,
      },
      sortOrder: 20,
    },
    ...tablettingHotspots.map((hotspot, index) => ({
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
    ...tablettingFlowCues.map((cue, index) => ({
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
    { id: 'briefing', title: 'Vira briefing', evidenceEventTypes: ['briefing_viewed'], sortOrder: 10 },
    {
      id: 'line-clearance',
      title: 'Line clearance',
      requiredComponentIds: ['tabletting-line-clearance', 'tabletting-cleaning-readiness'],
      evidenceEventTypes: ['hotspot_inspected', 'checklist_item_completed'],
      sortOrder: 20,
    },
    {
      id: 'verify-final-blend',
      title: 'Verify final blend from Final Mixing',
      requiredComponentIds: ['tabletting-final-blend-bin'],
      evidenceEventTypes: ['hotspot_inspected', 'step_completed'],
      sortOrder: 30,
    },
    {
      id: 'verify-tooling',
      title: 'Verify punch and die tooling',
      requiredComponentIds: ['tabletting-punch-die-tooling'],
      evidenceEventTypes: ['hotspot_inspected', 'checklist_item_completed'],
      sortOrder: 40,
    },
    {
      id: 'press-readiness',
      title: 'Check tablet press readiness and compression parameters',
      requiredComponentIds: ['tabletting-hopper-feed-frame', 'tabletting-turret', 'tabletting-compression-force', 'tabletting-pre-press-roll', 'tabletting-main-press-roll'],
      evidenceEventTypes: ['tabletting.process_action', 'tabletting.machine_state_changed', 'tabletting.warning_triggered'],
      sortOrder: 50,
    },
    {
      id: 'compression-discharge',
      title: 'Start tablet press and observe discharge/rejects',
      requiredComponentIds: ['tabletting-output-chute', 'tabletting-reject-bin'],
      evidenceEventTypes: ['tabletting.process_action', 'tabletting.reject_bin_inspected'],
      sortOrder: 60,
    },
    {
      id: 'ipc-bmr',
      title: 'Complete IPC and BMR',
      requiredComponentIds: ['tabletting-ipc-station', 'tabletting-bmr-documentation'],
      evidenceEventTypes: ['tabletting.ipc_checked', 'checklist_item_completed', 'step_completed'],
      sortOrder: 70,
    },
    {
      id: 'mini-review-completion',
      title: 'Mini-review and scene completion',
      evidenceEventTypes: ['mini_review_opened', 'mini_review_answered', 'scene_completed'],
      sortOrder: 80,
    },
  ],
  metadata: {
    moduleCode: 'PH-PRD-04',
    canonicalSlug: tablettingSceneSlug,
    contentKey: tablettingContentKey,
    productionPathRole: 'tablet_manufacturing_compression',
    learningDesign: {
      obe: 'Learner explains tabletting critical parameters, tooling readiness, IPC, reject handling, and BMR traceability.',
      camil: 'Spatial interaction with rotary press, HMI, IPC station, reject bin, and hotspots supports embodied cleanroom decision making.',
      tpack: 'WebXR scene combines 3D tablet press equipment, HMI state cues, GMP content, and evidence tracking.',
      cognitiveApprenticeship: 'Vira briefing, guided checklist, process warnings, IPC coaching, and mini-review scaffold tabletting competence.',
      constructiveAlignment: 'Hotspots, checklist, HMI actions, IPC, BMR, mini-review, and evidence events align to tabletting readiness outcomes.',
    },
  },
};

export default tablettingLayout;
