import type { Vector3, VrSceneRoomBounds } from './vrSceneLayout';

export type CleanroomSceneType = 'gmp_reference' | 'production_cleanroom';

export type CleanroomPlayableBounds = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

export type CleanroomSceneIdentity = {
  sceneSlug: string;
  sceneName: string;
  sceneType: CleanroomSceneType;
  standardVersion: string;
  referenceScene: string;
};

export type CleanroomArchitectureRequirements = {
  roomBounds: VrSceneRoomBounds;
  playableBounds: CleanroomPlayableBounds;
  wallThickness: number;
  ceilingHeight: number;
  floorType: 'epoxy' | 'vinyl' | 'other';
  hasSolidWalls: boolean;
  hasSolidCeiling: boolean;
  hasEpoxyFloor: boolean;
  hasCovedCorners: boolean;
  hasRecessedLights: boolean;
  hasHVACDiffuser: boolean;
  hasReturnGrille: boolean;
  hasPressureMonitor: boolean;
  hasCleanroomDoor: boolean;
};

export type CleanroomNavigationContainment = {
  spawnPosition: Vector3;
  spawnRotation: Vector3;
  clampMovement: boolean;
  clampTeleport: boolean;
  clampVRThumbstick: boolean;
  clampMouseWheel: boolean;
  minWallClearance: number;
  maxPlayableX: number;
  maxPlayableZ: number;
};

export type CleanroomHotspotClearance = {
  minHotspotMachineClearance: number;
  minHotspotLabelClearance: number;
  noHotspotInsideMachine: boolean;
  requiresPanelOffset: boolean;
  requiresPanelNormal: boolean;
};

export type CleanroomHmiStandard = {
  usesStandardHmiPanel: boolean;
  usesStandardRoomStatusBoard: boolean;
  usesStandardEquipmentStatusTag: boolean;
  minTextSize: number;
  minButtonSize: [number, number];
  panelFacingRule: 'face_camera' | 'wall_normal' | 'explicit_normal';
};

export type CleanroomGmpCues = {
  lineClearanceCue: boolean;
  cleaningStatusCue: boolean;
  equipmentStatusCue: boolean;
  materialFlowCue: boolean;
  personnelFlowCue: boolean;
  IPCCheckpointCue: boolean;
  BMRDocumentationCue: boolean;
  contaminationPreventionCue: boolean;
};

export type CleanroomSceneQaChecklist = {
  visualChecklist: string[];
  movementChecklist: string[];
  hotspotChecklist: string[];
  evidenceChecklist: string[];
};

export type CleanroomSceneContract = {
  identity: CleanroomSceneIdentity;
  architecture: CleanroomArchitectureRequirements;
  navigation: CleanroomNavigationContainment;
  hotspotClearance: CleanroomHotspotClearance;
  hmi: CleanroomHmiStandard;
  gmpCues: CleanroomGmpCues;
  qaChecklist: CleanroomSceneQaChecklist;
};

