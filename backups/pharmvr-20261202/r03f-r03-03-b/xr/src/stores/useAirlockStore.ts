import { recordSceneSteps } from '../services/sceneEvidence';
import { create } from 'zustand';
import { CHECKLIST_ITEMS, QUIZ_DATA } from '../data/airlockConstants';
import { playAirlockSound } from '../services/airlockAudio';

export type AirlockPhase = 
  | 'IDLE' 
  | 'ENTERING' 
  | 'STABILIZING' 
  | 'CHECKLIST' 
  | 'QUIZ' 
  | 'READY' 
  | 'EXITING';

interface AirlockState {
  phase: AirlockPhase;
  doorInOpen: boolean;
  doorOutOpen: boolean;
  pressure: number;
  targetPressure: number;
  checklist: Record<string, boolean>;
  checklistComplete: boolean;
  quizPassed: boolean;
  quizFeedback: string;
  warningMessage: string | null;
  readyToExit: boolean;

  // Actions
  enterAirlock: () => void;
  closeDoorIn: () => void;
  updatePressure: (val: number) => void;
  finishStabilization: () => void;
  toggleChecklistItem: (id: string) => void;
  submitQuiz: (answer: string) => void;
  openDoorOut: () => void;
  reset: () => void;
  showWarning: (msg: string) => void;
  clearWarning: () => void;
}

export const useAirlockStore = create<AirlockState>((set, get) => ({
  phase: 'IDLE',
  doorInOpen: false,
  doorOutOpen: false,
  pressure: 5.0,
  targetPressure: 15.0,
  checklist: CHECKLIST_ITEMS.reduce((acc, item) => ({ ...acc, [item.id]: false }), {}),
  checklistComplete: false,
  quizPassed: false,
  quizFeedback: '',
  warningMessage: null,
  readyToExit: false,

  enterAirlock: () => {
    playAirlockSound('doorOpen');
    set({ 
      phase: 'ENTERING', 
      doorInOpen: true, 
      pressure: 5.0,
      doorOutOpen: false,
      warningMessage: null
    });
  },
  
  closeDoorIn: () => {
    playAirlockSound('doorClose');
    set((state) => ({ 
      phase: 'STABILIZING', 
      doorInOpen: false,
      checklist: { ...state.checklist, doorInClosed: true }
    }));
    recordSceneSteps('airlock', ['close_outer_door']);
  },

  updatePressure: (val) => set({ pressure: val }),

  finishStabilization: () => {
    playAirlockSound('beep');
    set((state) => ({ 
      phase: 'CHECKLIST', 
      pressure: state.targetPressure,
      checklist: { ...state.checklist, pressureStable: true }
    }));
    recordSceneSteps('airlock', ['wait_stabilization']);
  },

  toggleChecklistItem: (id) => {
    playAirlockSound('beep');
    set((state) => {
    const newChecklist = { ...state.checklist, [id]: !state.checklist[id] };
    
    // Check if all non-auto items are checked
    const manualItems = CHECKLIST_ITEMS.filter(item => !item.auto).map(item => item.id);
    const manualComplete = manualItems.every(itemId => newChecklist[itemId]);
    
    // Check if auto items are also checked (doorClosed and pressureStable)
    const allChecked = CHECKLIST_ITEMS.every(item => newChecklist[item.id]);

    if (allChecked && manualComplete) {
      return { 
        checklist: newChecklist, 
        checklistComplete: true,
        phase: state.quizPassed ? 'READY' : 'QUIZ'
      };
    }
    
    return { checklist: newChecklist, checklistComplete: allChecked && manualComplete };
    });
  },

  submitQuiz: (answer) => {
    set((state) => {
      if (answer === QUIZ_DATA.correctAnswer) {
        playAirlockSound('beep');
        const isReady = state.checklistComplete;
        return { 
          quizPassed: true, 
          quizFeedback: 'Benar. Interlock door membantu menjaga tekanan dan mengurangi risiko kontaminasi silang.',
          phase: isReady ? 'READY' : 'QUIZ' 
        };
      } else {
        playAirlockSound('warning');
        return { 
          quizFeedback: 'Belum tepat. Dalam GMP/CPOB, pintu air lock tidak boleh terbuka bersamaan karena dapat mengganggu tekanan ruang.' 
        };
      }
    });
  },

  openDoorOut: () => {
    const { phase, doorInOpen } = get();
    if (doorInOpen) {
      playAirlockSound('warning');
      set({ warningMessage: 'Pintu tidak dapat dibuka. Tutup pintu sebelumnya untuk menjaga tekanan dan mencegah kontaminasi.' });
      return;
    }
    if (phase !== 'READY') {
      playAirlockSound('warning');
      set({ warningMessage: 'Selesaikan prosedur stabilisasi dan checklist terlebih dahulu.' });
      return;
    }
    playAirlockSound('doorOpen');
    set({ phase: 'EXITING', doorOutOpen: true });
    recordSceneSteps('airlock', ['open_inner_door']);
  },

  showWarning: (msg) => {
    playAirlockSound('warning');
    set({ warningMessage: msg });
  },
  
  clearWarning: () => set({ warningMessage: null }),

  reset: () => set({
    phase: 'IDLE',
    doorInOpen: false,
    doorOutOpen: false,
    pressure: 5.0,
    checklist: CHECKLIST_ITEMS.reduce((acc, item) => ({ ...acc, [item.id]: false }), {}),
    checklistComplete: false,
    quizPassed: false,
    quizFeedback: '',
    warningMessage: null,
    readyToExit: false,
  }),
}));
