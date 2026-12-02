import { recordSceneSteps } from '../services/sceneEvidence';
import { create } from 'zustand';

export type HygieneStep =
  | 'ENTRY'
  | 'WET_HANDS'
  | 'APPLY_SOAP'
  | 'RUB_HANDS'
  | 'RINSE'
  | 'DRY'
  | 'SANITIZE'
  | 'APD_CHECK'
  | 'QUIZ'
  | 'READY';

export type RubbingHotspot = 'palm' | 'back' | 'fingers' | 'nails' | 'thumb' | 'wrist';

interface HygieneState {
  currentStep: HygieneStep;
  rubbingProgress: Record<RubbingHotspot, boolean>;
  apdChecked: boolean;
  quizPassed: boolean;
  waterRunning: boolean;

  // Actions
  setStep: (step: HygieneStep) => void;
  toggleWater: (running: boolean) => void;
  applySoap: () => void;
  completeRubbingSpot: (spot: RubbingHotspot) => void;
  rinseHands: () => void;
  dryHands: () => void;
  applySanitizer: () => void;
  completeApdCheck: () => void;
  passQuiz: () => void;
  reset: () => void;
}

export const useHygieneStore = create<HygieneState>((set, get) => ({
  currentStep: 'ENTRY',
  rubbingProgress: {
    palm: false,
    back: false,
    fingers: false,
    nails: false,
    thumb: false,
    wrist: false,
  },
  apdChecked: false,
  quizPassed: false,
  waterRunning: false,

  setStep: (step) => set({ currentStep: step, waterRunning: step === 'WET_HANDS' }),
  toggleWater: (running) => set({ waterRunning: running }),

  applySoap: () => {
    const { currentStep } = get();
    if (currentStep === 'WET_HANDS') {
      set({ currentStep: 'APPLY_SOAP', waterRunning: false });
      setTimeout(() => { if (get().currentStep === 'APPLY_SOAP') set({ currentStep: 'RUB_HANDS' }); }, 1500);
    }
  },

  completeRubbingSpot: (spot) => {
    const { currentStep, rubbingProgress } = get();
    if (currentStep !== 'RUB_HANDS') return;

    const newProgress = { ...rubbingProgress, [spot]: true };
    set({ rubbingProgress: newProgress });

    const allDone = Object.values(newProgress).every((val) => val === true);
    if (allDone) {
      setTimeout(() => { if (get().currentStep === 'RUB_HANDS') set({ currentStep: 'RINSE' }); }, 1000);
    }
  },

  rinseHands: () => {
    const { currentStep } = get();
    if (currentStep === 'RINSE') {
      set({ waterRunning: true });
      setTimeout(() => { if (get().currentStep === 'RINSE') set({ waterRunning: false, currentStep: 'DRY' }); }, 3000);
    }
  },

  dryHands: () => {
    const { currentStep } = get();
    if (currentStep === 'DRY') {
      set({ currentStep: 'SANITIZE' });
    }
  },

  applySanitizer: () => {
    const { currentStep } = get();
    if (currentStep === 'SANITIZE') {
      set({ currentStep: 'APD_CHECK' });
      recordSceneSteps('hygiene', ['handwash_sequence']);
    }
  },

  completeApdCheck: () => {
    const { currentStep } = get();
    if (currentStep === 'APD_CHECK') {
      set({ apdChecked: true, currentStep: 'QUIZ' });
      recordSceneSteps('hygiene', ['hygiene_check']);
    }
  },

  passQuiz: () => {
    const { currentStep } = get();
    if (currentStep === 'QUIZ') {
      set({ quizPassed: true, currentStep: 'READY' });
    }
  },

  reset: () => set({
    currentStep: 'ENTRY',
    rubbingProgress: { palm: false, back: false, fingers: false, nails: false, thumb: false, wrist: false },
    apdChecked: false,
    quizPassed: false,
    waterRunning: false,
  }),
}));
