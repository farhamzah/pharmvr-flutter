import type {
  CleanroomPlayableBounds,
  CleanroomSceneContract,
} from '../types/cleanroomSceneContract';
import type { VrSceneRoomBounds } from '../types/vrSceneLayout';

export type CleanroomContractChecklistItem = {
  id: string;
  label: string;
  passed: boolean;
};

export type CleanroomContractChecklistResult = {
  visual: CleanroomContractChecklistItem[];
  movement: CleanroomContractChecklistItem[];
  hotspot: CleanroomContractChecklistItem[];
  evidence: CleanroomContractChecklistItem[];
};

export type CleanroomContractValidationResult = {
  sceneSlug: string;
  passed: boolean;
  errors: string[];
  warnings: string[];
  checklist: CleanroomContractChecklistResult;
};

const hasFiniteNumber = (value: unknown) => typeof value === 'number' && Number.isFinite(value);

const hasRoomBounds = (bounds: Partial<VrSceneRoomBounds> | undefined): bounds is VrSceneRoomBounds => Boolean(
  bounds
  && hasFiniteNumber(bounds.minX)
  && hasFiniteNumber(bounds.maxX)
  && hasFiniteNumber(bounds.minY)
  && hasFiniteNumber(bounds.maxY)
  && hasFiniteNumber(bounds.minZ)
  && hasFiniteNumber(bounds.maxZ),
);

const hasPlayableBounds = (
  bounds: Partial<CleanroomPlayableBounds> | undefined,
): bounds is CleanroomPlayableBounds => Boolean(
  bounds
  && hasFiniteNumber(bounds.minX)
  && hasFiniteNumber(bounds.maxX)
  && hasFiniteNumber(bounds.minZ)
  && hasFiniteNumber(bounds.maxZ),
);

const playableBoundsInsideRoom = (
  playableBounds: CleanroomPlayableBounds,
  roomBounds: VrSceneRoomBounds,
) => (
  playableBounds.minX >= roomBounds.minX
  && playableBounds.maxX <= roomBounds.maxX
  && playableBounds.minZ >= roomBounds.minZ
  && playableBounds.maxZ <= roomBounds.maxZ
  && playableBounds.minX < playableBounds.maxX
  && playableBounds.minZ < playableBounds.maxZ
);

const vector3IsFinite = (value: unknown) => (
  Array.isArray(value)
  && value.length === 3
  && value.every(hasFiniteNumber)
);

const checklistItem = (id: string, label: string, passed: boolean): CleanroomContractChecklistItem => ({
  id,
  label,
  passed,
});

