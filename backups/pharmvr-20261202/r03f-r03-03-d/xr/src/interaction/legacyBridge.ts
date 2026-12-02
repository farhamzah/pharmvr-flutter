import type { InputDevice } from './contracts';
import { InteractionEngine } from './InteractionEngine';
import { activationIntent, desktopAdapter, mobileAdapter, xrAdapter } from './deviceAdapters';
import {isPresentationPaused} from '../features/player-resume-r01/presentationPause';

/** Existing PlayerController values, not final product tuning standards. */
export const LEGACY_MOVEMENT_DEFAULTS = Object.freeze({
  speed: 3.0, runMultiplier: 2.0, lookSensitivity: 0.0022, mobileSensitivity: 0.005,
  xrSpeed: 3.0, xrDeadzone: 0.15, wheelStep: 0.45,
  keyboardTurnSpeed: 1.65, keyboardPitchSpeed: 0.95,
  xrTurnMode: 'legacy-no-thumbstick-turn' as 'legacy-no-thumbstick-turn' | 'snap' | 'smooth',
  acceleration: null as number | null, deceleration: null as number | null,
});
export type MovementParameters = {
  readonly [K in keyof typeof LEGACY_MOVEMENT_DEFAULTS]: (typeof LEGACY_MOVEMENT_DEFAULTS)[K] extends number
    ? number : (typeof LEGACY_MOVEMENT_DEFAULTS)[K];
};
// One active canvas/scene. Tokens prevent stale unmount from removing a new scene binding.
let active: { token: object; engine: InteractionEngine; movement: MovementParameters } | null = null;
export function activateLegacyRuntime(engine: InteractionEngine, movement: MovementParameters = LEGACY_MOVEMENT_DEFAULTS) {
  if (active && active.engine !== engine) throw new Error('Another interaction runtime is active');
  const token = {};
  active = { token, engine, movement: Object.freeze({ ...movement }) };
  return () => { if (active?.token === token) active = null; };
}
export const getLegacyRuntime = () => active;
export const worldInputAllowed = () => !isPresentationPaused() && (!active || active.engine.contexts.current === 'WORLD');
/** Release pressed keys without deleting their registered names; WORLD can accept input again. */
export function clearLegacyMovementKeys(keys: Record<string, boolean>): void {
  for (const key of Object.keys(keys)) keys[key] = false;
}
export function legacyMove(device: InputDevice, keys: Readonly<Record<string, boolean>>,
  joystick: { x: number; y: number }, axes: readonly number[] = []) {
  const intent = device === 'xr' ? xrAdapter.movement(axes, active?.movement.xrDeadzone)
    : device === 'desktop' ? desktopAdapter.movement(keys) : mobileAdapter.movement(joystick.x, joystick.y);
  return active?.engine.worldVector(intent) ?? intent.vector!;
}
export function legacyLook(device: 'desktop' | 'mobile', x: number, y: number) {
  const intent = device === 'desktop' ? desktopAdapter.look(x, y) : mobileAdapter.look(x, y);
  return active?.engine.worldVector(intent) ?? intent.vector!;
}
export function dispatchLegacySelection(engine: InteractionEngine, id: string, device: InputDevice) {
  return engine.dispatch(activationIntent(device, id));
}
