import {
  CLEANROOM_REFERENCE_SCENE,
  CLEANROOM_SCENE_STANDARD_VERSION,
  cleanroomDefaultQaChecklist,
  cleanroomMinimumGmpCues,
  cleanroomMinimumHmiStandard,
  cleanroomMinimumHotspotClearance,
  cleanroomMinimumNavigation,
} from '../../config/cleanroomSceneStandard';
import { gmpStandardRoomBounds, gmpStandardRoomSceneSlug } from '../sceneLayouts/gmpStandardRoomLayout';
import type { CleanroomSceneContract } from '../../types/cleanroomSceneContract';

export const gmpStandardRoomPlayableBounds = {
  minX: -4.0,
  maxX: 4.0,
  minZ: -3.35,
  maxZ: 3.3,
};

export const gmpStandardRoomContract: CleanroomSceneContract = {
  identity: {
    sceneSlug: gmpStandardRoomSceneSlug,
    sceneName: 'GMP Standard Room',
    sceneType: 'gmp_reference',
    standardVersion: CLEANROOM_SCENE_STANDARD_VERSION,
    referenceScene: CLEANROOM_REFERENCE_SCENE,
  },
  architecture: {
    roomBounds: gmpStandardRoomBounds,
    playableBounds: gmpStandardRoomPlayableBounds,
    wallThickness: 0.28,
    ceilingHeight: gmpStandardRoomBounds.maxY,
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
    spawnPosition: [0, 1.65, 2.2],
    spawnRotation: [0, Math.PI, 0],
    minWallClearance: 0.35,
    maxPlayableX: 4.0,
    maxPlayableZ: 3.35,
  },
  hotspotClearance: {
    ...cleanroomMinimumHotspotClearance,
    minHotspotMachineClearance: 0.28,
  },
  hmi: cleanroomMinimumHmiStandard,
  gmpCues: cleanroomMinimumGmpCues,
  qaChecklist: cleanroomDefaultQaChecklist,
};

export default gmpStandardRoomContract;
