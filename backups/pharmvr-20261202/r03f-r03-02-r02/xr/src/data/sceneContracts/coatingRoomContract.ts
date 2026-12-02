import {
  CLEANROOM_REFERENCE_SCENE,
  CLEANROOM_SCENE_STANDARD_VERSION,
  cleanroomDefaultQaChecklist,
  cleanroomMinimumGmpCues,
  cleanroomMinimumHmiStandard,
  cleanroomMinimumHotspotClearance,
  cleanroomMinimumNavigation,
} from '../../config/cleanroomSceneStandard';
import { coatingRoomBounds, coatingSceneSlug } from '../sceneLayouts/coatingLayout';
import type { CleanroomSceneContract } from '../../types/cleanroomSceneContract';

export const COATING_MIN_WALL_CLEARANCE = 0.35;

export const coatingPlayableBounds = {
  minX: coatingRoomBounds.minX + COATING_MIN_WALL_CLEARANCE,
  maxX: coatingRoomBounds.maxX - COATING_MIN_WALL_CLEARANCE,
  minZ: coatingRoomBounds.minZ + COATING_MIN_WALL_CLEARANCE,
  maxZ: coatingRoomBounds.maxZ - COATING_MIN_WALL_CLEARANCE,
};

export const coatingRoomContract: CleanroomSceneContract = {
  identity: {
    sceneSlug: coatingSceneSlug,
    sceneName: 'Coating Room / Ruang Penyalutan Tablet',
    sceneType: 'production_cleanroom',
    standardVersion: CLEANROOM_SCENE_STANDARD_VERSION,
    referenceScene: CLEANROOM_REFERENCE_SCENE,
  },
  architecture: {
    roomBounds: coatingRoomBounds,
    playableBounds: coatingPlayableBounds,
    wallThickness: 0.28,
    ceilingHeight: coatingRoomBounds.maxY,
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
    spawnPosition: [-3.1, 1.65, 2.65],
    spawnRotation: [0, Math.PI / 4, 0],
    minWallClearance: COATING_MIN_WALL_CLEARANCE,
    maxPlayableX: Math.max(Math.abs(coatingPlayableBounds.minX), Math.abs(coatingPlayableBounds.maxX)),
    maxPlayableZ: Math.max(Math.abs(coatingPlayableBounds.minZ), Math.abs(coatingPlayableBounds.maxZ)),
  },
  hotspotClearance: {
    ...cleanroomMinimumHotspotClearance,
    minHotspotMachineClearance: 0.32,
    minHotspotLabelClearance: 0.16,
  },
  hmi: {
    ...cleanroomMinimumHmiStandard,
    minTextSize: 0.014,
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
      'coating cleanroom shell has solid enclosed walls, a solid ceiling/roof layer, epoxy floor, and no top-down see-through gaps',
      'coating roof cap is opaque from high/top camera angles and prevents viewing the interior through the ceiling envelope',
      'coating wall panels meet the ceiling and floor through visible coved seams, including wall-ceiling and wall-wall coving',
      'coating camera/player height remains contained below the ceiling during desktop, mobile, teleport, and VR navigation',
      'coating cleanroom ceiling has recessed lights, HEPA/supply diffusers, return grille airflow path, and no floating light planes',
      'coating cleanroom entry has production doors with frame, window, handle, interlock/ready status, plus room status board showing CLEANED, LINE CLEARED, READY',
      'coating cleanroom includes material passbox or observation window cues without oversized showroom glass',
      'coating cleanroom includes pressure differential and temperature/RH monitoring cues',
      'coating equipment and teleport/playable path remain inside coating playable bounds and away from wall penetration',
      'coating labels are attached to equipment/walls and do not create excessive floating signage',
      'perforated coating pan is the hero machine and tablet bed is visible through the inspection window',
      'spray gun/nozzle assembly points toward the tablet bed and connects to coating solution tank through pump/transfer line',
      'inlet air and exhaust air/filter cues are visible and mounted near the coating pan',
      'IPC visual inspection table and BMR/SOP station are visible without excessive floating panels',
      'HMI shows OFF, READY, PAN_ROTATING, SPRAYING, DRYING, WARNING, and COMPLETED concepts through status and process cues',
    ],
    hotspotChecklist: [
      ...cleanroomDefaultQaChecklist.hotspotChecklist,
      'coating hotspots cover line clearance, core tablet bin, coating pan, tablet bed, spray nozzle, solution tank, pump/line, inlet air, exhaust, HMI, IPC, and BMR',
    ],
    evidenceChecklist: [
      ...cleanroomDefaultQaChecklist.evidenceChecklist,
      'briefing_viewed',
      'coating.process_action',
      'coating.machine_state_changed',
      'coating.warning_triggered',
      'coating.ipc_checked',
      'coating.spray_started',
      'coating.drying_checked',
      'coating.mini_review_incorrect',
    ],
  },
};

export default coatingRoomContract;
