export const releaseMachineLearning = import.meta.env.VITE_DEPLOYMENT_PROFILE === 'AUTHENTICATED_STAGING'
  && import.meta.env.VITE_RND_EXPLORER_RELEASE === 'true';
export const releaseMachineAssessment = import.meta.env.VITE_DEPLOYMENT_PROFILE === 'AUTHENTICATED_STAGING'
  && import.meta.env.VITE_RND_ASSESSMENT_RELEASE === 'true';
export const releaseObjectAssessment = releaseMachineAssessment
  && import.meta.env.VITE_RND_OBJECT_ASSESSMENT_RELEASE === 'true';
export const releaseOperatorRecords = releaseObjectAssessment
  && import.meta.env.VITE_RND_OPERATOR_RECORDS_RELEASE === 'true';

export const rndLearningPath = '/scene/rnd-machine-explorer';
export const rndAssessmentPath = '/scene/rnd-assessment-review';
export const releasedReviewer = 'PHVR_RND_RELEASE_REVIEWER';
export type RndReleaseMode = 'learning' | 'assessment';

export function learningMaterialUrl(machine: 'hsg' | 'candidates', mode: 'explorer' | 'training' | 'practice') {
  if (releaseMachineLearning) return '/rnd-learning/' + machine + '/' + mode + '.json';
  if (import.meta.env.DEV && import.meta.env.VITE_RND_P1_LOCAL === 'true') {
    return '/__phvr/wave5/teaching/' + machine + '/' + mode;
  }
  return null;
}
