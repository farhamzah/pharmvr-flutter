type Row = Record<string, unknown>;
export type TrainingCapture = Readonly<{
  sessionId: string; sceneId: string; moduleId: string; moduleSlug: string;
  ruleVersion: string; ruleHash: string; requiredIds: readonly string[]; requiredSlugs: readonly string[];
}>;
export const record = (value: unknown): Row | null => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Row : null;
export const positiveId = (value: unknown): string | null => typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? String(value)
  : typeof value === 'string' && /^[1-9][0-9]*$/.test(value) ? value : null;
const data = (value: unknown) => { const r = record(value); return r?.success === true ? record(r.data) : null; };
const uniqueStrings = (value: unknown, ids = false): string[] | null => {
  if (!Array.isArray(value)) return null;
  const values = value.map(v => ids ? positiveId(v) : typeof v === 'string' && v.length > 0 ? v : null);
  return values.every((v): v is string => v !== null) && new Set(values).size === values.length ? values : null;
};
const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every(v => b.includes(v));
const validSlug = (value: unknown): value is string => typeof value === 'string' && /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(value);

/** Match the existing PHP ruleHash: recursively sorted object keys, ordered lists, default JSON escaping. */
export async function completionRuleHash(rule: Row): Promise<string> {
  const canonical = (value: unknown): unknown => Array.isArray(value) ? value.map(canonical)
    : record(value) ? Object.fromEntries(Object.keys(value as Row).sort().map(k => [k, canonical((value as Row)[k])])) : value;
  const json = JSON.stringify(canonical(rule)).replace(/\//g, '\\/').replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(json));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

export async function captureTrainingRule(start: unknown, scene: unknown): Promise<TrainingCapture | null> {
  const s = record(start), r = record(s?.completion_rule), registry = record(scene), module = record(registry?.module);
  const sessionId = positiveId(s?.session_id), sceneId = positiveId(r?.scene_id), moduleId = positiveId(r?.training_module_id);
  const ids = uniqueStrings(r?.required_step_ids, true), slugs = uniqueStrings(r?.required_step_slugs);
  if (!s || !r || record(s.scene)?.slug !== 'training_room' || !sessionId || !sceneId || !moduleId
    || positiveId(registry?.id) !== sceneId || (registry?.canonical_slug ?? registry?.slug) !== 'training_room'
    || positiveId(module?.id) !== moduleId || !validSlug(module?.slug)
    || typeof r.version !== 'string' || !r.version || typeof r.captured_at !== 'string' || !Number.isFinite(Date.parse(r.captured_at))
    || !ids?.length || !slugs || ids.length !== slugs.length || !Array.isArray(r.steps)) return null;
  const steps = r.steps.map(record);
  if (steps.some(v => !v || !positiveId(v.id) || typeof v.slug !== 'string' || typeof v.is_required !== 'boolean')) return null;
  const required = steps.filter(v => v!.is_required === true);
  if (!sameSet(ids, required.map(v => positiveId(v!.id)!)) || !sameSet(slugs, required.map(v => v!.slug as string))
    || ids.some((id, i) => !required.some(v => positiveId(v!.id) === id && v!.slug === slugs[i]))) return null;
  return Object.freeze({sessionId, sceneId, moduleId, moduleSlug: module.slug, ruleVersion: r.version,
    ruleHash: await completionRuleHash(r), requiredIds: Object.freeze(ids), requiredSlugs: Object.freeze(slugs)});
}

function verifiedFacts(value: unknown, c: TrainingCapture): boolean {
  const f = record(value), ids = uniqueStrings(f?.required_step_ids, true), completed = uniqueStrings(f?.completed_step_ids, true), slugs = uniqueStrings(f?.completed_steps);
  return Boolean(f && positiveId(f.session_id) === c.sessionId && f.status === 'completed' && f.completion_verified === true
    && f.rule_snapshot_version === c.ruleVersion && f.rule_snapshot_hash === c.ruleHash
    && typeof f.verification_version === 'string' && f.verification_version.length > 0
    && typeof f.verified_at === 'string' && Number.isFinite(Date.parse(f.verified_at))
    && f.required_count === c.requiredIds.length && f.completed_required_count === c.requiredIds.length
    && Array.isArray(f.missing_required_steps) && f.missing_required_steps.length === 0
    && ids && sameSet(ids, c.requiredIds) && completed && c.requiredIds.every(id => completed.includes(id))
    && slugs && c.requiredSlugs.every(slug => slugs.includes(slug)));
}

export function verifiedTrainingReadback(response: unknown, c: TrainingCapture, finishFacts?: unknown): boolean {
  const d = data(response), rows = Array.isArray(d?.step_completions) ? d.step_completions.map(record) : null;
  return Boolean(d && positiveId(d.session_id) === c.sessionId && d.scene === 'training_room' && d.status === 'completed'
    && d.completion_verified === true && typeof d.completed_at === 'string' && Number.isFinite(Date.parse(d.completed_at))
    && verifiedFacts(d.completion_facts, c) && (finishFacts === undefined || verifiedFacts(finishFacts, c))
    && rows && c.requiredSlugs.every(slug => rows.filter(r => r?.step === slug && positiveId(r.completion_id)).length === 1
      && rows.filter(r => r?.step === slug).length === 1));
}

export function activeTrainingReadback(response: unknown, c: TrainingCapture): boolean {
  const d = data(response);
  return Boolean(d && positiveId(d.session_id) === c.sessionId && d.scene === 'training_room'
    && ['starting', 'playing', 'in_progress'].includes(String(d.status)) && d.completion_verified === false && d.completed_at == null);
}

export function trainingPosttestReady(response: unknown, c: TrainingCapture): boolean {
  const d = data(response), module = record(d?.module);
  return Boolean(d && positiveId(module?.id) === c.moduleId && module?.slug === c.moduleSlug && d.module_slug === c.moduleSlug
    && d.can_take_posttest === true && ['take_posttest', 'retake_posttest'].includes(String(d.next_action)));
}

/** Student425 route, never a saved-result shortcut or a server-supplied arbitrary redirect. */
export function trainingPosttestUrl(base: string, moduleSlug: string): string | null {
  if (!validSlug(moduleSlug)) return null;
  try { const url = new URL(base); return ['http:', 'https:'].includes(url.protocol) ? new URL('/#/assessments/' + encodeURIComponent(moduleSlug) + '/post', url).href : null; }
  catch { return null; }
}
