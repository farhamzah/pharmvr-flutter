import * as THREE from 'three';
import { captureComponent } from './componentContracts';
import { captureSmartObject } from '../smartObjects/contracts';

export const TABLET_PRESS_ID = 'tabletting.rotary_tablet_press.main';
export const TABLET_PRESS_TURRET_ID = 'turret';

/** Coordinates follow the existing press root and cabin/turret transforms. */
export const tabletPressDescriptor = () => captureSmartObject({
  objectId: TABLET_PRESS_ID, objectType: 'EQUIPMENT', sceneSlug: 'tabletting',
  displayName: 'Rotary Tablet Press',
  capabilities: ['INSPECTABLE', 'PROXIMITY_DISCOVERABLE'], state: 'AVAILABLE',
  availableActions: ['INTERACT'],
  affordances: [{id: 'tabletting-turret-inspect', actionId: 'tabletting.turret.inspect',
    action: 'INTERACT', label: 'Periksa Turret', accessibilityLabel: 'Periksa Turret Tablet Press',
    priority: 10, context: 'WORLD'}],
  interactionProfile: {anchor: {x: -0.65, y: 1.43, z: -1.08}, radiusMeters: 2.4, exitBufferMeters: 0.2},
  metadataRef: null, contentRef: null, versionRef: null, tags: ['tablet-press', 'tabletting'],
});

/** Content beyond the source-supported name still needs owner validation. */
export const turretDescriptor = () => captureComponent({
  componentId: TABLET_PRESS_TURRET_ID, equipmentId: TABLET_PRESS_ID,
  sceneSlug: 'tabletting', displayName: 'Turret',
  shortDescription: 'CONTENT_VALIDATION_REQUIRED', functionSummary: null,
  shortFunction: null, learningFocus: null, contentValidationStatus: 'VALIDATION_REQUIRED',
  inspectionAnchor: {x: -0.65, y: 1.43, z: -1.08}, inspectionScale: 1,
  capabilities: ['INSPECTABLE'], metadataRef: null, contentRef: null,
  tags: ['tablet-press', 'turret'],
});

/** Snapshot only the mounted turret subtree. Geometry stays shared; stage materials are private. */
export function captureMountedTurret(source: THREE.Group): THREE.Group {
  source.updateWorldMatrix(true, true);
  const copy = source.clone(true);
  copy.traverse(child => {
    child.userData = {...child.userData, inspectionReadOnly: true};
    if (child instanceof THREE.Mesh) child.material = Array.isArray(child.material)
      ? child.material.map(material => material.clone()) : child.material.clone();
  });
  return copy;
}

export function disposeCapturedTurret(copy: THREE.Group): void {
  copy.traverse(child => {
    if (!(child instanceof THREE.Mesh)) return;
    // Captured instance buffers are private; cached GLB geometry/textures stay shared.
    if (child instanceof THREE.InstancedMesh) child.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach(material => material.dispose());
  });
}
