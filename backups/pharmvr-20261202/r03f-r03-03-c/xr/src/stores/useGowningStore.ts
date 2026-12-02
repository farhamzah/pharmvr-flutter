import { recordSceneSteps } from '../services/sceneEvidence';
import { create } from 'zustand';

export type GowningStep = 
  | 'ENTERED'
  | 'SHOE_CHANGE'
  | 'HAND_HYGIENE'
  | 'PPE_HAIR'
  | 'PPE_MASK'
  | 'PPE_GOWN'
  | 'PPE_GLOVES'
  | 'MIRROR_CHECK'
  | 'QUIZ'
  | 'PASSED';

export type PPEItem = 'shoes' | 'hair' | 'mask' | 'gown' | 'gloves';
export type HygieneStep = 'soap' | 'wash' | 'rinse' | 'dry' | 'sanitizer';

interface GowningState {
  currentStep: GowningStep;
  wornItems: PPEItem[];
  completedHygiene: HygieneStep[];
  errorCount: number;
  quizPassed: boolean;
  
  // Actions
  setStep: (step: GowningStep) => void;
  wearItem: (item: PPEItem) => boolean; // returns true if correct sequence
  completeHygieneStep: (step: HygieneStep) => boolean;
  addError: () => void;
  passQuiz: () => void;
  reset: () => void;
}

const SEQUENCE_PPE: PPEItem[] = ['shoes', 'hair', 'mask', 'gown', 'gloves'];
const SEQUENCE_HYGIENE: HygieneStep[] = ['soap', 'wash', 'rinse', 'dry', 'sanitizer'];

export const useGowningStore = create<GowningState>((set, get) => ({
  currentStep: 'ENTERED',
  wornItems: [],
  completedHygiene: [],
  errorCount: 0,
  quizPassed: false,

  setStep: (step) => set({ currentStep: step }),
  
  wearItem: (item) => {
    const { wornItems, currentStep, addError, setStep } = get();
    
    // Check if it's the right time to wear PPE
    if (currentStep === 'ENTERED' && item !== 'shoes') {
      addError();
      return false; // Must do shoe change first
    }
    if (item !== 'shoes' && currentStep !== 'PPE_HAIR' && currentStep !== 'PPE_MASK' && currentStep !== 'PPE_GOWN' && currentStep !== 'PPE_GLOVES') {
      addError();
      return false;
    }

    // Check sequence
    const expectedItemIndex = wornItems.length;
    if (SEQUENCE_PPE[expectedItemIndex] === item) {
      const newWorn = [...wornItems, item];
      set({ wornItems: newWorn });
      const slug = ({ hair: 'wear_hairnet', mask: 'wear_mask', gown: 'wear_gown', gloves: 'wear_gloves' } as Partial<Record<PPEItem, string>>)[item];
      if (slug) recordSceneSteps('gowning', [slug]);
      
      // Auto advance step based on what was just worn
      if (item === 'shoes') setStep('HAND_HYGIENE');
      else if (item === 'hair') setStep('PPE_MASK');
      else if (item === 'mask') setStep('PPE_GOWN');
      else if (item === 'gown') setStep('PPE_GLOVES');
      else if (item === 'gloves') setStep('MIRROR_CHECK');
      
      return true;
    }
    
    addError();
    return false;
  },
  
  completeHygieneStep: (step) => {
    const { completedHygiene, currentStep, addError, setStep } = get();
    
    if (currentStep !== 'HAND_HYGIENE') {
      addError();
      return false;
    }

    const expectedIndex = completedHygiene.length;
    if (SEQUENCE_HYGIENE[expectedIndex] === step) {
      const newHygiene = [...completedHygiene, step];
      set({ completedHygiene: newHygiene });
      
      if (newHygiene.length === SEQUENCE_HYGIENE.length) {
        setStep('PPE_HAIR'); // Move to next major phase
      }
      return true;
    }
    
    addError();
    return false;
  },

  addError: () => set((state) => ({ errorCount: state.errorCount + 1 })),
  passQuiz: () => {
    set({ quizPassed: true, currentStep: 'PASSED' });
    if (SEQUENCE_PPE.every(item => get().wornItems.includes(item))) recordSceneSteps('gowning', ['final_gowning_check']);
  },
  
  reset: () => set({ 
    currentStep: 'ENTERED', 
    wornItems: [], 
    completedHygiene: [], 
    errorCount: 0, 
    quizPassed: false 
  }),
}));
