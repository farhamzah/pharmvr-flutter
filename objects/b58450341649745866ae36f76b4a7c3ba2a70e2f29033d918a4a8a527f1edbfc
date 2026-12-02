/**
 * PharmVR Offline Queue Service
 * 
 * Stores tracking events in localStorage when the device is offline.
 * Events are queued with SyncStatus and can be flushed when connectivity returns.
 * 
 * NOTE: Final sync endpoint must connect to Laravel Backend.
 *       For now, syncPendingEvents() is a placeholder that logs to console.
 */

import type { TrackingEvent } from '../../types/pharmvr.types';
import { APP_CONFIG } from '../config';

const QUEUE_KEY = APP_CONFIG.storageKeys.offlineQueue;

/**
 * Add an event to the offline queue in localStorage
 */
export function enqueueEvent(event: TrackingEvent): void {
  try {
    const queue = getPendingEvents();
    queue.push({ ...event, syncStatus: 'pending_sync' });

    // Trim queue if it exceeds maximum size (FIFO)
    if (queue.length > APP_CONFIG.maxOfflineQueueSize) {
      queue.splice(0, queue.length - APP_CONFIG.maxOfflineQueueSize);
    }

    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    console.warn('[OfflineQueue] Failed to enqueue event:', e);
  }
}

/**
 * Retrieve all pending (unsynced) events from localStorage
 */
export function getPendingEvents(): TrackingEvent[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as TrackingEvent[];
  } catch {
    return [];
  }
}

/**
 * Remove events that have been successfully synced
 */
export function removeSyncedEvents(syncedUuids: string[]): void {
  try {
    const queue = getPendingEvents();
    const remaining = queue.filter((e) => !syncedUuids.includes(e.uuid));
    localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
  } catch (e) {
    console.warn('[OfflineQueue] Failed to remove synced events:', e);
  }
}

/**
 * Clear the entire offline queue
 */
export function clearQueue(): void {
  localStorage.removeItem(QUEUE_KEY);
}

/**
 * Get the number of pending events
 */
export function getQueueSize(): number {
  return getPendingEvents().length;
}

/**
 * Attempt to sync all pending events to the Laravel Backend.
 * 
 * TODO: Replace console.log with actual API call to:
 *   POST /api/v1/vr/webxr/events/batch
 *   Body: { events: TrackingEvent[] }
 * 
 * The backend should return which UUIDs were successfully stored.
 */
export async function syncPendingEvents(): Promise<void> {
  const pending = getPendingEvents();
  if (pending.length === 0) return;

  console.log(`[OfflineQueue] Syncing ${pending.length} pending events...`);

  // PLACEHOLDER: In production, send to Laravel Backend
  // const response = await apiClient.request('/vr/webxr/events/batch', {
  //   method: 'POST',
  //   body: JSON.stringify({ events: pending }),
  // });
  // if (response?.success) {
  //   removeSyncedEvents(pending.map(e => e.uuid));
  // }

  // For now, just log and mark as synced
  pending.forEach((event) => {
    console.log(`  → [${event.eventType}] scene=${event.sceneId} ts=${event.timestamp}`);
  });

  // Mark all as synced (placeholder behavior)
  removeSyncedEvents(pending.map((e) => e.uuid));
  console.log('[OfflineQueue] All pending events cleared (placeholder sync).');
}
