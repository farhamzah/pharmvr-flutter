import type {SceneData} from '../../../stores/useSceneStore';
import type {LobbyReadiness} from '../lobbyAccess';
import {factoryDestinations} from './factoryLayout';

export function factoryPretestModule(scene: SceneData, readiness?: LobbyReadiness): string | null {
  const slug = scene.canonical_slug || scene.slug;
  if (!readiness || scene.is_locked !== false || !Object.prototype.hasOwnProperty.call(factoryDestinations, slug)) return null;
  const needsPretest = readiness.scene_slug === slug && readiness.module_slug === slug
    && readiness.is_unlocked === true && readiness.scene_unlocked === true
    && readiness.next_action === 'take_pretest' && readiness.pretest_completed === false
    && readiness.locked_reason === 'pretest_required'
    && Array.isArray(readiness.blocking_reasons) && readiness.blocking_reasons.length === 1
    && readiness.blocking_reasons[0] === 'pretest_required'
    && readiness.can_launch_vr === false && readiness.eligible_to_launch === false
    && readiness.vr_completed === false && (readiness.vr_status === 'not_started' || readiness.vr_status === 'failed');
  return needsPretest ? slug : null;
}

export function factoryPretestUrl(mainAppBaseUrl: string, moduleSlug: string): string | null {
  if (!Object.prototype.hasOwnProperty.call(factoryDestinations, moduleSlug)) return null;
  return new URL('/#/assessments/' + encodeURIComponent(moduleSlug) + '/pre', mainAppBaseUrl).href;
}
