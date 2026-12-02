import { create } from 'zustand';

export type Material = {
  id: string;
  name: string;
  code: string;
  status: 'QA APPROVED' | 'QUARANTINE';
  statusColor: string;
};

export const MATERIALS: Material[] = [
  { id: 'pcm', name: 'Paracetamol', code: 'API-PCM-001', status: 'QA APPROVED', statusColor: '#22c55e' },
  { id: 'lac', name: 'Lactose Monohydrate', code: 'EXC-LAC-002', status: 'QA APPROVED', statusColor: '#22c55e' },
  { id: 'mcc', name: 'Microcrystalline Cellulose', code: 'EXC-MCC-003', status: 'QUARANTINE', statusColor: '#f59e0b' },
];

export type WeighingStatus = 'WAITING' | 'NEED_TARE' | 'WEIGHING' | 'UNDER' | 'PASS' | 'OVER' | 'ERROR';

interface WeighingState {
  // Scenario Flow
  step: 'intro' | 'setup' | 'material_selection' | 'tare' | 'weighing' | 'submit' | 'quiz' | 'completed';
  message: string;
  
  // Interactive Objects
  selectedMaterial: Material | null;
  heldObject: 'weighBoat' | 'scoop' | null;
  weighBoatPlaced: boolean;
  isTared: boolean;
  isPoweredOn: boolean;
  scoopLoaded: boolean;
  
  // Weighing Values
  currentWeight: number;
  targetWeight: number;
  tolerance: number;
  weighingStatus: WeighingStatus;
  
  // Finalization
  batchRecordSubmitted: boolean;
  
  // Hand Tracking States
  rightHandPinching: boolean;
  leftHandPinching: boolean;
  activeHand: 'left' | 'right' | null;
  
  // Actions
  reset: () => void;
  setMessage: (msg: string) => void;
  setHandState: (hand: 'left' | 'right', pinching: boolean) => void;
  
  // Interaction Functions
  selectMaterial: (material: Material) => void;
  grabObject: (obj: 'weighBoat' | 'scoop' | null) => void;
  placeWeighBoat: () => void;
  togglePower: () => void;
  tareScale: () => void;
  loadScoop: () => void;
  addMaterial: (amount: number) => void;
  removeMaterial: (amount: number) => void;
  submitRecord: () => void;
}

