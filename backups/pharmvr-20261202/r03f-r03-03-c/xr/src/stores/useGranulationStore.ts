import { create } from 'zustand';

export type GranulationStep = 
  | 'idle' 
  | 'line_clearance' 
  | 'material_check'
  | 'hsg_operation' 
  | 'wet_sieving' 
  | 'drying' 
  | 'dry_sieving' 
  | 'documentation' 
  | 'quiz' 
  | 'completed';

export interface GranulationState {
  // Scenario State
  step: GranulationStep;
  message: string;
  errorFeedback: string | null;
  score: number;
  
  // Checklist / Line Clearance
  checklist: {
    roomClean: boolean;
    machineCleaned: boolean;
    noPreviousBatch: boolean;
    labelsCorrect: boolean;
    sopAvailable: boolean;
    materialApproved: boolean;
  };
  
  // Machine Parameters
  hsgPower: boolean;
  hsgStatus: 'OFF' | 'READY' | 'MIXING' | 'GRANULATING' | 'COMPLETE';
  fbdTemp: number;
  fbdTime: number;
  fbdStatus: 'OFF' | 'READY' | 'DRYING' | 'COMPLETE';
  sieveMotion: 'WET_SIEVE' | 'DRY_SIEVE' | null;
  moistureContent: number;
  
  // Inspection State
  inspectingMachine: 'HSG' | 'FBD' | 'WET_SIEVE' | 'DRY_SIEVE' | null;

  // Batch Record
  batchRecord: {
    productName: string;
    batchNumber: string;
    operatorName: string;
    submitted: boolean;
  };

  // Actions
  setStep: (step: GranulationStep) => void;
  setMessage: (message: string) => void;
  setErrorFeedback: (error: string | null) => void;
  updateChecklist: (key: keyof GranulationState['checklist'], value: boolean) => void;
  setInspectingMachine: (machine: 'HSG' | 'FBD' | 'WET_SIEVE' | 'DRY_SIEVE' | null) => void;
  setFBDParams: (temp: number, time: number) => void;
  
  // Sequence Validation
  canProceedTo: (targetStep: GranulationStep) => boolean;
  
  // Interaction Functions
  completeLineClearance: () => void;
  checkMaterials: () => void;
  toggleHSGPower: () => void;
  runHSGProcess: () => void;
  stopHSGProcess: () => void;
  runWetSieving: () => void;
  runFBDProcess: () => void;
  toggleFBDPower: () => void;
  stopFBDProcess: () => void;
  stopSieving: () => void;
  runDrySieving: () => void;
  submitBatch: (operator: string) => void;
  addScore: (points: number) => void;
  reset: () => void;
}

let hsgTimer:ReturnType<typeof setTimeout>|undefined;
let fbdTimer:ReturnType<typeof setTimeout>|undefined;
let sieveTimer:ReturnType<typeof setTimeout>|undefined;

