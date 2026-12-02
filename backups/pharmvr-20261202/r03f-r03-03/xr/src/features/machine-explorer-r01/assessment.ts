import { REVIEW_SESSION, reviewBase } from '../rd-p1-local/review';
import {apiClient, ApiRequestError} from '../../services/api/apiClient';
import {releaseMachineAssessment, releasedReviewer} from '../rd-wave6-release/config';

export type HsgAssessmentAction = 'set_parameters' | 'set_guard' | 'start' | 'stop' | 'dose_binder' | 'observe'
  | 'acknowledge_alarm' | 'record_decision' | 'discharge';
export type ProcessObservation = { event_id?: string; elapsed_s: number; phase: string; actual: Record<string, number|null> };
export type AssessmentProcess = {
  validation:'SYNTHETIC_UNVALIDATED'; phase:'idle'|'blending'|'dosing'|'wet_massing'|'ready'|'held'|'discharged';
  alarm:'no_binder_flow'|null; simulated_elapsed_s:number; actual:Record<string,number|null>;
  observations:ProcessObservation[]; decision:'continue'|'hold'|'end_batch'|null; lot_id:string|null; sample_id:string|null;
};
export type AssessmentParameter = { id: string; label: string; unit: string; editable: boolean };
export type HsgAssessment = {
  contract_version: 'PHVR_HSG_ASSESSMENT_1' | 'PHVR_HSG_ASSESSMENT_2';
  trial_id: string;
  mode: 'assessment';
  machine_id: 'hsg';
  scenario_id: string;
  assessment_phase: string;
  parts: { id: string; label_id: string; label_en: string }[];
  documents: { id: string; title: string; text: string }[];
  safety: { code: string; label: string }[];
  hmi: {
    revision: number;
    run_state: 'idle' | 'running' | 'stopped';
    guard_closed: boolean;
    parameters: AssessmentParameter[];
    operator_setpoints: Record<string, number | null>;
    allowed_actions: HsgAssessmentAction[];
    process?: AssessmentProcess;
  };
};

const trialPattern = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

export async function hsgAssessmentRequest(
  token: string, trial: string,
  event?: { event_id: string; revision: number; action: HsgAssessmentAction; input: object },
  signal?: AbortSignal,
) {
  const released = releaseMachineAssessment && token === releasedReviewer;
  if ((!released && (!import.meta.env.DEV || !['127.0.0.1', 'localhost'].includes(location.hostname))) || !token || !trialPattern.test(trial))
    throw new Error('Sesi Assessment aktif diperlukan.');
  const path = '/trials/' + trial + '/hsg-assessment' + (event ? '/events' : '');
  const options: RequestInit = {
    method: event ? 'POST' : 'GET',
    body: event ? JSON.stringify(event) : undefined,
    cache: 'no-store',
    signal: signal ?? AbortSignal.timeout(15000),
  };
  if (released) {
    try {
      return verifyAssessmentWire(await apiClient.request('/rnd-pilot' + path, options), trial);
    } catch (error) {
      if (error instanceof ApiRequestError) throw assessmentError(error.status);
      throw error;
    }
  }
  if (!import.meta.env.DEV) throw new Error('Sesi Assessment aktif diperlukan.');
  const review = token===REVIEW_SESSION;
  const response = await fetch((review?reviewBase:'/api/v1/rnd-pilot')+path, {
    ...options,
    headers: { Accept:'application/json',...(!review&&{Authorization:'Bearer '+token}),...(event&&{'Content-Type':'application/json'}) },
    cache: 'no-store',
    credentials: review?'same-origin':'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
  });
  if (!response.ok) throw assessmentError(response.status);
  return verifyAssessmentWire(await response.json(), trial);
}

function assessmentError(status:number) {
  if (status === 409) return new Error('Tindakan tidak sesuai dengan status atau revisi saat ini. Muat ulang konteks sesi.');
  if (status === 422) return new Error('Masukan HMI tidak diterima. Periksa satuan dan format.');
  return new Error('Assessment HSG tidak tersedia untuk sesi ini.');
}

function verifyAssessmentWire(wire:{success?:boolean;data?:unknown}, trial:string) {
  const data = wire?.data as HsgAssessment | undefined;
  if (wire?.success !== true || (data?.contract_version !== 'PHVR_HSG_ASSESSMENT_1'&&data?.contract_version!=='PHVR_HSG_ASSESSMENT_2') || data?.trial_id !== trial ||
    data?.mode !== 'assessment' || data?.machine_id !== 'hsg' || !Array.isArray(data.parts) ||
    !Array.isArray(data.documents) || !Array.isArray(data.safety) || !Array.isArray(data.hmi?.parameters) ||
    !Array.isArray(data.hmi?.allowed_actions) || !Number.isSafeInteger(data.hmi.revision))
    throw new Error('Kontrak Assessment tidak sesuai.');
  return data;
}
