import type { useHygieneStore } from '../stores/useHygieneStore';

type LegacyProcedure = Pick<ReturnType<typeof useHygieneStore.getState>,
  'currentStep' | 'setStep' | 'applySoap' | 'completeRubbingSpot' | 'rinseHands' |
  'dryHands' | 'applySanitizer' | 'completeApdCheck' | 'passQuiz'>;

/** Exact pre-existing contextual-control actions, with no finalization path. */
export function runLegacyHygieneProcedure(state: LegacyProcedure): void {
  if (state.currentStep === 'ENTRY') state.setStep('WET_HANDS');
  if (state.currentStep === 'WET_HANDS') state.applySoap();
  if (state.currentStep === 'RUB_HANDS') {
    (['palm', 'back', 'fingers', 'nails', 'thumb', 'wrist'] as const).forEach(state.completeRubbingSpot);
  }
  if (state.currentStep === 'RINSE') state.rinseHands();
  if (state.currentStep === 'DRY') state.dryHands();
  if (state.currentStep === 'SANITIZE') state.applySanitizer();
  if (state.currentStep === 'APD_CHECK') state.completeApdCheck();
  if (state.currentStep === 'QUIZ') state.passQuiz();
}
