export type PilotMode = 'training' | 'practice' | 'assessment';
export type PilotStage = 'route' | 'readiness' | 'granulation' | 'sample' | 'transfer' | 'receive' | 'testing' | 'interpretation' | 'complete';
export type PilotAction = 'choose_route' | 'verify_readiness' | 'operate_wet' | 'collect_sample' | 'transfer_sample' | 'receive_sample' | 'correct_label' | 'run_test' | 'submit_interpretation';
export const pilotRunDecisions = ['HOLD','RECHECK','CONTINUE','REJECT','REPEAT','INSUFFICIENT_DATA','REVIEW'] as const;
export type PilotRunDecision = typeof pilotRunDecisions[number];
type PilotRunReview = {decision:PilotRunDecision; reason:string};
export type PilotInput = Record<string, string | boolean | PilotRunReview>;
export type PilotEvent = {event_id: string; sequence: number; action: PilotAction; input: PilotInput};
type EvidenceEvent = PilotEvent & {outcome: string; correction_ref?: string | null};
type Measurement = {sample_id: string; material_role: string; method_version: string; value: string | number; unit: string; valid: boolean; source: string};
type Criterion = {status: string; points: number | null; max_points: number; label: string; draft_evaluation_path?: string};
export type PilotState = {
  id: string; mode: PilotMode; sequence: number; stage: PilotStage; hold: boolean;
  lot_id: string | null; sample_id: string | null; comparison_sample_id: string | null; label: string | null;
  events: EvidenceEvent[]; measurements: Partial<Record<'granule' | 'comparison', Measurement>>;
  criteria: Record<string, Criterion>; review_revision: number;
  dataset_kind: 'SYNTHETIC'; official_grade_available: false; viewer_role?: string; assessment_engine_version?: string;
};

const endpoint = '/api/v1/rnd-pilot/trials';
const trialId = /^[a-z0-9-]{1,80}$/i;
const stages = new Set<PilotStage>(['route','readiness','granulation','sample','transfer','receive','testing','interpretation','complete']);
const modes = new Set(['training','practice','assessment']);

export function releasedTrialPhase(stage:PilotStage) {
  if (stage === 'transfer') return 'pilot';
  if (stage === 'receive' || stage === 'testing' || stage === 'interpretation' || stage === 'complete') return 'testing';
  return null;
}

export function isLocalPilotEnabled() {
  return import.meta.env.DEV && import.meta.env.VITE_RND_P1_LOCAL === 'true'
    && import.meta.env.VITE_DEPLOYMENT_PROFILE === 'LOCAL_DEVELOPMENT'
    && ['127.0.0.1','localhost'].includes(location.hostname);
}

export class PilotResponseError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function pilotRequest(token: string, path = '', body?: object): Promise<PilotState> {
  const released = releaseMachineAssessment && token === releasedReviewer;
  if ((!released && !isLocalPilotEnabled()) || !token || !/^(|\/[a-z0-9-]{1,80}(\/events)?)$/i.test(path))
    throw new Error('Endpoint percobaan R&D belum tersedia.');
  const options: RequestInit = {
    method: body ? 'POST' : 'GET', cache: 'no-store',
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30000),
  };
  if (released) {
    try {
      return parseTrial(await apiClient.request('/rnd-pilot/trials' + path, options));
    } catch (error) {
      if (error instanceof ApiRequestError) throw new PilotResponseError(error.message, error.status);
      throw error;
    }
  }
  if (!import.meta.env.DEV) throw new Error('Endpoint percobaan R&D belum tersedia.');
  const review = token===REVIEW_SESSION;
  const response = await fetch((review?reviewBase+'/trials':endpoint) + path, {
    ...options,
    headers: {...(!review&&{Authorization:'Bearer '+token}),Accept:'application/json',...(body&&{'Content-Type':'application/json'})},
    credentials: review?'same-origin':'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer',
  });
  const wire = await response.json().catch(() => null);
  if (!response.ok) {
    const fallback = response.status === 401 || response.status === 403 ? 'Akses fixture ditolak.' : 'Tindakan tidak diterima server.';
    throw new PilotResponseError(typeof wire?.message === 'string' ? wire.message : fallback, response.status);
  }
  return parseTrial(wire);
}

export function parseTrial(wire:{success?:boolean;data?:unknown}|null):PilotState {
  const data = wire?.data as PilotState | undefined;
  if (wire?.success !== true || !data || data.dataset_kind !== 'SYNTHETIC' || data.official_grade_available !== false
    || typeof data.id !== 'string' || !trialId.test(data.id) || !modes.has(data.mode)
    || !Number.isSafeInteger(data.sequence) || !stages.has(data.stage)
    || !Array.isArray(data.events) || !data.measurements || !data.criteria)
    throw new Error('Bentuk arsip latihan dari server belum cocok.');
  return data;
}

import {apiClient, ApiRequestError} from '../../services/api/apiClient';
import {releaseMachineAssessment, releasedReviewer} from '../rd-wave6-release/config';
import { REVIEW_SESSION, reviewBase } from './review';

