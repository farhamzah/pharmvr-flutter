import { createSceneActivityRun } from '../services/sceneActivityRun';
import { create } from 'zustand';

const REQUIRED_MIXING_MATERIALS = ['DRIED_GRANULES', 'MAGNESIUM_STEARATE', 'AEROSIL'];
const ADMIN_DIRECT_MACHINE_ROLES = new Set(['admin', 'super_admin', 'superadmin']);

export function canDirectOperateMixingMachine(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const user = JSON.parse(window.localStorage.getItem('pharmvr_user') || 'null');
    return ADMIN_DIRECT_MACHINE_ROLES.has(String(user?.role ?? '').toLowerCase());
  } catch {
    return false;
  }
}

const activity = createSceneActivityRun('final_mixing');
let mixingRun = 0;

export type MixingStep = 
  | 'LINE_CLEARANCE'
  | 'CHECK_MATERIAL'
  | 'LOAD_GRANULES'
  | 'ADD_MG_STEARATE'
  | 'ADD_AEROSIL'
  | 'LOCK_SAFETY'
  | 'START_MIXING'
  | 'RECORD_BMR'
  | 'TRANSFER_OUT';

interface MixingMessage {
  text: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

interface MixingState {
  status: 'IDLE' | 'RUNNING' | 'COMPLETED' | 'ERROR';
  activeStepIndex: number;
  steps: { id: MixingStep; label: string; completed: boolean }[];
  machineSpeed: number;
  mixingTime: number; 
  isSafetyGuardClosed: boolean;
  isClamped: boolean;
  isLineClearanceDone: boolean;
  lineClearanceChecklist: { id: string; label: string; done: boolean }[];
  verifiedMaterials: string[];
  isGranulesLoaded: boolean;
  isMgStearateAdded: boolean;
  isAerosilAdded: boolean;
  isDataRecorded: boolean;
  mixingProgress: number;
  mixingCycleCompleted: boolean;
  message: MixingMessage | null;
  narration: string | null;
  
