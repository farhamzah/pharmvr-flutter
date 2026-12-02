import type { Transform3, VrSceneLayout } from '../../types/vrSceneLayout';

export type CoatingHotspotLayout = {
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

export const coatingSceneSlug = 'coating';
export const coatingContentKey = 'coating_room_readiness';

export const coatingRoomBounds = {
  minX: -4.0,
  maxX: 4.0,
  minY: 0.75,
  maxY: 4.0,
  minZ: -3.5,
  maxZ: 3.5,
};

export const coatingFlowCues = [
  {
    id: 'coating-core-tablet-flow',
    label: 'CORE TABLETS -> COATING PAN',
    position: [-1.35, 0.035, 1.55] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#facc15',
  },
  {
    id: 'coating-solution-flow',
    label: 'SOLUTION TANK -> PUMP -> SPRAY',
    position: [-1.55, 0.035, -0.38] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#fb7185',
  },
  {
    id: 'coating-airflow-control',
    label: 'INLET / EXHAUST AIR CONTROL',
    position: [0, 0.035, -1.7] as Transform3['position'],
    rotationY: 0,
    color: '#38bdf8',
  },
  {
    id: 'coating-ipc-bmr-flow',
    label: 'IPC VISUAL CHECK -> BMR',
    position: [2.42, 0.035, 1.1] as Transform3['position'],
    rotationY: 0,
    color: '#22c55e',
  },
];

export const coatingHotspots: CoatingHotspotLayout[] = [
  {
    id: 'coating-line-clearance',
    title: 'Line Clearance',
    subtitle: 'CPOB - area bebas batch sebelumnya',
    shortText: 'Pastikan area coating, pan, spray line, tank, dokumen, dan label bebas sisa batch sebelumnya.',
    riskText: 'Line clearance yang dilewati dapat menyebabkan mix-up, kontaminasi silang, dan temuan audit BMR.',
    eventName: 'coating.line_clearance_inspected',
    position: [-3.88, 1.55, 2.0],
    panelNormal: [1, 0, 0],
    panelPlacement: 'wall',
    cppCue: 'line clearance, contamination prevention',
  },
  {
    id: 'coating-core-tablet-bin',
    title: 'Core Tablet Bin',
    subtitle: 'Tablet hasil Tabletting',
    shortText: 'Tablet inti harus released, tertelusur dari Tabletting, dan siap masuk pan coating.',
    riskText: 'Tablet inti tanpa verifikasi dapat membawa defect tabletting ke proses coating.',
    eventName: 'coating.core_tablet_bin_inspected',
    position: [-1.82, 1.2, 1.78],
    panelOffset: [0.54, 0.12, -0.48],
    panelPlacement: 'checkpoint',
    cppCue: 'material identity, batch traceability',
  },
  {
    id: 'coating-pan',
    title: 'Perforated Coating Pan',
    subtitle: 'Hero machine - pan rotation',
    shortText: 'Pan memutar tablet agar tablet bed bergerak dan menerima spray coating secara merata.',
    riskText: 'Pan speed salah dapat memicu sticking, twinning, abrasi, atau coating tidak seragam.',
    eventName: 'coating.pan_inspected',
    position: [-0.22, 1.35, 1.12],
    panelOffset: [0.58, 0.08, 0.46],
    panelPlacement: 'machine',
    cppCue: 'pan speed, tablet movement',
  },
  {
    id: 'coating-tablet-bed',
    title: 'Tablet Bed',
    subtitle: 'Core tablets inside pan',
    shortText: 'Tablet bed harus bergerak merata dan tidak terlalu basah selama spraying.',
    riskText: 'Tablet bed yang tidak stabil meningkatkan risiko overwetting, sticking, dan coating defect.',
    eventName: 'coating.tablet_bed_inspected',
    position: [-0.45, 1.12, 0.82],
    panelOffset: [0.54, 0.14, 0.42],
    panelPlacement: 'machine',
    cppCue: 'bed temperature, overwetting prevention',
  },
  {
    id: 'coating-spray-nozzle',
    title: 'Spray Gun / Nozzle',
    subtitle: 'Atomizing air and spray pattern',
    shortText: 'Spray gun harus bersih, tidak tersumbat, dan diarahkan ke tablet bed.',
    riskText: 'Nozzle salah arah atau tersumbat dapat menyebabkan mottling, overwetting, dan coating tidak merata.',
    eventName: 'coating.spray_nozzle_inspected',
    position: [-0.78, 1.54, 0.86],
    panelOffset: [0.58, 0.08, 0.42],
    panelPlacement: 'machine',
    cppCue: 'spray pattern, atomizing air',
  },
  {
    id: 'coating-solution-tank',
    title: 'Coating Solution Tank',
    subtitle: 'Solution identity and mixing status',
    shortText: 'Larutan coating harus homogen, berlabel, approved, dan sesuai formula batch.',
    riskText: 'Larutan salah atau tidak homogen dapat menyebabkan warna tidak merata dan batch out-of-spec.',
    eventName: 'coating.solution_tank_inspected',
    position: [-2.72, 1.32, -0.82],
    panelOffset: [0.56, 0.1, 0.42],
    panelPlacement: 'checkpoint',
    cppCue: 'solution identity, material status',
  },
  {
    id: 'coating-pump-transfer-line',
    title: 'Pump / Transfer Line',
    subtitle: 'Controlled spray rate',
    shortText: 'Pump dan hose mengontrol aliran larutan dari tank ke spray gun.',
    riskText: 'Pump tidak terkalibrasi atau hose bocor dapat menyebabkan spray rate salah dan kontaminasi.',
    eventName: 'coating.pump_transfer_line_inspected',
    position: [-1.58, 1.32, -0.36],
    panelOffset: [0.54, 0.12, 0.42],
    panelPlacement: 'machine',
    cppCue: 'spray rate, calibrated pump',
  },
  {
    id: 'coating-inlet-air',
    title: 'Inlet Air Unit',
    subtitle: 'Temperature and drying support',
    shortText: 'Inlet air membantu drying dan harus berada dalam rentang suhu proses.',
    riskText: 'Suhu inlet di luar rentang dapat menyebabkan tablet terlalu basah atau lapisan kering terlalu cepat.',
    eventName: 'coating.inlet_air_inspected',
    position: [1.05, 2.5, -0.62],
    panelOffset: [0.42, -0.16, 0.36],
    panelPlacement: 'machine',
    cppCue: 'inlet air temperature, bed temperature',
  },
  {
    id: 'coating-exhaust-filter',
    title: 'Exhaust Air / Filter',
    subtitle: 'Moisture and vapor removal',
    shortText: 'Exhaust mengeluarkan udara lembap dan membantu menjaga keseimbangan drying.',
    riskText: 'Exhaust buruk dapat menahan kelembapan, meningkatkan overwetting, dan mengganggu coating uniformity.',
    eventName: 'coating.exhaust_filter_inspected',
    position: [-1.05, 2.5, -0.62],
    panelOffset: [-0.42, -0.16, 0.36],
    panelPlacement: 'machine',
    cppCue: 'exhaust temperature, airflow balance',
  },
  {
    id: 'coating-hmi-parameter-panel',
    title: 'Coating HMI',
    subtitle: 'CPP parameter control',
    shortText: 'HMI menampilkan pan speed, spray rate, atomizing air, inlet/exhaust temperature, coating time, dan status proses.',
    riskText: 'Parameter HMI yang salah dapat memicu overwetting, poor spray pattern, dan defect coating.',
    eventName: 'coating.hmi_parameter_panel_inspected',
    position: [1.08, 1.2, 0.86],
    panelOffset: [-0.58, 0.08, 0.42],
    panelPlacement: 'machine',
    cppCue: 'pan speed, spray rate, inlet/exhaust temperature',
  },
  {
    id: 'coating-ipc-visual-inspection',
    title: 'IPC Visual Inspection',
    subtitle: 'Uniformity and weight gain',
    shortText: 'IPC memeriksa uniformity, weight gain, visual defect, sticking, twinning, dan chipping.',
    riskText: 'IPC yang dilewati dapat membuat coating defect lanjut ke blistering.',
    eventName: 'coating.ipc_visual_inspection_inspected',
    position: [2.62, 1.14, 0.62],
    panelOffset: [-0.54, 0.08, 0.42],
    panelPlacement: 'checkpoint',
    cppCue: 'visual uniformity, weight gain, coating defects',
  },
  {
    id: 'coating-bmr-documentation',
    title: 'BMR / SOP Station',
    subtitle: 'Batch traceability',
    shortText: 'BMR/SOP mencatat parameter coating, solution lot, IPC, deviation, dan keputusan lanjut proses.',
    riskText: 'BMR tidak lengkap membuat batch tidak tertelusur dan tidak siap audit.',
    eventName: 'coating.bmr_documentation_inspected',
    position: [1.92, 1.76, -3.08],
    panelOffset: [-0.45, 0.04, 0.42],
    panelPlacement: 'checkpoint',
    cppCue: 'BMR documentation, audit trail',
  },
];

export const coatingLayout: VrSceneLayout = {
  sceneSlug: coatingSceneSlug,
  title: 'Coating Room / Ruang Penyalutan Tablet',
  templateKey: 'production_cleanroom_coating',
  version: '0.1.0',
  locale: 'id-en',
  roomBounds: coatingRoomBounds,
  components: [
    {
      id: 'coating-learning-outcome',
      type: 'learning_panel',
      variant: 'obe_outcome',
      title: 'Tujuan Pembelajaran',
      body: 'Mahasiswa mampu menjelaskan kontrol proses coating tablet: pan speed, spray rate, atomizing air, inlet/exhaust air, drying, IPC visual inspection, dan BMR.',
      transform: { position: [0, 2.85, -3.44], rotation: [0, 0, 0], scale: [1, 1, 1] },
      sortOrder: 10,
    },
    {
      id: 'coating-readiness-checklist',
      type: 'checklist_panel',
      variant: 'coating_readiness',
      title: 'Cek Kesiapan Coating',
      transform: { position: [-3.88, 1.24, 0.62], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
      interaction: {
        eventName: 'coating.readiness_checklist_completed',
        evidenceEventType: 'checklist_item_completed',
        requiredForCompletion: true,
      },
      sortOrder: 20,
    },
    ...coatingHotspots.map((hotspot, index) => ({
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
    ...coatingFlowCues.map((cue, index) => ({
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
      requiredComponentIds: ['coating-line-clearance'],
      evidenceEventTypes: ['hotspot_inspected', 'checklist_item_completed'],
      sortOrder: 20,
    },
    {
      id: 'verify-core-tablets',
      title: 'Verify compressed tablets from Tabletting',
      requiredComponentIds: ['coating-core-tablet-bin'],
      evidenceEventTypes: ['hotspot_inspected', 'step_completed'],
      sortOrder: 30,
    },
    {
      id: 'verify-solution',
      title: 'Verify coating solution and pump line',
      requiredComponentIds: ['coating-solution-tank', 'coating-pump-transfer-line'],
      evidenceEventTypes: ['hotspot_inspected', 'checklist_item_completed'],
      sortOrder: 40,
    },
    {
      id: 'pan-spray-readiness',
      title: 'Check coating pan and spray nozzle readiness',
      requiredComponentIds: ['coating-pan', 'coating-tablet-bed', 'coating-spray-nozzle', 'coating-hmi-parameter-panel'],
      evidenceEventTypes: ['coating.process_action', 'coating.machine_state_changed', 'coating.spray_started'],
      sortOrder: 50,
    },
    {
      id: 'airflow-drying',
      title: 'Monitor inlet air, exhaust air, and drying',
      requiredComponentIds: ['coating-inlet-air', 'coating-exhaust-filter'],
      evidenceEventTypes: ['coating.drying_checked', 'coating.warning_triggered'],
      sortOrder: 60,
    },
    {
      id: 'ipc-bmr',
      title: 'Complete IPC visual inspection and BMR',
      requiredComponentIds: ['coating-ipc-visual-inspection', 'coating-bmr-documentation'],
      evidenceEventTypes: ['coating.ipc_checked', 'checklist_item_completed', 'step_completed'],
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
    moduleCode: 'PH-PRD-05',
    canonicalSlug: coatingSceneSlug,
    contentKey: coatingContentKey,
    productionPathRole: 'tablet_manufacturing_coating',
    learningDesign: {
      obe: 'Learner explains key coating parameters, coating uniformity risks, IPC visual inspection, and BMR traceability.',
      camil: 'Spatial inspection of pan, spray system, airflow, solution tank, and IPC station supports embodied GMP decision making.',
      tpack: 'WebXR scene combines 3D coating equipment, HMI process states, spray/airflow cues, and GMP content.',
      cognitiveApprenticeship: 'Vira briefing, guided checklist, process warnings, mini-review, and exit checkpoint scaffold coating competence.',
      constructiveAlignment: 'Hotspots, checklist, HMI actions, IPC/BMR tasks, mini-review, and evidence events align to coating readiness outcomes.',
    },
  },
};

export default coatingLayout;
