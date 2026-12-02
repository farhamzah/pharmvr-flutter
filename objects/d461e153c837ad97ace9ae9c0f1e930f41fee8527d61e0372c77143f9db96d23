import { useSyncExternalStore } from 'react';
import { Action, createState, Mode, Scenario, State, transition } from './model';
import { inReach, Point, STATIONS } from './navigation';

export const ACTION_STATION: Partial<Record<Action['type'], keyof typeof STATIONS>> = {
  inspect_clearance: 'clearance', remove_previous: 'clearance', confirm_clearance: 'clearance',
  primary_hatch: 'receiving', secondary_hatch: 'receiving', receive_blister: 'receiving',
  scan: 'materials', replace_material: 'materials', set_coding: 'hmi', challenge: 'hmi', repair_checkweigher: 'hmi',
  guard: 'hmi', start: 'hmi', stop: 'hmi', emergency: 'hmi', reset_emergency: 'hmi', ipc: 'ipc',
  collect_sample: 'hmi', place_sample: 'ipc', return_sample: 'reject',
  segregate: 'reject', reconcile: 'handover', investigate_difference: 'handover', case_pack: 'case',
  palletize: 'pallet', document: 'handover', handover: 'handover',
};
export function createSecondaryController(runId: string, mode: Mode = 'Training', scenario: Scenario = 'standard') {
  let state = createState(runId, mode, scenario);
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach(listener => listener());
  return {
    getState: () => state,
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    dispatch(action: Action, point?: Point) {
      const station = ACTION_STATION[action.type];
      if (point && station && !inReach(point, station)) {
        state = transition(state, { type: 'interaction_denied', attemptedAction: action.type, reason: `Dekati ${STATIONS[station].label} untuk menggunakan alat.` });
        notify(); return false;
      }
      state = transition(state, action); notify();
      return state.events[state.events.length - 1]?.accepted === true;
    },
  };
}
export type SecondaryController = ReturnType<typeof createSecondaryController>;
export function useSecondary(controller: SecondaryController): State {
  return useSyncExternalStore(controller.subscribe, controller.getState, controller.getState);
}