export const useWeighingStore = create<WeighingState>((set, get) => ({
  step: 'intro',
  message: 'Selamat datang di Ruang Timbang. Periksa Batch Record di layar monitor untuk memulai.',
  
  selectedMaterial: null,
  heldObject: null,
  weighBoatPlaced: false,
  isTared: false,
  isPoweredOn: false,
  scoopLoaded: false,
  
  currentWeight: 0,
  targetWeight: 2.000,
  tolerance: 0.100,
  weighingStatus: 'WAITING',
  
  batchRecordSubmitted: false,

  rightHandPinching: false,
  leftHandPinching: false,
  activeHand: null,

  reset: () => set({
    step: 'intro',
    message: 'Selamat datang di Ruang Timbang. Periksa Batch Record di layar monitor untuk memulai.',
    selectedMaterial: null,
    heldObject: null,
    weighBoatPlaced: false,
    isTared: false,
    isPoweredOn: false,
    scoopLoaded: false,
    currentWeight: 0,
    weighingStatus: 'WAITING',
    batchRecordSubmitted: false,
    rightHandPinching: false,
    leftHandPinching: false,
    activeHand: null
  }),

  setMessage: (msg: string) => set({ message: msg }),

  setHandState: (hand, pinching) => {
    if (hand === 'right') set({ rightHandPinching: pinching, activeHand: pinching ? 'right' : null });
    else set({ leftHandPinching: pinching, activeHand: pinching ? 'left' : null });
  },

  selectMaterial: (material: Material) => {
    const { step } = get();
    
    if (material.id === 'pcm') {
      set({ 
        selectedMaterial: material,
        message: `Bahan Paracetamol ${material.code} dipilih. Sesuai batch record (QA APPROVED).`,
        step: step === 'intro' ? 'setup' : step
      });
    } else if (material.id === 'lac') {
      set({ 
        selectedMaterial: material,
        weighingStatus: 'ERROR',
        message: 'KESALAHAN: Bahan Lactose tidak sesuai dengan instruksi batch record.'
      });
    } else if (material.id === 'mcc') {
      set({ 
        selectedMaterial: material,
        weighingStatus: 'ERROR',
        message: 'KESALAHAN KRITIS: Bahan MCC berstatus QUARANTINE. Tidak boleh digunakan!'
      });
    }
  },

  grabObject: (obj) => {
    const { message } = get();
    if (obj === 'weighBoat') {
      set({ 
        heldObject: obj, 
        message: 'Wadah timbang dipegang. Letakkan di atas pan timbangan.' 
      });
    } else if (obj === 'scoop') {
      set({ 
        heldObject: obj, 
        message: 'Scoop dipegang. Ambil bahan dari container Paracetamol.' 
      });
    } else {
      set({ heldObject: null });
    }
  },

  placeWeighBoat: () => {
    const { heldObject } = get();
    if (heldObject === 'weighBoat') {
      set({ 
        weighBoatPlaced: true, 
        heldObject: null,
        weighingStatus: 'NEED_TARE',
        message: 'Wadah diletakkan. Tekan tombol TARE untuk memulai penimbangan.'
      });
    }
  },

  togglePower: () => {
    const { isPoweredOn } = get();
    set({ 
      isPoweredOn: !isPoweredOn, 
      message: !isPoweredOn ? 'Timbangan dinyalakan. Silakan tempatkan wadah.' : 'Timbangan dimatikan.' 
    });
  },

  tareScale: () => {
    const { weighBoatPlaced, isPoweredOn } = get();
    if (!isPoweredOn) {
      set({ message: 'Peringatan: Timbangan belum dinyalakan.' });
      return;
    }
    if (weighBoatPlaced) {
      set({ 
        isTared: true, 
        currentWeight: 0, 
        weighingStatus: 'WEIGHING',
        step: 'weighing',
        message: 'TARE Berhasil. Gunakan scoop untuk menimbang bahan hingga 2.000 g.'
      });
    } else {
      set({ message: 'Peringatan: Wadah timbang belum ditempatkan di atas pan.' });
    }
  },

  loadScoop: () => {
    const { heldObject, selectedMaterial } = get();
    if (heldObject !== 'scoop') {
      set({ message: 'Pegang scoop terlebih dahulu untuk mengambil bahan.' });
      return;
    }
    if (!selectedMaterial || selectedMaterial.id !== 'pcm') {
      set({ message: 'Peringatan: Bahan belum dipilih atau salah.' });
      return;
    }
    set({ 
      scoopLoaded: true, 
      message: 'Bahan berhasil diambil. Tuang ke dalam wadah timbang.' 
    });
  },

  addMaterial: (amount) => {
    const { isTared, scoopLoaded, currentWeight, targetWeight, tolerance, selectedMaterial } = get();
    
    if (!isTared) {
      set({ message: 'Peringatan: Lakukan TARE terlebih dahulu.' });
      return;
    }
    if (!scoopLoaded) {
      set({ message: 'Ambil bahan dari container menggunakan scoop.' });
      return;
    }
    if (selectedMaterial?.id !== 'pcm') {
      set({ message: 'Peringatan: Bahan tidak sesuai batch record!' });
      return;
    }

    const newWeight = Number((currentWeight + amount).toFixed(3));
    let status: WeighingStatus = 'WEIGHING';
    
    if (newWeight < targetWeight - tolerance) status = 'UNDER';
    else if (newWeight > targetWeight + tolerance) status = 'OVER';
    else status = 'PASS';

    set({ 
      currentWeight: newWeight, 
      weighingStatus: status,
      scoopLoaded: false,
      message: status === 'PASS' ? 'Berat masuk toleransi! Lakukan submit dokumentasi.' : 'Tambahkan bahan secara bertahap.'
    });
  },

  removeMaterial: (amount) => {
    const { currentWeight, targetWeight, tolerance } = get();
    const newWeight = Math.max(0, Number((currentWeight - amount).toFixed(3)));
    
    let status: WeighingStatus = 'WEIGHING';
    if (newWeight > 0) {
      if (newWeight < targetWeight - tolerance) status = 'UNDER';
      else if (newWeight > targetWeight + tolerance) status = 'OVER';
      else status = 'PASS';
    }

    set({ 
      currentWeight: newWeight, 
      weighingStatus: status,
      message: 'Bahan dikurangi. Periksa kembali display timbangan.'
    });
  },

  submitRecord: () => {
    const { weighingStatus, selectedMaterial, isTared } = get();
    
    if (selectedMaterial?.id !== 'pcm') {
      set({ message: 'Gagal Submit: Bahan tidak sesuai batch record.' });
      return;
    }
    if (!isTared) {
      set({ message: 'Gagal Submit: TARE belum dilakukan.' });
      return;
    }
    if (weighingStatus !== 'PASS') {
      set({ message: 'Gagal Submit: Berat di luar toleransi (2.000 g ± 0.100 g).' });
      return;
    }

    set({ 
      batchRecordSubmitted: true, 
      step: 'completed',
      message: 'DOKUMENTASI BERHASIL DISIMPAN. Penimbangan selesai sesuai CPOB.'
    });
  }
}));
