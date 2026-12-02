import type { Transform3, VrComponentCategory, VrSceneComponentType } from '../types/vrSceneLayout';

export type VrComponentRegistryEntry = {
  type: VrSceneComponentType;
  label: string;
  category: VrComponentCategory;
  allowedInAdmin: boolean;
  defaultVariant?: string;
  defaultScale: Transform3['scale'];
  maxPerScene?: number;
  description: string;
};

export const vrComponentRegistry: Record<VrSceneComponentType, VrComponentRegistryEntry> = {
  learning_panel: {
    type: 'learning_panel',
    label: 'Learning Panel',
    category: 'learning',
    allowedInAdmin: true,
    defaultVariant: 'secondary',
    defaultScale: [1, 1, 1],
    maxPerScene: 12,
    description: 'Instructional panel for outcomes, briefing, and guided learning text.',
  },
  cms_panel: {
    type: 'cms_panel',
    label: 'CMS Content Panel',
    category: 'content',
    allowedInAdmin: true,
    defaultVariant: 'secondary',
    defaultScale: [1, 1, 1],
    maxPerScene: 8,
    description: 'Panel populated by backend-managed scene content such as CPOB aspects.',
  },
  hotspot_marker: {
    type: 'hotspot_marker',
    label: 'Hotspot Marker',
    category: 'interaction',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 30,
    description: 'Clickable learning marker that opens an evidence-tracked educational panel.',
  },
  checklist_panel: {
    type: 'checklist_panel',
    label: 'Checklist Panel',
    category: 'learning',
    allowedInAdmin: true,
    defaultVariant: 'checklist',
    defaultScale: [1, 1, 1],
    maxPerScene: 4,
    description: 'Readiness checklist that summarizes required learner observations.',
  },
  status_board: {
    type: 'status_board',
    label: 'Status Board',
    category: 'monitoring',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 8,
    description: 'Visual status board for room readiness, sanitation, or process state.',
  },
  wall_sign: {
    type: 'wall_sign',
    label: 'Wall Sign',
    category: 'safety',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 16,
    description: 'Static signage for room identity, status, access, and learning cues.',
  },
  floor_arrow: {
    type: 'floor_arrow',
    label: 'Floor Arrow',
    category: 'flow',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 20,
    description: 'Low-profile floor cue for personnel, material, or inspection flow.',
  },
  pressure_gauge: {
    type: 'pressure_gauge',
    label: 'Pressure Gauge',
    category: 'monitoring',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 6,
    description: 'Pressure indicator for room differential pressure learning.',
  },
  hvac_diffuser: {
    type: 'hvac_diffuser',
    label: 'HVAC Supply Diffuser',
    category: 'architecture',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 12,
    description: 'Ceiling supply diffuser for cleanroom air delivery.',
  },
  return_grille: {
    type: 'return_grille',
    label: 'Return Grille',
    category: 'architecture',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 12,
    description: 'Low-wall or wall return grille for airflow return path.',
  },
  equipment_island: {
    type: 'equipment_island',
    label: 'Equipment Island',
    category: 'equipment',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 6,
    description: 'Reusable production equipment base or island for readiness inspection.',
  },
  cleanroom_door: {
    type: 'cleanroom_door',
    label: 'Cleanroom Door',
    category: 'architecture',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 8,
    description: 'Controlled-entry door or airlock marker.',
  },
  cleaning_station: {
    type: 'cleaning_station',
    label: 'Cleaning Station',
    category: 'safety',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 6,
    description: 'Cleaning and sanitation cue for production room readiness.',
  },
  waste_bin: {
    type: 'waste_bin',
    label: 'Waste Bin',
    category: 'safety',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 6,
    description: 'Waste handling cue for GMP room behavior.',
  },
  qa_qc_checkpoint: {
    type: 'qa_qc_checkpoint',
    label: 'QA/QC Checkpoint',
    category: 'learning',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 8,
    description: 'Quality checkpoint cue for inspection and documentation prompts.',
  },
  mini_review_panel: {
    type: 'mini_review_panel',
    label: 'Mini Review Panel',
    category: 'learning',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 3,
    description: 'Short review question panel before scene completion.',
  },
  reflection_panel: {
    type: 'reflection_panel',
    label: 'Reflection Panel',
    category: 'learning',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 3,
    description: 'Reflection prompt for connecting observations to GMP principles.',
  },
  completion_panel: {
    type: 'completion_panel',
    label: 'Completion Panel',
    category: 'learning',
    allowedInAdmin: true,
    defaultScale: [1, 1, 1],
    maxPerScene: 3,
    description: 'Final scene completion and evidence submission panel.',
  },
};

export const vrComponentTypes = Object.keys(vrComponentRegistry) as VrSceneComponentType[];

export function hasRegisteredComponentType(type: string): type is VrSceneComponentType {
  return type in vrComponentRegistry;
}
