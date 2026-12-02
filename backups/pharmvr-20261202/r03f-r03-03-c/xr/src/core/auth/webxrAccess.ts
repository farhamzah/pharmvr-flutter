type Data = Record<string, unknown>;

export type WebxrAccess =
  | { kind: 'denied' }
  | { kind: 'explorer'; demoAccess: boolean }
  | { kind: 'official' };

type ExplorerDemo = { href: string; title: string };
const APPROVED_EXPLORER_DEMOS: readonly ExplorerDemo[] = [];

function record(value: unknown): Data | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Data : null;
}

function responseData(response: unknown): Data | null {
  const envelope = record(response);
  return envelope?.success === true ? record(envelope.data) : null;
}

function positiveId(id: unknown): string | null {
  if (typeof id === 'number' && Number.isSafeInteger(id) && id > 0) return String(id);
  return typeof id === 'string' && /^[1-9][0-9]*$/.test(id) ? id : null;
}

export function readWebxrSubject(response: unknown): Data | null {
  const user = responseData(response);
  return user && positiveId(user.id) && (!('account_status' in user) || user.account_status === 'active') ? user : null;
}

export function readWebxrAccess(user: Data, response: unknown): WebxrAccess {
  const access = responseData(response);
  if (!access || !positiveId(user.id)) return { kind: 'denied' };
  const mirroredFields = ['account_status', 'email_verified', 'access_tier', 'official_learning_allowed', 'demo_access'];
  if (mirroredFields.some(field => field in user && field in access && user[field] !== access[field])) {
    return { kind: 'denied' };
  }
  const active = (access.account_status ?? user.account_status) === 'active';
  const verified = access.email_verified ?? user.email_verified;
  const tier = access.access_tier;
  const official = access.official_learning_allowed;
  if (!active || typeof verified !== 'boolean' || typeof official !== 'boolean') return { kind: 'denied' };

  // The pinned staging endpoint can return the complete lean entitlement without class lists.
  const lean = !('memberships' in access) && !('requests' in access)
    && access.account_status === 'active' && typeof access.email_verified === 'boolean'
    && access.demo_access === false;
  const enriched = Array.isArray(access.memberships) && Array.isArray(access.requests);

  // Preserve the verified Owner-443 exception only for explicit backend staff authority.
  if (tier === 'staff' && official && (
    (verified && (lean || enriched))
    || (access.account_status === 'active' && access.email_verified === false && access.demo_access === false)
  )) return { kind: 'official' };

  if (!verified) return { kind: 'denied' };
  if (tier === 'explorer' && !official && (lean || enriched)) {
    return { kind: 'explorer', demoAccess: access.demo_access === true };
  }
  if (tier === 'official' && official && (lean || (
    Array.isArray(access.memberships) && enriched && access.memberships.some(entry => positiveId(record(entry)?.id))
  ))) return { kind: 'official' };
  return { kind: 'denied' };
}

export function getExplorerDemoLinks(access: WebxrAccess, approved = APPROVED_EXPLORER_DEMOS): readonly ExplorerDemo[] {
  if (access.kind !== 'explorer' || !access.demoAccess) return [];
  return approved.filter(({ href }) => /^\/demo\/[a-z0-9-]+$/.test(href));
}

/** A CURRENT response can identify a resume candidate. START still decides execution. */
export function getCurrentResumeId(response: unknown, sceneSlug: string): string | null {
  const current = responseData(response);
  if (!current || current.resumable !== true || current.completion_verified !== false
    || (current.status !== 'starting' && current.status !== 'playing')
    || record(current.scene)?.slug !== sceneSlug) return null;
  return positiveId(current.session_id);
}


