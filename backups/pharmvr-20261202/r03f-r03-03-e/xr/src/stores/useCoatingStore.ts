import { createSceneActivityRun } from '../services/sceneActivityRun';
import { create } from 'zustand';

const activity = createSceneActivityRun('coating');

export type CoatingStep = 
  | 'idle' 
  | 'room_status_check'
  | 'line_clearance' 
  | 'material_check'
  | 'preheating'
  | 'coating_process' 
  | 'drying'
  | 'qc_sampling'
  | 'completed';

export type MachineStatus = 'OFF' | 'PREHEATING' | 'RUNNING' | 'DRYING' | 'READY' | 'WARNING';

interface CoatingState {
  step: CoatingStep;
  status: MachineStatus;
  message: string;
  errorFeedback: string | null;
  score: number;
  
  // Checklist
  checklist: {
    previousProductRemoved: boolean;
    areaCleaned: boolean;
    equipmentCleaned: boolean;
    batchRecordReady: boolean;
    materialApproved: boolean;
  };

  // Machine State
  panRotation: boolean;
  sprayActive: boolean;
  dryingActive: boolean;
  preheatActive: boolean;

  // QC Data
  qcResults: {
    appearance: string;
    weightGain: string;
    uniformity: string;
    defects: string[];
  };

  lineClearanceConfirmed: boolean;
  solutionPrepared: boolean;
  tabletsLoaded: boolean;
  coatingRunPerformed: boolean;
  qcPerformed: boolean;
  prepareSolution: () => void;
  loadTablets: () => void;

  // Actions
  setStep: (step: CoatingStep) => void;
  updateChecklist: (key: keyof CoatingState['checklist'], value: boolean) => void;
  completeRoomCheck: () => void;
  completeLineClearance: () => void;
  togglePreheat: () => void;
  toggleSpray: () => void;
  toggleDrying: () => void;
  startAll: () => void;
  stopAll: () => void;
  performQC: () => void;
  reset: () => void;
}

