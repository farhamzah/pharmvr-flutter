import { createSceneActivityRun } from '../services/sceneActivityRun';
import { recordSceneSteps, recordSceneDetail, blisterSetupEvidence } from '../services/sceneEvidence';
import { create } from 'zustand';

const activity = createSceneActivityRun('blistering');

export type BlisterStatus = 'IDLE' | 'STARTING' | 'RUNNING' | 'STOPPING' | 'ERROR';
export type SampleDefect = 'NONE' | 'EMPTY_CAVITY' | 'BROKEN_TABLET' | 'POOR_SEALING' | 'ILLEGIBLE_BATCH';

export type ApprenticePhase = 'MODELING' | 'COACHING' | 'SCAFFOLDING' | 'REFLECTION' | 'EXPLORATION';

interface BlisterState {
  // Machine State
  status: BlisterStatus;
  speed: number;
  sealingTemp: number;
  batchNumber: string;
  
  // Pedagogy State
  phase: ApprenticePhase;
  currentStep: number;
  viraMessage: string;
  showSummary: boolean;
  errors: string[];
  
  // Checklist State
  checklist: {
    areaClean: boolean;
    noPreviousBatch: boolean;
    pvcCodeVerified: boolean;
    foilCodeVerified: boolean;
    hmiSet: boolean;
    materialVerified: boolean;
    lineClearanceDone: boolean;
    tempValidated: boolean;
    batchValidated: boolean;
  };
  
  // Interaction State
  heldSample: SampleDefect | null;
  score: number;
  feedback: { message: string; type: 'SUCCESS' | 'ERROR' | 'INFO' } | null;
  
  packagingRecord: { batch: string; sealingTemp: number; speed: number; sample: SampleDefect; disposition: 'accepted' | 'rejected'; leakTest: 'not_recorded' | 'performed' } | null;
  inspectedSample: { sample: SampleDefect; disposition: 'accepted' | 'rejected' } | null;
  leakTestSample: SampleDefect | null;
  leakTestPerformed: boolean;
  placeLeakTestSample: () => void;
  performLeakTest: () => void;
  submitPackagingRecord: () => void;
  resetEvidence: () => void;

  // Actions
  setStatus: (status: BlisterStatus) => void;
  setSpeed: (speed: number) => void;
  setSealingTemp: (temp: number) => void;
  setBatchNumber: (batch: string) => void;
  setStep: (step: number) => void;
  toggleChecklist: (key: keyof BlisterState['checklist']) => void;
  grabSample: (defect: SampleDefect) => void;
  dropInReject: () => void;
  dropInSuccess: () => void;
  showFeedback: (message: string, type: 'SUCCESS' | 'ERROR' | 'INFO') => void;
  clearFeedback: () => void;
}

