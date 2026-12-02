import type {GuardDoorState} from '../components/tabletting/hero/guardDoorModel';
import { create } from 'zustand';

export type TablettingStep =
  | 'idle'
  | 'line_clearance'
  | 'material_check'
  | 'machine_setup'
  | 'compression'
  | 'ipc_check'
  | 'documentation'
  | 'completed';

export type MachineStatus = 'OFF' | 'READY' | 'RUNNING' | 'WARNING';

interface TablettingState {
  guardDoorState: GuardDoorState;
  requestGuardOpen: () => boolean;
  requestGuardClose: () => boolean;
  finishGuardTransition: (from: GuardDoorState) => void;
  step: TablettingStep;
  status: MachineStatus;
  message: string;
  errorFeedback: string | null;
  score: number;

  // Line Clearance Checklist
  checklist: {
    areaClean: boolean;
    noPreviousBatch: boolean;
    machineCleaned: boolean;
    documentsReady: boolean;
    punchesVerified: boolean;
  };

  // Machine Parameters
  params: {
    targetWeight: number;    // mg (Target: 500)
    compressionForce: number; // kN (Target: 8-12)
    turretSpeed: number;      // RPM (Target: 30-60)
  };

  // IPC Results
  ipcData: {
    actualWeight: number;
    hardness: number;
    thickness: number;
    defects: string[];
  };

  // Actions
  setStep: (step: TablettingStep) => void;
  updateChecklist: (key: keyof TablettingState['checklist'], value: boolean) => void;
  completeLineClearance: () => void;
  setMachineParams: (params: Partial<TablettingState['params']>) => void;
  toggleMachine: () => void;
  startMachine: () => void;
  stopMachine: () => void;
  performIPC: () => void;
  addScore: (points: number) => void;
  reset: () => void;
}

