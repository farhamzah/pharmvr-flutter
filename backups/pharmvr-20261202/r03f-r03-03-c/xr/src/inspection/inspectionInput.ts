import type { InputDevice, InputIntent } from '../interaction/contracts';
import { desktopAdapter, mobileAdapter, discreteIntent } from '../interaction/deviceAdapters';

const finite = (value: number) => Number.isFinite(value) ? value : 0;
/** Screen deltas become semantic LOOK in INSPECTION; no WORLD camera write. */
export const inspectionRotateIntent = (device: 'desktop' | 'mobile', dx: number, dy: number): InputIntent =>
  device === 'desktop' ? desktopAdapter.look(finite(dx),finite(dy)) : mobileAdapter.look(finite(dx),finite(dy));
/** Positive delta zooms out. Wheel and pinch use the same local ZOOM contract. */
export const inspectionZoomIntent = (device: InputDevice, delta: number): InputIntent =>
  Object.freeze({action:'ZOOM' as const,device,phase:'change' as const,
    vector:Object.freeze({x:0,y:finite(delta)})});
export const inspectionResetIntent = (device: InputDevice): InputIntent => discreteIntent('RESET_VIEW',device);
export const inspectionExitIntent = (device: InputDevice): InputIntent => discreteIntent('EXIT_INSPECTION',device);
