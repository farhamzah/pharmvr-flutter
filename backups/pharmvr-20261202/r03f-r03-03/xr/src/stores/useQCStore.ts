import { create } from 'zustand';

export type QCStep = {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
};

interface QCState {
  status: 'IDLE' | 'IN_PROGRESS' | 'COMPLETED';
  score: number;
  timeElapsed: number;
  currentStepIndex: number;
  steps: QCStep[];
  isSampleReceived: boolean;
  isBatchVerified: boolean;
  isReportSubmitted: boolean;
  message: { text: string; type: 'success' | 'warning' | 'error' | 'info' } | null;
  supervisorText: string;
  finalDecision: 'PASS' | 'HOLD' | 'REJECT' | null;
  showQuiz: boolean;
  currentQuizId: string | null;
  
  // Actions
  startMission: () => void;
  completeStep: (index: number) => void;
  incrementScore: (points: number) => void;
  setSupervisorText: (text: string) => void;
  setMessage: (text: string | null, type?: 'success' | 'warning' | 'error' | 'info') => void;
  setSampleReceived: (received: boolean) => void;
  verifyBatch: (batchNo: string) => void;
  submitDecision: (decision: 'PASS' | 'HOLD' | 'REJECT') => void;
  tickTime: () => void;
  completeTest: (testId: string) => void;
  setShowQuiz: (show: boolean, quizId?: string | null) => void;
  reset: () => void;
}

export const useQCStore = create<QCState>((set, get) => ({
  status: 'IDLE',
  score: 0,
  timeElapsed: 0,
  currentStepIndex: 0,
  isSampleReceived: false,
  isBatchVerified: false,
  isReportSubmitted: false,
  message: null,
  supervisorText: "Welcome Analyst. Start by scanning the tablet sample label.",
  finalDecision: null,
  showQuiz: false,
  currentQuizId: null,
  steps: [
    { id: 'RECEIVE', title: 'Sample Receipt & Label Scan', description: 'Scan and verify the sample label.', isCompleted: false },
    { id: 'APPEARANCE', title: 'Appearance Inspection', description: 'Inspect tablet visual quality.', isCompleted: false },
    { id: 'WEIGHT', title: 'Weight Variation Test', description: 'Measure accurate tablet weight.', isCompleted: false },
    { id: 'HARDNESS', title: 'Hardness Test', description: 'Evaluate mechanical strength.', isCompleted: false },
    { id: 'FRIABILITY', title: 'Friability Test', description: 'Evaluate resistance to abrasion.', isCompleted: false },
    { id: 'DISINTEGRATION', title: 'Disintegration Test', description: 'Evaluate tablet breakdown time.', isCompleted: false },
    { id: 'DISSOLUTION', title: 'Dissolution Test', description: 'Evaluate drug release profile.', isCompleted: false },
    { id: 'HPLC', title: 'HPLC Assay', description: 'Quantify active ingredient content.', isCompleted: false },
    { id: 'LIMS', title: 'Review LIMS Result', description: 'Review all results in electronic record.', isCompleted: false },
    { id: 'DECISION', title: 'Decide PASS / HOLD / REJECT', description: 'Final batch release decision.', isCompleted: false },
  ],

  startMission: () => set({ status: 'IN_PROGRESS', timeElapsed: 0, score: 0 }),
  setShowQuiz: (show, quizId = null) => set({ showQuiz: show, currentQuizId: quizId }),
  
  completeStep: (index) => set((state) => {
    const newSteps = [...state.steps];
    if (newSteps[index].isCompleted) return state; // Already completed
    
    newSteps[index].isCompleted = true;
    const nextIndex = Math.min(index + 1, state.steps.length - 1);
    
    // Auto update supervisor text based on next step
    let nextSupervisorText = state.supervisorText;
    if (index === 0) nextSupervisorText = "Sample verified. Now perform the weight variation test.";
    if (index === 2) nextSupervisorText = "Weight recorded. Proceed to physical tests: Hardness and Friability.";
    
    return { 
      steps: newSteps, 
      currentStepIndex: nextIndex,
      score: state.score + 10,
      supervisorText: nextSupervisorText
    };
  }),

  completeTest: (testId) => {
    const state = get();
    const index = state.steps.findIndex(s => s.id === testId);
    if (index !== -1 && !state.steps[index].isCompleted) {
      state.completeStep(index);
    }
  },

  incrementScore: (points) => set((state) => ({ score: state.score + points })),
  setSupervisorText: (text) => set({ supervisorText: text }),
  setMessage: (text, type = 'info') => set({ message: text ? { text, type } : null }),
  setSampleReceived: (received) => set({ isSampleReceived: received }),
  verifyBatch: (batchNo) => {
    set({ isBatchVerified: true });
    get().completeTest('RECEIVE');
  },
  
  submitDecision: (decision) => set({ 
    finalDecision: decision, 
    status: 'COMPLETED',
    isReportSubmitted: true 
  }),

  tickTime: () => set((state) => ({ timeElapsed: state.timeElapsed + 1 })),
  reset: () => set({
    status: 'IDLE',
    score: 0,
    timeElapsed: 0,
    currentStepIndex: 0,
    isSampleReceived: false,
    isBatchVerified: false,
    isReportSubmitted: false,
    message: null,
    supervisorText: "Welcome Analyst. Start by scanning the tablet sample label.",
    finalDecision: null,
    showQuiz: false,
    currentQuizId: null,
    steps: [
      { id: 'RECEIVE', title: 'Sample Receipt & Label Scan', description: 'Scan and verify the sample label.', isCompleted: false },
      { id: 'APPEARANCE', title: 'Appearance Inspection', description: 'Inspect tablet visual quality.', isCompleted: false },
      { id: 'WEIGHT', title: 'Weight Variation Test', description: 'Measure accurate tablet weight.', isCompleted: false },
      { id: 'HARDNESS', title: 'Hardness Test', description: 'Evaluate mechanical strength.', isCompleted: false },
      { id: 'FRIABILITY', title: 'Friability Test', description: 'Evaluate resistance to abrasion.', isCompleted: false },
      { id: 'DISINTEGRATION', title: 'Disintegration Test', description: 'Evaluate tablet breakdown time.', isCompleted: false },
      { id: 'DISSOLUTION', title: 'Dissolution Test', description: 'Evaluate drug release profile.', isCompleted: false },
      { id: 'HPLC', title: 'HPLC Assay', description: 'Quantify active ingredient content.', isCompleted: false },
      { id: 'LIMS', title: 'Review LIMS Result', description: 'Review all results in electronic record.', isCompleted: false },
      { id: 'DECISION', title: 'Decide PASS / HOLD / REJECT', description: 'Final batch release decision.', isCompleted: false },
    ],
  }),
}));
