import {
  CLEANROOM_REFERENCE_SCENE,
  CLEANROOM_SCENE_STANDARD_VERSION,
  cleanroomDefaultQaChecklist,
  cleanroomMinimumGmpCues,
  cleanroomMinimumHmiStandard,
  cleanroomMinimumHotspotClearance,
  cleanroomMinimumNavigation,
} from '../../config/cleanroomSceneStandard';
import { granulationRoomBounds, granulationSceneSlug } from '../sceneLayouts/granulationLayout';
import type { CleanroomSceneContract } from '../../types/cleanroomSceneContract';

export const GRANULATION_MIN_WALL_CLEARANCE = 0.45;

export const granulationPlayableBounds = {
  minX: granulationRoomBounds.minX + GRANULATION_MIN_WALL_CLEARANCE,
  maxX: granulationRoomBounds.maxX - GRANULATION_MIN_WALL_CLEARANCE,
  minZ: granulationRoomBounds.minZ + GRANULATION_MIN_WALL_CLEARANCE,
  maxZ: granulationRoomBounds.maxZ - GRANULATION_MIN_WALL_CLEARANCE,
};

export const granulationRoomContract: CleanroomSceneContract = {
  identity: {
    sceneSlug: granulationSceneSlug,
    sceneName: 'Granulation Room',
    sceneType: 'production_cleanroom',
    standardVersion: CLEANROOM_SCENE_STANDARD_VERSION,
    referenceScene: CLEANROOM_REFERENCE_SCENE,
  },
  architecture: {
    roomBounds: granulationRoomBounds,
    playableBounds: granulationPlayableBounds,
    wallThickness: 0.36,
    ceilingHeight: 4.5,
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
    spawnPosition: [0, 1.72, 4.3],
    spawnRotation: [0, 0, 0],
    minWallClearance: GRANULATION_MIN_WALL_CLEARANCE,
    maxPlayableX: Math.max(Math.abs(granulationPlayableBounds.minX), Math.abs(granulationPlayableBounds.maxX)),
    maxPlayableZ: Math.max(Math.abs(granulationPlayableBounds.minZ), Math.abs(granulationPlayableBounds.maxZ)),
  },
  hotspotClearance: {
    ...cleanroomMinimumHotspotClearance,
    minHotspotMachineClearance: 0.36,
    minHotspotLabelClearance: 0.18,
  },
  hmi: cleanroomMinimumHmiStandard,
  gmpCues: cleanroomMinimumGmpCues,
  qaChecklist: {
    ...cleanroomDefaultQaChecklist,
    evidenceChecklist: [
      ...cleanroomDefaultQaChecklist.evidenceChecklist,
      'granulation.process_action',
      'granulation.machine_state_changed',
      'granulation.warning_triggered',
    ],
  },
};

export default granulationRoomContract;
