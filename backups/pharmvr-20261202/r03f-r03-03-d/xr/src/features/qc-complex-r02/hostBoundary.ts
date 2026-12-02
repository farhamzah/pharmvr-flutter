import {useQCComplexStore} from './store';
import {DOORS, nearestQCAction, type DoorState} from './layout';
import {isPresentationPaused} from '../player-resume-r01/presentationPause';

let admission: {token: object; live: () => boolean} | undefined;
/** The canonical host supplies an existing admitted session; this leaf never grants access. */
export function bindQCAdmission(live: () => boolean) {
  const token = {};
  admission = {token, live};
  return () => { if (admission?.token === token) admission = undefined; };
}
export function qcAdmissionLive() { return admission?.live() === true; }
export function qcInteractionAllowed() {
  return qcAdmissionLive() && !isPresentationPaused() && !document.hidden;
}
let source: DoorState | undefined, ready: DoorState | undefined, cache: DoorState = {};
export function effectiveDoors(): DoorState {
  const state = useQCComplexStore.getState();
  if (state.doors !== source || state.doorReady !== ready) {
    source = state.doors; ready = state.doorReady;
    cache = Object.fromEntries(DOORS.map(door => [door.id, state.doors[door.id] && state.doorReady[door.id]]));
  }
  return cache;
}
export function nearbyAction() {
  const state = useQCComplexStore.getState();
  if (!qcInteractionAllowed() || state.paused) return;
  if (state.panel) { state.openPanel(null); return; }
  const target = nearestQCAction(state.position, state.room);
  if (target?.type === 'station') state.openPanel(target.room);
  else if (target?.type === 'door') state.toggleDoor(target.id);
}
