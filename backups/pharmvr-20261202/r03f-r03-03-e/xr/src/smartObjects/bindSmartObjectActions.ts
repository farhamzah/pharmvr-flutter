import type { InteractionEngine } from '../interaction/InteractionEngine';
import type { SmartObjectDescriptor } from './contracts';
import type { ProximityTracker } from './ProximityTracker';
import type { SmartObjectRegistry } from './SmartObjectRegistry';

/** An explicit handler is required for every bound action. No metadata-to-evidence mapping exists. */
export function bindSmartObjectActions(
  registry: SmartObjectRegistry,
  proximity: ProximityTracker,
  engine: InteractionEngine,
  handlers: Readonly<Record<string, () => void | Promise<void>>>,
  present?: (object: SmartObjectDescriptor, actionId: string) => Readonly<{label?: string; accessibilityLabel?: string}>,
): () => void {
  if (registry.sceneSlug !== engine.identity.sceneSlug || proximity.registry !== registry)
    throw new Error('Smart Object/interaction scene mismatch');
  const cleanup = new Map<string, readonly (() => void)[]>();
  const enter = (id: string) => {
    if (cleanup.has(id)) return;
    const object = registry.lookupById(id);
    if (!object) return;
    const disposers = object.affordances.flatMap(base => {
      const invoke = Object.prototype.hasOwnProperty.call(handlers,base.actionId) ? handlers[base.actionId] : undefined;
      if (typeof invoke !== 'function') return [];
      return [engine.register(base.id, {
        read: () => {
          const available = Boolean(registry.stateOf(id)?.available && proximity.isNearby(id));
          const display = present?.(object,base.actionId);
          return {
            id:base.id,objectId:id,actionId:base.actionId,action:base.action,
            label:display?.label ?? base.label,accessibilityLabel:display?.accessibilityLabel ?? base.accessibilityLabel,
            priority:base.priority,context:base.context,
            maxDistance:object.interactionProfile.radiusMeters+object.interactionProfile.exitBufferMeters,
            distance:proximity.distanceTo(id),availability:available?'available':'disabled',
            state:available?'available':'disabled',
          };
        }, invoke,
      })];
    });
    cleanup.set(id,disposers);
  };
  const leave = (id: string) => { cleanup.get(id)?.forEach(dispose => dispose()); cleanup.delete(id); };
  for (const id of proximity.nearbyIds()) enter(id);
  const off = proximity.onEvent(event => {
    if (event.type === 'PROXIMITY_ENTER') enter(event.objectId);
    if (event.type === 'PROXIMITY_EXIT') leave(event.objectId);
  });
  return () => { off(); for (const id of cleanup.keys()) leave(id); };
}