export const useBlisterStore = create<BlisterState>((set, get) => ({
  packagingRecord: null,
  inspectedSample: null,
  leakTestSample: null,
  leakTestPerformed: false,
  status: 'IDLE',
  speed: 0,
  sealingTemp: 145,
  batchNumber: 'BLST-001',
  
  phase: 'MODELING',
  currentStep: 1,
  viraMessage: 'Selamat datang di Ruang Blistering. Mari mulai dengan STEP 1: LINE CLEARANCE.',
  showSummary: false,
  errors: [],
  
  checklist: {
    areaClean: false,
    noPreviousBatch: false,
    pvcCodeVerified: false,
    foilCodeVerified: false,
    hmiSet: false,
    materialVerified: false,
    lineClearanceDone: false,
    tempValidated: false,
    batchValidated: false,
  },
  
  heldSample: null,
  score: 0,
  feedback: null,
  
  setStatus: (status) => {
    const { currentStep } = get();
    
    if (status === 'RUNNING' && currentStep < 4) {
      set({ currentStep: 4, viraMessage: 'STEP 4: PROSES PRODUKSI SEDANG BERJALAN.' });
    }
    
    set({ status, speed: status === 'RUNNING' ? 145 : 0 });
    if (status === 'RUNNING') {
      activity.mark('run');
      recordSceneSteps('blistering', ['run_blistering']);
      set({ feedback: { message: 'MESIN BERJALAN (RUNNING)', type: 'SUCCESS' } });
    }
  },
  
  setSpeed: (speed) => set({ speed }),
  setSealingTemp: (sealingTemp) => set({ sealingTemp }),
  setBatchNumber: (batchNumber) => set({ batchNumber }),
  setStep: (currentStep) => set({ currentStep }),
  
  toggleChecklist: (key) => {
    const { currentStep, checklist, score } = get();
    if (currentStep === 1 && key === 'lineClearanceDone') {
       set({ currentStep: 2, viraMessage: 'STEP 2: SILAKAN SETUP ROLL FILM & FOIL.' });
    }
    set((state) => ({
      checklist: { ...state.checklist, [key]: !state.checklist[key] },
      score: !state.checklist[key] ? state.score + 10 : state.score - 10
    }));
    recordSceneSteps('blistering', blisterSetupEvidence(get().checklist.pvcCodeVerified, get().checklist.foilCodeVerified));
  },
  
  grabSample: (defect) => {
    const { currentStep } = get();
    if (currentStep < 4) {
      set({ feedback: { message: 'JALANKAN MESIN TERLEBIH DAHULU!', type: 'ERROR' } });
      return;
    }
    if (activity.has('run')) activity.mark('sample');
    set({ heldSample: defect, currentStep: 5, feedback: { message: `MEMERIKSA SAMPEL: ${defect.replace('_', ' ')}`, type: 'INFO' } });
  },
  
  dropInReject: () => {
    const { heldSample, score } = get();
    if (!heldSample) return;
    
    if (heldSample !== 'NONE') {
      if (activity.mark('inspection', ['run', 'sample'])) set({ inspectedSample: { sample: heldSample, disposition: 'rejected' } });
      set({ 
        score: score + 20, 
        heldSample: null, 
        feedback: { message: 'TEPAT! PRODUK REJECT DIMASUKKAN KE BIN.', type: 'SUCCESS' } 
      });
    } else {
      set({ 
        score: Math.max(0, score - 15), 
        heldSample: null, 
        feedback: { message: 'SALAH! INI BLISTER NORMAL.', type: 'ERROR' } 
      });
    }
  },
  
  dropInSuccess: () => {
    const { heldSample, score } = get();
    if (!heldSample) return;
    
    if (heldSample === 'NONE') {
      if (activity.mark('inspection', ['run', 'sample'])) set({ inspectedSample: { sample: heldSample, disposition: 'accepted' } });
      set({ 
        score: score + 20, 
        heldSample: null, 
        feedback: { message: 'BAGUS! BLISTER LOLOS QC.', type: 'SUCCESS' } 
      });
    } else {
      set({ 
        score: Math.max(0, score - 20), 
        heldSample: null, 
        feedback: { message: `GAGAL! CACAT ${heldSample.replace('_', ' ')} TERLOLOSKAN!`, type: 'ERROR' } 
      });
    }
  },
  
  placeLeakTestSample: () => {
    const state = get();
    if (activity.has('leak_checked') || activity.has('leak_sample')) return;
    if (state.heldSample === null || !activity.mark('leak_sample', ['run', 'sample'])) {
      state.showFeedback('Ambil sampel dari proses berjalan sebelum menaruhnya di SEAL TEST.', 'ERROR');
      return;
    }
    set({ leakTestSample: state.heldSample, heldSample: null, leakTestPerformed: false });
    state.showFeedback('Sampel ditempatkan. Gunakan kontrol Periksa leak test di meja SEAL TEST.', 'INFO');
  },
  performLeakTest: () => {
    const state = get();
    if (activity.has('leak_checked')) return;
    if (state.leakTestSample === null || !activity.mark('leak_checked', ['leak_sample'], ['leak_test'])) {
      state.showFeedback('Tempatkan sampel di SEAL TEST sebelum melakukan pemeriksaan.', 'ERROR');
      return;
    }
    // Record the learner's check action only. No simulated numerical limit or product pass/fail claim.
    set({ leakTestPerformed: true, heldSample: state.leakTestSample });
    recordSceneDetail('blistering', 'blistering_leak_check_performed', {
      station: 'seal_test', action: 'performed', sample: state.leakTestSample,
    });
    state.showFeedback('Aksi pemeriksaan leak test dicatat. Sampel dapat disortir dan aktivitas dicatat di BMR.', 'INFO');
  },
  resetEvidence: () => { activity.reset(); set({ packagingRecord: null, inspectedSample: null,
    leakTestSample: null, leakTestPerformed: false, heldSample: null }); },
  submitPackagingRecord: () => {
    const state = get();
    if (activity.has('record')) return;
    if (!state.inspectedSample || !activity.has('inspection') || !state.batchNumber.trim()) {
      state.showFeedback('Jalankan mesin dan periksa/sortir sampel sebelum mencatat BMR.', 'ERROR');
      return;
    }
    if (!activity.mark('record', ['inspection'], ['record_blistering'])) return;
    // This is a record of performed simulation actions, not a fabricated leak-test result.
    set({ packagingRecord: { batch: state.batchNumber, sealingTemp: state.sealingTemp, speed: state.speed,
      ...state.inspectedSample, leakTest: activity.has('leak_checked') ? 'performed' : 'not_recorded' } });
    recordSceneDetail('blistering', 'blistering_packaging_record', { record: get().packagingRecord });
    state.showFeedback(activity.has('leak_checked')
      ? 'Aktivitas pengemasan dan aksi pemeriksaan leak test dicatat.'
      : 'Aktivitas pengemasan dicatat. Aksi leak test belum tercatat.', 'INFO');
  },

  showFeedback: (message, type) => set({ feedback: { message, type } }),
  clearFeedback: () => set({ feedback: null })
}));
