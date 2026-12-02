/** PHVR-LD-001 design-time data only. This module does not run a learning engine. */
export const CANONICAL_LEARNING_SCENES = [
  'hygiene', 'gowning', 'airlock', 'production_corridor', 'raw_material_warehouse',
  'weighing', 'granulation', 'final_mixing', 'tabletting', 'coating', 'blistering',
  'secondary_packing', 'warehouse',
] as const;
export type LearningSceneId = typeof CANONICAL_LEARNING_SCENES[number];
export type LearningMode = 'GUIDED' | 'PRACTICE' | 'CHALLENGE';
export type StoryboardStepType = 'OBSERVE' | 'MOVE' | 'INTERACT' | 'INSPECT' | 'OPERATE' | 'DECIDE' | 'DOCUMENT' | 'REFLECT';
export type ContentValidationStatus = 'CONTENT_VALIDATION_REQUIRED';
export type SourceRef = Readonly<{ path: string; symbol: string }>;
/** References are NOT commands. Proposed activities intentionally cannot contain a slug. */
export type EvidenceOpportunity =
  | Readonly<{ kind: 'EXISTING_REFERENCE'; sceneId: LearningSceneId; slug: string; source: SourceRef }>
  | Readonly<{ kind: 'PROPOSED_REVIEW'; rationale: string }>
  | Readonly<{ kind: 'NONE'; rationale: string }>;
export type DevicePresentation = Readonly<{ desktop: string; mobile: string; xr: string; cardboard: string }>;
export type StoryboardStep = Readonly<{
  stepId: string; sequence: number; title: string; learnerGoal: string;
  type: StoryboardStepType; target: string; expectedAction: string;
  implementation: 'EXISTING_ACTION' | 'PROPOSED_LEARNING_DESIGN';
  expertRationale: string; hint: string; coaching: string;
  errorStates: readonly string[]; feedback: string;
  evidenceCandidate: readonly EvidenceOpportunity[];
  assessmentCandidate: Readonly<{ status: 'REVIEW_ONLY'; competency: string; questionId: null }>;
  devicePresentation: DevicePresentation;
}>;
export type CurrentSceneAudit = Readonly<{
  source: SourceRef; supportingSources: readonly SourceRef[];
  environment: string; equipment: readonly string[]; interaction: string;
  smartObjects: string; proximity: string; focus: string; inspection: string;
  procedureStore: string; uiPrompts: string; machineStates: string; audio: string;
  localCompletion: string; visualMaturity: string; contentMaturity: string;
  deviceLimitations: string; gaps: readonly string[];
}>;
export type SceneStoryboard = Readonly<{
  sceneId: LearningSceneId; sceneTitle: string; learningPurpose: string;
  entryCondition: string; entryBriefing: string; learningObjectives: readonly string[];
  prerequisites: readonly string[]; environment: string; equipment: readonly string[];
  learningSteps: readonly StoryboardStep[]; decisionPoints: readonly string[];
  commonErrors: readonly string[]; expertModeling: string; coaching: string;
  scaffolding: string; fading: string; reflectionPrompts: readonly string[];
  evidenceOpportunities: readonly EvidenceOpportunity[];
  assessmentLinks: Readonly<{ authority: 'LARAVEL'; pretest: string; posttest: string; rubric: null }>;
  completionCondition: Readonly<{ authority: 'BACKEND_FROZEN_RULE'; condition: string }>;
  masteryCondition: Readonly<{ status: 'UNDETERMINED_PENDING_APPROVED_RUBRIC'; condition: string }>;
  remediation: string; exitCondition: string; nextScene: LearningSceneId | null;
  deviceNotes: DevicePresentation; contentValidationStatus: ContentValidationStatus;
  version: Readonly<{ schema: '1.0'; draft: '1.0-draft.1'; baseline: string; status: 'DRAFT_FOR_PM' }>;
  learningModes: Readonly<Record<LearningMode, string>>;
  currentImplementation: CurrentSceneAudit;
}>;

/** Deeply freeze design records; no sessions, transport, timers or evidence dispatch. */
export function freezeStoryboard<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freezeStoryboard);
    Object.freeze(value);
  }
  return value;
}
