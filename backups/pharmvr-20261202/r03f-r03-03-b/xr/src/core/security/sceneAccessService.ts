/**
 * PharmVR Scene Access Service
 * 
 * Validates whether a user can enter a specific scene based on:
 * - User role (admin/superadmin can always access)
 * - Scene unlock status (based on previous scene completion)
 * - Passing score requirements
 * 
 * NOTE: Final validation must come from Laravel Backend.
 *       This is a CLIENT-SIDE placeholder for UX flow.
 *       The backend is the source of truth for security.
 */

import type { UserRole } from '../../types/pharmvr.types';
import { getCurrentRole } from '../auth/authStore';

export interface AccessCheckResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Check if the current user can access a scene.
 * 
 * Rules (placeholder):
 * 1. admin / superadmin → always allowed
 * 2. lecturer → always allowed (for monitoring)
 * 3. student → check scene unlock status
 * 
 * TODO: Replace localStorage checks with real API call:
 *   GET /api/v1/vr/scenes/{sceneId}/access
 *   Returns: { allowed: boolean, reason?: string }
 * 
 * @param sceneId - The scene slug to check access for
 * @param requiredPreviousSceneId - The scene that must be completed first (from SceneConfig)
 */
export function canAccessScene(
  sceneId: string,
  requiredPreviousSceneId: string | null = null,
): AccessCheckResult {
  const role: UserRole = getCurrentRole();

  // Admin and superadmin always have access
  if (role === 'admin' || role === 'superadmin') {
    return { allowed: true };
  }

  // Lecturers can access any scene for monitoring
  if (role === 'lecturer') {
    return { allowed: true };
  }

  // Students: check if prerequisite scene is completed
  if (requiredPreviousSceneId) {
    const completedScenes = getCompletedScenes();
    if (!completedScenes.includes(requiredPreviousSceneId)) {
      return {
        allowed: false,
        reason: `Selesaikan scene "${requiredPreviousSceneId}" terlebih dahulu.`,
      };
    }
  }

  // Default: allowed (no prerequisite or prerequisite met)
  return { allowed: true };
}

/**
 * Get list of completed scene IDs from localStorage.
 * 
 * TODO: Replace with API call to get actual progress from backend.
 */
function getCompletedScenes(): string[] {
  try {
    const raw = localStorage.getItem('pharmvr_completed_scenes');
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

/**
 * Mark a scene as completed (localStorage placeholder).
 * 
 * TODO: In production, this should be triggered by the backend
 *       after session finish, not by the client directly.
 */
export function markSceneCompleted(sceneId: string): void {
  const completed = getCompletedScenes();
  if (!completed.includes(sceneId)) {
    completed.push(sceneId);
    localStorage.setItem('pharmvr_completed_scenes', JSON.stringify(completed));
  }
}
