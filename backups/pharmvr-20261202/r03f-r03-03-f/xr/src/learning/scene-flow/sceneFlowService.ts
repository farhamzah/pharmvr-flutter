/**
 * PharmVR Scene Flow Service
 * 
 * Controls the learning flow between scenes:
 * - Get scene configuration
 * - Check if a scene can be entered
 * - Mark scene as started/completed
 * - Track events automatically
 * 
 * NOTE: Final endpoints must connect to Laravel Backend.
 *       This is a client-side orchestrator.
 */

import { getSceneConfig } from '../../data/scenes';
import { canAccessScene, markSceneCompleted } from '../../core/security/sceneAccessService';
import { TrackingEvents } from '../../core/events/trackingService';
import type { SceneConfig } from '../../types/pharmvr.types';
import { isLiveWebglQa } from '../../qa/liveWebglQaMode';

/**
 * Get configuration for a scene
 */
export function getScene(sceneId: string): SceneConfig | undefined {
  return getSceneConfig(sceneId);
}

/**
 * Check if the current user can enter a scene.
 * Combines scene config prerequisites with access service.
 */
export function canEnterScene(sceneId: string): { allowed: boolean; reason?: string } {
  const config = getSceneConfig(sceneId);
  if (!config) {
    return { allowed: false, reason: `Scene "${sceneId}" tidak ditemukan dalam konfigurasi.` };
  }

  return canAccessScene(sceneId, config.requiredPreviousSceneId);
}

/**
 * Mark a scene as started and fire tracking event
 */
export function onSceneStarted(sceneId: string): void {
  if (isLiveWebglQa()) return;
  TrackingEvents.sceneStarted(sceneId);
}

/**
 * Mark a scene as completed, fire tracking event, and update local progress
 */
export function onSceneCompleted(sceneId: string, score?: number): void {
  if (isLiveWebglQa()) return;
  const config = getSceneConfig(sceneId);
  
  // Only mark as completed if score meets passing threshold
  if (config) {
    const actualScore = score ?? 100;
    if (actualScore >= config.passingScore) {
      markSceneCompleted(sceneId);
    }
  }

  TrackingEvents.sceneCompleted(sceneId, score);
}
