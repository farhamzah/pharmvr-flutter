import type { Procedure } from './scenePlans';
import type {LobbyInputMode} from '../../components/navigation/useLobbyInputMode';

export type Selection = { held: string | null; visited: readonly number[] };
export const emptySelection: Selection = { held: null, visited: [] };
export type ObjectOrigin = 'canvas' | 'keyboard';
export type DeviceInputMethod = 'pointer' | 'touch' | 'keyboard' | 'orientation_gaze' | 'xr_ray' | 'xr_gaze';
export type DeviceMode = 'desktop' | 'android_touch' | 'android_cardboard' | 'webxr_immersive';
export type Assistance = 'practice_guided' | 'none' | 'accessible_controls';
export type ActionContext<A extends Assistance = Assistance> = {
  device_mode: DeviceMode;
  input_method: DeviceInputMethod;
  assistance: A;
};
export type WorkbenchPick = (tool: string, point: number | undefined, method: DeviceInputMethod, intent?: 'hold') => void;

export function inputContext<A extends Assistance>(mode: LobbyInputMode, method: DeviceInputMethod, assistance: A): ActionContext<A> {
  let device_mode: DeviceMode = 'desktop';
  if (mode === 'headset-controller' || mode === 'headset-gaze') device_mode = 'webxr_immersive';
  else if (mode === 'cardboard-gaze') device_mode = 'android_cardboard';
  else if (mode === 'mobile') device_mode = 'android_touch';
  return {device_mode, input_method: method, assistance};
}

export type ObjectGesture = {
  route: ObjectOrigin;
  picked: string | null;
  destination: string;
  contact_points: readonly number[];
  interaction?: ActionContext & {scenario_revision: string};
};
type PickResult =
  | { kind: 'held' | 'contact'; state: Selection }
  | { kind: 'applied'; state: Selection; gesture: ObjectGesture }
  | { kind: 'retry'; state: Selection };

export function selectWorkbenchTarget(
  procedure: Procedure, selection: Selection, target: string, station: number | undefined, origin: ObjectOrigin,
  intent?: 'hold',
): PickResult {
  const [source, destination, , stations] = procedure;
  if (intent === 'hold' && target !== source) return {kind: 'retry', state: selection};
  if (source !== null && target === source) {
    return { kind: 'held', state: selection.held === source
      ? intent === 'hold' ? selection : emptySelection
      : { held: source, visited: [] } };
  }
  if (target !== destination || selection.held !== source) return { kind: 'retry', state: selection };
  const visited = selection.visited;
  if (stations !== undefined) {
    if (station === undefined || !Number.isInteger(station) || station < 1 || station > stations || visited.includes(station)) {
      return { kind: 'retry', state: selection };
    }
    const points = [...visited, station];
    if (points.length < stations) return { kind: 'contact', state: { held: source, visited: points } };
    return { kind: 'applied', state: emptySelection, gesture: { route: origin, picked: source, destination, contact_points: points } };
  }
  if (station !== undefined) return { kind: 'retry', state: selection };
  return { kind: 'applied', state: emptySelection, gesture: { route: origin, picked: source, destination, contact_points: [] } };
}
