import type { InteractionContext } from '../interaction/contracts';
import type { SmartObjectDescriptor, WorldPoint } from './contracts';
import { SmartObjectRegistry } from './SmartObjectRegistry';

export interface ProximityEvent {
  readonly type: 'PROXIMITY_ENTER' | 'PROXIMITY_EXIT' | 'PROXIMITY_STAY';
  readonly sceneSlug: string;
  readonly objectId: string;
  readonly distanceMeters: number;
}
const distance = (a: WorldPoint, b: WorldPoint) => Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const eligible = (registry: SmartObjectRegistry, object: SmartObjectDescriptor) =>
  object.capabilities.includes('PROXIMITY_DISCOVERABLE') && Boolean(registry.stateOf(object.objectId)?.available);

/** Scene-local sampler. Edge events and selection changes notify React; ordinary frames do not. */
export class ProximityTracker {
  private nearby = new Map<string, number>();
  private target: string | null = null;
  private revision = 0;
  private listeners = new Set<() => void>();
  private events = new Set<(event: ProximityEvent) => void>();
  private lastSample = Number.NEGATIVE_INFINITY;
  private lastRegistryRevision = -1;
  private lastContext: InteractionContext = 'WORLD';
  private lastPoint: WorldPoint | null = null;
  constructor(readonly registry: SmartObjectRegistry, readonly sampleIntervalMs = 100) {
    if (!Number.isFinite(sampleIntervalMs) || sampleIntervalMs < 0) throw new Error('Invalid sampling interval');
  }
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  onEvent = (listener: (event: ProximityEvent) => void) => { this.events.add(listener); return () => { this.events.delete(listener); }; };
  getRevision = () => this.revision;
  isNearby(id: string) { return this.nearby.has(id); }
  distanceTo(id: string) { return this.nearby.get(id); }
  currentTargetId = () => this.target;
  nearbyIds = () => Object.freeze([...this.nearby.keys()].sort());
  private notify() { this.revision++; this.listeners.forEach(listener => listener()); }
  private emit(type: ProximityEvent['type'], objectId: string, distanceMeters: number) {
    const event = Object.freeze({type,sceneSlug:this.registry.sceneSlug,objectId,distanceMeters});
    this.events.forEach(listener => listener(event));
  }
  /** Valid explicit target wins; otherwise semantic priority, distance, object/action ID. */
  resolveTarget(explicitId?: string | null): { object: SmartObjectDescriptor; affordanceId: string; distanceMeters: number } | null {
    const candidates = [...this.nearby.entries()].flatMap(([id, meters]) => {
      const object = this.registry.lookupById(id);
      if (!object || !eligible(this.registry,object)) return [];
      return this.registry.listAvailableActions(id).map(affordance => ({object,affordanceId:affordance.id,
        priority:affordance.priority,distanceMeters:meters,actionId:affordance.actionId}));
    }).sort((a,b) => b.priority-a.priority || a.distanceMeters-b.distanceMeters
      || a.object.objectId.localeCompare(b.object.objectId) || a.actionId.localeCompare(b.actionId)
      || a.affordanceId.localeCompare(b.affordanceId));
    const selected = explicitId ? candidates.find(c => c.affordanceId === explicitId || c.object.objectId === explicitId) : undefined;
    const choice = selected ?? candidates[0];
    return choice ? {object:choice.object,affordanceId:choice.affordanceId,distanceMeters:choice.distanceMeters} : null;
  }
  update(point: WorldPoint, context: InteractionContext, nowMs: number): void {
    if (![point.x,point.y,point.z,nowMs].every(Number.isFinite)) throw new Error('Invalid proximity sample');
    const changedRegistry = this.lastRegistryRevision !== this.registry.getRevision();
    const changedContext = this.lastContext !== context;
    if (!changedContext && !changedRegistry && nowMs-this.lastSample < this.sampleIntervalMs) return;
    this.lastSample = nowMs; this.lastRegistryRevision = this.registry.getRevision(); this.lastContext = context;
    this.lastPoint = Object.freeze({x:point.x,y:point.y,z:point.z});
    const prior = this.nearby;
    const next = new Map<string, number>();
    if (context === 'WORLD') for (const object of this.registry.listByCapability('PROXIMITY_DISCOVERABLE')) {
      if (!eligible(this.registry,object)) continue;
      const meters = distance(point,this.registry.anchorOf(object.objectId)!);
      const profile = object.interactionProfile;
      const limit = prior.has(object.objectId) ? profile.radiusMeters+profile.exitBufferMeters : profile.radiusMeters;
      if (meters <= limit) next.set(object.objectId,meters);
    }
    const previousTarget = this.target;
    this.nearby = next;
    for (const [id, meters] of prior) if (!next.has(id)) this.emit('PROXIMITY_EXIT',id,meters);
    for (const [id, meters] of next) if (!prior.has(id)) this.emit('PROXIMITY_ENTER',id,meters);
    this.target = this.resolveTarget()?.affordanceId ?? null;
    if (previousTarget !== this.target || [...prior.keys()].some(id => !next.has(id))
      || [...next.keys()].some(id => !prior.has(id))) this.notify();
  }
  /** Explicit reset on unmount/scene transition; stale objects cannot survive. */
  clear(): void {
    for (const [id,meters] of this.nearby) this.emit('PROXIMITY_EXIT',id,meters);
    this.nearby.clear(); this.target = null; this.lastSample = Number.NEGATIVE_INFINITY;
    this.lastRegistryRevision = -1; this.lastPoint = null; this.notify();
  }
}
