import { createSceneActivityRun } from '../services/sceneActivityRun';
import { recordSceneSteps, packingInspectionEvidence } from '../services/sceneEvidence';
import { create } from 'zustand';

const activity = createSceneActivityRun('secondary_packing');

export type PackingStatus = 'IDLE' | 'RUNNING' | 'ERROR' | 'FINISHED';
export type PackingStep = 'LOBBY' | 'LINE_CLEARANCE' | 'PRODUCTION' | 'REJECT_ACTION' | 'DOCUMENTATION' | 'SUMMARY';
export type RejectReason = 'WRONG_CODE' | 'WRONG_WEIGHT' | 'DAMAGED_CARTON' | null;

interface SecondaryPackingState {
  // Machine & Game State
  status: PackingStatus;
  trainingMode: 'IDLE' | 'ACTIVE' | 'FINISHED';
  currentStep: PackingStep;
  startTime: number;
  endTime: number;
  machineSpeed: number;
  
  // Counts & Scoring
  totalCount: number;
  successCount: number;
  rejectCount: number;
  score: {
    accuracy: number;
    gmpCompliance: number;
    timeSeconds: number;
    documentation: number;
  };

  // Checklist for Line Clearance
  checklist: {
    conveyorEmpty: boolean;
    tableClean: boolean;
    binEmpty: boolean;
    batchRecordReady: boolean;
    noPreviousMaterial: boolean;
  };
  
  // Game Logic
  wrongCartonIndex: number;
  wrongCartonSelected: boolean;
  selectedRejectReason: RejectReason;
  trainingStartTime: number;
  finalScore: {
    compliance: number;
    accuracy: number;
    documentation: number;
    time: number;
  };
  viraMessage: string;
  showWarning: boolean;
  activeHotspot: string | null;

  // Training Checklist (7 Milestone Steps)
  trainingChecklist: {
    line_clearance: boolean;
    cartoning_process: boolean;
    coding_vision: boolean;
    checkweigher_reject: boolean;
    manual_inspection: boolean;
    documentation: boolean;
    finished_goods: boolean;
  };
  activeStepIndex: number; // 0 to 6
  visitedHotspots: string[];
  lastWarning: string | null;

  cartoningSetupConfirmed: boolean;
  confirmCartoningSetup: () => void;

  // Actions
  startTraining: () => void;
  setStep: (step: PackingStep) => void;
  setActiveStepIndex: (index: number) => void;
  toggleChecklist: (key: keyof SecondaryPackingState['checklist']) => void;
  validateLineClearance: () => void;
  handleCartonSelect: (index: number) => void;
  selectRejectReason: (reason: RejectReason) => void;
  completeDocumentation: () => void;
  finishTraining: () => void;
  resetTraining: () => void;
  setStatus: (status: PackingStatus) => void;
  setActiveHotspot: (id: string | null) => void;
  visitHotspot: (id: string) => void;
}