export function validateCleanroomSceneContract(
  contract: Partial<CleanroomSceneContract> | null | undefined,
): CleanroomContractValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const sceneSlug = contract?.identity?.sceneSlug ?? 'unknown_cleanroom_scene';
  const architecture = contract?.architecture;
  const navigation = contract?.navigation;
  const hotspotClearance = contract?.hotspotClearance;
  const hmi = contract?.hmi;
  const gmpCues = contract?.gmpCues;

  if (!hasRoomBounds(architecture?.roomBounds)) {
    errors.push('missing roomBounds');
  }

  if (!hasPlayableBounds(architecture?.playableBounds)) {
    errors.push('missing playableBounds');
  }

  if (hasRoomBounds(architecture?.roomBounds) && hasPlayableBounds(architecture?.playableBounds)) {
    if (!playableBoundsInsideRoom(architecture.playableBounds, architecture.roomBounds)) {
      errors.push('playableBounds outside roomBounds');
    }
  }

  if (!vector3IsFinite(navigation?.spawnPosition)) {
    errors.push('missing spawnPosition');
  }

  if (!architecture?.hasSolidWalls) {
    errors.push('missing solid wall requirement');
  }

  if (!architecture?.hasSolidCeiling) {
    errors.push('missing ceiling requirement');
  }

  if (!architecture?.hasRecessedLights) {
    errors.push('missing lighting requirement');
  }

  if (!architecture?.hasHVACDiffuser || !architecture?.hasReturnGrille) {
    errors.push('missing HVAC/grille requirement');
  }

  if (!hmi?.usesStandardHmiPanel || !hmi?.usesStandardRoomStatusBoard || !hmi?.usesStandardEquipmentStatusTag) {
    errors.push('missing HMI standard');
  }

  if (!hotspotClearance?.noHotspotInsideMachine || !hasFiniteNumber(hotspotClearance?.minHotspotMachineClearance)) {
    errors.push('missing hotspot clearance rule');
  }

  if (!architecture?.hasPressureMonitor) {
    warnings.push('scene does not define pressure monitor');
  }

  if (!gmpCues?.IPCCheckpointCue) {
    warnings.push('scene does not define IPC checkpoint');
  }

  if (!hotspotClearance || hotspotClearance.minHotspotMachineClearance <= 0) {
    warnings.push('hotspot clearance not declared');
  }

  if (!architecture?.hasCovedCorners) {
    warnings.push('coved corner not declared');
  }

  if (!navigation?.clampMovement) {
    warnings.push('no movement clamp declared');
  }

  const checklist: CleanroomContractChecklistResult = {
    visual: [
      checklistItem('solid-shell', 'solid walls, ceiling, and epoxy floor declared', Boolean(
        architecture?.hasSolidWalls && architecture.hasSolidCeiling && architecture.hasEpoxyFloor,
      )),
      checklistItem('cleanroom-fixtures', 'lights, HVAC diffuser, return grille, and door declared', Boolean(
        architecture?.hasRecessedLights
        && architecture.hasHVACDiffuser
        && architecture.hasReturnGrille
        && architecture.hasCleanroomDoor,
      )),
      checklistItem('coved-corners', 'coved cleanroom corners declared', Boolean(architecture?.hasCovedCorners)),
    ],
    movement: [
      checklistItem('playable-bounds', 'playable bounds exist and stay inside room bounds', Boolean(
        hasRoomBounds(architecture?.roomBounds)
        && hasPlayableBounds(architecture?.playableBounds)
        && playableBoundsInsideRoom(architecture.playableBounds, architecture.roomBounds),
      )),
      checklistItem('spawn-inside-room', 'spawn position is declared', vector3IsFinite(navigation?.spawnPosition)),
      checklistItem('movement-clamps', 'movement, teleport, VR thumbstick, and mouse wheel clamps declared', Boolean(
        navigation?.clampMovement
        && navigation.clampTeleport
        && navigation.clampVRThumbstick
        && navigation.clampMouseWheel,
      )),
    ],
    hotspot: [
      checklistItem('machine-clearance', 'machine hotspot clearance declared', Boolean(
        hotspotClearance?.noHotspotInsideMachine
        && hotspotClearance.minHotspotMachineClearance > 0,
      )),
      checklistItem('panel-placement', 'panel offset and normal requirements declared', Boolean(
        hotspotClearance?.requiresPanelOffset && hotspotClearance.requiresPanelNormal,
      )),
    ],
    evidence: [
      checklistItem('visual-checklist', 'visual QA checklist has items', Boolean(contract?.qaChecklist?.visualChecklist?.length)),
      checklistItem('movement-checklist', 'movement QA checklist has items', Boolean(contract?.qaChecklist?.movementChecklist?.length)),
      checklistItem('hotspot-checklist', 'hotspot QA checklist has items', Boolean(contract?.qaChecklist?.hotspotChecklist?.length)),
      checklistItem('evidence-checklist', 'evidence QA checklist has items', Boolean(contract?.qaChecklist?.evidenceChecklist?.length)),
    ],
  };

  return {
    sceneSlug,
    passed: errors.length === 0,
    errors,
    warnings,
    checklist,
  };
}

export default validateCleanroomSceneContract;

