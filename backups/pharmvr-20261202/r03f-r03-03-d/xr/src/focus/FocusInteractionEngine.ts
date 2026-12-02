import type { InteractionEngine } from '../interaction/InteractionEngine';
import type { ProximityTracker } from '../smartObjects/ProximityTracker';
import type { SmartObjectRegistry } from '../smartObjects/SmartObjectRegistry';

/** Local focus ownership only. No camera movement, procedure action or evidence transport. */
export class FocusInteractionEngine {
  private objectId: string | null = null;
  private token: number | null = null;
  private revision = 0;
  private listeners = new Set<() => void>();
  constructor(readonly registry: SmartObjectRegistry, readonly proximity: ProximityTracker,
    readonly interaction: InteractionEngine) {
    if (registry.sceneSlug !== interaction.identity.sceneSlug || proximity.registry !== registry)
      throw new Error('Focus scene mismatch');
  }
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  getRevision = () => this.revision;
  get focusedObjectId() { return this.objectId; }
  private changed() { this.revision++; this.listeners.forEach(listener => listener()); }
  syncContext(): void {
    // INSPECTION may temporarily own input above FOCUS; keep this token until its frame is removed.
    if (this.objectId && !this.interaction.contexts.snapshot.some(frame => frame.token === this.token && frame.context === 'FOCUS')) {
      this.objectId = null; this.token = null; this.changed();
    }
  }
  canEnter(id: string): boolean {
    const object = this.registry.lookupById(id);
    return this.interaction.contexts.current === 'WORLD' && this.proximity.isNearby(id)
      && Boolean(this.registry.stateOf(id)?.available)
      && Boolean(object?.capabilities.includes('FOCUSABLE'));
  }
  enter(id: string): boolean {
    if (!this.canEnter(id)) return false;
    const token = this.interaction.contexts.enter('FOCUS');
    this.objectId = id;
    this.token = token;
    this.changed();
    return true;
  }
  exit(): boolean {
    if (this.token === null || this.interaction.contexts.current !== 'FOCUS') return false;
    return this.interaction.contexts.exit(this.token);
  }
  dispose(): void {
    this.exit(); this.objectId = null; this.token = null; this.listeners.clear();
  }
}
