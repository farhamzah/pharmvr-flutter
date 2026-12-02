import { hasRegisteredComponentType } from '../config/vrComponentRegistry';
import type { VrSceneComponent, VrSceneLayout, VrSceneRoomBounds } from '../types/vrSceneLayout';

export type SceneLayoutValidationResult = {
  valid: boolean;
  errors: string[];
  warnings: string[];
};

const isFiniteNumber = (value: unknown): value is number => (
  typeof value === 'number' && Number.isFinite(value)
);

const isVector3 = (value: unknown): value is [number, number, number] => (
  Array.isArray(value) && value.length === 3 && value.every(isFiniteNumber)
);

const isInsideBounds = (
  component: VrSceneComponent,
  bounds: VrSceneRoomBounds,
) => {
  const [x, y, z] = component.transform.position;

  return x >= bounds.minX
    && x <= bounds.maxX
    && y >= bounds.minY
    && y <= bounds.maxY
    && z >= bounds.minZ
    && z <= bounds.maxZ;
};

export function validateSceneLayout(layout: VrSceneLayout): SceneLayoutValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const ids = new Set<string>();

  if (!layout || typeof layout !== 'object') {
    return {
      valid: false,
      errors: ['Scene layout must be an object.'],
      warnings,
    };
  }

  if (!layout.sceneSlug) errors.push('Scene layout must include sceneSlug.');
  if (!layout.templateKey) errors.push('Scene layout must include templateKey.');
  if (!layout.version) errors.push('Scene layout must include version.');
  if (!Array.isArray(layout.components)) errors.push('Scene layout must include components array.');
  if (!Array.isArray(layout.learningFlow)) errors.push('Scene layout must include learningFlow array.');

  if (!Array.isArray(layout.components)) {
    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  layout.components.forEach((component) => {
    if (!component.id) {
      errors.push('Component must include an id.');
      return;
    }

    if (ids.has(component.id)) {
      errors.push(`Duplicate component id: ${component.id}`);
    }
    ids.add(component.id);

    if (!hasRegisteredComponentType(component.type)) {
      errors.push(`Unknown component type for ${component.id}: ${component.type}`);
    }

    if (!isVector3(component.transform?.position)) {
      errors.push(`Component ${component.id} must include a finite [x,y,z] position.`);
    } else if (layout.roomBounds && !isInsideBounds(component, layout.roomBounds)) {
      warnings.push(`Component ${component.id} is outside room bounds.`);
    }

    if (component.transform?.rotation && !isVector3(component.transform.rotation)) {
      errors.push(`Component ${component.id} rotation must be a finite [x,y,z] vector.`);
    }

    if (component.transform?.scale && !isVector3(component.transform.scale)) {
      errors.push(`Component ${component.id} scale must be a finite [x,y,z] vector.`);
    }

    if ((component.type === 'hotspot_marker' || component.type.endsWith('_panel')) && !component.title) {
      warnings.push(`Component ${component.id} should include a title for admin editing.`);
    }

    if (component.type === 'hotspot_marker' && !component.interaction?.eventName) {
      warnings.push(`Hotspot ${component.id} should include interaction.eventName.`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