  // Actions
  nextStep: () => void;
  setStep: (index: number) => void;
  setMachineStatus: (status: MixingState['status']) => void;
  toggleSafetyGuard: () => void;
  toggleClamp: () => void;
  verifyMaterial: (materialId: string) => void;
  toggleLineClearanceItem: (id: string) => void;
  completeLineClearance: () => void;
  loadGranules: () => void;
  addExcipient: (type: 'MG_STEARATE' | 'AEROSIL') => void;
  startMixing: () => void;
  stopMixing: () => void;
  emergencyStop: () => void;
  recordData: () => void;
  setMessage: (text: string, type: MixingMessage['type']) => void;
  setNarration: (text: string | null) => void;
  resetTraining: () => void;
}

export const useMixingStore = create<MixingState>((set, get) => ({
  status: 'IDLE',
  activeStepIndex: 0,
  machineSpeed: 0,
  mixingTime: 0,
  isSafetyGuardClosed: true,
  isClamped: false,
  isLineClearanceDone: false,
  isGranulesLoaded: false,
  isMgStearateAdded: false,
  isAerosilAdded: false,
  isDataRecorded: false,
  mixingProgress: 0,
  mixingCycleCompleted: false,
  lineClearanceChecklist: [
    { id: 'ROOM_CLEAN', label: 'Room clean', done: false },
    { id: 'PREV_BATCH', label: 'Previous batch removed', done: false },
    { id: 'EQUIP_CLEAN', label: 'Equipment clean', done: false },
    { id: 'AREA_CLEAR', label: 'Material area clear', done: false },
    { id: 'BMR_READY', label: 'BMR available', done: false },
  ],
  verifiedMaterials: [],
  message: null,
  narration: null,
  steps: [
    { id: 'LINE_CLEARANCE', label: 'Line clearance', completed: false },
    { id: 'CHECK_MATERIAL', label: 'Check material', completed: false },
    { id: 'LOAD_GRANULES', label: 'Load dried granules', completed: false },
    { id: 'ADD_MG_STEARATE', label: 'Add Mg Stearate', completed: false },
    { id: 'ADD_AEROSIL', label: 'Add Aerosil', completed: false },
    { id: 'LOCK_SAFETY', label: 'Lock clamp and guard', completed: false },
    { id: 'START_MIXING', label: 'Start mixing', completed: false },
    { id: 'RECORD_BMR', label: 'Record BMR', completed: false },
    { id: 'TRANSFER_OUT', label: 'Transfer to compression', completed: false },
  ],

  setMessage: (text, type) => {
    set({ message: { text, type } });
    setTimeout(() => set({ message: null }), 5000);
  },

  setNarration: (text) => set({ narration: text }),

  toggleLineClearanceItem: (id) => set((state) => ({
    lineClearanceChecklist: state.lineClearanceChecklist.map(item => 
      item.id === id ? { ...item, done: !item.done } : item
    )
  })),

  completeLineClearance: () => {
    const allDone = get().lineClearanceChecklist.every(item => item.done);
    if (!allDone) {
      get().setMessage('Selesaikan semua checklist line clearance!', 'warning');
      return;
    }
    activity.mark('line_clearance');
    set({ isLineClearanceDone: true });
    get().nextStep();
    get().setMessage('Line Clearance Complete. Proceed to material check.', 'success');
  },

  verifyMaterial: (id) => {
    if (!['DRIED_GRANULES', 'MAGNESIUM_STEARATE', 'AEROSIL'].includes(id)) return;
    if (!get().isLineClearanceDone) {
      get().setMessage('Line clearance wajib dilakukan sebelum proses batch baru.', 'warning');
      return;
    }
    activity.mark(id, ['line_clearance']);
    activity.mark('materials', ['DRIED_GRANULES', 'MAGNESIUM_STEARATE', 'AEROSIL'], ['check_material']);
    const alreadyVerified = get().verifiedMaterials.includes(id);
    if (!alreadyVerified) {
      set((state) => ({ verifiedMaterials: [...state.verifiedMaterials, id] }));
      get().setMessage(`Material ${id} terverifikasi sesuai BMR. Status: QA Approved.`, 'success');
    }

    const { activeStepIndex, steps, verifiedMaterials } = get();
    const updatedVerified = alreadyVerified ? verifiedMaterials : [...verifiedMaterials, id];
    
    if (steps[activeStepIndex].id === 'CHECK_MATERIAL') {
      const required = ['DRIED_GRANULES', 'MAGNESIUM_STEARATE', 'AEROSIL'];
      const allVerified = required.every(r => updatedVerified.includes(r));
      if (allVerified) {
         get().setMessage('Material verified according to BMR.', 'success');
         get().nextStep();
      }
    }
  },

  loadGranules: () => {
    if (get().steps[get().activeStepIndex].id !== 'LOAD_GRANULES') return;
    if (!activity.mark('granules', ['materials'], ['load_granules'])) return;
    set({ isGranulesLoaded: true });
    get().setMessage('Loading dried granules into IBC...', 'info');
    const token = activity.capture();
    setTimeout(() => {
      if (activity.isCurrent(token) && get().steps[get().activeStepIndex].id === 'LOAD_GRANULES') get().nextStep();
    }, 2000);
  },

  addExcipient: (type) => {
    const { activeStepIndex, steps } = get();
    if (type === 'MG_STEARATE' && steps[activeStepIndex].id === 'ADD_MG_STEARATE') {
      if (!activity.mark('mg', ['granules'])) return;
      set({ isMgStearateAdded: true });
      get().setMessage('Lubricant (Mg Stearate) added to IBC.', 'success');
      get().nextStep();
    } else if (type === 'AEROSIL' && steps[activeStepIndex].id === 'ADD_AEROSIL') {
      if (!activity.mark('lubricants', ['mg'], ['add_lubricant'])) return;
      set({ isAerosilAdded: true });
      get().setMessage('Glidant (Aerosil) added to IBC. Improves powder flow.', 'success');
      get().nextStep();
    }
  },

  toggleClamp: () => set((state) => {
    const isNowClamped = !state.isClamped;
    if (isNowClamped && state.steps[state.activeStepIndex].id === 'LOCK_SAFETY' && state.isSafetyGuardClosed) {
       const token = activity.capture();
       setTimeout(() => {
         const state = get();
         if (activity.isCurrent(token) && state.steps[state.activeStepIndex].id === 'LOCK_SAFETY' && state.isClamped && state.isSafetyGuardClosed) state.nextStep();
       }, 500);
    }
    return { isClamped: isNowClamped };
  }),

  toggleSafetyGuard: () => set((state) => {
    const isNowClosed = !state.isSafetyGuardClosed;
    
    // Safety Interlock: Stop if opened during operation
    if (!isNowClosed && state.status === 'RUNNING') {
       get().emergencyStop();
       return { isSafetyGuardClosed: isNowClosed };
    }

    if (isNowClosed && state.steps[state.activeStepIndex].id === 'LOCK_SAFETY' && state.isClamped) {
       const token = activity.capture();
       setTimeout(() => {
         const state = get();
         if (activity.isCurrent(token) && state.steps[state.activeStepIndex].id === 'LOCK_SAFETY' && state.isClamped && state.isSafetyGuardClosed) state.nextStep();
       }, 500);
    }
    return { isSafetyGuardClosed: isNowClosed };
  }),

  startMixing: () => {
    if (get().status === 'RUNNING') return;
    const { isClamped, isSafetyGuardClosed, activeStepIndex, steps, isLineClearanceDone, verifiedMaterials } = get();
    const isAdminDirectStart = canDirectOperateMixingMachine();
    
    if (!isAdminDirectStart && !isLineClearanceDone) {
      get().setMessage('Line clearance wajib dilakukan!', 'warning');
      return;
    }
    if (!isAdminDirectStart && verifiedMaterials.length < 3) {
      get().setMessage('Material verification incomplete.', 'warning');
      return;
    }
    if (!isAdminDirectStart && !isClamped) {
      get().setMessage('Clamp must be locked before operation.', 'error');
      return;
    }
    if (!isAdminDirectStart && !isSafetyGuardClosed) {
      get().setMessage('Safety guard must be closed before operation.', 'error');
      return;
    }
    if (!isAdminDirectStart && steps[activeStepIndex].id !== 'START_MIXING') {
       get().setMessage('Belum waktunya memulai proses pencampuran.', 'warning');
       return;
    }

    const preparedSteps = isAdminDirectStart
      ? steps.map((step, index) => index < 6 ? { ...step, completed: true } : step)
      : steps;

    const token = activity.capture();
    const run = ++mixingRun;
    set({
      mixingCycleCompleted: false,
      status: 'RUNNING',
      machineSpeed: 12,
      mixingProgress: 0,
      ...(isAdminDirectStart ? {
        activeStepIndex: Math.max(activeStepIndex, 6),
        steps: preparedSteps,
        isLineClearanceDone: true,
        verifiedMaterials: Array.from(new Set([...verifiedMaterials, ...REQUIRED_MIXING_MATERIALS])),
        isGranulesLoaded: true,
        isMgStearateAdded: true,
        isAerosilAdded: true,
        isClamped: true,
        isSafetyGuardClosed: true,
      } : {}),
    });
    get().setMessage(
      isAdminDirectStart ? 'Admin direct start: final mixer running.' : 'Mixing Process Started...',
      'info'
    );
    
    // Simulated Progress
    const interval = setInterval(() => {
      const { status, mixingProgress } = get();
      if (run !== mixingRun || !activity.isCurrent(token) || status !== 'RUNNING') {
        clearInterval(interval);
        return;
      }
      
      if (mixingProgress >= 100) {
        clearInterval(interval);
        const recorded = activity.mark('mixed', ['lubricants'], ['run_mixing']);
        set({ status: 'COMPLETED', machineSpeed: 0, mixingProgress: 100, mixingCycleCompleted: recorded });
        get().setMessage('Mixing Complete. QA Sampling required.', 'success');
        get().nextStep();
      } else {
        set({ mixingProgress: mixingProgress + 2.5 });
      }
    }, 500);
  },

  stopMixing: () => {
    if (get().status !== 'RUNNING') return;
    mixingRun++;
    set({ status: 'IDLE', machineSpeed: 0 });
    get().setMessage('Mixing Stopped by operator.', 'warning');
  },

  emergencyStop: () => {
    mixingRun++;
    set({ status: 'ERROR', machineSpeed: 0 });
    get().setMessage('EMERGENCY STOP ACTIVATED!', 'error');
  },

  recordData: () => {
    if (get().steps[get().activeStepIndex].id !== 'RECORD_BMR') return;
    if (!activity.mark('recorded', ['mixed'], ['record_mixing'])) return;
    set({ isDataRecorded: true });
    get().setMessage('Process data recorded in BMR.', 'success');
    get().nextStep();
  },

  nextStep: () => set((state) => {
    const nextIndex = Math.min(state.activeStepIndex + 1, state.steps.length - 1);
    const newSteps = [...state.steps];
    newSteps[state.activeStepIndex] = { ...newSteps[state.activeStepIndex], completed: true };
    return { activeStepIndex: nextIndex, steps: newSteps };
  }),

  setStep: (index) => set({ activeStepIndex: index }),
  setMachineStatus: (status) => set({ status }),
  resetTraining: () => {
    activity.reset();
    mixingRun++;
    set({
    mixingCycleCompleted: false,
    status: 'IDLE',
    activeStepIndex: 0,
    machineSpeed: 0,
    isSafetyGuardClosed: true,
    isClamped: false,
    isLineClearanceDone: false,
    isGranulesLoaded: false,
    isMgStearateAdded: false,
    isAerosilAdded: false,
    isDataRecorded: false,
    mixingProgress: 0,
    lineClearanceChecklist: [
      { id: 'ROOM_CLEAN', label: 'Room clean', done: false },
      { id: 'PREV_BATCH', label: 'Previous batch removed', done: false },
      { id: 'EQUIP_CLEAN', label: 'Equipment clean', done: false },
      { id: 'AREA_CLEAR', label: 'Material area clear', done: false },
      { id: 'BMR_READY', label: 'BMR available', done: false },
    ],
    verifiedMaterials: [],
    message: null,
    steps: [
      { id: 'LINE_CLEARANCE', label: 'Line clearance', completed: false },
      { id: 'CHECK_MATERIAL', label: 'Check material', completed: false },
      { id: 'LOAD_GRANULES', label: 'Load dried granules', completed: false },
      { id: 'ADD_MG_STEARATE', label: 'Add Mg Stearate', completed: false },
      { id: 'ADD_AEROSIL', label: 'Add Aerosil', completed: false },
      { id: 'LOCK_SAFETY', label: 'Lock clamp and guard', completed: false },
      { id: 'START_MIXING', label: 'Start mixing', completed: false },
      { id: 'RECORD_BMR', label: 'Record BMR', completed: false },
      { id: 'TRANSFER_OUT', label: 'Transfer to compression', completed: false },
    ],
    });
  },
}));
