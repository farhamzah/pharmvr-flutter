/** Exact, dev-server-only route. No flag, token or query string may enable this in production. */
export const LIVE_WEBGL_QA_PATH = '/qa/live-webgl-hygiene.html';
export const TABLETTING_WEBGL_QA_PATH = '/qa/live-webgl-tabletting.html';
export const LOBBY_WEBGL_QA_PATH = '/qa/live-webgl-lobby.html';
const ARRIVAL_LOBBY_QA_PATH = '/qa/lobby-redesign.html';
let active = false;
let activeSceneSlug: 'hygiene' | 'tabletting' | 'lobby' = 'hygiene';

export function activateLiveWebglQa(): void {
  if (!import.meta.env.DEV || typeof window === 'undefined'
    || ![LIVE_WEBGL_QA_PATH, TABLETTING_WEBGL_QA_PATH, LOBBY_WEBGL_QA_PATH, ARRIVAL_LOBBY_QA_PATH].includes(window.location.pathname))
    throw new Error('Live WebGL QA entry is dev-only');
  activeSceneSlug = [LOBBY_WEBGL_QA_PATH, ARRIVAL_LOBBY_QA_PATH].includes(window.location.pathname) ? 'lobby'
    : window.location.pathname === TABLETTING_WEBGL_QA_PATH ? 'tabletting' : 'hygiene';
  active = true;
}

export function isLiveWebglQa(): boolean {
  // Activation survives client-side navigation until this isolated page is closed.
  return import.meta.env.DEV && active;
}

export const QA_SESSION_STATE = Object.freeze({
  sessionId: null, get sceneSlug() { return activeSceneSlug; }, startedAt: null,
  mode: 'LIVE_WEBGL_QA_FIXTURE', syncStatus: 'disabled',
  totalScore: 0, mistakes: 0, completedSteps: Object.freeze([] as string[]),
  official: false,
});
