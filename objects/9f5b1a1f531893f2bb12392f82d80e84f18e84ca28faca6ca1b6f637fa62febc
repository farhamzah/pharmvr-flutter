import { create } from 'zustand';

export type BatchDecision = 'RELEASE' | 'HOLD' | 'REJECT' | null;
export type QACategory = 'QA' | 'QC';

export interface SortCard {
  id: string;
  statement: string;
  correctCategory: QACategory;
  userCategory: QACategory | null;
}

interface QAState {
  // Navigation & Mission
  trainingStarted: boolean;
  doorOpen: boolean;
  currentMission: string;

  // Batch Review
  batchDecision: BatchDecision;
  batchChecklist: Record<string, boolean>;
  batchReviewComplete: boolean;

  // QA vs QC Sorting
  sortCards: SortCard[];
  sortingComplete: boolean;
  sortingScore: number;

  // Deviation Case
  deviationCaseChoice: string | null;
  deviationCaseComplete: boolean;

  // Final Quiz
  quizScore: number;
  quizComplete: boolean;

  // Document interactions
  openDocument: string | null;
  viewedDocuments: string[];

  // Education panels
  viewedPanels: string[];

  // Dashboard
  dashboardActive: boolean;

  // Feedback messages
  feedbackMessage: string;
  feedbackType: 'success' | 'warning' | 'error' | 'info' | '';

  // Actions
  startTraining: () => void;
  toggleDoor: (open: boolean) => void;
  setBatchDecision: (decision: BatchDecision) => void;
  toggleChecklistItem: (item: string) => void;
  setSortCardCategory: (cardId: string, category: QACategory) => void;
  checkSortingAnswers: () => void;
  setDeviationChoice: (choice: string) => void;
  setQuizResult: (score: number) => void;
  openDoc: (docName: string) => void;
  closeDoc: () => void;
  viewPanel: (panelId: string) => void;
  setFeedback: (message: string, type: 'success' | 'warning' | 'error' | 'info') => void;
  clearFeedback: () => void;
  resetAll: () => void;
}

const INITIAL_SORT_CARDS: SortCard[] = [
  { id: 'sc1', statement: 'Reviews batch record', correctCategory: 'QA', userCategory: null },
  { id: 'sc2', statement: 'Performs dissolution test', correctCategory: 'QC', userCategory: null },
  { id: 'sc3', statement: 'Manages deviation report', correctCategory: 'QA', userCategory: null },
  { id: 'sc4', statement: 'Tests assay result', correctCategory: 'QC', userCategory: null },
  { id: 'sc5', statement: 'Approves product release', correctCategory: 'QA', userCategory: null },
  { id: 'sc6', statement: 'Performs microbial limit test', correctCategory: 'QC', userCategory: null },
];

const INITIAL_CHECKLIST: Record<string, boolean> = {
  'Product name matches': false,
  'Batch number matches': false,
  'Production date complete': false,
  'Operator signature complete': false,
  'Line clearance completed': false,
  'IPC record complete': false,
  'QC result available': false,
  'No open deviation': false,
};

export const useQAStore = create<QAState>((set, get) => ({
  trainingStarted: false,
  doorOpen: false,
  currentMission: 'Enter the QA Office to start training',
  batchDecision: null,
  batchChecklist: { ...INITIAL_CHECKLIST },
  batchReviewComplete: false,
  sortCards: [...INITIAL_SORT_CARDS],
  sortingComplete: false,
  sortingScore: 0,
  deviationCaseChoice: null,
  deviationCaseComplete: false,
  quizScore: 0,
  quizComplete: false,
  openDocument: null,
  viewedDocuments: [],
  viewedPanels: [],
  dashboardActive: false,
  feedbackMessage: '',
  feedbackType: '',

  startTraining: () => set({ 
    trainingStarted: true, 
    doorOpen: true,
    currentMission: 'Study the educational panels and categorize QA/QC statements'
  }),

  toggleDoor: (open) => set({ doorOpen: open }),

  setBatchDecision: (decision) => {
    const state = get();
    const allChecked = Object.values(state.batchChecklist).every(v => v);
    if (!allChecked) {
      set({ feedbackMessage: 'Warning: Documents are incomplete. Ensure all items are checked.', feedbackType: 'warning' });
      return;
    }
    set({ batchDecision: decision, batchReviewComplete: true });
    if (decision === 'RELEASE') {
      set({ feedbackMessage: 'CORRECT. All documents are complete, QC passed, and no deviations are open.', feedbackType: 'success' });
    } else {
      set({ feedbackMessage: 'INCORRECT. The current documentation status allows for product release.', feedbackType: 'error' });
    }
  },

  toggleChecklistItem: (item) => set(state => ({
    batchChecklist: { ...state.batchChecklist, [item]: !state.batchChecklist[item] }
  })),

  setSortCardCategory: (cardId, category) => set(state => ({
    sortCards: state.sortCards.map(c => c.id === cardId ? { ...c, userCategory: category } : c)
  })),

  checkSortingAnswers: () => {
    const cards = get().sortCards;
    const allAnswered = cards.every(c => c.userCategory !== null);
    if (!allAnswered) {
      set({ feedbackMessage: 'Categorize all cards before checking.', feedbackType: 'warning' });
      return;
    }
    const correct = cards.filter(c => c.userCategory === c.correctCategory).length;
    const score = Math.round((correct / cards.length) * 100);
    set({
      sortingComplete: true,
      sortingScore: score,
      feedbackMessage: `Score: ${score}% — ${correct}/${cards.length} correct. Mission: Proceed to Batch Review Table.`,
      feedbackType: score >= 75 ? 'success' : 'warning',
      currentMission: 'Perform Batch Record Review at the workstation'
    });
  },

  setDeviationChoice: (choice) => {
    const isCorrect = choice === 'C';
    set({ 
      deviationCaseChoice: choice, 
      deviationCaseComplete: true,
      feedbackMessage: isCorrect 
        ? 'CORRECT. Quality impact must be investigated before release.' 
        : 'INCORRECT. Deviations must be investigated and evaluated per GMP.',
      feedbackType: isCorrect ? 'success' : 'error'
    });
  },

  setQuizResult: (score) => set({ quizScore: score, quizComplete: true }),

  openDoc: (docName) => set(state => ({
    openDocument: docName,
    viewedDocuments: state.viewedDocuments.includes(docName) ? state.viewedDocuments : [...state.viewedDocuments, docName]
  })),

  closeDoc: () => set({ openDocument: null }),

  viewPanel: (panelId) => set(state => ({
    viewedPanels: state.viewedPanels.includes(panelId) ? state.viewedPanels : [...state.viewedPanels, panelId]
  })),

  setFeedback: (message, type) => set({ feedbackMessage: message, feedbackType: type }),
  clearFeedback: () => set({ feedbackMessage: '', feedbackType: '' }),

  resetAll: () => set({
    trainingStarted: false,
    doorOpen: false,
    currentMission: 'Enter the QA Office to start training',
    batchDecision: null,
    batchChecklist: { ...INITIAL_CHECKLIST },
    batchReviewComplete: false,
    sortCards: INITIAL_SORT_CARDS.map(c => ({ ...c, userCategory: null })),
    sortingComplete: false,
    sortingScore: 0,
    deviationCaseChoice: null,
    deviationCaseComplete: false,
    quizScore: 0,
    quizComplete: false,
    openDocument: null,
    viewedDocuments: [],
    viewedPanels: [],
    dashboardActive: false,
    feedbackMessage: '',
    feedbackType: ''
  })
}));
