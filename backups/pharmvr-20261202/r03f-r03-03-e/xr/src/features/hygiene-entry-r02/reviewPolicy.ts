import { readWebxrAccess } from '../../core/auth/webxrAccess';
import { lobbyAccessDecision, type LobbyReadiness } from '../../components/lobby/lobbyAccess';
import type { SceneData } from '../../stores/useSceneStore';

export const HYGIENE_ENTRY_REVIEW_PATH = '/review/hygiene-entry-r02';
export type HygieneEntryDecision = { state:'pretest'; reason:string; moduleSlug:'hygiene' } | { state:'ready'|'locked'; reason:string };

/** This authorizes presentation of a nonpersistent review, never START, score, or evidence. */
export function hygieneEntryDecision(source:string, scene:SceneData|undefined, r:LobbyReadiness|undefined):HygieneEntryDecision {
  if(source!=='backend'||!scene||(scene.canonical_slug||scene.slug)!=='hygiene'||scene.is_locked!==false
    ||!r||r.scene_slug!=='hygiene'||r.module_slug!=='hygiene'||r.scene_unlocked!==true||r.is_unlocked!==true
    ||!Array.isArray(r.blocking_reasons))return {state:'locked',reason:'Akses Hygiene belum dapat dipastikan. Periksa kembali melalui aplikasi utama.'};
  if(r.pretest_completed===false&&r.next_action==='take_pretest'&&r.locked_reason==='pretest_required'
    &&r.blocking_reasons.length===1&&r.blocking_reasons[0]==='pretest_required'
    &&r.vr_completed===false&&(r.vr_status==='not_started'||r.vr_status==='failed')
    &&typeof r.can_launch_vr==='boolean'&&r.can_launch_vr===r.eligible_to_launch
    &&(r.can_launch_vr===false||r.access_mode==='instructor')) {
    return {state:'pretest',moduleSlug:'hygiene',reason:'Selesaikan pretest Hygiene di aplikasi utama, lalu periksa pintu kembali.'};
  }
  if(r.pretest_completed===true&&lobbyAccessDecision(source,scene,r).action) {
    return {state:'ready',reason:'Pretest selesai dan akses Hygiene dikonfirmasi Laravel.'};
  }
  return {state:'locked',reason:'Laravel belum mengizinkan masuk Hygiene. Periksa prasyarat dan sesi melalui aplikasi utama.'};
}

type RecordData=Record<string,unknown>;
function record(value:unknown):RecordData|null{
  return value!==null&&typeof value==='object'&&!Array.isArray(value)?value as RecordData:null;
}
export function mayOpenHygieneEntryReview(profile:string,user:unknown,response:unknown,scene?:SceneData,readiness?:LobbyReadiness) {
  const subject=record(user);
  return profile==='AUTHENTICATED_STAGING'&&!!subject&&readWebxrAccess(subject,response).kind==='official'
    &&hygieneEntryDecision('backend',scene,readiness).state==='ready';
}

