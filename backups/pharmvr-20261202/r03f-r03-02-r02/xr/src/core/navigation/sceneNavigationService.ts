import { SCENE_ROUTES, SceneRouteConfig } from '../../data/sceneRoutes';
import { resolveSceneSlug } from '../../data/sceneSlug';

type PharmVRUserRole = 'student' | 'lecturer' | 'admin' | 'superadmin';

class SceneNavigationService {
  getSceneRoute(sceneId: string): SceneRouteConfig | undefined {
    const canonicalSceneId = resolveSceneSlug(sceneId) ?? sceneId;
    const route = SCENE_ROUTES[canonicalSceneId];

    if (!route) {
      console.warn(`[SceneNavigation] Scene route not found: ${sceneId}`);
    }

    return route;
  }

  getRouteByPath(path: string): SceneRouteConfig | undefined {
    const normalizedPath = path.replace(/\/$/, '');
    const sceneMatch = normalizedPath.match(/^\/scene\/(.+)$/);
    const canonicalPath = sceneMatch
      ? `/scene/${resolveSceneSlug(sceneMatch[1]) ?? sceneMatch[1]}`
      : normalizedPath;

    return Object.values(SCENE_ROUTES).find((route) => {
      return route.route.replace(/\/$/, '') === canonicalPath;
    });
  }

  getNextScene(sceneId: string): SceneRouteConfig | undefined {
    const currentScene = this.getSceneRoute(sceneId);
    if (!currentScene?.nextSceneId) return undefined;

    return this.getSceneRoute(currentScene.nextSceneId);
  }

  getPreviousScene(sceneId: string): SceneRouteConfig | undefined {
    const currentScene = this.getSceneRoute(sceneId);
    if (!currentScene?.previousSceneId) return undefined;

    return this.getSceneRoute(currentScene.previousSceneId);
  }

  getProductionPath(): SceneRouteConfig[] {
    return Object.values(SCENE_ROUTES)
      .filter((route) => route.type === 'production')
      .sort((a, b) => a.order - b.order);
  }

  getSupportModules(): SceneRouteConfig[] {
    return Object.values(SCENE_ROUTES)
      .filter((route) => route.type === 'support')
      .sort((a, b) => a.order - b.order);
  }

  canNavigateToScene(sceneId: string, userRole: PharmVRUserRole = 'student'): boolean {
    const scene = this.getSceneRoute(sceneId);

    if (!scene) return false;

    if (scene.requiredRole && scene.requiredRole.length > 0) {
      if (!scene.requiredRole.includes(userRole)) {
        return false;
      }
    }

    return this.isSceneUnlocked(sceneId);
  }

  isSceneUnlocked(sceneId: string): boolean {
    const scene = this.getSceneRoute(sceneId);

    if (!scene) return false;

    if (import.meta.env.DEV === true) {
      return scene.devUnlocked;
    }

    // TODO Production:
    // Laravel Backend harus menjadi sumber kebenaran untuk:
    // - role
    // - progress
    // - pretest/posttest
    // - unlock scene
    // - certificate
    return scene.defaultUnlocked;
  }
}

export const sceneNavigationService = new SceneNavigationService();
