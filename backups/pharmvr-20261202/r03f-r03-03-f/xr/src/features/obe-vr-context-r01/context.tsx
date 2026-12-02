import {technicalTrainingScopeValid,technicalSelectorMatches,type TechnicalTrainingScope} from '../../core/auth/webxrAccess';
import React, {useEffect, useSyncExternalStore, type ReactNode} from 'react';
import {useRoomUIAdapter} from '../../components/scene-ui/useRoomUIAdapter';
import {SceneScreenPresenter} from '../../components/scene-ui/SceneScreenPresenter';
import type {SceneUIModel} from '../../components/scene-ui/sceneUI';
import type {TrainingCapture} from '../obe-training-r01/trainingFinishContract';

export class VrContextError extends Error { readonly status = 422; }
type Row = Record<string, unknown>;
const row = (v: unknown): Row | null => v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Row : null;
const integer = (v: unknown, min = 1): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= min;
const hash = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const member = (v: unknown, values: readonly string[]): v is string => typeof v === 'string' && values.includes(v);
const stable = (v: unknown): string => JSON.stringify(v, (_, x) => row(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x);
export type VrSelector = Readonly<{cohort_id: number; course_id: number; expected_assignment_revision: number; expected_version_hash: string}>;
export function parseVrSelector(v: unknown): VrSelector | null {
  const r = row(v);
  if (!r || Object.keys(r).sort().join(',') !== 'cohort_id,course_id,expected_assignment_revision,expected_version_hash'
    || !integer(r.cohort_id) || !integer(r.course_id) || !integer(r.expected_assignment_revision, 0)
    || r.expected_assignment_revision > 999999999 || !hash(r.expected_version_hash)) return null;
  return Object.freeze({cohort_id: r.cohort_id, course_id: r.course_id, expected_assignment_revision: r.expected_assignment_revision, expected_version_hash: r.expected_version_hash});
}
export const sameVrSelector = (a: VrSelector | null, b: VrSelector | null) => stable(a) === stable(b);
export type OwnVrChoice = Readonly<{selector: VrSelector; label: string; detail: string; rpsVersionId: number}>;
export function readOwnVrChoices(response: unknown): readonly OwnVrChoice[] {
  const r = row(response), d = row(r?.data);
  if (r?.success !== true || row(r.meta)?.contract_version !== 'PHVR_OBE_RUNTIME_CONTEXT_2' || !d || !Array.isArray(d.contexts)) throw new VrContextError('Daftar kelas/RPS belum dapat diverifikasi.');
  const expectedSelection = d.contexts.length > 1 ? 'required' : d.contexts.length === 1 ? 'single' : d.data_purpose === 'technical_fixture' ? 'technical_fixture' : 'unbound';
  if (!member(d.data_purpose, ['technical_fixture', 'ordinary_learning']) || d.selection !== expectedSelection) throw new VrContextError('Tujuan atau pilihan konteks belum dapat diverifikasi.');
  const keys = new Set<string>();
  return d.contexts.map(value => {
    const c = row(value), cohort = row(c?.cohort), course = row(c?.course), version = row(c?.version);
    const selector = parseVrSelector({cohort_id: cohort?.id, course_id: course?.id, expected_assignment_revision: c?.assignment_revision, expected_version_hash: version?.document_hash});
    const pair = stable([cohort?.id, course?.id]);
    if (!selector || !text(cohort?.name) || !text(course?.title) || !text(course?.code) || !integer(version?.id) || !integer(version?.number)
      || !member(version?.state, ['working', 'active']) || c?.working_mode !== (version?.state === 'working')
      || (version?.state === 'working' ? version.approved_hash !== null : version?.approved_hash !== version?.document_hash)
      || c.binding_state !== 'class_assigned_instrument_unbound' || c.official_grade_available !== false || c.selectable_for_assessment !== true || keys.has(pair)) throw new VrContextError('Identitas kelas/RPS tidak lengkap atau berulang.');
    keys.add(pair);
    return Object.freeze({selector, rpsVersionId: version.id, label: `${cohort.name} · ${course.code}`, detail: `${course.title} · RPS v${version.number} · ${c.working_mode ? 'Draf kerja' : 'Versi aktif'} · Belum dinilai`});
  });
}

export type SavedVrContext = Readonly<{selector: VrSelector | null; fingerprint: string; legacy: boolean; dataPurpose?: unknown; rpsVersionId?: unknown}>;
/** Reads only the immutable saved projection, never a current/global RPS assignment. */
export function readSavedVrContext(data: unknown, capture: Pick<TrainingCapture, 'sessionId' | 'sceneId' | 'moduleId'> & Partial<Pick<TrainingCapture, 'ruleHash' | 'ruleVersion'>>): SavedVrContext | null {
  const d = row(data);
  if (!d || !(integer(d.session_id) || typeof d.session_id === 'string' && /^[1-9][0-9]*$/.test(d.session_id)) || String(d.session_id) !== capture.sessionId) return null;
  if (d.learning_context_contract_version === undefined && d.learning_context === undefined) return Object.freeze({selector: null, fingerprint: 'legacy-unbound', legacy: true});
  const c = row(d.learning_context), instrument = row(c?.instrument), rule = row(c?.vr_rule), attainment = row(d.attainment);
  if (d.learning_context_contract_version !== 'PHVR_OBE_VR_CONTEXT_1' || !c || c.schema_version !== 1 || d.official_grade_available !== false
    || !member(c.state, ['class_assigned_instrument_unbound', 'unbound', 'technical_fixture', 'legacy_unbound', 'context_unavailable'])
    || !member(c.data_purpose, ['technical_fixture', 'ordinary_learning', 'unknown']) || typeof c.working_mode !== 'boolean'
    || !Array.isArray(d.official_grade_block_reasons) || !d.official_grade_block_reasons.every(text)
    || attainment?.state !== 'not_assessed' || attainment.value !== null || attainment.label_id !== 'Belum dinilai'
    || !Array.isArray(c.rubric_refs) || !c.rubric_refs.every(v => {const r = row(v); return r && typeof r.id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(r.id) && hash(r.version_hash) && member(r.review_status, ['working_unreviewed', 'version_approved']);}) || !instrument || instrument.academic_release !== null || instrument.binding_state !== 'unbound'
    || !member(instrument.runtime_capture, ['immutable_vr_rule_snapshot', 'unavailable'])) return null;
  if (rule && (String(rule.scene_id) !== capture.sceneId || String(rule.module_id) !== capture.moduleId || !integer(rule.scene_id) || !integer(rule.module_id) || !text(rule.version) || !hash(rule.hash) || (capture.ruleVersion !== undefined && rule.version !== capture.ruleVersion) || (capture.ruleHash !== undefined && rule.hash !== capture.ruleHash))) return null;
  const bound = c.state === 'class_assigned_instrument_unbound';
  const cohort = row(c.cohort), course = row(c.course), version = row(c.rps_version);
  const selector = bound ? parseVrSelector({cohort_id: cohort?.id, course_id: course?.id, expected_assignment_revision: c.assignment_revision, expected_version_hash: version?.document_hash}) : null;
  if (bound && (!selector || !rule || !text(cohort?.name) || !text(course?.code) || !text(course?.title) || !integer(version?.id) || !integer(version?.number)
    || !member(version?.state, ['working', 'active']) || !text(c.captured_at) || !Number.isFinite(Date.parse(c.captured_at)))) return null;
  if (!bound && (c.cohort !== null || c.course !== null || c.rps_version !== null || c.assignment_revision !== null)) return null;
  return Object.freeze({selector, fingerprint: c.state === 'legacy_unbound' ? 'legacy-unbound' : stable(c), legacy: !bound, dataPurpose: c.data_purpose, rpsVersionId: version?.id});
}
export function technicalSavedContextMatches(scope:TechnicalTrainingScope,saved:SavedVrContext,moduleId:string):boolean {
  return technicalTrainingScopeValid(scope)&&String(scope.module_id)===moduleId&&saved.dataPurpose==='technical_fixture'&&saved.rpsVersionId===scope.rps_version_id&&technicalSelectorMatches(scope,saved.selector);
}
export function sameSavedVrContext(data: unknown, capture: TrainingCapture, expected: SavedVrContext): boolean {
  const actual = readSavedVrContext(data, capture);
  return Boolean(actual && actual.fingerprint === expected.fingerprint && sameVrSelector(actual.selector, expected.selector));
}

export type VrContextBinding = Readonly<{identity: number; account: string; authority: string; actor: string; scene: string; moduleId: string; moduleSlug: string}>;
export type VrContextAdmission = Readonly<{binding: VrContextBinding; selector: VrSelector | null; saved?: SavedVrContext}>;
export function vrBindingCurrent(binding: VrContextBinding, now: VrContextBinding): boolean { return stable(binding) === stable(now); }
type ChoiceRequest = {title: string; task: string; choices: readonly Pick<OwnVrChoice, 'selector' | 'label' | 'detail'>[]; allowUnbound: boolean; valid: () => boolean; finish: (value: VrSelector | null | undefined) => void};
let request: ChoiceRequest | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(f => f());
export const subscribeVrChoice = (f: () => void) => {listeners.add(f); return () => {listeners.delete(f);};};
export const getVrChoice = () => request;
export function cancelInvalidVrChoice(): void { if (request && !request.valid()) request.finish(undefined); }
export function cancelVrChoice(): void { request?.finish(undefined); }
function choose(title: string, task: string, choices: readonly Pick<OwnVrChoice, 'selector' | 'label' | 'detail'>[], allowUnbound: boolean, valid: () => boolean): Promise<VrSelector | null> {
  cancelVrChoice();
  return new Promise((resolve, reject) => {
    const item: ChoiceRequest = {title, task, choices, allowUnbound, valid, finish(value) {
      if (request !== item) return;
      const permitted = valid(); request = null; emit();
      if (!permitted || value === undefined) reject(new VrContextError('Pilihan kelas/RPS dibatalkan. Tidak ada sesi baru yang dibuka.'));
      else resolve(value);
    }};
    request = item; emit();
  });
}
/** Local UI choice only. Auth, readiness and START remain with the existing gate. */
export async function prepareVrContext(binding: VrContextBinding, valid: () => boolean, fetchOwn: () => Promise<unknown>, resume?: SavedVrContext, technical?: TechnicalTrainingScope): Promise<VrContextAdmission> {
  const allowed = () => valid() && (!technical || technicalTrainingScopeValid(technical) && String(technical.subject_id) === binding.actor && String(technical.module_id) === binding.moduleId && technical.scene_slug === binding.scene);
  const ensure = () => {if (!allowed()) throw new VrContextError('Akun atau permintaan sesi berubah.');};
  ensure();
  if (resume) {
    if(technical&&!technicalSavedContextMatches(technical,resume,binding.moduleId))throw new VrContextError('Konteks sesi lama tidak sesuai izin teknis. Tidak ada penggantian konteks.');
    const label = resume.selector ? 'Lanjutkan konteks sesi tersimpan' : 'Lanjutkan sesi tanpa ikatan kelas/RPS';
    const selector = await choose('Lanjutkan sesi VR', 'Konteks asli sesi dipertahankan. Pilihan kelas terbaru tidak mengganti riwayat sesi ini. Belum dinilai.', resume.selector ? [{selector: resume.selector, label, detail: 'Konteks historis; bukan penyandingan pretest/posttest.'}] : [], !resume.selector, allowed);
    ensure(); return Object.freeze({binding, selector, saved: resume});
  }
  const scopedChoices = (response:unknown) => {
    const choices=readOwnVrChoices(response);
    if(!technical)return choices;
    if(row(row(response)?.data)?.data_purpose!=='technical_fixture')throw new VrContextError('Tujuan sesi teknis belum sesuai.');
    return choices.filter(choice=>choice.rpsVersionId===technical.rps_version_id&&technicalSelectorMatches(technical,choice.selector));
  };
  let choices: readonly OwnVrChoice[];
  try {const response = await fetchOwn(); ensure(); choices = scopedChoices(response);}
  catch (error) {
    ensure(); if (technical || row(error)?.status !== 404) throw error;
    await choose('Konteks kelas/RPS belum tersedia', 'Sesi dapat memakai aturan VR yang tersedia, tanpa ikatan kelas/RPS. Belum dinilai; bukan bukti pretest–VR–posttest sekelas.', [], true, allowed);
    ensure(); return Object.freeze({binding, selector: null});
  }
  if (!choices.length) {
    if(technical)throw new VrContextError('Tidak ada pilihan kelas/RPS yang sesuai izin teknis. Izin tidak diturunkan menjadi tanpa ikatan.');
    await choose('Sesi VR tanpa ikatan kelas/RPS', 'Belum ada kelas/RPS yang ditetapkan untuk akun ini. Lanjut hanya memakai aturan VR yang tersedia, tanpa ikatan kelas/RPS dan belum dinilai; bukan bukti pretest–VR–posttest sekelas.', [], true, allowed);
    ensure();
    const fresh = scopedChoices(await fetchOwn()); ensure();
    if (fresh.length) throw new VrContextError('Pilihan kelas/RPS kini tersedia. Periksa dan pilih kembali sebelum membuka sesi.');
    return Object.freeze({binding, selector: null});
  }
  const selector = await choose('Pilih kelas/RPS untuk sesi VR', 'Pilih sendiri konteks sesi ini. Belum dinilai; pilihan ini belum menyandingkan pretest dan posttest.', choices, false, allowed);
  ensure();
  const fresh = scopedChoices(await fetchOwn()); ensure();
  if (!selector || !fresh.some(c => sameVrSelector(c.selector, selector))) throw new VrContextError('Kelas/RPS berubah. Periksa dan pilih kembali; sesi tidak dibuka.');
  return Object.freeze({binding, selector});
}

/** Existing shared screen/spatial presenters, no second Canvas or movement controller. */
export function VrContextChoiceUI({children}: {children: (model?: SceneUIModel) => ReactNode}) {
  const rawPending = useSyncExternalStore(subscribeVrChoice, getVrChoice);
  const pending = rawPending?.valid() ? rawPending : null;
  useEffect(() => {cancelInvalidVrChoice();});
  useEffect(() => {
    const hide = () => {if (document.hidden) cancelVrChoice();};
    document.addEventListener('visibilitychange', hide);
    return () => {document.removeEventListener('visibilitychange', hide);};
  }, []);
  const actions = pending ? [...pending.choices.map((choice, i) => ({id: 'context-' + i, label: choice.label, detail: choice.detail, run: () => pending.finish(choice.selector)})),
    ...(pending.allowUnbound ? [{id: 'unbound', label: 'Lanjutkan tanpa ikatan kelas/RPS', detail: 'Riwayat lama tidak diberi konteks baru. Belum dinilai.', run: () => pending.finish(null)}] : []),
    {id: 'cancel', label: 'Batal', run: () => pending.finish(undefined)}] : [];
  const sharedModel = useRoomUIAdapter({active: Boolean(pending), id: 'vr-context-choice', title: pending?.title ?? 'Konteks VR', mode: 'Konteks sesi VR', task: pending?.task ?? '',
    panel: pending ? 'task' : null, setPanel: () => {}, clearInput: () => {}, actions, onVira: () => {}});
  const model = {...sharedModel, dispatch: (id: string) => {if (pending && (id === 'close' || id === 'back')) pending.finish(undefined); else sharedModel.dispatch(id);}};
  return <>{children(pending ? model : undefined)}{pending && <SceneScreenPresenter model={model}/>}</>;
}
