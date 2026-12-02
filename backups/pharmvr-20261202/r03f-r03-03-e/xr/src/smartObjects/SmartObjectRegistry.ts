import { captureSmartObject } from './contracts';
import type { SmartCapability, SmartObjectDescriptor, SmartObjectRuntimeState, WorldPoint } from './contracts';

/** Ephemeral scene-owned registry. No backend persistence and no evidence transport. */
export class SmartObjectRegistry {
  private entries = new Map<string, { descriptor: SmartObjectDescriptor; state: SmartObjectRuntimeState; anchor: WorldPoint }>();
  private generation = 0;
  private revision = 0;
  constructor(readonly sceneSlug: string) {
    if (!sceneSlug.trim()) throw new Error('Scene identity required');
  }
  getRevision = () => this.revision;
  private changed() { this.revision++; }
  register(raw: SmartObjectDescriptor): () => void {
    const descriptor = captureSmartObject(raw);
    if (descriptor.sceneSlug !== this.sceneSlug) throw new Error('Cross-scene Smart Object registration');
    if (this.entries.has(descriptor.objectId)) throw new Error(`Duplicate Smart Object: ${descriptor.objectId}`);
    const usedAffordances = new Set([...this.entries.values()].flatMap(item => item.descriptor.affordances.map(a => a.id)));
    if (descriptor.affordances.some(a => usedAffordances.has(a.id))) throw new Error('Duplicate scene affordance ID');
    const entry = { descriptor, state:Object.freeze({ domainState:descriptor.state,
      available:descriptor.state !== 'LOCKED' && descriptor.state !== 'UNAVAILABLE' }),
      anchor:descriptor.interactionProfile.anchor };
    this.entries.set(descriptor.objectId, entry); this.changed();
    const owner = this.generation;
    return () => { if (this.generation === owner && this.entries.get(descriptor.objectId) === entry) this.unregister(descriptor.objectId); };
  }
  unregister(id: string): boolean { const removed = this.entries.delete(id); if (removed) this.changed(); return removed; }
  lookupById(id: string): SmartObjectDescriptor | undefined { return this.entries.get(id)?.descriptor; }
  stateOf(id: string): SmartObjectRuntimeState | undefined { return this.entries.get(id)?.state; }
  anchorOf(id: string): WorldPoint | undefined { return this.entries.get(id)?.anchor; }
  setRuntimeState(id: string, domainState: SmartObjectRuntimeState['domainState'], available: boolean): void {
    const entry = this.entries.get(id); if (!entry) throw new Error('Unknown Smart Object');
    const next = Object.freeze({domainState, available:available && domainState !== 'LOCKED' && domainState !== 'UNAVAILABLE'});
    if (entry.state.domainState === next.domainState && entry.state.available === next.available) return;
    entry.state = next; this.changed();
  }
  setAnchor(id: string, point: WorldPoint): void {
    const entry = this.entries.get(id); if (!entry) throw new Error('Unknown Smart Object');
    if (![point.x,point.y,point.z].every(Number.isFinite)) throw new Error('Invalid anchor');
    if (entry.anchor.x === point.x && entry.anchor.y === point.y && entry.anchor.z === point.z) return;
    entry.anchor = Object.freeze({x:point.x,y:point.y,z:point.z}); this.changed();
  }
  list(): readonly SmartObjectDescriptor[] { return Object.freeze([...this.entries.values()]
    .map(item => item.descriptor).sort((a,b) => a.objectId.localeCompare(b.objectId))); }
  listByCapability(capability: SmartCapability): readonly SmartObjectDescriptor[] {
    return this.list().filter(item => item.capabilities.includes(capability));
  }
  listByTag(tag: string): readonly SmartObjectDescriptor[] { return this.list().filter(item => item.tags.includes(tag)); }
  listAvailableActions(id: string): readonly SmartObjectDescriptor['affordances'][number][] {
    const entry = this.entries.get(id); return entry?.state.available ? entry.descriptor.affordances : [];
  }
  clear(): void { this.generation++; if (this.entries.size) { this.entries.clear(); this.changed(); } }
}
