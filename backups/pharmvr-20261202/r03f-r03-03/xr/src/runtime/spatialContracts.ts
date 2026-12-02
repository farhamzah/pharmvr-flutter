import type { RuntimeContext, ShellPresentation } from './contracts';

export type SpatialRegion = 'CompactObjectivePanel' | 'ContextPanel' | 'QuickMenu' | 'NotificationAnchor';
export interface SpatialPanelContract {
  readonly region: SpatialRegion;
  readonly presentation: 'world-spatial-deferred' | 'limited-gaze-deferred';
  readonly sceneSlug: string;
  readonly interactive: false;
  readonly mayMoveCamera: false;
  /** Future XR menu maps this single semantic action to Focus exit. */
  readonly focusExitAction?: 'CANCEL';
  readonly inspectionExitAction?: 'EXIT_INSPECTION';
  readonly inspectionComponentName?: string;
}

/** Descriptive adapter only. No mesh, camera motion, interaction, or evidence behavior. */
export function spatialPanelContracts(runtime: RuntimeContext, mode: ShellPresentation): readonly SpatialPanelContract[] {
  if (mode !== 'xr' && mode !== 'cardboard') return Object.freeze([]);
  const presentation = mode === 'xr' ? 'world-spatial-deferred' : 'limited-gaze-deferred';
  return Object.freeze((['CompactObjectivePanel', 'ContextPanel', 'QuickMenu', 'NotificationAnchor'] as const)
    .map(region => Object.freeze({ region, presentation, sceneSlug: runtime.scene.slug,
      interactive: false as const, mayMoveCamera: false as const,
      ...(region === 'QuickMenu' && runtime.focusPresentation
        ? { focusExitAction: runtime.focusPresentation.exitAction } : {}),
      ...(region === 'QuickMenu' && runtime.inspectionPresentation
        ? { inspectionExitAction: 'EXIT_INSPECTION' as const } : {}),
      ...(region === 'ContextPanel' && runtime.inspectionPresentation
        ? { inspectionComponentName: runtime.inspectionPresentation.component.displayName } : {}) })));
}
