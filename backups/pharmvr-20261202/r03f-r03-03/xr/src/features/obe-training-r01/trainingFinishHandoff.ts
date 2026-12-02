import {sameSavedVrContext,technicalSavedContextMatches,type SavedVrContext} from '../obe-vr-context-r01/context';
import {apiClient, AuthService, WebxrSessionService} from '../../services/api/apiClient';
import {readWebxrAccess, readWebxrSubject,readTechnicalTrainingAccess} from '../../core/auth/webxrAccess';
import {runtimeConfig} from '../../core/config/runtime';
import {activeTrainingReadback, positiveId, trainingPosttestReady, trainingPosttestUrl, verifiedTrainingReadback, type TrainingCapture} from './trainingFinishContract';

type StartBinding = Readonly<{capture: TrainingCapture; identity: number; account: string; requestContext: string; vrContext?: SavedVrContext}>;
type Pending = {start: StartBinding; actor: string; attempted: boolean; finishFacts?: unknown};
export type TrainingFinishChoice = {kind: 'ready' | 'blocked'; sessionId: string; moduleSlug: string; reason: string};
let start: StartBinding | null = null, pending: Pending | null = null;
const accountCurrent = (b: StartBinding) => apiClient.getAuthDiagnostics().hasToken && b.identity === apiClient.getIdentityGeneration() && b.account === apiClient.getAccountContext();
function current(): Pending | null {
  if (pending && !accountCurrent(pending.start)) { pending = null; start = null; }
  return pending;
}
export function installTrainingStart(capture: TrainingCapture | null, requestContext: string, vrContext?: SavedVrContext): void {
  const same = capture && current()?.start.capture.sessionId === capture.sessionId && pending!.start.capture.ruleHash === capture.ruleHash;
  if (!same) pending = null;
  start = capture ? Object.freeze({capture, identity: apiClient.getIdentityGeneration(), account: apiClient.getAccountContext(), requestContext, vrContext}) : null;
}
export function beginTrainingFinish(actor: unknown, requestContext: string): boolean {
  const id = positiveId(actor);
  if (!id || !start || !accountCurrent(start) || start.requestContext !== requestContext) return false;
  pending = {start, actor: id, attempted: true}; return true;
}
export function rememberTrainingFinish(sessionId: unknown, facts: unknown): void {
  const p = current(); if (p && positiveId(sessionId) === p.start.capture.sessionId) p.finishFacts = facts;
}
export function hasTrainingFinishAttempt(actor?: string): boolean {
  const p = current(); return Boolean(p?.attempted && (!actor || p.actor === actor));
}
export function confirmTrainingFinishReadback(response: unknown, actor: string): boolean {
  const p = current(); return Boolean(p?.attempted && p.actor === actor && (!p.start.vrContext || sameSavedVrContext((response as {data?:unknown})?.data, p.start.capture, p.start.vrContext)) && verifiedTrainingReadback(response, p.start.capture, p.finishFacts));
}

/** Called only after the unchanged gate has freshly verified me/access. Never grants room/session authority. */
export async function inspectTrainingFinish(actor: string, authContext: string): Promise<TrainingFinishChoice | 'active' | null> {
  const p = current(); if (!p?.attempted || p.actor !== actor) return null;
  const valid = () => p === current() && accountCurrent(p.start) && apiClient.getAuthorizationContext() === authContext;
  if (!valid()) throw Error('Konteks penyelesaian berubah. Periksa akun kembali.');
  const detail = await WebxrSessionService.getSessionDetail(p.start.capture.sessionId);
  if (!valid()) throw Error('Hasil sesi berubah atau sudah kedaluwarsa.');
  if (p.start.vrContext && !sameSavedVrContext(detail?.data, p.start.capture, p.start.vrContext)) throw Error('Konteks tersimpan sesi berubah. Tidak ada penyandingan atau nilai baru yang diasumsikan.');
  if (activeTrainingReadback(detail, p.start.capture)) { p.attempted = false; return 'active'; }
  if (!verifiedTrainingReadback(detail, p.start.capture, p.finishFacts)) throw Error('Penyelesaian sesi belum terbaca terverifikasi.');
  const ready = await apiClient.request('/modules/' + encodeURIComponent(p.start.capture.moduleSlug) + '/readiness', {method: 'GET', cache: 'no-store'});
  if (!valid()) throw Error('Akses berubah saat memeriksa posttest.');
  const allowed = trainingPosttestReady(ready, p.start.capture);
  return {kind: allowed ? 'ready' : 'blocked', sessionId: p.start.capture.sessionId, moduleSlug: p.start.capture.moduleSlug,
    reason: allowed ? 'Penyelesaian sesi tersimpan. Posttest tersedia menurut server.' : 'Penyelesaian sesi tersimpan; posttest belum tersedia menurut server. Periksa kembali di Student.'};
}

/** Every explicit navigation rechecks fresh identity, access, owned saved facts and current readiness. */
export async function openTrainingPosttest(): Promise<boolean> {
  const p = current(); if (!p?.attempted) return false;
  const context = apiClient.getAuthorizationContext(), actor = readWebxrSubject(await AuthService.getMe());
  if (p !== current() || !actor || positiveId(actor.id) !== p.actor || apiClient.getAuthorizationContext() !== context) return false;
  const accessResponse=await AuthService.getAccess(),access=readWebxrAccess(actor,accessResponse),technical=readTechnicalTrainingAccess(actor,accessResponse);
  const technicalReady=technical&&p.start.vrContext&&technicalSavedContextMatches(technical,p.start.vrContext,p.start.capture.moduleId);
  if (p !== current() || (access.kind !== 'official'&&!technicalReady) || apiClient.getAuthorizationContext() !== context) return false;
  if(technicalReady&&!apiClient.setTechnicalTrainingAccess(context,technical))return false;
  const result = await inspectTrainingFinish(p.actor, context);
  if (!result || result === 'active' || result.kind !== 'ready' || p !== current() || apiClient.getAuthorizationContext() !== context) return false;
  const url = trainingPosttestUrl(runtimeConfig.mainAppBaseUrl, result.moduleSlug); if (!url) return false;
  window.location.assign(url); return true;
}
