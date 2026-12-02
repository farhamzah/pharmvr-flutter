import { sessionManager } from './SessionManager';
import { recordSceneSteps } from './sceneEvidence';

/** Local action provenance, never a score or completion authority. */
export function createSceneActivityRun(scene: string) {
  let sessionId: string | number | null = null;
  let generation = 0;
  const actions = new Set<string>();
  const sync = () => {
    const current = sessionManager.getCurrentSession();
    const id = current.sceneSlug === scene ? current.sessionId : null;
    if (id !== sessionId) {
      sessionId = id;
      generation++;
      actions.clear();
    }
    return id !== null;
  };
  return {
    reset() { generation++; actions.clear(); },
    has(action: string) { return sync() && actions.has(action); },
    mark(action: string, prerequisites: readonly string[] = [], steps: readonly string[] = []) {
      if (!sync() || !prerequisites.every(item => actions.has(item))) return false;
      if (!actions.has(action)) {
        actions.add(action);
        recordSceneSteps(scene, steps);
      }
      return true;
    },
    capture() { return sync() ? { sessionId, generation } : null; },
    isCurrent(token: { sessionId: string | number | null; generation: number } | null) {
      return sync() && token !== null && token.sessionId === sessionId && token.generation === generation;
    },
  };
}
