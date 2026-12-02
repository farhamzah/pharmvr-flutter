/** Local presentation state. It has no evidence, score, readiness or persistence API. */
export const LEARNING_STAGES = [
  'OBJECTIVE', 'BRIEFING', 'MODELING', 'GUIDED_PRACTICE',
  'INDEPENDENT_PRACTICE', 'DECISION', 'DEBRIEF', 'REFLECTION', 'RESULT',
] as const;
export type LearningStage = typeof LEARNING_STAGES[number];
export type LearningMode = 'GUIDED' | 'PRACTICE' | 'CHALLENGE';

export const MODE_POLICY: Readonly<Record<LearningMode, {
  modeling: 'offered' | 'optional'; hints: 'proactive' | 'on-request' | 'minimal';
  highlight: boolean; canSkipModeling: boolean;
}>> = Object.freeze({
  GUIDED: { modeling: 'offered', hints: 'proactive', highlight: true, canSkipModeling: false },
  PRACTICE: { modeling: 'optional', hints: 'on-request', highlight: false, canSkipModeling: true },
  CHALLENGE: { modeling: 'optional', hints: 'minimal', highlight: false, canSkipModeling: true },
});

/** Demonstration labels mirror existing actions. Expert reasoning is withheld pending approval. */
export const HYGIENE_MODEL_STEPS = Object.freeze([
  'Aktifkan keran sensor', 'Gunakan dispenser sabun', 'Tinjau area gosok tangan',
  'Bilas pada wastafel', 'Keringkan tangan', 'Gunakan sanitizer',
]);

export function nextLearningStage(stage: LearningStage): LearningStage {
  return LEARNING_STAGES[Math.min(LEARNING_STAGES.indexOf(stage) + 1, LEARNING_STAGES.length - 1)];
}

export function isLocalObservation(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}
