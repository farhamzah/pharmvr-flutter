import type {
  CleanroomGmpCues,
  CleanroomHmiStandard,
  CleanroomHotspotClearance,
  CleanroomNavigationContainment,
  CleanroomSceneQaChecklist,
} from '../types/cleanroomSceneContract';

export const CLEANROOM_SCENE_STANDARD_VERSION = 'cleanroom-scene-contract/v1';
export const CLEANROOM_REFERENCE_SCENE = 'gmp_standard_room';

export const cleanroomMinimumNavigation: Omit<
  CleanroomNavigationContainment,
  'spawnPosition' | 'spawnRotation' | 'maxPlayableX' | 'maxPlayableZ'
> = {
  clampMovement: true,
  clampTeleport: true,
  clampVRThumbstick: true,
  clampMouseWheel: true,
  minWallClearance: 0.4,
};

export const cleanroomMinimumHotspotClearance: CleanroomHotspotClearance = {
  minHotspotMachineClearance: 0.32,
  minHotspotLabelClearance: 0.16,
  noHotspotInsideMachine: true,
  requiresPanelOffset: true,
  requiresPanelNormal: true,
};

export const cleanroomMinimumHmiStandard: CleanroomHmiStandard = {
  usesStandardHmiPanel: true,
  usesStandardRoomStatusBoard: true,
  usesStandardEquipmentStatusTag: true,
  minTextSize: 0.028,
  minButtonSize: [0.34, 0.14],
  panelFacingRule: 'explicit_normal',
};

export const cleanroomMinimumGmpCues: CleanroomGmpCues = {
  lineClearanceCue: true,
  cleaningStatusCue: true,
  equipmentStatusCue: true,
  materialFlowCue: true,
  personnelFlowCue: true,
  IPCCheckpointCue: true,
  BMRDocumentationCue: true,
  contaminationPreventionCue: true,
};

export const cleanroomDefaultQaChecklist: CleanroomSceneQaChecklist = {
  visualChecklist: [
    'solid walls visible from default viewpoint',
    'solid ceiling and epoxy floor visible',
    'coved corners readable',
    'recessed lights, HVAC diffuser, return grille, and pressure cues visible',
  ],
  movementChecklist: [
    'spawn starts inside playable bounds',
    'WASD and joystick movement cannot cross walls',
    'teleport targets clamp inside playable bounds',
    'mouse wheel and VR thumbstick cannot leave the room',
  ],
  hotspotChecklist: [
    'hotspot markers do not intersect equipment geometry',
    'machine hotspots define panel offsets',
    'wall hotspots define or infer wall-facing normals',
    'labels remain readable from playable positions',
  ],
  evidenceChecklist: [
    'scene_loaded',
    'hotspot_inspected',
    'checklist_item_completed',
    'mini_review_opened',
    'mini_review_answered',
    'scene_completed',
    'step_completed',
  ],
};

