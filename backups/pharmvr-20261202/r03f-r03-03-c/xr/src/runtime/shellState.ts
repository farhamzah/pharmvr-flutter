import type { ShellPresentation } from './contracts';

export interface ShellUiState {
  readonly taskOpen: boolean;
  readonly inspectorOpen: boolean;
}

export type ShellUiAction = 'toggle-task' | 'toggle-inspector' | 'close-inspector';

export function initialShellState(mode: ShellPresentation): ShellUiState {
  return { taskOpen: mode === 'desktop', inspectorOpen: false };
}

export function normalizeShellState(state: ShellUiState, mode: ShellPresentation, hasInspector: boolean): ShellUiState {
  if ((!hasInspector || mode === 'mobile' && state.taskOpen) && state.inspectorOpen) {
    return { ...state, inspectorOpen: false };
  }
  return state;
}

/** On mobile, task and inspector share one sheet slot and can never overlap. */
export function transitionShellState(
  state: ShellUiState, action: ShellUiAction, mode: ShellPresentation, hasInspector: boolean,
): ShellUiState {
  const mobile = mode === 'mobile';
  if (action === 'toggle-task') {
    const taskOpen = !state.taskOpen;
    return { taskOpen, inspectorOpen: mobile && taskOpen ? false : state.inspectorOpen };
  }
  if (action === 'close-inspector' || !hasInspector) {
    return { ...state, inspectorOpen: false };
  }
  const inspectorOpen = !state.inspectorOpen;
  return { inspectorOpen, taskOpen: mobile && inspectorOpen ? false : state.taskOpen };
}
