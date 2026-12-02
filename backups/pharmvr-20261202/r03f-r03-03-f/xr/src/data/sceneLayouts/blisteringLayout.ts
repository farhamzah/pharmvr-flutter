import type { Transform3, VrSceneLayout } from '../../types/vrSceneLayout';
import { BLISTERING_HOTSPOTS } from '../blisteringHotspots';

export const blisteringSceneSlug = 'blistering';
export const blisteringContentKey = 'blistering_room_readiness';

export const blisteringRoomBounds = {
  minX: -7.0,
  maxX: 7.0,
  minY: 0.75,
  maxY: 3.8,
  minZ: -5.0,
  maxZ: 5.0,
};

export const blisteringFlowCues = [
  {
    id: 'blistering-tablet-feed-flow',
    label: 'COATED TABLETS -> FEEDER -> POCKETS',
    position: [-0.35, 0.035, 1.82] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#f97316',
  },
  {
    id: 'blistering-film-flow',
    label: 'PVC FILM -> FORMING',
    position: [-2.55, 0.035, 1.78] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#38bdf8',
  },
  {
    id: 'blistering-foil-flow',
    label: 'ALU FOIL -> SEALING',
    position: [1.55, 0.035, 1.78] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#a3a3a3',
  },
  {
    id: 'blistering-output-flow',
    label: 'CUTTING -> REJECT CHECK -> FINISHED TRAY',
    position: [4.9, 0.035, 1.88] as Transform3['position'],
    rotationY: Math.PI / 2,
    color: '#22c55e',
  },
];

export const blisteringLayout: VrSceneLayout = {
  sceneSlug: blisteringSceneSlug,
  title: 'Blistering Room / Ruang Pengemasan Primer Blister',
  templateKey: 'production_cleanroom_blistering',
  version: '0.1.0',
  locale: 'id-en',
  roomBounds: blisteringRoomBounds,
  components: [
    {
      id: 'blistering-learning-outcome',
      type: 'learning_panel',
      variant: 'obe_outcome',
      title: 'Tujuan Pembelajaran',
      body: 'Mahasiswa mampu menjelaskan kesiapan pengemasan primer blister: line clearance, material kemas, forming, filling, sealing, coding, cutting, reject handling, IPC, dan BMR.',
      transform: { position: [0, 3.18, -4.92], rotation: [0, 0, 0], scale: [1, 1, 1] },
      sortOrder: 10,
    },
    ...BLISTERING_HOTSPOTS.map((hotspot, index) => ({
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
        eventName: `blistering.${hotspot.id}_inspected`,
        evidenceEventType: 'hotspot_inspected',
        requiredForCompletion: true,
      },
      sortOrder: 100 + index,
    })),
    ...blisteringFlowCues.map((cue, index) => ({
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
      sortOrder: 250 + index,
    })),
  ],
  learningFlow: [
    { id: 'briefing', title: 'Vira briefing', evidenceEventTypes: ['briefing_viewed'], sortOrder: 10 },
    { id: 'line-clearance', title: 'Line clearance', requiredComponentIds: ['line_clearance'], evidenceEventTypes: ['hotspot_inspected', 'checklist_item_completed'], sortOrder: 20 },
    { id: 'material-verification', title: 'Verify coated tablets, PVC forming film, and aluminium foil', requiredComponentIds: ['coated_tablet_bin', 'pvc_forming_film', 'aluminium_lidding_foil'], evidenceEventTypes: ['hotspot_inspected', 'checklist_item_completed'], sortOrder: 30 },
    { id: 'forming-feeding', title: 'Start forming pockets and tablet feeding', requiredComponentIds: ['forming_station', 'tablet_feeder', 'tablet_filling_zone'], evidenceEventTypes: ['blistering.forming_started', 'blistering.feeding_started'], sortOrder: 40 },
    { id: 'inspection-sealing', title: 'Inspect filled pockets, sealing, coding, and cutting', requiredComponentIds: ['vision_inspection', 'heat_sealing_station', 'coding_batch_printing', 'cutting_station'], evidenceEventTypes: ['blistering.sealing_checked', 'step_completed'], sortOrder: 50 },
    { id: 'reject-ipc-bmr', title: 'Reject check, IPC, and BMR', requiredComponentIds: ['accepted_reject_blister', 'finished_blister_tray', 'ipc_qc_check', 'bmr_documentation'], evidenceEventTypes: ['blistering.reject_bin_inspected', 'blistering.ipc_checked', 'checklist_item_completed'], sortOrder: 60 },
    { id: 'mini-review-completion', title: 'Mini-review and scene completion', evidenceEventTypes: ['mini_review_opened', 'mini_review_answered', 'scene_completed'], sortOrder: 70 },
  ],
  metadata: {
    moduleCode: 'PH-PRD-06',
    canonicalSlug: blisteringSceneSlug,
    contentKey: blisteringContentKey,
    productionPathRole: 'tablet_manufacturing_primary_packaging_blistering',
    learningDesign: {
      obe: 'Learner explains primary blister packaging readiness, critical controls, IPC, reject handling, and BMR traceability.',
      camil: 'Spatial inspection of rolls, feeder, forming pockets, sealing/cutting stations, HMI, reject area, and IPC station supports embodied GMP decisions.',
      tpack: 'WebXR scene combines blistering equipment, process states, material flow, HMI controls, and GMP evidence tracking.',
      cognitiveApprenticeship: 'Vira briefing, checklist, process warnings, mini-review, and exit checkpoint scaffold packaging competence.',
      constructiveAlignment: 'Hotspots, checklist, HMI actions, IPC/BMR tasks, mini-review, and evidence events align to blistering readiness outcomes.',
    },
  },
};

export default blisteringLayout;
