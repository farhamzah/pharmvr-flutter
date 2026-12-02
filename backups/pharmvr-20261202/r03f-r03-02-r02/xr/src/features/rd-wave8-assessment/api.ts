import { apiClient } from '../../services/api/apiClient';
import { caseIdentity, lookupActivity, type ActivityId } from '../rd-wave6-activities/catalog';
import { parseTrial, type PilotState } from '../rd-p1-local/api';
import { releaseObjectAssessment } from '../rd-wave6-release/config';
import type { ActionContext, ObjectGesture } from '../rd-wave7-object-activities/gestures';

export const wetAssessmentCase = 'S05-S06-WET-COMPARISON';
export const objectAssessmentCases: readonly ActivityId[] = (Object.keys(caseIdentity) as ActivityId[])
  .filter(id => id !== wetAssessmentCase);

const base = '/rnd-pilot/trials';
export const reviewerTrialId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const phases = ['ready', 'held', 'complete'] as const;
const outcomes = ['accepted', 'blocked', 'hold', 'corrected'] as const;
type Phase = typeof phases[number];
type Outcome = typeof outcomes[number];
type LearnerGesture = Pick<ObjectGesture, 'picked' | 'destination' | 'contact_points'>;
export type ObjectActionInput = {
  operation: string;
  intent: 'perform' | 'correct';
  value: number | string | null;
  gesture: LearnerGesture;
  context: ActionContext<'none' | 'accessible_controls'>;
};
export type ObjectAssessmentEvent = {
  action: 'object_action';
  outcome: Outcome;
  sequence: number;
  event_id: string;
  input: ObjectActionInput;
  correction_ref?: string | null;
};
export type ObjectAssessmentTrial = {
  id: string;
  mode: 'assessment';
  scenario_id: ActivityId;
  scenario_version: string;
  official_grade_available: false;
  dataset_kind: 'SYNTHETIC';
  sequence: number;
  lot_id: string | null;
  events: ObjectAssessmentEvent[];
  object_assessment: {
    contract_version: 'PHVR_RND_OBJECT_ASSESSMENT_1';
    phase: Phase;
    progress: number;
    total_operations: number;
    next_operation: string | null;
    held_operation: string | null;
  };
};
export type ReviewerTrial =
  | { family: 'hsg'; trial: PilotState }
  | { family: 'objects'; trial: ObjectAssessmentTrial };

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
}

function name(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9_-]{1,80}$/i.test(value);
}

function count(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function validEvent(event: unknown): boolean {
  const item = record(event);
  const input = record(item?.input);
  const gesture = record(input?.gesture);
  const contacts = gesture?.contact_points;
  if (!item || item.action !== 'object_action' || !outcomes.includes(item.outcome as Outcome)
    || !count(item.sequence) || typeof item.event_id !== 'string' || !reviewerTrialId.test(item.event_id)
    || !input || !name(input.operation) || !['perform', 'correct'].includes(String(input.intent))
    || !(input.value === null || typeof input.value === 'string' || typeof input.value === 'number' && Number.isFinite(input.value))
    || !gesture || !(gesture.picked === null || name(gesture.picked)) || !name(gesture.destination)
    || !Array.isArray(contacts) || contacts.some(n => !count(n) || n < 1 || n > 10)) return false;
  return new Set(contacts).size === contacts.length;
}

export function parseObjectAssessment(wire: unknown): ObjectAssessmentTrial {
  const envelope = record(wire);
  const state = record(envelope?.data);
  const object = record(state?.object_assessment);
  const id = typeof state?.scenario_id === 'string' ? lookupActivity(state.scenario_id) : null;
  if (envelope?.success !== true || !state || !object || !id || id === wetAssessmentCase
    || state.scenario_version !== caseIdentity[id].revision || state.mode !== 'assessment'
    || state.official_grade_available !== false || state.dataset_kind !== 'SYNTHETIC'
    || typeof state.id !== 'string' || !reviewerTrialId.test(state.id)
    || !count(state.sequence) || !Array.isArray(state.events) || state.events.some(event => !validEvent(event))
    || object.contract_version !== 'PHVR_RND_OBJECT_ASSESSMENT_1'
    || !phases.includes(object.phase as Phase) || !count(object.progress) || !count(object.total_operations)
    || object.total_operations === 0 || object.progress > object.total_operations
    || !(object.next_operation === null || name(object.next_operation))
    || !(object.held_operation === null || name(object.held_operation))) {
    throw new Error('Bukti Assessment objek dari server belum cocok dengan versi skenario ini.');
  }
  return state as unknown as ObjectAssessmentTrial;
}

async function request(path: string, body?: object): Promise<unknown> {
  if (!releaseObjectAssessment || !apiClient.getAuthDiagnostics().hasToken) {
    throw new Error('Assessment objek memerlukan sesi reviewer yang sah.');
  }
  return apiClient.request(base + path, {
    method: body ? 'POST' : 'GET',
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(30000),
  });
}

export async function readReviewerTrial(id: string): Promise<ReviewerTrial> {
  if (!reviewerTrialId.test(id)) throw new Error('ID percobaan belum cocok.');
  const wire = await request('/' + id);
  const envelope = record(wire);
  if (record(envelope?.data)?.object_assessment) return { family: 'objects', trial: parseObjectAssessment(wire) };
  return { family: 'hsg', trial: parseTrial(envelope) };
}

export async function startObjectAssessment(scenario: ActivityId): Promise<ObjectAssessmentTrial> {
  if (!objectAssessmentCases.includes(scenario)) throw new Error('Skenario Assessment objek belum tersedia.');
  const trial = parseObjectAssessment(await request('', { mode: 'assessment', scenario_id: scenario }));
  if (trial.scenario_id !== scenario) throw new Error('Percobaan terhubung ke skenario yang berbeda.');
  return trial;
}

export async function saveObjectAction(trial: ObjectAssessmentTrial, input: ObjectActionInput): Promise<ObjectAssessmentTrial> {
  const next = parseObjectAssessment(await request('/' + trial.id + '/events', {
    event_id: crypto.randomUUID(), sequence: trial.sequence + 1, action: 'object_action', input,
  }));
  if (next.id !== trial.id || next.scenario_id !== trial.scenario_id || next.sequence <= trial.sequence) {
    throw new Error('Urutan bukti belum dapat dikonfirmasi.');
  }
  return next;
}
