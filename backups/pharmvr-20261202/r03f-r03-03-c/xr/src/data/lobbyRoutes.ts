
export const PREMIUM_LOBBY_PATH = '/lobby';
export const FACTORY_LOBBY_PATH = '/lobby/factory';

export const isPremiumLobbyPath = (path: string) => path === PREMIUM_LOBBY_PATH || path === '/scene/lobby';
export const isFactoryLobbyPath = (path: string) => path === FACTORY_LOBBY_PATH;
export const isLobbyAreaPath = (path: string) => isPremiumLobbyPath(path) || isFactoryLobbyPath(path);

// Both Lobby areas use the same verified account gate and neither starts a training session.
// Hygiene review keeps the account-gate partition and Canvas; its existing fresh
// AuthenticatedHygieneReview checks still gate every scene render and pretest.
export const lobbyGatePath = (path: string) => isLobbyAreaPath(path) || path === '/review/hygiene-entry-r02' ? PREMIUM_LOBBY_PATH : path;

