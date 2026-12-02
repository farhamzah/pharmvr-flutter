import { apiClient } from '../../services/api/apiClient';

let plannedScene: { batch: string; scene: string; account: string }|undefined;

export function linkNextTabletScene(batch: string, scene: string) {
  plannedScene = { batch, scene, account: apiClient.getAccountContext() };
}

export function intendedTabletBatch(scene: string) {
  if (plannedScene?.scene === scene && plannedScene.account === apiClient.getAccountContext() && apiClient.getToken()) {
    return plannedScene.batch;
  }
}

export function clearTabletSceneIntent(scene: string, batch: string) {
  if (plannedScene?.scene === scene && plannedScene.batch === batch) plannedScene = undefined;
}
