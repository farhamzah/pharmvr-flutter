import { sessionManager } from './SessionManager';
import { isLiveWebglQa } from '../qa/liveWebglQaMode';

/** A caller may display official success/advance only on these backend facts. */
export function isVerifiedCompletion(result: any): boolean {
  return result?.success === true && result?.completion_verified === true;
}

/** Explicit activity hooks only. These slugs are evidence requests, not authority. */
export function recordSceneSteps(sceneSlug: string, steps: readonly string[]): void {
  if (isLiveWebglQa()) return;
  for (const step of steps) void sessionManager.trackSceneStepComplete(sceneSlug, step);
}

export function recordSceneDetail(sceneSlug: string, event: string, detail: Record<string, unknown>): void {
  if (isLiveWebglQa()) return;
  const current = sessionManager.getCurrentSession();
  if (current.sessionId && current.sceneSlug === sceneSlug) {
    sessionManager.trackEvent(event, { scene_slug: sceneSlug, ...detail });
  }
}

/** Equivalent named inspection controls in the current packing scene and legacy panel. */
export function packingInspectionId(hotspot: string): string | null {
  return ({ carton_identity: 'magazine_info', leaflet_identity: 'leaflet_info',
    batch_coding: 'coding_info', print_verification: 'vision_info', checkweigher: 'weigher_info',
    reject_control: 'reject_info' } as Record<string, string>)[hotspot] ?? null;
}

export function tablettingActivityEvidence(activity: string): string[] {
  const slug = ({ compression_parameters: 'machine_setup', press_started: 'compression',
    ipc: 'ipc_check', bmr: 'record_tabletting' } as Record<string, string>)[activity];
  return slug ? [slug] : [];
}

export function blisterSetupEvidence(pvcChecked: boolean, foilChecked: boolean): string[] {
  return pvcChecked && foilChecked ? ['film_foil_setup'] : [];
}

export function packingInspectionEvidence(visited: readonly string[]): string[] {
  const steps: string[] = [];
  if (visited.includes('coding_info') && visited.includes('vision_info')) steps.push('vision_check');
  if (visited.includes('weigher_info') && visited.includes('reject_info')) steps.push('checkweigher');
  return steps;
}
