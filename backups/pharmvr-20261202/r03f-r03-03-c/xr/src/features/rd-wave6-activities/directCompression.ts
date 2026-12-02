import { adjust, choose, disturbance, round, task, type ActivityDefinition } from './activityTypes';
import type { Workbench } from '../rd-wave7-object-activities/scenePlans';
import { practiceDocument, type PracticeRun } from './practiceRun';

export const directWorkflow = 'direct-compression';
export const directParentCase = 'S05-DRY-DIRECT';
export const directMethod = 'PHVR-SIM-DIRECT-IPC-10.1';

function tableting(massGrams: number, pressure: number, mixSeconds: number) {
  const massMg = Math.round(massGrams * 1000);
  const nominalMg = 245 + 3 * pressure;
  const spread = Math.max(5, 22 - Math.floor(mixSeconds / 3));
  const recorded = [nominalMg - spread, nominalMg, nominalMg + spread];
  const count = Math.floor(massMg / nominalMg);
  const outputMg = count * nominalMg;
  return {
    'Setelan kempa model (kN)': pressure,
    'Keluaran tablet model (unit)': count,
    'Tablet terhitung (mg)': outputMg,
    'Serbuk tersisa di jalur (mg)': massMg - outputMg,
    'Massa sampel A (mg)': recorded[0],
    'Massa sampel B (mg)': recorded[1],
    'Massa sampel C (mg)': recorded[2],
    'Mean model (mg)': round(recorded.reduce((total, value) => total + value, 0) / 3),
    'Rentang model (mg)': 2 * spread,
  };
}

export const directCompression: ActivityDefinition = {
  area: 'pilot',
  title: 'Jalankan kempa langsung dari serbuk hingga IPC',
  equipment: ['mixer_ibc', 'tablet_press', 'balance_precision'],
  brief: 'Pilih wadah serbuk, catat penimbangan, campur, dan serahkan wadah berlabel ke mesin kempa. Ikuti tablet dari pengisian die sampai baki IPC.',
  vira: 'Telusuri label pada setiap serah terima. Periksa guard sebelum memberi setelan pada mesin kempa. Rekonsiliasi bahan masuk, tablet dan serbuk tersisa.',
  operations: [
    choose('verify_powder', 'Verifikasi identitas wadah serbuk', 'ready_evidence', 'Keadaan wadah untuk diproses', [
      ['matched', 'Label wadah cocok dengan kartu proses'], ['unreadable', 'Label wadah belum terbaca'],
    ], { 'Bahan': 'Serbuk model kempa langsung', 'Rute': 'Campur → kempa langsung → IPC' },
    ['matched', 'Tahan wadah sampai identitas cocok dengan kartu proses.']),
    adjust('charge_blender', 'Timbang lalu muat serbuk ke IBC tertutup', 'process_design', 'Massa bersih serbuk model (g)', [5, 15, 1],
      ({ input }) => ({ 'Massa bersih serbuk (g)': Number(input), 'Wadah sumber': 'Wadah serbuk', 'Penerima': 'IBC' })),
    adjust('blend_powder', 'Putar IBC dan amati percampuran', 'process_design', 'Durasi model pencampuran (s)', [10, 60, 10],
      ({ input }) => ({ 'Durasi model (s)': Number(input), 'Kondisi saat serah terima': 'IBC tertutup, motor berhenti' })),
    choose('receive_press', 'Pindahkan dan cocokkan lot di hopper', 'traceable_transfer', 'Catatan penerimaan hopper', [
      ['confirm', 'Nomor lot dan wadah cocok'], ['unknown', 'Nomor lot belum cocok'],
    ], { 'Wadah sumber': 'IBC', 'Penerima': 'Hopper tablet press', 'Penerimaan': 'Identitas dicatat' },
    ['confirm', 'Pisahkan wadah dari hopper hingga pencocokan selesai.']),
    choose('lock_guard', 'Tutup guard dan periksa indikator siap', 'ready_evidence', 'Posisi guard', [
      ['closed', 'Tertutup dan indikator siap'], ['open', 'Terbuka'],
    ], { 'Guard': 'Tertutup', 'Keadaan press': 'Siap menjalankan siklus' },
    ['closed', 'Interlock mencegah press berputar saat guard terbuka.']),
    adjust('compress', 'Jalankan pengisian die, kompresi dan ejeksi', 'outcome_review', 'Setelan kempa simulasi (kN)', [1, 9, 1],
      ({ input, previous }) => tableting(Number(previous['Massa bersih serbuk (g)']), Number(input), Number(previous['Durasi model (s)']))),
    task('measure_ipc', 'Ambil tiga tablet dan timbang satu per satu di IPC', 'outcome_review', ({ previous }) => ({
      'Metode': directMethod, 'Sampel diperiksa': 3,
      'Massa A (mg)': previous['Massa sampel A (mg)'], 'Massa B (mg)': previous['Massa sampel B (mg)'],
      'Massa C (mg)': previous['Massa sampel C (mg)'], 'Rata-rata IPC (mg)': previous['Mean model (mg)'],
      'Rentang IPC (mg)': previous['Rentang model (mg)'],
      'Rumus': 'Rata-rata = (A + B + C) ÷ 3; rentang = maksimum − minimum.',
    })),
    task('reconcile_lot', 'Rekonsiliasi massa dan simpan catatan batch', 'traceable_transfer', ({ previous }) => ({
      'Neraca massa (mg)': Math.round(Number(previous['Massa bersih serbuk (g)']) * 1000)
        - Number(previous['Tablet terhitung (mg)']) - Number(previous['Serbuk tersisa di jalur (mg)']),
      'Dokumen': 'Catatan batch simulasi', 'Status': 'Selesai untuk ditinjau', 'Metode': directMethod,
    })),
  ],
  deviation: disturbance('receive_press', 'Label pada hopper tidak cocok dengan label IBC.',
    'Tahan pemasukan, periksa ulang label dan catatan IBC',
    'Identitas hopper cocok dengan lot IBC. Penerimaan dapat dicatat.', 'Isi hopper dengan label berbeda'),
};

