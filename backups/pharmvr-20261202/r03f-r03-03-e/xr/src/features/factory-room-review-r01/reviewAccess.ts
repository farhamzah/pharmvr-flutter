import {runtimeConfig} from '../../core/config/runtime';
import {readWebxrAccess,readWebxrSubject} from '../../core/auth/webxrAccess';
import {apiClient} from '../../services/api/apiClient';
import type {DoorDecision} from '../../components/lobby/factory/FactoryHud';
import type {LobbyPose} from '../../components/lobby/factory/factoryLayout';
import {emailFingerprint,ownerReviewDecision} from '../gowning-review-r01/ownerReviewPolicy';

export type OfficeReviewRoom='ppic'|'purchasing'|'engineering';
type NavigableReviewRoom=OfficeReviewRoom|'warehouse'|'secondary_packing'|'rnd';
export type FactoryReviewRoom=NavigableReviewRoom|'qc'|'qa';
export type QualityRoomPreview={mode:'scenario'|'free';live:()=>boolean;onReturn:()=>void};
export const OWNER_DRAFT_MODE='owner-draft' as const;
export const REVIEW_RECHECK_MS=15000;
export const REVIEW_CHECK_DEADLINE_MS=8000;
/** Same bounded, cancellable read pattern as the existing Owner Weighing review. */
export function boundedOwnerReview<T>(run:(signal:AbortSignal)=>Promise<T>){
  const controller=new AbortController();let rejectCheck:(reason:Error)=>void=()=>{};let deadline:number|undefined;
  const pending=new Promise<T>((resolve,reject)=>{rejectCheck=reject;deadline=window.setTimeout(()=>{controller.abort();reject(new Error('Owner review check timed out.'));},REVIEW_CHECK_DEADLINE_MS);Promise.resolve().then(()=>run(controller.signal)).then(resolve,reject);});
  return {result:pending.finally(()=>window.clearTimeout(deadline)),cancel:()=>{window.clearTimeout(deadline);controller.abort();rejectCheck(new Error('Owner review check cancelled.'));}};
}
export function isFactoryReviewRoom(value:unknown):value is NavigableReviewRoom {
  return value==='ppic'||value==='purchasing'||value==='engineering'||value==='warehouse'||value==='secondary_packing'||value==='rnd';
}
/** Presentation room ID only; the canonical official warehouse scene stays unchanged. */
export function factoryReviewRoomForScene(value:unknown):FactoryReviewRoom|undefined {
  return value==='raw_material_warehouse'?'warehouse':value!=='rnd'&&isFactoryReviewRoom(value)?value:undefined;
}
export function readFactoryReviewPose(value:unknown):LobbyPose|undefined {
  if(!value||typeof value!=='object')return;
  const p=value as Partial<LobbyPose>;
  if(![p.x,p.z,p.yaw,p.pitch].every(n=>typeof n==='number'&&Number.isFinite(n)))return;
  return {x:p.x!,z:p.z!,yaw:p.yaw!,pitch:Math.max(-1.25,Math.min(1.25,p.pitch!))};
}
const locked=(reason:string):DoorDecision=>({state:'locked',reason});

/** Fresh existing entitlement check; this does not grant official session authority. */
export async function inspectFactoryReviewActor(live:()=>boolean,signal?:AbortSignal):Promise<'owner'|'official'|'denied'> {
  if(runtimeConfig.profile!=='AUTHENTICATED_STAGING'||!live())return 'denied';
  const me=await apiClient.request('/auth/me',{method:'GET',cache:'no-store',signal});
  if(!live())return 'denied';
  const user=readWebxrSubject(me);
  if(!user)return 'denied';
  const access=await apiClient.request('/auth/access',{method:'GET',cache:'no-store',signal});
  if(!live()||readWebxrAccess(user,access).kind!=='official')return 'denied';
  const fingerprint=await emailFingerprint(user.email);
  if(!live())return 'denied';
  return ownerReviewDecision(runtimeConfig.profile,location.origin,me,access,fingerprint)?'owner':'official';
}

/** Dedicated presentation permission; canonical registry/readiness never grants this draft. */
export async function checkFactoryRoomReview(room:FactoryReviewRoom,mode:unknown,live:()=>boolean,signal?:AbortSignal):Promise<DoorDecision> {
  if((!isFactoryReviewRoom(room)&&room!=='qc'&&room!=='qa')||mode!==OWNER_DRAFT_MODE)
    return locked('Mode review belum diizinkan. Kembali ke Factory Lobby.');
  if(await inspectFactoryReviewActor(live,signal)!=='owner'||!live())
    return locked('Review ruang ini memerlukan izin Owner staging yang masih aktif.');
  return {state:'ready',reason:'Review Owner — DRAF / DATA DEMO — belum tersedia untuk pelatihan resmi.'};
}
