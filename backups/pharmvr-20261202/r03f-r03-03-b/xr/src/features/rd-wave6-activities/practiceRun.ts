import type { ActivityDefinition, Operation, Reading, Readings } from './activityTypes';
import { activityCatalog, caseIdentity, type ActivityId } from './catalog';
import type { ObjectGesture } from '../rd-wave7-object-activities/gestures';

export type Variant = 'normal' | 'deviation';
type EventState = 'recorded' | 'blocked' | 'held' | 'corrected';
type Observation = {
  sequence: number;
  operation: string;
  outcome: EventState;
  evidenceTargets: readonly string[];
  supplied: Reading | null;
  facts: Readings;
  message: string;
  object_gesture?: ObjectGesture;
};

export type PracticeRun = {
  id: string;
  caseId: ActivityId;
  workflow?: 'direct-compression';
  lotId: string;
  variant: Variant;
  progress: number;
  phase: 'ready' | 'held' | 'complete';
  deviationCorrected: boolean;
  facts: Readings;
  observations: readonly Observation[];
};

export function startPractice(caseId: ActivityId, variant: Variant, attemptId: string, workflow?: PracticeRun['workflow']): PracticeRun {
  const direct = workflow === 'direct-compression' && caseId === 'S05-DRY-DIRECT';
  return {
    id: attemptId,
    caseId,
    ...(direct ? { workflow } : {}),
    lotId: (direct ? 'SIM-DC-' : 'SIM-W6-') + attemptId,
    variant,
    progress: 0,
    phase: 'ready',
    deviationCorrected: false,
    facts: {},
    observations: [],
  };
}

function record(run: PracticeRun, details: Omit<Observation, 'sequence'>): PracticeRun {
  return { ...run, observations: [...run.observations, { ...details, sequence: run.observations.length + 1 }] };
}

function blocked(run: PracticeRun, operation: string, message: string, input: Reading | null = null): PracticeRun {
  const previous = run.observations[run.observations.length - 1];
  if (previous?.outcome === 'blocked' && previous.operation === operation && previous.message === message && previous.supplied === input) return run;
  return record(run, { operation, outcome: 'blocked', evidenceTargets: [], supplied: input, facts: {}, message });
}

function readInput(operation: Operation, raw: string): Reading | null {
  const control = operation.input;
  if (!control) return null;
  if (control.kind === 'choice') return control.options.some(option => option.id === raw) ? raw : null;
  if (!/^[0-9]+(?:[.,][0-9]+)?$/.test(raw.trim())) return null;
  const value = Number(raw.trim().replace(',', '.'));
  const increments = (value - control.min) / control.step;
  return value >= control.min && value <= control.max && Math.abs(increments - Math.round(increments)) < .000001
    ? value
    : null;
}

export function performOperation(run: PracticeRun, operationId: string, raw: string, objectGesture?: ObjectGesture,
  activity: ActivityDefinition = activityCatalog[run.caseId]): PracticeRun {
  if (run.phase !== 'ready') return run;
  const operation = activity.operations.find(item => item.id === operationId);
  if (!operation) return run;
  if (activity.operations[run.progress] !== operation) {
    return blocked(run, operation.id, 'Urutan belum sesuai. Pemeriksaan sebelumnya perlu diselesaikan.');
  }
  if (run.variant === 'deviation' && !run.deviationCorrected && activity.deviation.operation === operation.id) {
    return record({ ...run, phase: 'held' }, {
      operation: operation.id,
      outcome: 'held',
      evidenceTargets: ['incident'],
      supplied: null,
      facts: {},
      message: activity.deviation.observation,
      object_gesture: objectGesture,
    });
  }
  const input = readInput(operation, raw);
  if (operation.input && input === null) return blocked(run, operation.id, 'Periksa pilihan atau masukkan angka sesuai pengaturan latihan.');
  const context = { attemptId: run.id, input, previous: run.facts, variant: run.variant };
  const failed = operation.check?.(context);
  if (failed) return blocked(run, operation.id, failed, input);
  const facts = typeof operation.observe === 'function' ? operation.observe(context) : operation.observe;
  const progress = run.progress + 1;
  return record({
    ...run,
    progress,
    phase: progress === activity.operations.length ? 'complete' : 'ready',
    facts: { ...run.facts, ...facts },
  }, {
    operation: operation.id,
    outcome: 'recorded',
    evidenceTargets: [operation.evidence],
    supplied: input,
    facts,
    message: operation.label,
    object_gesture: objectGesture,
  });
}

export function resolveDeviation(run: PracticeRun, decision: string, objectGesture?: ObjectGesture,
  activity: ActivityDefinition = activityCatalog[run.caseId]): PracticeRun {
  if (run.phase !== 'held') return run;
  const fault = activity.deviation;
  if (!fault.corrections.some(option => option.id === decision)) return run;
  if (decision !== fault.allowedCorrection) return blocked(run, fault.operation, 'Penahanan tetap berlaku. Catat tindakan yang memperbaiki penyebab sebelum mengulang.', decision);
  return record({ ...run, phase: 'ready', deviationCorrected: true }, {
    operation: fault.operation,
    outcome: 'corrected',
    evidenceTargets: ['decision', 'recheck'],
    supplied: decision,
    facts: { 'Pemeriksaan ulang': fault.recheck },
    message: fault.recheck,
    object_gesture: objectGesture,
  });
}

export function practiceDocument(run: PracticeRun, activity: ActivityDefinition = activityCatalog[run.caseId]) {
  const canonical = caseIdentity[run.caseId];
  return {
    schema: 'PHVR_W6_RND_PRACTICE_1',
    scenario_id: run.caseId,
    canonical_revision: canonical.revision,
    module_ids: canonical.modules,
    equipment_context: activity.equipment,
    mode: 'practice',
    variant: run.variant,
    data_origin: 'SYNTHETIC',
    evidence_authority: 'LOCAL_OBSERVATION',
    academic_score_available: false,
    scientific_validation: 'DRAFT_UNVALIDATED',
    attempt_id: run.id,
    local_lot_id: run.lotId,
    completed: run.phase === 'complete',
    observations: run.observations,
  };
}
