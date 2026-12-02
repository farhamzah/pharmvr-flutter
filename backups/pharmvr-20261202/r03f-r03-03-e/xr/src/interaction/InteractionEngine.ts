import type { InputAction, InputIntent, InteractionAffordance, InteractionEvent, InteractionState } from './contracts';
import { InteractionContextStack } from './contextStack';

export interface LegacyInteractionBinding {
  readonly read: () => InteractionAffordance;
  readonly invoke: () => void | Promise<void>;
}
export interface InteractionResult {
  readonly accepted: boolean;
  readonly reason?: 'unavailable' | 'busy' | 'phase' | 'handler-error';
  readonly event?: InteractionEvent;
}
export function affordanceAllowed(a: InteractionAffordance, context: string): boolean {
  return a.context === context && a.availability === 'available' && a.state !== 'disabled'
    && (a.maxDistance === undefined || (Number.isFinite(a.distance) && a.distance! >= 0
      && Number.isFinite(a.maxDistance) && a.maxDistance >= 0 && a.distance! <= a.maxDistance));
}

/** Local interaction coordinator. It imports no API, telemetry, or evidence service. */
export class InteractionEngine {
  readonly contexts = new InteractionContextStack(() => { this.selected = null; this.changed(); });
  private bindings = new Map<string, LegacyInteractionBinding>();
  private states = new Map<string, { actionId: string; state: InteractionState }>();
  private busy = new Set<string>();
  private selected: string | null = null;
  private revision = 0;
  private sequence = 0;
  private listeners = new Set<() => void>();
  private generation = 0;
  constructor(readonly identity: {
    sceneSlug: string;
    sessionId: () => string | number | null;
    runtimeIdentityRef: string | null;
  }, private readonly clock: () => number = () => performance.now(),
     private readonly newId: () => string = () => crypto.randomUUID()) {}

  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  getRevision = () => this.revision;
  get selectedAffordanceId(): string | null { return this.selected; }
  changed = () => { this.revision++; this.listeners.forEach(listener => listener()); };
  register(id: string, binding: LegacyInteractionBinding): () => void {
    if (this.bindings.has(id)) throw new Error(`Duplicate interaction registration: ${id}`);
    if (binding.read().id !== id) throw new Error('Affordance identity mismatch');
    this.bindings.set(id, binding);
    this.changed();
    return () => {
      if (this.bindings.get(id) !== binding) return;
      this.bindings.delete(id); this.states.delete(id);
      if (this.selected === id) this.selected = null;
      this.changed();
    };
  }
  /** No context has permission to write a world camera except WORLD. */
  worldVector(input: InputIntent): Readonly<{ x: number; y: number }> {
    return this.contexts.current === 'WORLD' && (input.action === 'MOVE' || input.action === 'LOOK')
      ? input.vector ?? { x: 0, y: 0 } : { x: 0, y: 0 };
  }
  affordances(): readonly InteractionAffordance[] {
    return [...this.bindings.entries()].map(([id, binding]) => {
      const a = binding.read();
      const display = this.states.get(id);
      return { ...a, state: a.availability === 'disabled' ? 'disabled' as const
        : display?.actionId === a.actionId ? display.state : a.state };
    }).filter(a => a.context === this.contexts.current)
      .sort((a, b) => b.priority - a.priority
        || (a.distance ?? Number.POSITIVE_INFINITY) - (b.distance ?? Number.POSITIVE_INFINITY)
        || a.objectId.localeCompare(b.objectId) || a.actionId.localeCompare(b.actionId)
        || a.id.localeCompare(b.id));
  }
  currentAffordance(action?: InputAction): InteractionAffordance | undefined {
    const list = this.affordances().filter(a => !action || a.action === action);
    return list.find(a => a.id === this.selected && affordanceAllowed(a, this.contexts.current))
      ?? list.find(a => affordanceAllowed(a, this.contexts.current)) ?? list[0];
  }
  select(id: string | null): void {
    if (id && !this.bindings.has(id)) return;
    if (this.selected && this.selected !== id && this.states.get(this.selected)?.state === 'focused') {
      this.states.delete(this.selected);
    }
    this.selected = id;
    if (id && !this.busy.has(id)) this.states.set(id, { actionId: this.bindings.get(id)!.read().actionId, state: 'focused' });
    this.changed();
  }
  clear(): void {
    this.generation++; this.bindings.clear(); this.states.clear(); this.selected = null;
    this.changed();
  }
  async dispatch(input: InputIntent): Promise<InteractionResult> {
    if (input.action === 'CANCEL' && input.phase === 'start') {
      if (!this.contexts.cancel()) { this.selected = null; this.states.clear(); this.changed(); }
      return { accepted: true };
    }
    if (input.phase !== 'start') return { accepted: false, reason: 'phase' };
    const a = input.targetId ? this.affordances().find(item => item.id === input.targetId)
      : this.currentAffordance(input.action);
    if (!a || a.action !== input.action || !affordanceAllowed(a, this.contexts.current)) {
      return { accepted: false, reason: 'unavailable' };
    }
    if (this.busy.has(a.id)) return { accepted: false, reason: 'busy' };
    const binding = this.bindings.get(a.id)!;
    const generation = this.generation;
    const context = this.contexts.current;
    // Capture association before invoking a handler which could navigate away.
    const sessionId = this.identity.sessionId();
    this.busy.add(a.id); this.states.set(a.id, { actionId: a.actionId, state: 'active' }); this.changed();
    try {
      await binding.invoke();
      const event: InteractionEvent = Object.freeze({
        event_id: this.newId(), session_id: sessionId, scene_slug: this.identity.sceneSlug,
        object_id: a.objectId, action_id: a.actionId, input_action: input.action, device: input.device,
        context, state_before: a.state, state_after: 'selected', sequence: ++this.sequence,
        client_monotonic_ms: this.clock(), runtime_identity_ref: this.identity.runtimeIdentityRef,
        provenance: 'untrusted-client',
      });
      if (generation === this.generation && this.bindings.get(a.id) === binding) this.states.set(a.id, { actionId: a.actionId, state: 'selected' });
      return { accepted: true, event };
    } catch {
      if (generation === this.generation && this.bindings.get(a.id) === binding) this.states.set(a.id, { actionId: a.actionId, state: 'attention' });
      return { accepted: false, reason: 'handler-error' };
    } finally {
      this.busy.delete(a.id); this.changed();
    }
  }
}