export const useTablettingStore = create<TablettingState>((set, get) => ({
  guardDoorState: 'CLOSED',
  step: 'idle',
  status: 'OFF',
  message: 'Selamat datang di Ruang Tabletting. Mulailah dengan melakukan Line Clearance.',
  errorFeedback: null,
  score: 0,

  checklist: {
    areaClean: false,
    noPreviousBatch: false,
    machineCleaned: false,
    documentsReady: false,
    punchesVerified: false,
  },

  params: {
    targetWeight: 0,
    compressionForce: 0,
    turretSpeed: 0,
  },

  ipcData: {
    actualWeight: 0,
    hardness: 0,
    thickness: 0,
    defects: [],
  },

  requestGuardOpen: () => {
    const {status,guardDoorState}=get();
    if(status!=='OFF'){set({errorFeedback:'Pintu pengaman terkunci saat mesin beroperasi.'});return false;}
    if(guardDoorState!=='CLOSED')return false;
    set({guardDoorState:'OPENING',errorFeedback:null});return true;
  },
  requestGuardClose: () => {
    if(get().guardDoorState!=='OPEN')return false;
    set({guardDoorState:'CLOSING',errorFeedback:null});return true;
  },
  finishGuardTransition: (from) => {
    if(get().guardDoorState!==from)return;
    if(from==='OPENING')set({guardDoorState:'OPEN'});
    if(from==='CLOSING')set({guardDoorState:'CLOSED'});
  },
  setStep: (step) => set({ step }),

  updateChecklist: (key, value) => set((state) => ({
    checklist: { ...state.checklist, [key]: value }
  })),

  completeLineClearance: () => {
    const { checklist } = get();
    const allChecked = Object.values(checklist).every(v => v);

    if (allChecked) {
      set({
        step: 'material_check',
        message: 'Line Clearance Selesai. Silahkan periksa granul dan Batch Record.',
        score: get().score + 20,
        errorFeedback: null
      });
    } else {
      set({ errorFeedback: 'Line clearance belum lengkap. Semua poin harus diperiksa!' });
    }
  },

  setMachineParams: (newParams) => set((state) => ({
    params: { ...state.params, ...newParams }
  })),

  toggleMachine: () => {
    const { step, params, status } = get();

    if (status === 'RUNNING') {
      set({ status: 'READY', message: 'Mesin Berhenti.' });
      return;
    }

    if(get().guardDoorState!=='CLOSED'){set({errorFeedback:'Tutup pintu pengaman sebelum menjalankan mesin.'});return;}
    if (step !== 'machine_setup' && step !== 'compression') {
      set({ errorFeedback: 'SOP Violation: Mesin tidak boleh dijalankan sebelum setup parameter selesai.' });
      return;
    }

    // Validate parameters
    const isWeightOk = params.targetWeight === 500;
    const isForceOk = params.compressionForce >= 8 && params.compressionForce <= 12;
    const isSpeedOk = params.turretSpeed >= 30 && params.turretSpeed <= 60;

    if (isWeightOk && isForceOk && isSpeedOk) {
      set({
        status: 'RUNNING',
        step: 'compression',
        message: 'Mesin sedang berjalan. Turret berputar dan tablet sedang dikompresi.',
        score: get().score + 20,
        errorFeedback: null
      });
    } else {
      set({
        status: 'WARNING',
        errorFeedback: 'Parameter mesin di luar rentang standar CPOB!'
      });
    }
  },

  startMachine: () => {
    if(get().guardDoorState!=='CLOSED'){set({errorFeedback:'Tutup pintu pengaman sebelum menjalankan mesin.'});return;}

    console.log('📍 startMachine() called');
    const { step, params } = get();
    console.log('  Step:', step);
    console.log('  Params:', params);

    // Auto-setup for testing if params are empty
    if (params.targetWeight === 0 && params.compressionForce === 0 && params.turretSpeed === 0) {
      console.log('  🔧 Auto-setting parameters for visual testing');
      set({
        params: { targetWeight: 500, compressionForce: 10, turretSpeed: 45 },
        status: 'RUNNING',
        step: 'compression',
        message: 'Mesin dijalankan (Auto-Setup Demo).',
        errorFeedback: null
      });
      return;
    }

    if (step !== 'machine_setup' && step !== 'compression') {
      console.log('  ❌ SOP Violation: Wrong step');
      set({ errorFeedback: 'SOP Violation: Mesin tidak boleh dijalankan sebelum setup parameter selesai.' });
      return;
    }

    // Validate parameters
    const isWeightOk = params.targetWeight === 500;
    const isForceOk = params.compressionForce >= 8 && params.compressionForce <= 12;
    const isSpeedOk = params.turretSpeed >= 30 && params.turretSpeed <= 60;

    console.log('  Validation:', { isWeightOk, isForceOk, isSpeedOk });

    if (isWeightOk && isForceOk && isSpeedOk) {
      console.log('  ✅ All parameters valid, starting machine...');
      set({
        status: 'RUNNING',
        step: 'compression',
        message: 'Mesin sedang berjalan. Turret berputar dan tablet sedang dikompresi.',
        score: get().score + 20,
        errorFeedback: null
      });
      console.log('  ✅ Machine started! Status: RUNNING');
    } else {
      console.log('  ⚠️ Parameters invalid, setting WARNING');
      set({
        status: 'WARNING',
        errorFeedback: 'Parameter mesin di luar rentang standar CPOB!'
      });
    }
  },

  stopMachine: () => {
    console.log('📍 stopMachine() called');
    set({
      status: 'OFF',
      message: 'Mesin Berhenti.'
    });
    console.log('  ✅ Machine stopped! Status: OFF');
  },

  performIPC: () => {
    const { params } = get();
    const isForceHigh = params.compressionForce > 12;
    const isForceLow = params.compressionForce < 8;

    set({
      step: 'ipc_check',
      ipcData: {
        actualWeight: params.targetWeight + (Math.random() * 4 - 2),
        hardness: isForceHigh ? 15 : (isForceLow ? 4 : 10),
        thickness: 4.2,
        defects: isForceLow ? ['Friebility High'] : (isForceHigh ? ['Capping Potential'] : [])
      },
      message: 'Pemeriksaan IPC Selesai. Silahkan cek hasil pada tablet hardness tester.'
    });
  },

  addScore: (points) => set((state) => ({ score: state.score + points })),

  reset: () => set({
    guardDoorState: 'CLOSED',
    step: 'idle',
    status: 'OFF',
    message: 'Selamat datang di Ruang Tabletting. Mulailah dengan melakukan Line Clearance.',
    errorFeedback: null,
    score: 0,
    checklist: {
      areaClean: false,
      noPreviousBatch: false,
      machineCleaned: false,
      documentsReady: false,
      punchesVerified: false,
    },
    params: { targetWeight: 0, compressionForce: 0, turretSpeed: 0 }
  })
}));
