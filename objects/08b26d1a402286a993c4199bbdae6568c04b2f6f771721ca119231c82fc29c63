import {
  CLEANROOM_REFERENCE_SCENE,
  CLEANROOM_SCENE_STANDARD_VERSION,
  cleanroomDefaultQaChecklist,
  cleanroomMinimumGmpCues,
  cleanroomMinimumHmiStandard,
  cleanroomMinimumHotspotClearance,
  cleanroomMinimumNavigation,
} from '../../config/cleanroomSceneStandard';
import { blisteringRoomBounds, blisteringSceneSlug } from '../sceneLayouts/blisteringLayout';
import type { CleanroomSceneContract } from '../../types/cleanroomSceneContract';

export const BLISTERING_MIN_WALL_CLEARANCE = 0.45;

export const blisteringPlayableBounds = {
  minX: blisteringRoomBounds.minX + BLISTERING_MIN_WALL_CLEARANCE,
  maxX: blisteringRoomBounds.maxX - BLISTERING_MIN_WALL_CLEARANCE,
  minZ: blisteringRoomBounds.minZ + BLISTERING_MIN_WALL_CLEARANCE,
  maxZ: blisteringRoomBounds.maxZ - BLISTERING_MIN_WALL_CLEARANCE,
};

export const blisteringRoomContract: CleanroomSceneContract = {
  identity: {
    sceneSlug: blisteringSceneSlug,
    sceneName: 'Blistering Room / Ruang Pengemasan Primer Blister',
    sceneType: 'production_cleanroom',
    standardVersion: CLEANROOM_SCENE_STANDARD_VERSION,
    referenceScene: CLEANROOM_REFERENCE_SCENE,
  },
  architecture: {
    roomBounds: blisteringRoomBounds,
    playableBounds: blisteringPlayableBounds,
    wallThickness: 0.32,
    ceilingHeight: blisteringRoomBounds.maxY,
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
    spawnPosition: [0, 1.65, 4.35],
    spawnRotation: [0, 0, 0],
    minWallClearance: BLISTERING_MIN_WALL_CLEARANCE,
    maxPlayableX: Math.max(Math.abs(blisteringPlayableBounds.minX), Math.abs(blisteringPlayableBounds.maxX)),
    maxPlayableZ: Math.max(Math.abs(blisteringPlayableBounds.minZ), Math.abs(blisteringPlayableBounds.maxZ)),
  },
  hotspotClearance: {
    ...cleanroomMinimumHotspotClearance,
    minHotspotMachineClearance: 0.32,
    minHotspotLabelClearance: 0.16,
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
      'blistering cleanroom shell has solid enclosed walls, an opaque ceiling/roof cap, epoxy floor, and no top-down see-through gaps',
      'blistering wall panels meet floor and ceiling through readable floor-wall, wall-ceiling, and wall-wall coved seams',
      'blistering ceiling includes recessed lights, HEPA/supply diffusers, return grilles, and no floating light planes',
      'blistering room has cleanroom doors, passbox/material flow cue, pressure differential monitor, temperature/RH monitor, and room status board showing CLEANED, LINE CLEARED, READY',
      'blistering line is the hero equipment and shows PVC/PVDC forming film, forming pockets, coated tablet feeder, aluminium foil, heat sealing, coding, cutting, reject, finished tray, HMI, and IPC/BMR',
      'blistering machine shows visible PVC/PVDC roll, continuous film path, formed pocket cavities, filled pocket tablets, and pocket sealing transition',
      'blistering machine shows tablet feeder hopper, vibratory/chute feed path, tablet queue, and pocket filling cue',
      'blistering machine shows compact vision inspection camera, scan beam/status cue, and reject chute/bin connection',
      'blistering machine shows aluminium foil roll, foil path into heat sealing, sealing head/plate, coder head, LOT BLST-001 cue, cutting/perforation station, and finished blister tray',
      'blistering HMI is mounted as a physical industrial panel and displays state, batch, form temp, seal temp, line speed, film/foil status, reject count, and IPC status',
      'blistering IPC bench shows sample tray, accepted tray, reject cup, magnifier, inspection lamp, check table, seal integrity test cue, and IPC SAMPLE BLST-001 label',
      'blistering BMR/SOP station shows clipboard/logbook, pen, SOP folder, batch identity label, line clearance note, checklist sheet, and signature/checkmark cues',
      'blistering packaging defect samples are physical blister tiles for EMPTY, DOUBLE, BROKEN, MISSEAL, WRINKLE, CODE, CUT, and LEAK defects',
      'blistering reject segregation is visible through a reject chute/bin, rejected blister card, accepted tray separation, and reject reconciliation cue',
      'blistering quality board is wall mounted and compactly shows pocket fill, seal integrity, coding, cutting, reject count, and BMR status',
      'blistering default spawn starts on an operator entry walkway with the full blister line visible but not close enough to clip into the machine',
      'blistering teleport route uses subtle ENTRY, FORMING, FEEDING, SEALING, IPC, and EXIT points that remain inside playable bounds',
      'blistering physical material flow is readable from coated tablet bin to feeder, forming film, pocket filling, vision inspection, foil sealing, coding, cutting, reject, finished tray, and IPC/BMR without relying on large floating text',
      'blistering reject handling, finished tray, IPC bench, and BMR station are visible as physical objects near the output area',
      'blistering camera/player height remains contained below the ceiling and movement/teleport targets stay inside playable bounds',
      'blistering labels are attached to equipment or walls and do not create excessive floating signage',
      'user cannot leave the blistering room through movement, mouse wheel, teleport, or VR thumbstick',
    ],
    hotspotChecklist: [
      ...cleanroomDefaultQaChecklist.hotspotChecklist,
      'blistering hotspots cover line clearance, coated tablet bin, forming film, forming station, feeder, filling, vision inspection, aluminium foil, sealing, coding, cutting, reject, finished tray, defect samples, IPC/BMR, and HMI',
    ],
    evidenceChecklist: [
      ...cleanroomDefaultQaChecklist.evidenceChecklist,
      'briefing_viewed',
      'blistering.process_action',
      'blistering.machine_state_changed',
      'blistering.warning_triggered',
      'blistering.forming_started',
      'blistering.feeding_started',
      'blistering.sealing_checked',
      'blistering.reject_bin_inspected',
      'blistering.ipc_checked',
      'blistering.mini_review_incorrect',
    ],
  },
};

export default blisteringRoomContract;
