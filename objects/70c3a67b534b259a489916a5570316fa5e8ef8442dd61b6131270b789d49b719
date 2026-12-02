/**
 * PharmVR Core Auth Store (Bridge)
 * 
 * Re-exports the existing useAuth store and adds role-aware helpers.
 * The original store at src/stores/useAuth.ts is NOT moved or modified.
 * 
 * Usage:
 *   import { useAuth, getCurrentRole, isAdmin } from '@/core/auth/authStore';
 */

import type { UserRole } from '../../types/pharmvr.types';

// Re-export the original store as-is
export { useAuth } from '../../stores/useAuth';
export type { User } from '../../stores/useAuth';

/**
 * Get the current user's role, normalized to PharmVR UserRole type.
 * Returns 'student' as default if no user is logged in.
 */
export function getCurrentRole(): UserRole {
  try {
    const stored = localStorage.getItem('pharmvr_user');
    if (!stored) return 'student';
    const user = JSON.parse(stored);
    const role = user?.role as string;
    if (['student', 'lecturer', 'admin', 'superadmin'].includes(role)) {
      return role as UserRole;
    }
    return 'student';
  } catch {
    return 'student';
  }
}

/**
 * Quick role checks for access control
 */
export function isAdmin(): boolean {
  const role = getCurrentRole();
  return role === 'admin' || role === 'superadmin';
}

export function isLecturer(): boolean {
  return getCurrentRole() === 'lecturer';
}

export function isStudent(): boolean {
  return getCurrentRole() === 'student';
}