export const useSecondaryPackingStore = create<SecondaryPackingState>((set, get) => ({
  cartoningSetupConfirmed: false,
  status: 'IDLE',
  trainingMode: 'IDLE',
  currentStep: 'LOBBY',
  startTime: 0,
  endTime: 0,
  machineSpeed: 60,
  
  totalCount: 0,
  successCount: 0,
  rejectCount: 0,
  score: {
    accuracy: 0,
    gmpCompliance: 0,
    timeSeconds: 0,
    documentation: 0,
  },

  checklist: {
    conveyorEmpty: false,
    tableClean: false,
    binEmpty: false,
    batchRecordReady: false,
    noPreviousMaterial: false,
  },

  wrongCartonIndex: 4,
  wrongCartonSelected: false,
  viraMessage: 'Selamat datang di GMP Challenge. Klik START untuk memulai!',
  showWarning: false,
  activeHotspot: null,
  selectedRejectReason: null,
  trainingStartTime: 0,
  finalScore: { compliance: 0, accuracy: 0, documentation: 0, time: 0 },
  trainingChecklist: {
    line_clearance: false,
    cartoning_process: false,
    coding_vision: false,
    checkweigher_reject: false,
    manual_inspection: false,
    documentation: false,
    finished_goods: false,
  },
  activeStepIndex: 0,
  visitedHotspots: [],
  lastWarning: null,

  startTraining: () => set({ 
    trainingMode: 'ACTIVE',
    currentStep: 'LINE_CLEARANCE', 
    trainingStartTime: Date.now(),
    viraMessage: 'Langkah 1: Lakukan Line Clearance. Verifikasi SOP di pintu masuk.' 
  }),

  setStep: (step) => set({ currentStep: step }),
  setActiveStepIndex: (index) => set({ activeStepIndex: index }),

  visitHotspot: (id) => {
    const { trainingChecklist, visitedHotspots, activeStepIndex } = get();
    
    const stepMap: Record<string, keyof SecondaryPackingState['trainingChecklist']> = {
      'sop_info': 'line_clearance',
      'magazine_info': 'cartoning_process',
      'leaflet_info': 'cartoning_process',
      'cartoning_info': 'cartoning_process',
      'hmi_info': 'coding_vision',
      'coding_info': 'coding_vision',
      'vision_info': 'coding_vision',
      'weigher_info': 'checkweigher_reject',
      'reject_info': 'checkweigher_reject',
      'inspection_info': 'manual_inspection',
      'doc_center_info': 'documentation',
      'finished_info': 'finished_goods'
    };

    const stepId = stepMap[id];
    if (!stepId) return;
    activity.mark(id);

    const stepOrder: (keyof SecondaryPackingState['trainingChecklist'])[] = [
      'line_clearance', 'cartoning_process', 'coding_vision', 
      'checkweigher_reject', 'manual_inspection', 'documentation', 'finished_goods'
    ];
    
    const hotspotStepIndex = stepOrder.indexOf(stepId);
    let warning = null;
    
    if (hotspotStepIndex > activeStepIndex + 1) {
       warning = "Peringatan: Anda melewati langkah penting dalam alur proses!";
    }

    set((state) => {
      const newChecklist = { ...state.trainingChecklist, [stepId]: true };
      let nextActiveIndex = state.activeStepIndex;
      if (hotspotStepIndex === state.activeStepIndex) {
         nextActiveIndex = Math.min(6, hotspotStepIndex + 1);
      }

      return {
        trainingChecklist: newChecklist,
        activeStepIndex: nextActiveIndex,
        visitedHotspots: state.visitedHotspots.includes(id) ? state.visitedHotspots : [...state.visitedHotspots, id],
        lastWarning: warning,
        viraMessage: warning || `Materi ${id.replace('_info','').toUpperCase()} dipelajari. Lanjutkan.`
      };
    });
    recordSceneSteps('secondary_packing', packingInspectionEvidence(get().visitedHotspots));
  },

  toggleChecklist: (key) => set((state) => ({
    checklist: { ...state.checklist, [key]: !state.checklist[key] }
  })),

  validateLineClearance: () => {
    const { checklist } = get();
    const allChecked = Object.values(checklist).every(v => v);
    if (allChecked) {
      activity.mark('line_clearance');
      set((state) => ({ 
        trainingChecklist: { ...state.trainingChecklist, line_clearance: true },
        activeStepIndex: 1,
        showWarning: false,
        viraMessage: 'Line Clearance Passed! Masuk ke proses Cartoning.' 
      }));
    } else {
      set({ showWarning: true, viraMessage: 'Peringatan: Ada titik pemeriksaan yang terlewatkan!' });
    }
  },

  confirmCartoningSetup: () => {
    if (!Object.values(get().checklist).every(Boolean) || !activity.mark('setup',
      ['line_clearance', 'magazine_info', 'leaflet_info', 'coding_info'], ['cartoning_setup'])) {
      set({ showWarning: true, viraMessage: 'Validasi line clearance, lalu periksa carton magazine, leaflet, dan coding sebelum konfirmasi setup.' });
      return;
    }
    set({ cartoningSetupConfirmed: true, showWarning: false, viraMessage: 'Setup carton, leaflet, dan coding dikonfirmasi.' });
  },

  handleCartonSelect: (index) => {
    const { currentStep, wrongCartonIndex } = get();
    if (index === wrongCartonIndex) {
      set((state) => ({ 
        status: 'ERROR',
        trainingChecklist: { ...state.trainingChecklist, checkweigher_reject: true },
        activeStepIndex: 4,
        viraMessage: 'Produk reject ditemukan! Bagus. Lanjutkan ke inspeksi manual.' 
      }));
    }
  },

  selectRejectReason: (reason) => {
    set({ 
      selectedRejectReason: reason,
      currentStep: 'DOCUMENTATION',
      viraMessage: 'Alasan dipilih. Sekarang selesaikan dokumentasi pada Batch Record.'
    });
  },

  completeDocumentation: () => {
    set((state) => ({ 
      trainingChecklist: { ...state.trainingChecklist, documentation: true },
      activeStepIndex: 6,
      status: 'FINISHED',
      viraMessage: 'Dokumentasi selesai. Verifikasi produk jadi di Pallet.'
    }));
  },

  finishTraining: () => {
    if (get().trainingChecklist.documentation && get().trainingChecklist.finished_goods) recordSceneSteps('secondary_packing', ['final_pack']);
    const { trainingStartTime, selectedRejectReason, checklist } = get();
    const duration = Math.floor((Date.now() - trainingStartTime) / 1000);
    
    const compliance = Object.values(checklist).filter(v => v).length * 20;
    const accuracy = selectedRejectReason === 'WRONG_CODE' ? 100 : 0;
    const documentation = 100;
    const timeScore = Math.max(0, 100 - Math.floor(duration / 2));

    set({ 
      trainingMode: 'FINISHED',
      currentStep: 'SUMMARY',
      finalScore: { compliance, accuracy, documentation, time: timeScore },
      viraMessage: 'Selamat! Anda telah menyelesaikan GMP Challenge.'
    });
  },

  resetTraining: () => {
    activity.reset();
    set({
    cartoningSetupConfirmed: false,
    checklist: { conveyorEmpty: false, tableClean: false, binEmpty: false, batchRecordReady: false, noPreviousMaterial: false },
    status: 'IDLE',
    trainingMode: 'IDLE',
    currentStep: 'LOBBY',
    activeStepIndex: 0,
    trainingChecklist: {
      line_clearance: false, cartoning_process: false, coding_vision: false,
      checkweigher_reject: false, manual_inspection: false, documentation: false, finished_goods: false,
    },
    visitedHotspots: [],
    lastWarning: null,
    viraMessage: 'Siap memulai simulasi kembali.'
    });
  },

  setStatus: (status) => set({ status }),
  setActiveHotspot: (id) => set({ activeHotspot: id })
}));