export const useCoatingStore = create<CoatingState>((set, get) => ({
  lineClearanceConfirmed: false,
  solutionPrepared: false,
  tabletsLoaded: false,
  coatingRunPerformed: false,
  qcPerformed: false,
  step: 'idle',
  status: 'OFF',
  message: 'Selamat datang. Periksa status ruangan sebelum memulai proses coating.',
  errorFeedback: null,
  score: 0,
  
  checklist: {
    previousProductRemoved: false,
    areaCleaned: false,
    equipmentCleaned: false,
    batchRecordReady: false,
    materialApproved: false,
  },

  panRotation: false,
  sprayActive: false,
  dryingActive: false,
  preheatActive: false,

  qcResults: {
    appearance: 'Pending',
    weightGain: '0%',
    uniformity: 'Pending',
    defects: []
  },

  setStep: (step) => set({ step }),

  updateChecklist: (key, value) => set((state) => ({
    checklist: { ...state.checklist, [key]: value }
  })),

  completeRoomCheck: () => {
    set({ 
      step: 'line_clearance', 
      message: 'Status ruangan OK. Silahkan lakukan Line Clearance.',
      score: get().score + 10 
    });
  },

  completeLineClearance: () => {
    const { checklist } = get();
    const allChecked = Object.values(checklist).every(v => v);
    
    if (allChecked && activity.mark('line_clearance')) {
      set({ 
        lineClearanceConfirmed: true,
        step: 'material_check', 
        message: 'Line Clearance Selesai. Siapkan larutan penyalut dan periksa tablet inti.',
        score: get().score + 20,
        errorFeedback: null
      });
    } else {
      set({ errorFeedback: 'Line clearance belum lengkap! Semua poin harus diperiksa sesuai SOP.' });
    }
  },

  prepareSolution: () => {
    if (!Object.values(get().checklist).every(Boolean) || !activity.mark('solution', ['line_clearance'], ['prepare_solution'])) {
      set({ errorFeedback: 'Selesaikan line clearance dan verifikasi material terlebih dahulu.' });
      return;
    }
    set({ solutionPrepared: true, errorFeedback: null, message: 'Larutan penyalut disiapkan pada tangki.' });
  },

  loadTablets: () => {
    if (get().panRotation || get().sprayActive || !activity.mark('tablets', ['solution'], ['load_tablets'])) {
      set({ errorFeedback: 'Konfirmasi larutan dan hentikan mesin sebelum memuat tablet inti.' });
      return;
    }
    set({ tabletsLoaded: true, errorFeedback: null, message: 'Tablet inti dimuat ke pan.' });
  },

  togglePreheat: () => {
    const { step, preheatActive } = get();
    if (step !== 'material_check' && step !== 'preheating' && step !== 'coating_process') {
      set({ errorFeedback: 'SOP Violation: Preheating hanya dilakukan setelah Line Clearance selesai.' });
      return;
    }
    set({ 
      preheatActive: !preheatActive,
      status: !preheatActive ? 'PREHEATING' : 'READY',
      step: 'preheating',
      message: !preheatActive ? 'Proses Preheating dimulai. Menunggu suhu drum mencapai 65C.' : 'Preheating dihentikan.',
      errorFeedback: null
    });
  },

  toggleRotation: () => {
    const { step, panRotation } = get();
    if (step === 'idle' || step === 'line_clearance') {
      set({ errorFeedback: 'SOP Violation: Jangan memutar pan sebelum persiapan selesai.' });
      return;
    }
    set({ panRotation: !panRotation, message: !panRotation ? 'Drum berputar. Tablet bergerak di dalam pan.' : 'Drum berhenti.' });
  },

  toggleSpray: () => {
    const { panRotation, sprayActive } = get();
    if (!panRotation && !sprayActive) {
      set({ errorFeedback: 'SOP Violation: Spraying dilarang jika drum tidak berputar! (Bahaya overwetting)' });
      return;
    }
    if (!sprayActive && activity.mark('coating', ['tablets'], ['run_coating'])) set({ coatingRunPerformed: true });
    set({ 
      sprayActive: !sprayActive, 
      step: 'coating_process',
      status: !sprayActive ? 'RUNNING' : 'READY',
      message: !sprayActive ? 'Spraying aktif. Larutan penyalut disemprotkan ke tablet.' : 'Spraying dihentikan.' 
    });
  },

  toggleDrying: () => {
    const { dryingActive } = get();
    set({ 
      dryingActive: !dryingActive, 
      status: !dryingActive ? 'DRYING' : 'READY',
      step: 'drying',
      message: !dryingActive ? 'Proses pengeringan aktif. Aliran udara panas masuk ke drum.' : 'Drying dihentikan.' 
    });
  },

  performQC: () => {
    if (!get().dryingActive || !activity.mark('qc', ['coating'], ['coating_qc'])) {
      set({ errorFeedback: 'Jalankan coating dan drying sebelum QC sampling.' });
      return;
    }
    set({ qcPerformed: true, errorFeedback: null });
    set({
      step: 'qc_sampling',
      qcResults: {
        appearance: 'Uniform & Smooth',
        weightGain: '3.2%',
        uniformity: 'Meets CPOB Standards',
        defects: []
      },
      message: 'Pemeriksaan QC Selesai. Hasil menunjukkan kualitas tablet memenuhi spesifikasi.',
      score: get().score + 50
    });
  },

  startAll: () => {
    if (activity.mark('coating', ['tablets'], ['run_coating'])) set({ coatingRunPerformed: true });
    set({
      panRotation: true,
      sprayActive: true,
      dryingActive: true,
      preheatActive: true,
      status: 'RUNNING',
      step: 'coating_process',
      message: 'Mesin ON: Proses coating berjalan. Larutan mengalir dan drum berputar.',
      errorFeedback: null,
    });
  },

  stopAll: () => {
    set({
      panRotation: false,
      sprayActive: false,
      dryingActive: false,
      preheatActive: false,
      status: 'OFF',
      message: 'EMERGENCY STOP — Semua sistem dihentikan.',
      errorFeedback: null,
    });
  },

  reset: () => {
    activity.reset();
    set({
    lineClearanceConfirmed: false, solutionPrepared: false, tabletsLoaded: false, coatingRunPerformed: false, qcPerformed: false,
    qcResults: { appearance: 'Pending', weightGain: '0%', uniformity: 'Pending', defects: [] },
    step: 'idle',
    status: 'OFF',
    message: 'Selamat datang. Periksa status ruangan sebelum memulai proses coating.',
    errorFeedback: null,
    score: 0,
    checklist: {
      previousProductRemoved: false,
      areaCleaned: false,
      equipmentCleaned: false,
      batchRecordReady: false,
      materialApproved: false,
    },
    panRotation: false,
    sprayActive: false,
    dryingActive: false,
    preheatActive: false
    });
  },
}));