/** A scoped technical projection is never an ordinary official/staff entitlement. */
type TechnicalScene = 'training_room' | 'rnd-s05-s06-technical-pilot';
type TechnicalScope<Scene extends TechnicalScene> = Readonly<{
  contract_version: 'PHVR_TECHNICAL_LEARNING_ACCESS_1'; allowed: true; subject_id: number; grant_id: string;
  data_purpose: 'technical_fixture'; cohort_id: number; module_id: number; scene_slug: Scene;
  rps_version_id: number; rps_document_hash: string; assignment_revision: number; expires_at: string; official_grade_available: false;
}>;
export type TechnicalTrainingScope = TechnicalScope<'training_room'>;
const technicalInteger = (v: unknown, min = 1): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= min;
function technicalScopeValid<Scene extends TechnicalScene>(value:unknown,scene:Scene,now:number):value is TechnicalScope<Scene> {
  const g = record(value);
  return Boolean(g && g.contract_version === 'PHVR_TECHNICAL_LEARNING_ACCESS_1' && g.allowed === true
    && technicalInteger(g.subject_id) && typeof g.grant_id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(g.grant_id)
    && g.data_purpose === 'technical_fixture' && technicalInteger(g.cohort_id) && technicalInteger(g.module_id) && g.scene_slug === scene
    && technicalInteger(g.rps_version_id) && typeof g.rps_document_hash === 'string' && /^[a-f0-9]{64}$/.test(g.rps_document_hash)
    && technicalInteger(g.assignment_revision, 0) && g.assignment_revision <= 999999999 && g.official_grade_available === false
    && typeof g.expires_at === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(g.expires_at)
    && Number.isFinite(now) && Number.isFinite(Date.parse(g.expires_at)) && Date.parse(g.expires_at) > now);
}
export function technicalTrainingScopeValid(value:unknown,now=Date.now()):value is TechnicalTrainingScope {
  return technicalScopeValid(value,'training_room',now);
}
function readTechnicalScope<Scene extends TechnicalScene>(user:Data,response:unknown,scene:Scene,now:number):TechnicalScope<Scene>|null {
  const access = responseData(response), g = record(access?.technical_learning_access);
  if (!access || user.role !== 'student' || !technicalInteger(user.id) || !technicalScopeValid(g,scene,now) || g.subject_id !== user.id) return null;
  const truth = {account_status:'active',email_verified:false,access_tier:'unverified',official_learning_allowed:false,demo_access:false} as const;
  // The actual /me UserResource has id/role, while entitlement truth is supplied by /access.
  for (const key of Object.keys(truth) as (keyof typeof truth)[]) if(access[key]!==truth[key]||(key in user&&user[key]!==truth[key]))return null;
  if ('role' in access && access.role !== 'student') return null;
  const scope: TechnicalScope<Scene> = Object.freeze({contract_version: g.contract_version, allowed: true, subject_id: g.subject_id, grant_id: g.grant_id,
    data_purpose: g.data_purpose, cohort_id: g.cohort_id, module_id: g.module_id, scene_slug: g.scene_slug, rps_version_id: g.rps_version_id,
    rps_document_hash: g.rps_document_hash, assignment_revision: g.assignment_revision, expires_at: g.expires_at, official_grade_available: false});
  if ('technical_learning_access' in user) {
    const mirrored = record(user.technical_learning_access);
    if (!technicalScopeValid(mirrored,scene,now) || (Object.keys(scope) as (keyof typeof scope)[]).some(k => mirrored[k] !== scope[k])) return null;
  }
  return scope;
}
export function readTechnicalTrainingAccess(user:Data,response:unknown,now=Date.now()):TechnicalTrainingScope|null {
  return readTechnicalScope(user,response,'training_room',now);
}
export function readRndReviewerAccess(user:Data,response:unknown,now=Date.now()) {
  return readTechnicalScope(user,response,'rnd-s05-s06-technical-pilot',now);
}
export function technicalSelectorMatches(scope: TechnicalTrainingScope, value: unknown): boolean {
  const s = record(value);
  return technicalTrainingScopeValid(scope) && Boolean(s && Object.keys(s).sort().join(',') === 'cohort_id,course_id,expected_assignment_revision,expected_version_hash'
    && s.cohort_id === scope.cohort_id && technicalInteger(s.course_id) && s.expected_assignment_revision === scope.assignment_revision && s.expected_version_hash === scope.rps_document_hash);
}
/** Metadata check only; operational completion/rule verification remains PHVR-002A. */
export function technicalSavedProjectionMatches(scope: TechnicalTrainingScope, data: unknown): boolean {
  const d = record(data), c = record(d?.learning_context), version = record(c?.rps_version), rule = record(c?.vr_rule);
  const scene = typeof d?.scene === 'string' ? d.scene : record(d?.scene)?.slug;
  return technicalTrainingScopeValid(scope) && Boolean(d && scene === scope.scene_slug && d.official_grade_available === false
    && d.learning_context_contract_version === 'PHVR_OBE_VR_CONTEXT_1' && c?.state === 'class_assigned_instrument_unbound' && c.data_purpose === 'technical_fixture'
    && record(c.cohort)?.id === scope.cohort_id && c.assignment_revision === scope.assignment_revision
    && version?.id === scope.rps_version_id && version.document_hash === scope.rps_document_hash && rule?.module_id === scope.module_id);
}