export const useGranulationStore = create<GranulationState>((set, get) => ({
  step: 'idle',
  message: 'Selamat datang di Ruang Granulasi. Langkah pertama: Lakukan Line Clearance.',
  errorFeedback: null,
  score: 0,
  inspectingMachine: null,
  
  checklist: {
    roomClean: false,
    machineCleaned: false,
    noPreviousBatch: false,
    labelsCorrect: false,
    sopAvailable: false,
    materialApproved: false,
  },
  
  hsgPower: false,
  hsgStatus: 'OFF',
  fbdTemp: 25,
  fbdTime: 0,
  fbdStatus: 'OFF',
  moistureContent: 15,
  sieveMotion: null,
  
  batchRecord: {
    productName: 'Paracetamol 500mg',
    batchNumber: 'BT-PCM-2026',
    operatorName: '',
    submitted: false,
  },

  setStep: (step) => set({ step }),
  setMessage: (message) => set({ message, errorFeedback: null }),
  setErrorFeedback: (errorFeedback) => set({ errorFeedback }),
  setInspectingMachine: (machine) => set({ inspectingMachine: machine }),

  setFBDParams: (temp, time) => set({ fbdTemp: temp, fbdTime: time }),

  updateChecklist: (key, value) => set((state) => ({
    checklist: { ...state.checklist, [key]: value }
  })),

  canProceedTo: (targetStep) => {
    const { step } = get();
    const order: GranulationStep[] = [
      'idle', 'line_clearance', 'material_check', 'hsg_operation', 
      'wet_sieving', 'drying', 'dry_sieving', 'documentation', 'quiz', 'completed'
    ];
    const currentIndex = order.indexOf(step);
    const targetIndex = order.indexOf(targetStep);
    
    if (targetIndex > currentIndex + 1) {
      set({ errorFeedback: 'Proses tidak dapat dilanjutkan. Dalam CPOB, tahapan produksi harus mengikuti SOP dan terdokumentasi.' });
      return false;
    }
    return true;
  },

  completeLineClearance: () => {
    const { checklist, canProceedTo } = get();
    const allChecked = Object.values(checklist).every(v => v === true);
    
    if (!allChecked) {
      set({ errorFeedback: 'Selesaikan semua item checklist Line Clearance terlebih dahulu.' });
      return;
    }
    
    if (canProceedTo('material_check')) {
      set({ 
        step: 'material_check', 
        score: get().score + 20,
        message: 'Line Clearance SELESAI. Langkah 2: Periksa Bahan dan Batch Record.' 
      });
    }
  },

  checkMaterials: () => {
    const { canProceedTo } = get();
    if (canProceedTo('hsg_operation')) {
      set({ 
        step: 'hsg_operation', 
        score: get().score + 10,
        message: 'Bahan diverifikasi (QA APPROVED). Langkah 3: Operasikan High Shear Granulator.' 
      });
    }
  },

  toggleHSGPower: () => {
    const { hsgPower, hsgStatus, step } = get();
    if(hsgStatus==='GRANULATING'||hsgStatus==='MIXING')return;
    if (step !== 'hsg_operation') {
      set({ errorFeedback: 'Proses tidak dapat dilanjutkan. Belum waktunya mengoperasikan mesin ini.' });
      return;
    }
    set({ hsgPower: !hsgPower, hsgStatus: !hsgPower ? 'READY' : 'OFF' });
  },

  runHSGProcess: () => {
    const { hsgStatus, canProceedTo } = get();
    if (hsgStatus !== 'READY') return;
    
    set({ hsgStatus: 'GRANULATING', message: 'HSG: Proses Mixing & Granulasi sedang berjalan...' });
    
    hsgTimer=setTimeout(() => {
      hsgTimer=undefined;
      set({ 
        hsgStatus: 'COMPLETE', 
        step: 'wet_sieving',
        score: get().score + 20,
        message: 'Granulasi HSG selesai. Langkah 4: Lakukan Wet Sieving (Ayakan Basah).' 
      });
    }, 5000);
  },

  stopHSGProcess: () => {
    if(hsgTimer===undefined)return;
    clearTimeout(hsgTimer);
    hsgTimer=undefined;
    set({hsgStatus:'READY',message:'HSG dihentikan. Mesin siap diperiksa.'});
  },

  runWetSieving: () => {
    const { step, sieveMotion } = get();
    if(sieveMotion)return;
    if (step !== 'wet_sieving') {
       set({ errorFeedback: 'Proses tidak dapat dilanjutkan. Tahapan sebelumnya belum selesai.' });
       return;
    }
    
    set({sieveMotion:'WET_SIEVE',message:'Proses Wet Sieving sedang berjalan...'});
    sieveTimer=setTimeout(() => {
      sieveTimer=undefined;
      set({ 
        sieveMotion:null,
        step: 'drying',
        score: get().score + 10,
        message: 'Wet Sieving Selesai. Langkah 5: Pengeringan dengan Fluid Bed Dryer.' 
      });
    }, 4000);
  },

  runFBDProcess: () => {
    const { fbdTemp, step, fbdStatus } = get();
    if(fbdStatus==='DRYING')return;
    if (step !== 'drying') {
       set({ errorFeedback: 'Proses tidak dapat dilanjutkan. Tahapan sebelumnya belum selesai.' });
       return;
    }

    if (fbdTemp < 55 || fbdTemp > 65) {
      set({ errorFeedback: 'Peringatan CPOB: Atur suhu FBD ke rentang optimal (60°C ± 5°C).' });
      return;
    }

    set({ fbdStatus: 'DRYING', message: 'FBD: Proses Pengeringan sedang berjalan...' });
    
    fbdTimer=setTimeout(() => {
      fbdTimer=undefined;
      set({ 
        fbdStatus: 'COMPLETE', 
        step: 'dry_sieving',
        moistureContent: 2.8,
        score: get().score + 20,
        message: 'Pengeringan Selesai (Moisture: 2.8%). Langkah 6: Lakukan Dry Sieving (Ayakan Kering).' 
      });
    }, 6000);
  },

  toggleFBDPower: () => {
    const {step,fbdStatus}=get();
    if(step!=='drying'||fbdStatus==='DRYING')return;
    set({fbdStatus:fbdStatus==='READY'?'OFF':'READY'});
  },

  stopFBDProcess: () => {
    if(fbdTimer===undefined)return;
    clearTimeout(fbdTimer);
    fbdTimer=undefined;
    set({fbdStatus:'READY',message:'Aliran pengering dihentikan. Mesin siap diperiksa.'});
  },

  stopSieving: () => {
    if(sieveTimer===undefined)return;
    clearTimeout(sieveTimer);
    sieveTimer=undefined;
    set({sieveMotion:null,message:'Ayakan dihentikan. Periksa ruang ayak sebelum memulai kembali.'});
  },

  runDrySieving: () => {
    const { step, sieveMotion } = get();
    if (step !== 'dry_sieving'||sieveMotion) return;
    
    set({sieveMotion:'DRY_SIEVE',message:'Proses Dry Sieving sedang berjalan...'});
    sieveTimer=setTimeout(() => {
      sieveTimer=undefined;
      set({ 
        sieveMotion:null,
        step: 'documentation',
        score: get().score + 10,
        message: 'Dry Sieving Selesai. Langkah 7: Isi Dokumentasi Batch Record.' 
      });
    }, 4000);
  },

  submitBatch: (operator) => {
    const { step } = get();
    if (step !== 'documentation') return;
    
    set({ 
      batchRecord: { ...get().batchRecord, operatorName: operator, submitted: true },
      step: 'quiz',
      score: get().score + 10,
      message: 'Dokumentasi Disimpan. Langkah Terakhir: Kuis dan Refleksi.'
    });
  },

  addScore: (points) => set((state) => ({ score: state.score + points })),

  reset: () => {
    clearTimeout(hsgTimer);
    clearTimeout(fbdTimer);
    clearTimeout(sieveTimer);
    hsgTimer=fbdTimer=sieveTimer=undefined;
    set({
    sieveMotion:null,
    step: 'idle',
    message: 'Selamat datang di Ruang Granulasi. Langkah pertama: Lakukan Line Clearance.',
    errorFeedback: null,
    score: 0,
    inspectingMachine: null,
    checklist: {
      roomClean: false, machineCleaned: false, noPreviousBatch: false,
      labelsCorrect: false, sopAvailable: false, materialApproved: false,
    },
    hsgPower: false, hsgStatus: 'OFF',
    fbdStatus: 'OFF', fbdTemp: 25, fbdTime: 0,
    batchRecord: {
      productName: 'Paracetamol 500mg', batchNumber: 'BT-PCM-2026',
      operatorName: '', submitted: false,
    }
    });
  }
}));