export const directWorkbench: Workbench = {
  tools: [
    ['feed', 'Wadah serbuk', 'jar'], ['blend', 'IBC pencampur', 'mixer'], ['paper', 'Catatan batch', 'file'],
    ['press', 'Tablet press', 'press'], ['sample', 'Baki tablet', 'tray'], ['ipc', 'Neraca IPC', 'balance'],
  ],
  operations: {
    verify_powder: ['feed', 'paper', 'scan'],
    charge_blender: ['feed', 'blend', 'flow'],
    blend_powder: [null, 'blend', 'spin'],
    receive_press: ['blend', 'press', 'flow'],
    lock_guard: [null, 'press', 'dock'],
    compress: [null, 'press', 'press'],
    measure_ipc: ['sample', 'ipc', 'dock'],
    reconcile_lot: ['sample', 'paper', 'scan'],
  },
  correction: ['blend', 'paper', 'scan'],
};

const handoffs = {
  charge_blender: ['Wadah serbuk', 'IBC', 'POWDER'],
  receive_press: ['IBC', 'Hopper tablet press', 'BLEND'],
  compress: ['Tablet press', 'Baki tablet', 'TABLETS'],
  measure_ipc: ['Baki tablet', 'Neraca IPC', 'IPC-3'],
} as const;

export function directLotTrace(run: PracticeRun) {
  return run.observations.flatMap(row => {
    const link = handoffs[row.operation as keyof typeof handoffs];
    if (!link || row.outcome !== 'recorded') return [];
    return [{
      sequence: row.sequence, operation: row.operation, lot_id: run.lotId,
      from: link[0], to: link[1], container_label: run.lotId + '-' + link[2],
      ...(row.operation === 'measure_ipc'
        ? { sample_ids: ['A', 'B', 'C'].map(suffix => run.lotId + '-IPC-' + suffix), method_version: directMethod }
        : {}),
      data_origin: 'SYNTHETIC' as const,
    }];
  });
}

export function directPracticeDocument(run: PracticeRun) {
  return {
    ...practiceDocument(run,directCompression), schema: 'PHVR_RND_DIRECT_PRACTICE_1',
    workflow: directWorkflow, operational_revision: 'PHVR-DC-10.1',
    local_lot_transfers: directLotTrace(run),
  };
}
