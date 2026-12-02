import type { InputAction, InputDevice, InputIntent } from './contracts';

const finite = (n: number) => Number.isFinite(n) ? n : 0;
const axis = (n: number) => Math.max(-1, Math.min(1, finite(n)));
export const discreteIntent = (action: InputAction, device: InputDevice, targetId?: string): InputIntent =>
  Object.freeze({ action, device, phase: 'start', targetId });
const vectorIntent = (action: 'MOVE' | 'LOOK', device: InputDevice, x: number, y: number): InputIntent =>
  Object.freeze({ action, device, phase: 'change', vector: Object.freeze({ x, y }) });

/** All physical bindings live here, never in the interaction engine. */
const keyboardBindings: Readonly<Record<string, InputAction>> = Object.freeze({
  KeyE: 'INTERACT', KeyG: 'GRAB', KeyF: 'FOCUS', KeyI: 'INSPECT',
  KeyJ: 'DOCUMENT', KeyM: 'MENU', KeyP: 'PAUSE', Escape: 'CANCEL',
});
export const desktopAdapter = {
  key(code: string, options: { repeat?: boolean; editing?: boolean } = {}): InputIntent | null {
    const action = keyboardBindings[code];
    return !action || options.repeat || options.editing ? null : discreteIntent(action, 'desktop');
  },
  movement(keys: Readonly<Record<string, boolean>>): InputIntent {
    const x = Number(Boolean(keys.d)) - Number(Boolean(keys.a));
    const y = Number(Boolean(keys.s)) - Number(Boolean(keys.w));
    const length = Math.hypot(x, y) || 1;
    return vectorIntent('MOVE', 'desktop', x / length, y / length);
  },
  look: (dx: number, dy: number) => vectorIntent('LOOK', 'desktop', finite(dx), finite(dy)),
  pointer: (targetId: string) => discreteIntent('INTERACT', 'desktop', targetId),
};
export const mobileAdapter = {
  movement: (x: number, forward: number) => vectorIntent('MOVE', 'mobile', axis(x), -axis(forward)),
  look: (dx: number, dy: number) => vectorIntent('LOOK', 'mobile', finite(dx), finite(dy)),
  contextual: (targetId: string) => discreteIntent('INTERACT', 'mobile', targetId),
  cancel: () => discreteIntent('CANCEL', 'mobile'),
};
export const xrAdapter = {
  /** Ray intersection supplies an explicit target; selecting empty space does nothing. */
  select: (targetId?: string) => targetId ? discreteIntent('INTERACT', 'xr', targetId) : null,
  movement(axes: readonly number[], deadzone = 0.15): InputIntent {
    const x = axis(axes[2] ?? 0), y = axis(axes[3] ?? 0);
    return vectorIntent('MOVE', 'xr', Math.abs(x) > deadzone ? x : 0, Math.abs(y) > deadzone ? y : 0);
  },
  /** Semantic hooks for host mappings, not a claim of universal controller button indices. */
  menu: () => discreteIntent('MENU', 'xr'),
  cancel: () => discreteIntent('CANCEL', 'xr'),
};
export const cardboardAdapter = {
  tap: (gazeTargetId?: string) => gazeTargetId ? discreteIntent('INTERACT', 'cardboard', gazeTargetId) : null,
  cancel: () => discreteIntent('CANCEL', 'cardboard'),
};
export function activationIntent(device: InputDevice, id: string): InputIntent {
  if (device === 'mobile') return mobileAdapter.contextual(id);
  if (device === 'xr') return xrAdapter.select(id)!;
  if (device === 'cardboard') return cardboardAdapter.tap(id)!;
  return desktopAdapter.pointer(id);
}
export function actionKeyHint(action: InputAction, device: InputDevice): string | undefined {
  if (device !== 'desktop') return undefined;
  const code = Object.entries(keyboardBindings).find(([, semantic]) => semantic === action)?.[0];
  return code?.replace('Key', '');
}
