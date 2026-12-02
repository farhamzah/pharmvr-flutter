import type { Transform3, VrSceneLayout } from '../../types/vrSceneLayout';
import { SECONDARY_PACKING_HOTSPOTS } from '../secondaryPackingHotspots';

export const secondaryPackingSceneSlug = 'secondary_packing';
export const secondaryPackingContentKey = 'secondary_packing_room_readiness';

export const secondaryPackingRoomBounds = {
  minX: -7.5,
  maxX: 7.5,
  minY: 0.75,
  maxY: 3.8,
  minZ: -7.25,
  maxZ: 7.25,
};

export const secondaryPackingFlowCues = [
  {
    id: 'secondary-packing-blister-flow',
    label: 'BLISTER OUTPUT -> INFEED -> GROUPING',
    position: [-4.1, 0.035, 1.52] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#38bdf8',
  },
  {
    id: 'secondary-packing-material-flow',
    label: 'LEAFLET + CARTON -> INSERTION',
    position: [-1.05, 0.035, 1.52] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#f59e0b',
  },
  {
    id: 'secondary-packing-code-flow',
    label: 'CARTONING -> CODING -> INSPECTION',
    position: [2.15, 0.035, 1.52] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#22c55e',
  },
  {
    id: 'secondary-packing-output-flow',
    label: 'REJECT SEGREGATION -> FINISHED GOODS',
    position: [5.35, 0.035, 2.38] as Transform3['position'],
    rotationY: 0,
    color: '#ef4444',
  },
];

export const secondaryPackingLayout: VrSceneLayout = {
  sceneSlug: secondaryPackingSceneSlug,
  title: 'Secondary Packing Room / Ruang Pengemasan Sekunder',
  templateKey: 'production_cleanroom_secondary_packing',
  version: '0.1.0',
  locale: 'id-en',
  roomBounds: secondaryPackingRoomBounds,
  components: [
    {
      id: 'secondary-packing-learning-outcome',
      type: 'learning_panel',
      variant: 'obe_outcome',
      title: 'Tujuan Pembelajaran',
      body: 'Mahasiswa mampu menjelaskan kesiapan pengemasan sekunder: line clearance, verifikasi blister/carton/leaflet, coding, inspection, reject segregation, reconciliation, IPC, dan BPR/BMR.',
      transform: { position: [0, 3.18, -7.12], rotation: [0, 0, 0], scale: [1, 1, 1] },
      sortOrder: 10,
    },
    ...SECONDARY_PACKING_HOTSPOTS.map((hotspot, index) => ({
      id: hotspot.id,
      type: 'hotspot_marker' as const,
      variant: hotspot.category,
      title: hotspot.title,
      subtitle: hotspot.cpobRelevance,
      body: hotspot.shortDescription,
      transform: {
        position: hotspot.position,
        scale: [1, 1, 1] as Transform3['scale'],
      },
      content: {
        riskText: hotspot.riskIfIgnored,
        cppCue: hotspot.category,
      },
      interaction: {
        eventName: `secondary_packing.${hotspot.id}_inspected`,
        evidenceEventType: 'hotspot_inspected',
        requiredForCompletion: true,
      },
      sortOrder: 100 + index,
    })),
    ...secondaryPackingFlowCues.map((cue, index) => ({
      id: cue.id,
      type: 'floor_arrow' as const,
      variant: 'process_flow',
      title: cue.label,
      transform: {
        position: cue.position,
        rotation: [-Math.PI / 2, 0, cue.rotationY] as Transform3['rotation'],
        scale: [1, 1, 1] as Transform3['scale'],
      },
      style: { color: cue.color },
      sortOrder: 260 + index,
    })),
  ],
  learningFlow: [
    { id: 'briefing', title: 'Vira briefing', evidenceEventTypes: ['briefing_viewed'], sortOrder: 10 },
    { id: 'line-clearance', title: 'Line clearance before secondary packing', requiredComponentIds: ['line_clearance'], evidenceEventTypes: ['hotspot_inspected', 'checklist_item_completed'], sortOrder: 20 },
    { id: 'material-verification', title: 'Verify blister batch, carton identity, and leaflet version', requiredComponentIds: ['blister_infeed', 'carton_identity', 'leaflet_identity'], evidenceEventTypes: ['hotspot_inspected', 'secondary_packing.leaflet_checked'], sortOrder: 30 },
    { id: 'cartoning', title: 'Start carton forming and blister plus leaflet insertion', requiredComponentIds: ['carton_opening', 'insertion_process'], evidenceEventTypes: ['secondary_packing.cartoning_started', 'secondary_packing.process_action'], sortOrder: 40 },
    { id: 'coding-inspection', title: 'Check batch coding, vision/checkweigher, IPC samples, defects, and reject segregation', requiredComponentIds: ['batch_coding', 'print_verification', 'checkweigher', 'ipc_check', 'defect_samples', 'reject_control'], evidenceEventTypes: ['secondary_packing.coding_checked', 'secondary_packing.inspection_checked', 'secondary_packing.reject_bin_inspected'], sortOrder: 50 },
    { id: 'reconciliation-ipc-bmr', title: 'Reconcile packaging materials, BMR/BPR, and finished goods transfer', requiredComponentIds: ['packaging_record', 'bmr_bpr', 'finished_goods_transfer', 'material_flow_mixup_prevention'], evidenceEventTypes: ['secondary_packing.reconciliation_checked', 'secondary_packing.ipc_checked', 'checklist_item_completed'], sortOrder: 60 },
    { id: 'mini-review-completion', title: 'Mini-review and scene completion', evidenceEventTypes: ['mini_review_opened', 'mini_review_answered', 'scene_completed'], sortOrder: 70 },
  ],
  metadata: {
    moduleCode: 'PH-PRD-07',
    canonicalSlug: secondaryPackingSceneSlug,
    contentKey: secondaryPackingContentKey,
    productionPathRole: 'tablet_manufacturing_secondary_packaging_cartoning',
    learningDesign: {
      obe: 'Learner explains secondary packing readiness, printed material verification, coding, reject handling, reconciliation, and finished goods transfer.',
      camil: 'Spatial inspection of blister infeed, carton and leaflet magazines, cartoner stations, coding, checkweigher, reject, finished goods, and IPC/BMR supports embodied GMP decisions.',
      tpack: 'WebXR scene combines cartoner equipment, process states, material flow, HMI controls, and GMP evidence tracking.',
      cognitiveApprenticeship: 'Vira briefing, checklist, process warnings, mini-review, and exit checkpoint scaffold packaging competence.',
      constructiveAlignment: 'Hotspots, checklist, HMI actions, IPC/BMR tasks, mini-review, and evidence events align to secondary packing readiness outcomes.',
    },
  },
};

export default secondaryPackingLayout;
