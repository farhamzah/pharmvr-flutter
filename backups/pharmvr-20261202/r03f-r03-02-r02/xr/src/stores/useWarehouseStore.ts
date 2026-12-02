import { create } from 'zustand';

export type MaterialStatus = 'Approved' | 'Quarantine' | 'Rejected' | 'Under Test';
export type MaterialType = 'box' | 'drum' | 'ibc' | 'sack' | 'wrapped';

export interface MaterialData {
  id: string;
  name: string;
  batchNo: string;
  status: MaterialStatus;
  expiry: string;
  condition: string;
  type: MaterialType;
  locationCode: string;
}

export type TrainingStep = 
  | 'intro' 
  | 'receiving' 
  | 'inspection'
  | 'documentation'
  | 'quarantine' 
  | 'sampling' 
  | 'qa_release' 
  | 'storage' 
  | 'summary';

export type WarehouseMode = 'guided' | 'explore' | 'menu';

export interface WarehouseState {
  mode: WarehouseMode;
  setMode: (mode: WarehouseMode) => void;
  
  selectedMaterial: MaterialData | null;
  setSelectedMaterial: (material: MaterialData | null) => void;
  
  // Training State
  currentStep: TrainingStep;
  completedSteps: TrainingStep[];
  score: number;
  missionStatus: 'idle' | 'started' | 'completed';
  trainingMaterial: MaterialData | null;
  lastFeedback: { type: 'success' | 'error' | 'info' | 'warning', message: string, detail?: string } | null;
  
  // Quiz & Scaffolding
  quizActive: boolean;
  currentQuizIndex: number;
  quizScore: number;
  scaffoldingLevel: number; // 0: full guidance, 1: hints, 2: independent
  
  setTrainingStep: (step: TrainingStep) => void;
  completeStep: (step: TrainingStep) => void;
  addScore: (points: number) => void;
  setTrainingMaterial: (material: MaterialData | null) => void;
  setFeedback: (feedback: { type: 'success' | 'error' | 'info' | 'warning', message: string, detail?: string } | null) => void;
  setQuizActive: (v: boolean) => void;
  setQuizIndex: (idx: number) => void;
  resetTraining: () => void;
  
  // Navigation
  startGuidedTour: (setTeleport: (pos: [number, number, number]) => void) => void;
  
  // AI VIRA
  isChatOpen: boolean;
  chatHistory: { sender: 'user' | 'vira', message: string }[];
  highlightedArea: string | null;
  setChatOpen: (v: boolean) => void;
  addChatMessage: (sender: 'user' | 'vira', message: string) => void;
  setHighlightedArea: (area: string | null) => void;

  // UI/UX
  showMissionPanel: boolean;
  setShowMissionPanel: (v: boolean) => void;

  // Backend Integration
  sessionId: string | null;
  isConnected: boolean;
  setSessionId: (id: string | null) => void;
  setConnected: (v: boolean) => void;
}

export const useWarehouseStore = create<WarehouseState>((set) => ({
  mode: 'menu',
  setMode: (mode) => set({ mode }),
  
  selectedMaterial: null,
  setSelectedMaterial: (material) => set({ selectedMaterial: material }),
  
  currentStep: 'intro',
  completedSteps: [],
  score: 0,
  missionStatus: 'idle',
  trainingMaterial: null,
  lastFeedback: null,

  quizActive: false,
  currentQuizIndex: 0,
  quizScore: 0,
  scaffoldingLevel: 0,

  // AI VIRA
  isChatOpen: false,
  chatHistory: [{ sender: 'vira', message: "Halo! Saya VIRA. Ada yang bisa saya bantu tentang gudang CPOB?" }],
  highlightedArea: null,
  
  setChatOpen: (isChatOpen) => set({ isChatOpen }),
  addChatMessage: (sender, message) => set((state) => ({ 
    chatHistory: [...state.chatHistory, { sender, message }] 
  })),
  setHighlightedArea: (highlightedArea) => set({ highlightedArea }),

  showMissionPanel: true,
  setShowMissionPanel: (showMissionPanel) => set({ showMissionPanel }),

  // Backend Integration
  sessionId: null,
  isConnected: typeof window !== 'undefined' ? navigator.onLine : true,
  setSessionId: (sessionId) => set({ sessionId }),
  setConnected: (isConnected) => set({ isConnected }),

  setTrainingStep: (step) => set({ currentStep: step }),
  completeStep: (step) => set((state) => ({ 
    completedSteps: [...state.completedSteps, step],
    scaffoldingLevel: Math.min(2, Math.floor(state.completedSteps.length / 3))
  })),
  addScore: (points) => set((state) => ({ score: state.score + points })),
  setTrainingMaterial: (material) => set({ trainingMaterial: material }),
  setFeedback: (lastFeedback) => set({ lastFeedback }),
  setQuizActive: (quizActive) => set({ quizActive }),
  setQuizIndex: (currentQuizIndex) => set({ currentQuizIndex }),

  resetTraining: () => set({ 
    mode: 'menu',
    currentStep: 'intro', 
    completedSteps: [],
    score: 0, 
    missionStatus: 'idle', 
    trainingMaterial: null,
    lastFeedback: null,
    quizActive: false,
    currentQuizIndex: 0,
    quizScore: 0,
    scaffoldingLevel: 0,
    chatHistory: [{ sender: 'vira', message: "Halo! Saya VIRA. Ada yang bisa saya bantu tentang gudang CPOB?" }]
  }),

  startGuidedTour: (setTeleport) => {
    const points: [number, number, number][] = [
      [18, 0, -12], // Entrance
      [4, 0, -12],  // Receiving
      [-12, 0, -10], // Quarantine
      [-16, 0, 0],  // Sampling
      [12, 0, -10], // QA
      [10, 0, 0],   // Approved
      [14, 0, 9],   // Cold Room
      [-15, 0, 10], // Rejected
    ];
    
    let i = 0;
    const interval = setInterval(() => {
      if (i >= points.length) {
        clearInterval(interval);
        set({ lastFeedback: { type: 'info', message: "Guided Tour Selesai!" } });
        setTimeout(() => set({ lastFeedback: null }), 3000);
        return;
      }
      setTeleport(points[i]);
      set({ lastFeedback: { type: 'info', message: `Tour: Menuju Lokasi ${i + 1}/${points.length}` } });
      i++;
    }, 4000);
  }
}));
