import {
  CLEANROOM_REFERENCE_SCENE,
  CLEANROOM_SCENE_STANDARD_VERSION,
  cleanroomDefaultQaChecklist,
  cleanroomMinimumGmpCues,
  cleanroomMinimumHmiStandard,
  cleanroomMinimumHotspotClearance,
  cleanroomMinimumNavigation,
} from '../../config/cleanroomSceneStandard';
import { tablettingRoomBounds, tablettingSceneSlug } from '../sceneLayouts/tablettingLayout';
import type { CleanroomSceneContract } from '../../types/cleanroomSceneContract';

export const TABLETTING_MIN_WALL_CLEARANCE = 0.45;

export const tablettingPlayableBounds = {
  minX: tablettingRoomBounds.minX + TABLETTING_MIN_WALL_CLEARANCE,
  maxX: tablettingRoomBounds.maxX - TABLETTING_MIN_WALL_CLEARANCE,
  minZ: tablettingRoomBounds.minZ + TABLETTING_MIN_WALL_CLEARANCE,
  maxZ: tablettingRoomBounds.maxZ - TABLETTING_MIN_WALL_CLEARANCE,
};

export const tablettingRoomContract: CleanroomSceneContract = {
  identity: {
    sceneSlug: tablettingSceneSlug,
    sceneName: 'Tabletting Room / Ruang Kompresi Tablet',
    sceneType: 'production_cleanroom',
    standardVersion: CLEANROOM_SCENE_STANDARD_VERSION,
    referenceScene: CLEANROOM_REFERENCE_SCENE,
  },
  architecture: {
    roomBounds: tablettingRoomBounds,
    playableBounds: tablettingPlayableBounds,
    wallThickness: 0.32,
    ceilingHeight: tablettingRoomBounds.maxY,
    floorType: 'epoxy',
    hasSolidWalls: true,
    hasSolidCeiling: true,
    hasEpoxyFloor: true,
    hasCovedCorners: true,
    hasRecessedLights: true,
    hasHVACDiffuser: true,
    hasReturnGrille: true,
    hasPressureMonitor: true,
    hasCleanroomDoor: true,
  },
  navigation: {
    ...cleanroomMinimumNavigation,
    spawnPosition: [-3.55, 1.72, 3.35],
    spawnRotation: [0, 0, 0],
    minWallClearance: TABLETTING_MIN_WALL_CLEARANCE,
    maxPlayableX: Math.max(Math.abs(tablettingPlayableBounds.minX), Math.abs(tablettingPlayableBounds.maxX)),
    maxPlayableZ: Math.max(Math.abs(tablettingPlayableBounds.minZ), Math.abs(tablettingPlayableBounds.maxZ)),
  },
  hotspotClearance: {
    ...cleanroomMinimumHotspotClearance,
    minHotspotMachineClearance: 0.34,
    minHotspotLabelClearance: 0.18,
  },
  hmi: {
    ...cleanroomMinimumHmiStandard,
    minTextSize: 0.012,
    panelFacingRule: 'explicit_normal',
  },
  gmpCues: {
    ...cleanroomMinimumGmpCues,
    lineClearanceCue: true,
    cleaningStatusCue: true,
    equipmentStatusCue: true,
    materialFlowCue: true,
    IPCCheckpointCue: true,
    BMRDocumentationCue: true,
    contaminationPreventionCue: true,
  },
  qaChecklist: {
    ...cleanroomDefaultQaChecklist,
    visualChecklist: [
      ...cleanroomDefaultQaChecklist.visualChecklist,
      'solid enclosed GMP shell has no see-through walls and no oversized showroom glass',
      'flush cleanroom doors have frames, vision panels, handles, kick plates, and interlock/status cues',
      'floor-wall, wall-ceiling, and wall-wall coving are visible around the cleanroom shell',
      'epoxy floor reads as seamless washable cleanroom floor, not warehouse concrete',
      'ceiling grid includes recessed LED panels and HEPA/supply diffusers',
      'return air grilles, pressure monitor, temperature/RH cue, and room status board are visible near entrance/control area',
      'building signage is wall-mounted and no excessive game-like floor labels are present',
      'user spawns at the operator entrance/walkway and explores the room without orbit controls',
      'hopper, feed frame, turret, punch/die tooling, compression zone, output chute, reject bin, IPC/BMR station, and HMI are visible',
      'HMI shows OFF, READY, RUNNING, WARNING, COMPLETED concepts plus batch, product, force, turret speed, target weight, reject count, and IPC status',
    ],
    hotspotChecklist: [
      ...cleanroomDefaultQaChecklist.hotspotChecklist,
      'tabletting hotspots cover line clearance, final blend bin, hopper/feed frame, turret, tooling, compression force, chute, reject bin, IPC, BMR, and cleaning status',
    ],
    evidenceChecklist: [
      ...cleanroomDefaultQaChecklist.evidenceChecklist,
      'briefing_viewed',
      'tabletting.process_action',
      'tabletting.machine_state_changed',
      'tabletting.warning_triggered',
      'tabletting.ipc_checked',
      'tabletting.reject_bin_inspected',
      'tabletting.mini_review_incorrect',
    ],
  },
};

export default tablettingRoomContract;
