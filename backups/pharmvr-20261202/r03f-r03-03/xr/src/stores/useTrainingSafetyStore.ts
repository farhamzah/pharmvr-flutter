import { create } from 'zustand';

export type TrainingPhase = 'welcome' | 'briefing' | 'pretest' | 'results' | 'complete';

interface TrainingSafetyState {
  phase: TrainingPhase;
  completedTopics: Set<string>;
  currentQuestionIndex: number;
  answers: (number | null)[];
  score: number;
  passed: boolean;
  showTopicPopup: string | null;
  viraMessage: string;

  // Actions
  startBriefing: () => void;
  completeTopic: (id: string) => void;
  startPreTest: () => void;
  answerQuestion: (answerIndex: number) => void;
  calculateScore: () => void;
  setViraMessage: (msg: string) => void;
  reset: () => void;
  setPhase: (phase: TrainingPhase) => void;
  setShowTopicPopup: (id: string | null) => void;
}

export const useTrainingSafetyStore = create<TrainingSafetyState>((set, get) => ({
  phase: 'welcome',
  completedTopics: new Set(),
  currentQuestionIndex: 0,
  answers: Array(5).fill(null),
  score: 0,
  passed: false,
  showTopicPopup: null,
  viraMessage: "Selamat datang di Ruang Training dan Safety Instruction PharmVR.",

  startBriefing: () => set({ 
    phase: 'briefing', 
    viraMessage: "Silakan buka setiap kartu pembelajaran pada layar utama untuk memahami prosedur safety." 
  }),

  completeTopic: (id: string) => set((state) => {
    const newCompleted = new Set(state.completedTopics);
    newCompleted.add(id);
    return { completedTopics: newCompleted };
  }),

  startPreTest: () => set({ 
    phase: 'pretest', 
    currentQuestionIndex: 0,
    viraMessage: "Anda telah menyelesaikan briefing. Sekarang jawab pre-test singkat untuk memastikan kesiapan Anda." 
  }),

  answerQuestion: (answerIndex: number) => set((state) => {
    const newAnswers = [...state.answers];
    newAnswers[state.currentQuestionIndex] = answerIndex;
    
    if (state.currentQuestionIndex < 4) {
      return { 
        answers: newAnswers, 
        currentQuestionIndex: state.currentQuestionIndex + 1 
      };
    } else {
      return { answers: newAnswers, phase: 'results' };
    }
  }),

  calculateScore: () => {
    // This will be called in results phase
    // For now we'll handle it via a manual check or in the component
  },

  setPhase: (phase: TrainingPhase) => set({ phase }),
  
  setShowTopicPopup: (id: string | null) => set({ showTopicPopup: id }),

  setViraMessage: (msg: string) => set({ viraMessage: msg }),

  reset: () => set({
    phase: 'welcome',
    completedTopics: new Set(),
    currentQuestionIndex: 0,
    answers: Array(5).fill(null),
    score: 0,
    passed: false,
    showTopicPopup: null,
    viraMessage: "Selamat datang di Ruang Training dan Safety Instruction PharmVR."
  }),
}));
