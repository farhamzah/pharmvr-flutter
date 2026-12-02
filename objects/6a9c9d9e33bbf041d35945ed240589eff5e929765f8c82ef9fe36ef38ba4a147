import { apiClient } from '../../services/api/apiClient';
import { releaseOperatorRecords } from '../rd-wave6-release/config';
import { reviewerTrialId } from './api';

const version = 'PHVR_RND_OPERATOR_RECORD_1';
export type RecordValue = string | boolean | string[];
export type RecordValues = Record<string, RecordValue>;

type Option = { id: string; label: string };
export type OperatorField = { id: string; label: string } & (
  | { type: 'select' | 'multi'; options: Option[] }
  | { type: 'text' | 'boolean' }
);
export type OperatorRecord = {
  id: string;
  criterion_id: string;
  title: string;
  fields: OperatorField[];
  submitted: boolean;
  correction_required: boolean;
  values: RecordValues | null;
};
export type OperatorRecords = {
  contract_version: typeof version;
  trial_id: string;
  case_id: string;
  revision: number;
  available: boolean;
  records: OperatorRecord[];
  observations: { id: string; label: string; kind: 'document' | 'reading' | 'device' | 'sample'; value: string }[];
  official_grade_available: false;
};
type Scope = { trialId: string; caseId: string };

function object(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined;
}

function identifier(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9_-]{1,100}$/i.test(value);
}

function displayText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 5000;
}

function uniqueEntries(value: unknown, valid: (item: unknown) => boolean): boolean {
  return Array.isArray(value) && value.every(valid)
    && new Set(value.map(item => item.id)).size === value.length;
}

function validOption(value: unknown): boolean {
  const item = object(value);
  return !!item && identifier(item.id) && displayText(item.label);
}

function validField(value: unknown): boolean {
  const field = object(value);
  if (!field || !identifier(field.id) || !displayText(field.label)) return false;
  if (field.type === 'select' || field.type === 'multi') {
    return uniqueEntries(field.options, validOption) && (field.options as unknown[]).length > 0;
  }
  return field.type === 'text' || field.type === 'boolean';
}

export function validAnswer(field: OperatorField, value: unknown): value is RecordValue {
  switch (field.type) {
    case 'boolean':
      return typeof value === 'boolean';
    case 'text':
      return typeof value === 'string' && value.trim().length >= 1 && value.trim().length <= 1000;
    case 'select':
      return field.options.some(option => option.id === value);
    case 'multi':
      return Array.isArray(value) && value.length >= 1 && value.length <= 8
        && new Set(value).size === value.length && value.every(id => field.options.some(option => option.id === id));
  }
}

function validRecord(value: unknown): boolean {
  const record = object(value);
  if (!record || !identifier(record.id) || !identifier(record.criterion_id) || !displayText(record.title)
    || typeof record.submitted !== 'boolean' || typeof record.correction_required !== 'boolean'
    || record.correction_required && !record.submitted || !uniqueEntries(record.fields, validField)) return false;
  const fields = record.fields as OperatorField[];
  if (fields.length === 0) return false;
  if (!record.submitted) return record.values === null;
  const values = object(record.values);
  return !!values && Object.keys(values).length === fields.length && fields.every(field => validAnswer(field, values[field.id]));
}

function validObservation(value: unknown): boolean {
  const item = object(value);
  return !!item && identifier(item.id) && displayText(item.label) && displayText(item.value)
    && ['document', 'reading', 'device', 'sample'].some(kind => kind === item.kind);
}

export function parseOperatorRecords(wire: unknown, scope: Scope): OperatorRecords {
  const envelope = object(wire);
  const data = object(envelope?.data);
  if (envelope?.success !== true || !data || data.contract_version !== version
    || data.trial_id !== scope.trialId || !reviewerTrialId.test(scope.trialId) || data.case_id !== scope.caseId
    || typeof data.revision !== 'number' || !Number.isSafeInteger(data.revision) || data.revision < 0
    || data.official_grade_available !== false || typeof data.available !== 'boolean'
    || !uniqueEntries(data.records, validRecord) || !uniqueEntries(data.observations, validObservation)
    || !data.available && ((data.records as unknown[]).length > 0 || (data.observations as unknown[]).length > 0)) {
    throw new Error('Catatan operator belum cocok dengan sesi ini.');
  }
  return data as unknown as OperatorRecords;
}

export async function requestOperatorRecords(scope: Scope, signal: AbortSignal, body?: {
  event_id: string; revision: number; record_id: string; values: RecordValues;
}): Promise<OperatorRecords> {
  const authority = apiClient.getAuthorizationContext();
  if (!releaseOperatorRecords || !reviewerTrialId.test(scope.trialId) || !apiClient.getAuthDiagnostics().hasToken) {
    throw new Error('Catatan operator memerlukan sesi Assessment yang sah.');
  }
  const wire: unknown = await apiClient.request('/rnd-pilot/trials/' + scope.trialId + '/operator-records', {
    method: body ? 'POST' : 'GET',
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal,
  });
  if (authority !== apiClient.getAuthorizationContext()) throw new Error('Sesi telah berubah.');
  return parseOperatorRecords(wire, scope);
}
