import type { InteractionContext } from './contracts';

export interface ContextFrame { readonly token: number; readonly context: InteractionContext }
/** Only the top frame can own input. WORLD is a permanent root, never popped. */
export class InteractionContextStack {
  private frames: readonly ContextFrame[] = [Object.freeze({ token: 0, context: 'WORLD' })];
  private nextToken = 0;
  constructor(private readonly changed: () => void = () => {}) {}
  get current(): InteractionContext { return this.frames[this.frames.length - 1].context; }
  get snapshot(): readonly ContextFrame[] { return Object.freeze([...this.frames]); }
  enter(context: Exclude<InteractionContext, 'WORLD'>): number {
    if (this.frames.some(frame => frame.context === context)) throw new Error('Context already on stack');
    const token = ++this.nextToken;
    this.frames = [...this.frames, Object.freeze({ token, context })];
    this.changed();
    return token;
  }
  exit(token: number): boolean {
    if (this.frames.length === 1 || this.frames[this.frames.length - 1].token !== token) return false;
    this.frames = this.frames.slice(0, -1);
    this.changed();
    return true;
  }
  cancel(): boolean { return this.exit(this.frames[this.frames.length - 1].token); }
}
