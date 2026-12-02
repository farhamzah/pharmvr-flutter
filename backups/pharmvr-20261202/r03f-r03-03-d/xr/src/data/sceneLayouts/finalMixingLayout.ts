import type { Transform3, VrSceneLayout } from '../../types/vrSceneLayout';

export type FinalMixingHotspotLayout = {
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

export const finalMixingSceneSlug = 'final_mixing';
export const finalMixingContentKey = 'final_mixing_room_readiness';

export const finalMixingRoomBounds = {
  minX: -5.1,
  maxX: 5.1,
  minY: 0.75,
  maxY: 4.0,
  minZ: -5.1,
  maxZ: 5.1,
};

export const finalMixingFlowCues = [
  {
    id: 'final-mix-material-flow',
    label: 'DRIED GRANULES -> FINAL BLEND',
    position: [-1.7, 0.035, -2.65] as Transform3['position'],
    rotationY: -0.36,
    color: '#facc15',
  },
  {
    id: 'final-mix-excipient-flow',
    label: 'LUBRICANT / GLIDANT CONTROL',
    position: [2.8, 0.035, -0.55] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#38bdf8',
  },
  {
    id: 'final-mix-ipc-flow',
    label: 'IPC / BMR CHECKPOINT',
    position: [-3.75, 0.035, 1.7] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#22c55e',
  },
];

export const finalMixingHotspots: FinalMixingHotspotLayout[] = [
  {
    id: 'final-mix-line-clearance',
    title: 'Line Clearance',
    subtitle: 'CPOB - ruang bebas sisa batch sebelumnya',
    shortText: 'Periksa area, label status, wadah, scoop, dokumen, dan rute transfer sebelum batch final mixing dimulai.',
    riskText: 'Line clearance yang tidak lengkap dapat menyebabkan mix-up, kontaminasi silang, atau dokumen batch yang salah.',
    eventName: 'final_mixing.line_clearance_inspected',
    position: [-4.92, 1.72, 2.7],
    panelNormal: [1, 0, 0],
    panelPlacement: 'wall',
  },
  {
    id: 'final-mix-material-bin',
    title: 'Material Transfer Bin',
    subtitle: 'CPOB - granul kering dari proses sebelumnya',
    shortText: 'Granul kering harus sesuai BMR, berstatus released, dan tertelusur dari granulation, drying, dan sieving.',
    riskText: 'Granul tanpa identitas atau status release dapat membuat batch salah rute atau tidak dapat dipertanggungjawabkan.',
    eventName: 'final_mixing.material_bin_inspected',
    position: [-3.5, 1.18, -3.48],
    panelOffset: [0.5, 0.16, 0.66],
    panelPlacement: 'checkpoint',
    cppCue: 'material identity, batch traceability',
  },
  {
    id: 'final-mix-lubricant-addition',
    title: 'Lubricant Addition Station',
    subtitle: 'CPOB - magnesium stearate / glidant control',
    shortText: 'Lubricant dan glidant ditambahkan setelah material diverifikasi dengan jumlah, urutan, dan label yang sesuai BMR.',
    riskText: 'Penambahan terlalu awal atau salah material dapat menyebabkan over-lubrication, poor flow, atau tablet defect.',
    eventName: 'final_mixing.lubricant_addition_inspected',
    position: [3.75, 1.18, -1.22],
    panelOffset: [-0.72, 0.12, 0.44],
    panelPlacement: 'checkpoint',
    cppCue: 'addition order, verified weight, label check',
  },
  {
    id: 'final-mix-blender-bin',
    title: 'Bin Blender / V-Blender',
    subtitle: 'CPP - kapasitas, clamp, dan status siap',
    shortText: 'Blender menampung granul kering dan eksipien akhir untuk menghasilkan final blend siap kompresi tablet.',
    riskText: 'Bin tidak terkunci, overload, atau status alat belum siap dapat menyebabkan deviasi proses dan risiko keselamatan.',
    eventName: 'final_mixing.blender_bin_inspected',
    position: [0, 1.82, -1.0],
    panelOffset: [0.7, -0.08, 0.54],
    panelPlacement: 'machine',
    cppCue: 'load, clamp, guard, rotation envelope',
  },
  {
    id: 'final-mix-blender-hmi',
    title: 'Blender HMI',
    subtitle: 'CPP - speed, timer, interlock',
    shortText: 'HMI menampilkan status OFF/READY/RUNNING/WARNING/COMPLETED, waktu mixing, speed, clamp, dan guard.',
    riskText: 'Start tanpa kesiapan mesin atau parameter yang salah dapat memicu deviasi homogenitas dan keselamatan.',
    eventName: 'final_mixing.blender_hmi_inspected',
    position: [1.38, 1.94, -0.4],
    panelOffset: [-0.68, -0.12, 0.46],
    panelPlacement: 'machine',
    cppCue: 'RPM, timer, interlock, recipe',
  },
  {
    id: 'final-mix-mixing-time',
    title: 'Mixing Time Control',
    subtitle: 'CPP - cegah undermixing dan overmixing',
    shortText: 'Waktu mixing dikontrol agar lubricant/glidant tersebar merata tanpa menurunkan sifat kompresi granul.',
    riskText: 'Overmixing dapat memperbesar risiko over-lubrication sehingga tablet rentan lemah, capping, atau disolusi berubah.',
    eventName: 'final_mixing.mixing_time_inspected',
    position: [1.85, 1.52, 0.92],
    panelOffset: [-0.66, 0.04, 0.52],
    panelPlacement: 'machine',
    cppCue: 'mixing time, overmixing prevention',
  },
  {
    id: 'final-mix-final-blend-bin',
    title: 'Discharge / Final Blend Bin',
    subtitle: 'CPOB - wadah akhir tertutup dan berlabel',
    shortText: 'Final blend dipindahkan ke wadah tertutup, berlabel batch, dan siap transfer ke ruang tabletting.',
    riskText: 'Discharge tanpa label/status dapat menyebabkan kehilangan traceability atau kontaminasi selama transfer.',
    eventName: 'final_mixing.final_blend_bin_inspected',
    position: [3.5, 1.12, 3.48],
    panelOffset: [-0.62, 0.18, -0.58],
    panelPlacement: 'checkpoint',
    cppCue: 'closed transfer, label, next process',
  },
  {
    id: 'final-mix-ipc-checkpoint',
    title: 'IPC Checkpoint',
    subtitle: 'CPOB - final blend readiness',
    shortText: 'IPC memastikan blend siap kompresi melalui pemeriksaan status proses, sampling, flowability, dan dokumentasi keputusan.',
    riskText: 'Melewati IPC dapat membuat material bermasalah masuk ke tablet press dan menghasilkan tablet di luar spesifikasi.',
    eventName: 'final_mixing.ipc_checkpoint_inspected',
    position: [-4.9, 1.48, 0.9],
    panelNormal: [1, 0, 0],
    panelPlacement: 'wall',
    cppCue: 'blend uniformity cue, flowability, release decision',
  },
  {
    id: 'final-mix-bmr-documentation',
    title: 'BMR Documentation',
    subtitle: 'CPOB - evidence dan batch traceability',
    shortText: 'BMR mencatat material, batch number, waktu mixing, parameter mesin, IPC, operator, dan status final blend.',
    riskText: 'BMR tidak lengkap membuat keputusan batch tidak dapat diaudit dan menyulitkan investigasi deviasi.',
    eventName: 'final_mixing.bmr_documentation_inspected',
    position: [-4.92, 1.7, 1.52],
    panelNormal: [1, 0, 0],
    panelPlacement: 'wall',
    cppCue: 'BMR entry, operator sign, audit trail',
  },
  {
    id: 'final-mix-cleaning-status',
    title: 'Cleaning Status',
    subtitle: 'CPOB - equipment clean/calibrated/ready',
    shortText: 'Label cleaning dan readiness memastikan blender, bin, scoop, dan area sudah bersih, terkualifikasi, serta siap dipakai.',
    riskText: 'Status cleaning atau kalibrasi yang meragukan dapat memicu kontaminasi silang dan temuan audit.',
    eventName: 'final_mixing.cleaning_status_inspected',
    position: [4.92, 1.68, 2.1],
    panelNormal: [-1, 0, 0],
    panelPlacement: 'wall',
    cppCue: 'cleaned, calibrated, ready',
  },
];

export const finalMixingLayout: VrSceneLayout = {
  sceneSlug: finalMixingSceneSlug,
  title: 'Final Mixing Room / Ruang Pencampuran Akhir',
  templateKey: 'production_cleanroom_final_mixing',
  version: '0.1.0',
  locale: 'id-en',
  roomBounds: finalMixingRoomBounds,
  components: [
    {
      id: 'final-mix-learning-outcome',
      type: 'learning_panel',
      variant: 'obe_outcome',
      title: 'Tujuan Pembelajaran',
      body: 'Mahasiswa mampu menjelaskan kesiapan ruang, verifikasi granul kering, kontrol lubricant/glidant, waktu mixing, IPC, dan BMR sebelum tabletting.',
      transform: { position: [0, 2.85, -4.94], rotation: [0, 0, 0], scale: [1, 1, 1] },
      sortOrder: 10,
    },
    {
      id: 'final-mix-readiness-checklist',
      type: 'checklist_panel',
      variant: 'final_mixing_readiness',
      title: 'Cek Kesiapan Final Mixing',
      transform: { position: [-4.92, 1.38, 2.35], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
      interaction: {
        eventName: 'final_mixing.readiness_checklist_completed',
        evidenceEventType: 'checklist_item_completed',
        requiredForCompletion: true,
      },
      sortOrder: 20,
    },
    ...finalMixingHotspots.map((hotspot, index) => ({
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
    ...finalMixingFlowCues.map((cue, index) => ({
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
      evidenceEventTypes: ['briefing_viewed'],
      sortOrder: 10,
    },
    {
      id: 'room-status',
      title: 'Inspect room status',
      requiredComponentIds: ['final-mix-line-clearance', 'final-mix-cleaning-status'],
      evidenceEventTypes: ['hotspot_inspected', 'checklist_item_completed'],
      sortOrder: 20,
    },
    {
      id: 'verify-granules',
      title: 'Verify dried/sieved granules from previous process',
      requiredComponentIds: ['final-mix-material-bin'],
      evidenceEventTypes: ['hotspot_inspected', 'step_completed'],
      sortOrder: 30,
    },
    {
      id: 'verify-lubricant-glidant',
      title: 'Verify lubricant and glidant',
      requiredComponentIds: ['final-mix-lubricant-addition'],
      evidenceEventTypes: ['hotspot_inspected', 'step_completed'],
      sortOrder: 40,
    },
    {
      id: 'blender-readiness',
      title: 'Check blender readiness',
      requiredComponentIds: ['final-mix-blender-bin', 'final-mix-blender-hmi'],
      evidenceEventTypes: ['hotspot_inspected', 'step_completed'],
      sortOrder: 50,
    },
    {
      id: 'mixing-control',
      title: 'Start final mixing and check mixing time',
      requiredComponentIds: ['final-mix-mixing-time'],
      evidenceEventTypes: ['final_mixing.process_action', 'final_mixing.machine_state_changed', 'final_mixing.warning_triggered'],
      sortOrder: 60,
    },
    {
      id: 'ipc-bmr',
      title: 'Complete IPC and BMR',
      requiredComponentIds: ['final-mix-ipc-checkpoint', 'final-mix-bmr-documentation', 'final-mix-final-blend-bin'],
      evidenceEventTypes: ['hotspot_inspected', 'checklist_item_completed', 'step_completed'],
      sortOrder: 70,
    },
    {
      id: 'mini-review-reflection',
      title: 'Mini-review and reflection',
      evidenceEventTypes: ['mini_review_opened', 'mini_review_answered', 'scene_completed'],
      sortOrder: 80,
    },
  ],
  metadata: {
    moduleCode: 'PH-PRD-03',
    canonicalSlug: finalMixingSceneSlug,
    contentKey: finalMixingContentKey,
    productionPathRole: 'tablet_manufacturing_final_mixing',
    learningDesign: {
      obe: 'Explain final mixing readiness and controls that connect dried/sieved granules to tablet compression readiness.',
      constructiveAlignment: 'Hotspots, process controls, checklist, mini-review, reflection, and evidence events align to final blending competency.',
      tpack: '3D blender equipment, HMI state cues, and traceable event logging connect pharmaceutical process knowledge with immersive WebXR practice.',
      camil: 'Spatial inspection, guided process actions, and immediate warnings support embodied learning and self-regulated GMP decision making.',
    },
  },
};

export default finalMixingLayout;
