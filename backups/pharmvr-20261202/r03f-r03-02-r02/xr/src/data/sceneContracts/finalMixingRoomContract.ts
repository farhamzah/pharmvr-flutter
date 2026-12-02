import {
  CLEANROOM_REFERENCE_SCENE,
  CLEANROOM_SCENE_STANDARD_VERSION,
  cleanroomDefaultQaChecklist,
  cleanroomMinimumGmpCues,
  cleanroomMinimumHmiStandard,
  cleanroomMinimumHotspotClearance,
  cleanroomMinimumNavigation,
} from '../../config/cleanroomSceneStandard';
import { finalMixingRoomBounds, finalMixingSceneSlug } from '../sceneLayouts/finalMixingLayout';
import type { CleanroomSceneContract } from '../../types/cleanroomSceneContract';

export const FINAL_MIXING_MIN_WALL_CLEARANCE = 0.45;

export const finalMixingPlayableBounds = {
  minX: finalMixingRoomBounds.minX + FINAL_MIXING_MIN_WALL_CLEARANCE,
  maxX: finalMixingRoomBounds.maxX - FINAL_MIXING_MIN_WALL_CLEARANCE,
  minZ: finalMixingRoomBounds.minZ + FINAL_MIXING_MIN_WALL_CLEARANCE,
  maxZ: finalMixingRoomBounds.maxZ - FINAL_MIXING_MIN_WALL_CLEARANCE,
};

export const finalMixingRoomContract: CleanroomSceneContract = {
  identity: {
    sceneSlug: finalMixingSceneSlug,
    sceneName: 'Final Mixing Room / Ruang Pencampuran Akhir',
    sceneType: 'production_cleanroom',
    standardVersion: CLEANROOM_SCENE_STANDARD_VERSION,
    referenceScene: CLEANROOM_REFERENCE_SCENE,
  },
  architecture: {
    roomBounds: finalMixingRoomBounds,
    playableBounds: finalMixingPlayableBounds,
    wallThickness: 0.32,
    ceilingHeight: finalMixingRoomBounds.maxY,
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
    spawnPosition: [0, 1.72, 3.45],
    spawnRotation: [0, Math.PI, 0],
    minWallClearance: FINAL_MIXING_MIN_WALL_CLEARANCE,
    maxPlayableX: Math.max(Math.abs(finalMixingPlayableBounds.minX), Math.abs(finalMixingPlayableBounds.maxX)),
    maxPlayableZ: Math.max(Math.abs(finalMixingPlayableBounds.minZ), Math.abs(finalMixingPlayableBounds.maxZ)),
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
    visualChecklist: [
      ...cleanroomDefaultQaChecklist.visualChecklist,
      'bin blender or V-blender is visible',
      'material transfer bin, lubricant addition station, final blend bin, IPC/BMR checkpoint are visible',
      'machine state cues show OFF, READY, RUNNING, WARNING, and COMPLETED concepts',
    ],
    hotspotChecklist: [
      ...cleanroomDefaultQaChecklist.hotspotChecklist,
      'final mixing hotspots cover line clearance, material bin, lubricant, blender, HMI, time, discharge, IPC, BMR, and cleaning status',
    ],
    evidenceChecklist: [
      ...cleanroomDefaultQaChecklist.evidenceChecklist,
      'briefing_viewed',
      'final_mixing.process_action',
      'final_mixing.machine_state_changed',
      'final_mixing.warning_triggered',
      'final_mixing.mini_review_incorrect',
    ],
  },
};

export default finalMixingRoomContract;
