/**
 * PharmVR Tracking Service
 * 
 * Provides a unified trackEvent() function used across all scenes.
 * - When online: logs to console (placeholder for API call)
 * - When offline: queues to localStorage via offlineQueue
 * - Always includes UUID, timestamp, deviceType, and syncStatus
 * 
 * NOTE: In production, online events should POST to Laravel Backend.
 *       For now, all events are console.log'd and optionally queued.
 */

import type { TrackingEvent, TrackingEventType, DeviceType } from '../../types/pharmvr.types';
import { enqueueEvent } from '../offline/offlineQueue';
import { getDeviceType } from '../../webxr/DeviceModeManager';
import { isLiveWebglQa } from '../../qa/liveWebglQaMode';

/**
 * Generate a simple UUID v4
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Get current user ID from localStorage (or null if not logged in)
 */
function getCurrentUserId(): number | null {
  try {
    const stored = localStorage.getItem('pharmvr_user');
    if (!stored) return null;
    return JSON.parse(stored)?.id ?? null;
  } catch {
    return null;
  }
}

/**
 * Track a learning/interaction event.
 * 
 * @param eventType - One of the standard TrackingEventType values
 * @param sceneId - The scene slug where the event occurred
 * @param payload - Optional additional data
 * 
 * @example
 *   trackEvent('SCENE_STARTED', 'lobby');
 *   trackEvent('HOTSPOT_OPENED', 'warehouse', { hotspotId: 'pressure-gauge-01' });
 */
export function trackEvent(
  eventType: TrackingEventType,
  sceneId: string,
  payload?: Record<string, unknown>,
): void {
  if (isLiveWebglQa()) return;
  const event: TrackingEvent = {
    uuid: generateUUID(),
    userId: getCurrentUserId(),
    sessionId: null, // Will be set by SessionManager if active
    sceneId,
    eventType,
    timestamp: new Date().toISOString(),
    deviceType: getDeviceType(),
    syncStatus: 'pending_sync',
    payload,
  };

  // Always log to console for development visibility
  console.log(
    `%c[TrackingService] ${eventType}%c scene=${sceneId}`,
    'color: #38bdf8; font-weight: bold',
    'color: #94a3b8',
    payload || '',
  );

  if (navigator.onLine) {
    // PLACEHOLDER: In production, POST to Laravel Backend
    // apiClient.request('/vr/webxr/events', {
    //   method: 'POST',
    //   body: JSON.stringify(event),
    // }).catch(() => enqueueEvent(event));

    // For now, mark as synced (placeholder)
    event.syncStatus = 'synced';
  } else {
    // Offline: queue for later sync
    enqueueEvent(event);
  }
}

/**
 * Convenience wrappers for common event types
 */
export const TrackingEvents = {
  sceneStarted: (sceneId: string) => trackEvent('SCENE_STARTED', sceneId),
  sceneCompleted: (sceneId: string, score?: number) =>
    trackEvent('SCENE_COMPLETED', sceneId, score != null ? { score } : undefined),
  hotspotOpened: (sceneId: string, hotspotId: string) =>
    trackEvent('HOTSPOT_OPENED', sceneId, { hotspotId }),
  hotspotCompleted: (sceneId: string, hotspotId: string) =>
    trackEvent('HOTSPOT_COMPLETED', sceneId, { hotspotId }),
  taskStarted: (sceneId: string, taskId: string) =>
    trackEvent('TASK_STARTED', sceneId, { taskId }),
  taskCompleted: (sceneId: string, taskId: string, score?: number) =>
    trackEvent('TASK_COMPLETED', sceneId, { taskId, score }),
  teleportUsed: (sceneId: string, target: string) =>
    trackEvent('TELEPORT_USED', sceneId, { target }),
  hintUsed: (sceneId: string, hintId: string) =>
    trackEvent('HINT_USED', sceneId, { hintId }),
  criticalMistake: (sceneId: string, detail: string) =>
    trackEvent('CRITICAL_MISTAKE', sceneId, { detail }),
} as const;
