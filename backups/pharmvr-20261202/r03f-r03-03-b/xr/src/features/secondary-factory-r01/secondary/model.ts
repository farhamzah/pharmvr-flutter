/** Synthetic training rules. These are draft product parameters, never research scoring. */
export const RECIPE = Object.freeze({ batch: 'SIM-TAB-001', product: 'Tablet simulasi 500 mg',
  expiry: '2028-11', carton: 'CT-SIM-001', leaflet: 'PIL-SIM-R01', artwork: 'AW-SIM-R01',
  barcode: 'SIM-TAB-001|2028-11|AW-SIM-R01', blistersPerCarton: 2, tabletsPerBlister: 10,
  target: 24, perCase: 12, issued: { blister: 60, carton: 30, leaflet: 30 },
  weightMin: 35, weightMax: 36, sampleWeight: 35.4, parameterStatus: 'DRAFT' as const });

export type Mode = 'Training' | 'Practice' | 'Assessment';
export type Scenario = 'standard' | 'previous_batch' | 'wrong_carton' | 'wrong_leaflet' |
  'wrong_coding' | 'missing_leaflet' | 'barcode_unreadable' | 'checkweigher_fault' |
  'reject_mixup' | 'reconciliation_difference';
export const SCENARIOS: Record<Scenario, string> = {
  standard: 'Alur standar', previous_batch: 'Sisa bets sebelumnya', wrong_carton: 'Artwork karton berbeda',
  wrong_leaflet: 'Versi leaflet berbeda', wrong_coding: 'Coding bets berbeda', missing_leaflet: 'Leaflet tidak masuk',
  barcode_unreadable: 'Barcode tidak terbaca', checkweigher_fault: 'Challenge checkweigher gagal',
  reject_mixup: 'Reject belum tersegregasi', reconciliation_difference: 'Selisih bahan kemas',
};
export type Station = 'clearance' | 'receiving' | 'materials' | 'hmi' | 'ipc' | 'reject' | 'case' | 'pallet' | 'handover';
export type Material = 'blister' | 'carton' | 'leaflet';
export type ClearanceKey = 'previous' | 'clean' | 'documents' | 'equipment';
export const CLEARANCE: Record<ClearanceKey, string> = { previous: 'Bebas produk, label, dan dokumen bets sebelumnya',
  clean: 'Kebersihan area dan meja kerja', documents: 'Dokumen bets sintetis dan instruksi pengemasan',
  equipment: 'Status mesin, guard, scanner, dan timbangan' };
export type Unit = { id: string; destination: 'accepted' | 'sample' | 'pending_reject' | 'rejected';
  fault: string | null; blister: number; carton: number; leaflet: number; weight: number };
export type Counts = Record<Material, { issued: number; accepted: number; rejected: number; sample: number; unused: number }>;
export type EvidenceEvent = { schema: 'phvr.secondary.r01'; client_event_id: string; sequence: number; timestamp: string;
  scene_slug: 'secondary_packing'; batch_id: 'SIM-TAB-001'; mode: Mode; scenario: Scenario;
  action: string; accepted: boolean; reason: string; category: 'telemetry' | 'mistake';
  payload: Record<string, unknown>; official_assessment: false; rubric_status: 'DRAFT' };
export type State = {
  schema: 1; runId: string; mode: Mode; scenario: Scenario; phase: string; machine: 'idle' | 'running' | 'hold' | 'emergency';
  clearance: Record<ClearanceKey, boolean>; residueRemoved: boolean; clearanceConfirmed: boolean;
  primaryHatchClosed: boolean; secondaryHatchOpen: boolean; transferClosed: boolean; blisterReceived: boolean;
  scans: Record<Material, boolean>; cartonLot: string; leafletVersion: string; artwork: string;
  coding: { batch: string; expiry: string; barcode: string } | null; challenge: boolean; checkweigherRepaired: boolean; guardClosed: boolean;
  units: Unit[]; heldSample: { unitId: string; kind: 'first' | 'final' } | null; sampleAtIpc: boolean;
  firstIpc: boolean; finalIpcRevision: number | null; revision: number;
  reconciled: boolean; cases: number; palletized: boolean; documents: boolean; handover: boolean;
  goodsStatus: 'IN_PROCESS' | 'FINISHED GOODS — KARANTINA'; hints: number; mistakes: number;
  feedback: string; feedbackKind: 'info' | 'error' | 'success'; events: EvidenceEvent[];
};
export type Action =
  | { type: 'inspect_clearance'; item: ClearanceKey }
  | { type: 'remove_previous' } | { type: 'confirm_clearance' }
  | { type: 'primary_hatch'; closed: boolean } | { type: 'secondary_hatch'; open: boolean }
  | { type: 'receive_blister'; batch: string; status: string; quantity: number }
  | { type: 'scan'; material: Material; code: string; artwork?: string }
  | { type: 'replace_material'; material: 'carton' | 'leaflet' }
  | { type: 'set_coding'; batch: string; expiry: string; barcode: string }
  | { type: 'challenge'; observation: 'ejected' | 'not_ejected' } | { type: 'repair_checkweigher' }
  | { type: 'guard'; closed: boolean } | { type: 'start' } | { type: 'stop' }
  | { type: 'emergency' } | { type: 'reset_emergency' } | { type: 'cycle' }
  | { type: 'collect_sample'; kind: 'first' | 'final'; unitId: string } | { type: 'place_sample' } | { type: 'return_sample' }
  | { type: 'ipc'; kind: 'first' | 'final'; weight: number; blisterCount: number; code: string; intact: boolean }
  | { type: 'segregate'; unitId: string; destination: 'reject' | 'accepted'; reason: string }
  | { type: 'reconcile'; counts: Counts } | { type: 'investigate_difference' }
  | { type: 'case_pack'; quantity: number } | { type: 'palletize'; batch: string; cases: number }
  | { type: 'document'; batch: string; operator: string; note: string }
  | { type: 'handover'; destination: 'FG_QUARANTINE'; documents: boolean }
  | { type: 'interaction_denied'; reason: string; attemptedAction: string }
  | { type: 'personnel_door_request'; open: boolean }
  | { type: 'modeling'; station: Station }
  | { type: 'hint' } | { type: 'reflect'; reason: string };

export function createState(runId: string, mode: Mode = 'Training', scenario: Scenario = 'standard'): State {
  return { schema: 1, runId, mode, scenario, phase: 'clearance', machine: 'idle',
    clearance: { previous: false, clean: false, documents: false, equipment: false },
    residueRemoved: scenario !== 'previous_batch', clearanceConfirmed: false,
    primaryHatchClosed: true, secondaryHatchOpen: false, transferClosed: false, blisterReceived: false,
    scans: { blister: false, carton: false, leaflet: false }, cartonLot: scenario === 'wrong_carton' ? 'CT-OTHER-002' : RECIPE.carton,
    leafletVersion: scenario === 'wrong_leaflet' ? 'PIL-SIM-R00' : RECIPE.leaflet,
    artwork: scenario === 'wrong_carton' ? 'AW-OTHER-R02' : RECIPE.artwork,
    coding: scenario === 'wrong_coding' ? { batch: 'SIM-TAB-009', expiry: RECIPE.expiry, barcode: 'SIM-TAB-009' } : null,
    challenge: false, checkweigherRepaired: false, guardClosed: true, units: [], heldSample: null, sampleAtIpc: false, firstIpc: false, finalIpcRevision: null,
    revision: 0, reconciled: false, cases: 0, palletized: false, documents: false, handover: false,
    goodsStatus: 'IN_PROCESS', hints: 0, mistakes: 0,
    feedback: 'Mulai dari line clearance. Cocokkan setiap temuan dengan dokumen bets.', feedbackKind: 'info', events: [] };
}
export const acceptedCount = (s: State) => s.units.filter(u => u.destination === 'accepted').length;
export const pendingRejects = (s: State) => s.units.filter(u => u.destination === 'pending_reject');
export function countsFor(s: State): Counts {
  const result = {} as Counts;
  for (const material of ['blister', 'carton', 'leaflet'] as const) {
    const count = (destination: Unit['destination']) => s.units.filter(u => u.destination === destination).reduce((a, u) => a + u[material], 0);
    const used = s.units.reduce((a, u) => a + u[material], 0);
    result[material] = { issued: RECIPE.issued[material], accepted: count('accepted'), rejected: count('rejected'), sample: count('sample'), unused: RECIPE.issued[material] - used };
  }
  return result;
}
export function currentCoding(s: State) {
  return s.scenario === 'wrong_coding' && !s.coding ? { batch: 'SIM-TAB-009', expiry: RECIPE.expiry, barcode: 'SIM-TAB-009' } : s.coding;
}
function codingValid(s: State) {
  return s.coding?.batch === RECIPE.batch && s.coding.expiry === RECIPE.expiry && s.coding.barcode === RECIPE.barcode;
}
export function startBlocker(s: State): string | null {
  if (s.handover || s.reconciled) return 'Bets telah ditutup. Buat latihan baru untuk produksi berikutnya.';
  if (s.machine === 'emergency') return 'Emergency stop masih terkunci. Periksa guard lalu reset dengan sengaja.';
  if (!s.guardClosed) return 'Guard terbuka. Mesin dan conveyor harus berhenti.';
  if (!s.clearanceConfirmed) return 'Line clearance belum dikonfirmasi berdasarkan pemeriksaan.';
  if (!s.blisterReceived || !s.transferClosed || s.secondaryHatchOpen || !s.primaryHatchClosed) return 'Transfer material harus selesai dan kedua sisi hatch tertutup.';
  if (!Object.values(s.scans).every(Boolean)) return 'Identitas blister, karton, dan leaflet belum semuanya terverifikasi.';
  if (!codingValid(s)) return 'Bets, kedaluwarsa, atau barcode belum cocok dengan dokumen.';
  if (!s.challenge) return 'Challenge checkweigher belum terbukti mengeluarkan sampel cacat.';
  if (pendingRejects(s).length) return 'Produk mencurigakan harus ditahan, diidentifikasi, dan disegregasi.';
  if (s.heldSample) return 'Selesaikan pemeriksaan dan kembalikan sampel non-destruktif sebelum menjalankan mesin.';
  if (s.units.length > 0 && !s.firstIpc) return 'Pemeriksaan IPC awal belum dicatat.';
  if (acceptedCount(s) >= RECIPE.target) return 'Target hasil baik sudah tercapai. Lanjutkan IPC akhir dan rekonsiliasi.';
  return null;
}

/** All progression is action-driven. Timers may make units; they never complete or release a batch. */
export function transition(input: State, action: Action, timestamp = new Date().toISOString()): State {
  const s: State = JSON.parse(JSON.stringify(input));
  let ok = true;
  let message = '';
  const fail = (reason: string) => { ok = false; message = reason; };
  const machineSafe = () => s.machine !== 'running' && s.machine !== 'emergency';
  const finished = s.handover;
  const preparation = ['inspect_clearance', 'remove_previous', 'confirm_clearance', 'primary_hatch', 'secondary_hatch', 'receive_blister', 'scan', 'replace_material', 'set_coding'];
  if (finished && !['reflect', 'hint', 'personnel_door_request', 'interaction_denied'].includes(action.type)) fail('Serah terima sudah ditutup; bukti latihan tidak dapat diubah.');
  else if (s.units.length > 0 && preparation.includes(action.type)) fail('Persiapan bets tidak dapat diubah setelah material digunakan. Hentikan dan dokumentasikan penyimpangan.');
  else switch (action.type) {
    case 'inspect_clearance':
      if (!machineSafe() || !Object.prototype.hasOwnProperty.call(CLEARANCE, action.item)) { fail('Inspeksi hanya saat mesin aman dan item dikenali.'); break; }
      if (action.item === 'previous' && !s.residueRemoved) { fail('Label SIM-TAB-009 ditemukan. Singkirkan dan dokumentasikan sebelum konfirmasi.'); break; }
      s.clearance[action.item] = true; message = CLEARANCE[action.item] + ' diperiksa.'; break;
    case 'remove_previous':
      if (!machineSafe()) { fail('Hentikan mesin sebelum membersihkan sisa bets.'); break; }
      s.residueRemoved = true; s.clearance.previous = false; s.clearanceConfirmed = false;
      message = 'Sisa bets dimasukkan wadah terpisah. Periksa ulang area.'; break;
    case 'confirm_clearance':
      if (!machineSafe() || !Object.values(s.clearance).every(Boolean) || !s.residueRemoved) { fail('Seluruh bukti line clearance harus diperiksa terlebih dahulu.'); break; }
      s.clearanceConfirmed = true; s.phase = 'receiving'; message = 'Line clearance tercatat untuk latihan ini.'; break;
    case 'primary_hatch':
      if (!action.closed && s.secondaryHatchOpen) { fail('Interlock: sisi Primary tidak boleh dibuka saat sisi Secondary terbuka.'); break; }
      if (!machineSafe()) { fail('Hentikan lini sebelum mengubah status transfer.'); break; }
      s.primaryHatchClosed = action.closed; s.transferClosed = false; message = action.closed ? 'Sisi Primary ditutup.' : 'Sisi Primary dibuka untuk transfer material.'; break;
    case 'secondary_hatch':
      if (action.open && (!s.primaryHatchClosed || !s.clearanceConfirmed)) { fail('Interlock: tutup sisi Primary dan selesaikan line clearance.'); break; }
      if (!machineSafe()) { fail('Hentikan lini sebelum membuka transfer hatch.'); break; }
      s.secondaryHatchOpen = action.open;
      s.transferClosed = !action.open && s.blisterReceived && s.primaryHatchClosed;
      message = action.open ? 'Hatch Secondary terbuka. Periksa label kontainer dan dokumen transfer.' : 'Hatch Secondary tertutup.'; break;
    case 'receive_blister':
      if (s.blisterReceived || !machineSafe() || !s.secondaryHatchOpen || !s.primaryHatchClosed || !s.clearanceConfirmed) { fail('Gunakan hatch material terkontrol setelah line clearance; kontainer tidak boleh diterima dua kali.'); break; }
      if (action.batch !== RECIPE.batch || action.status !== 'TRANSFER_APPROVED' || action.quantity !== RECIPE.issued.blister) { fail('Bets, jumlah, atau status transfer blister tidak sesuai; tahan kontainer.'); break; }
      s.blisterReceived = true; s.phase = 'materials'; message = '60 blister diterima dan dicatat. Tutup hatch sebelum produksi.'; break;
    case 'scan': {
      if (!machineSafe() || !s.clearanceConfirmed || !s.blisterReceived || !['blister', 'carton', 'leaflet'].includes(action.material)) { fail('Verifikasi material setelah clearance dan penerimaan blister, saat mesin berhenti.'); break; }
      const expected = action.material === 'blister' ? RECIPE.batch : action.material === 'carton' ? s.cartonLot : s.leafletVersion;
      const validIdentity = expected === (action.material === 'blister' ? RECIPE.batch : action.material === 'carton' ? RECIPE.carton : RECIPE.leaflet);
      if (action.code !== expected || !validIdentity || (action.material === 'carton' && (action.artwork !== RECIPE.artwork || s.artwork !== RECIPE.artwork))) {
        s.scans[action.material] = false; fail('Scanner: identitas atau artwork tidak cocok. Segregasikan material dan ganti yang sesuai.'); break;
      }
      s.scans[action.material] = true; s.phase = 'setup'; message = `Identitas ${action.material} cocok dengan dokumen.`; break;
    }
    case 'replace_material':
      if (!machineSafe() || s.units.length > 0) { fail('Penggantian bahan memerlukan mesin berhenti sebelum produksi; bahan terpakai tidak boleh ditulis ulang.'); break; }
      if (action.material === 'carton') { s.cartonLot = RECIPE.carton; s.artwork = RECIPE.artwork; }
      else if (action.material === 'leaflet') s.leafletVersion = RECIPE.leaflet;
      else { fail('Material pengganti tidak dikenali.'); break; }
      s.scans[action.material] = false; message = 'Material berbeda dipisahkan. Pindai ulang material pengganti.'; break;
    case 'set_coding':
      if (!machineSafe() || !Object.values(s.scans).every(Boolean) || s.units.length > 0) { fail('Coding diatur setelah verifikasi material, sebelum produksi.'); break; }
      s.coding = { batch: action.batch.trim(), expiry: action.expiry.trim(), barcode: action.barcode.trim() };
      if (!codingValid(s)) { fail('Cetak uji berbeda dari dokumen bets. Mesin tidak dapat dimulai.'); break; }
      message = 'Cetak uji bets, ED, dan barcode telah dicocokkan.'; break;
    case 'challenge':
      if (!machineSafe() || !codingValid(s)) { fail('Challenge dilakukan saat mesin berhenti setelah coding sesuai.'); break; }
      if ((s.scenario === 'checkweigher_fault' && !s.checkweigherRepaired) || action.observation !== 'ejected') { s.challenge = false; fail('Challenge gagal: sampel kurang isi belum dikeluarkan. Tahan lini dan perbaiki sebelum challenge ulang.'); break; }
      s.challenge = true; message = 'Sampel challenge dikeluarkan. Challenge tidak dihitung sebagai produk bets.'; break;
    case 'repair_checkweigher':
      if (!machineSafe() || s.scenario !== 'checkweigher_fault') { fail('Perbaikan hanya untuk gangguan checkweigher, saat mesin berhenti.'); break; }
      // Preserve scenario provenance in the event; a separate repaired flag avoids rewriting the scenario.
      s.checkweigherRepaired = true; s.challenge = false; message = 'Intervensi teknisi simulasi tercatat. Jalankan ulang challenge.'; break;
    case 'guard':
      s.guardClosed = action.closed;
      if (!action.closed && s.machine === 'running') { s.machine = 'hold'; message = 'Interlock guard aktif: seluruh mekanisme dan conveyor berhenti.'; }
      else message = action.closed ? 'Guard ditutup.' : 'Guard terbuka; mesin diblokir.'; break;
    case 'start': {
      if (s.machine === 'running') { fail('Mesin sudah berjalan.'); break; }
      const blocked = startBlocker(s);
      if (blocked) { fail(blocked); break; }
      s.machine = 'running'; s.phase = 'production'; s.finalIpcRevision = null; message = 'Cartoner berjalan. Amati conveyor dan mekanisme pengisian.'; break;
    }
    case 'stop':
      if (s.machine === 'emergency') { fail('STOP biasa tidak membuka latch emergency.'); break; }
      s.machine = 'idle'; message = 'Mesin dan conveyor berhenti.'; break;
    case 'emergency':
      s.machine = 'emergency'; message = 'Emergency stop aktif. Produksi berhenti dan latch dipertahankan.'; break;
    case 'reset_emergency':
      if (s.machine !== 'emergency' || !s.guardClosed) { fail('Reset hanya setelah emergency aktif dan guard tertutup.'); break; }
      s.machine = 'idle'; message = 'Latch emergency direset. START tetap harus dilakukan secara terpisah.'; break;
    case 'cycle': {
      if (s.machine !== 'running') { fail('Siklus ditolak: mesin tidak berjalan.'); break; }
      const blocked = startBlocker(s);
      if (blocked) { s.machine = 'hold'; fail(blocked); break; }
      const stock = countsFor(s);
      if (stock.carton.unused < 1 || stock.leaflet.unused < 1 || stock.blister.unused < RECIPE.blistersPerCarton) { s.machine = 'hold'; fail('Bahan tidak cukup. Lini ditahan; tidak ada stok negatif.'); break; }
      const number = s.units.length + 1;
      const hasChallenge = ['missing_leaflet', 'barcode_unreadable', 'reject_mixup'].includes(s.scenario) && number === 4;
      const fault = hasChallenge ? (s.scenario === 'barcode_unreadable' ? 'BARCODE_UNREADABLE' : 'MISSING_LEAFLET') : null;
      const destination = number === 1 ? 'sample' : fault ? 'pending_reject' : 'accepted';
      s.units.push({ id: 'CT-' + String(number).padStart(3, '0'), destination, fault,
        blister: 2, carton: 1, leaflet: fault === 'MISSING_LEAFLET' ? 0 : 1, weight: fault === 'MISSING_LEAFLET' ? 33.0 : RECIPE.sampleWeight });
      s.revision++; s.finalIpcRevision = null; s.reconciled = false;
      if (number === 1) { s.machine = 'hold'; s.phase = 'ipc_first'; message = 'Sampel pertama tersedia di keluaran cartoner. Ambil sampel pada HMI, bawa ke meja IPC, dan catat hasil sebelum melanjutkan.'; }
      else if (fault) { s.machine = 'hold'; s.phase = 'reject'; message = `${s.units[s.units.length - 1].id} ditahan: ${fault}. Tentukan tindakan pada wadah reject.`; }
      else if (acceptedCount(s) >= RECIPE.target) { s.machine = 'idle'; s.phase = 'ipc_final'; message = 'Target hasil baik tercapai. Periksa IPC akhir dan rekonsiliasi; belum ada status selesai.'; }
      else message = `${s.units[s.units.length - 1].id} melewati inspeksi inline; hasil baik ${acceptedCount(s)}/${RECIPE.target}.`;
      break;
    }
    case 'collect_sample': {
      if (!machineSafe() || s.heldSample) { fail('Hentikan lini dan selesaikan penanganan sampel yang sedang dibawa.'); break; }
      const unit = s.units.find(u => u.id === action.unitId);
      if (!unit || (action.kind === 'first' && (s.firstIpc || unit.destination !== 'sample')) ||
        (action.kind === 'final' && (!s.firstIpc || acceptedCount(s) < RECIPE.target || unit.destination !== 'accepted')) ||
        !['first', 'final'].includes(action.kind)) { fail('Pilih sampel dengan identitas dan status yang sesuai tahap IPC. Reject tidak dapat menjadi sampel hasil baik.'); break; }
      s.heldSample = { unitId: unit.id, kind: action.kind }; s.sampleAtIpc = false;
      message = `${unit.id} diambil. Bawa ke meja IPC dan letakkan pada alat pemeriksaan.`; break;
    }
    case 'place_sample':
      if (!machineSafe() || !s.heldSample || s.sampleAtIpc) { fail('Tidak ada sampel yang sedang dibawa ke meja IPC.'); break; }
      s.sampleAtIpc = true; message = 'Sampel diletakkan di meja IPC. Baca alat, identitas, jumlah isi, dan kondisi kemasan.'; break;
    case 'return_sample':
      if (!machineSafe() || !s.heldSample || s.heldSample.kind !== 'final' || !s.sampleAtIpc || s.finalIpcRevision !== s.revision) { fail('Hanya sampel IPC akhir non-destruktif yang telah diperiksa dapat kembali ke accepted. Sampel awal tetap terpisah.'); break; }
      s.heldSample = null; s.sampleAtIpc = false; message = 'Sampel IPC akhir yang tetap utuh dikembalikan ke jalur accepted dan dicatat.'; break;
    case 'ipc': {
      if (!machineSafe() || s.units.length === 0) { fail('Ambil hasil IPC ketika mesin berhenti dan unit tersedia.'); break; }
      if (!s.heldSample || s.heldSample.kind !== action.kind || !s.sampleAtIpc) { fail('Ambil sampel yang sesuai lalu letakkan pada meja IPC sebelum mencatat hasil.'); break; }
      if (action.kind === 'final' && acceptedCount(s) < RECIPE.target) { fail('IPC akhir dilakukan setelah target hasil baik tercapai.'); break; }
      if (action.kind === 'first' && s.firstIpc) { fail('IPC awal sudah dicatat.'); break; }
      if (action.kind !== 'first' && action.kind !== 'final') { fail('Jenis IPC tidak dikenali.'); break; }
      if (!Number.isFinite(action.weight) || Math.abs(action.weight - RECIPE.sampleWeight) > .05 || action.weight < RECIPE.weightMin || action.weight > RECIPE.weightMax || action.blisterCount !== RECIPE.blistersPerCarton || action.code !== RECIPE.barcode || action.intact !== true) {
        fail('Catatan IPC tidak cocok dengan hasil alat, jumlah isi, identitas, atau kondisi kemasan. Lini tetap ditahan.'); break;
      }
      if (action.kind === 'first') { s.firstIpc = true; s.phase = 'ready'; s.heldSample = null; s.sampleAtIpc = false; }
      else { s.finalIpcRevision = s.revision; s.phase = 'reconciliation'; }
      message = action.kind === 'first' ? 'Sampel IPC awal dicatat sebagai sampel terpisah; dapat melanjutkan START.' : 'IPC akhir non-destruktif dicatat dengan jejak counter isi inline; produk tetap pada jalur accepted.'; break;
    }
    case 'segregate': {
      if (!machineSafe()) { fail('Hentikan mesin sebelum menangani produk ditahan.'); break; }
      const unit = s.units.find(u => u.id === action.unitId && u.destination === 'pending_reject');
      if (!unit || action.destination !== 'reject' || !action.reason.trim() || (unit.fault === 'MISSING_LEAFLET' && action.reason !== 'MISSING_LEAFLET') || (unit.fault === 'BARCODE_UNREADABLE' && action.reason !== 'BARCODE_UNREADABLE')) {
        fail('Produk cacat tidak boleh dimasukkan accepted. Pilih unit dan alasan reject yang sesuai bukti.'); break;
      }
      unit.destination = 'rejected'; s.reconciled = false; s.phase = 'ready'; message = 'Reject dipisahkan, diberi identitas, dan dihitung. Tidak ada auto-rework.'; break;
    }
    case 'reconcile': {
      if (!machineSafe() || !s.firstIpc || s.heldSample || s.finalIpcRevision !== s.revision || acceptedCount(s) !== RECIPE.target || pendingRejects(s).length) { fail('Selesaikan produksi, IPC akhir, pengembalian sampel utuh, dan segregasi reject sebelum rekonsiliasi.'); break; }
      if (s.scenario === 'reconciliation_difference' && s.phase !== 'difference_investigated') { fail('Ditemukan selisih satu leaflet dalam wadah limbah. Investigasi dan catat sebelum menutup bets.'); break; }
      const actual = countsFor(s);
      for (const material of ['blister', 'carton', 'leaflet'] as const) {
        const row = action.counts?.[material];
        if (!row || Object.keys(actual[material]).some(key => !Number.isSafeInteger(row[key as keyof typeof row]) || row[key as keyof typeof row] < 0 || row[key as keyof typeof row] !== actual[material][key as keyof typeof row]) || row.issued !== row.accepted + row.rejected + row.sample + row.unused) { fail(`Rekonsiliasi ${material} tidak cocok dengan jejak pemakaian nyata. Bets ditahan; angka tidak dapat dipaksakan seimbang.`); break; }
      }
      if (!ok) break;
      s.reconciled = true; s.phase = 'case_packing'; message = 'Blister, karton, dan leaflet seimbang terhadap stok, reject, sampel, dan sisa.'; break;
    }
    case 'investigate_difference':
      if (!machineSafe() || s.scenario !== 'reconciliation_difference' || s.finalIpcRevision !== s.revision) { fail('Investigasi dilakukan pada rekonsiliasi akhir yang ditahan.'); break; }
      s.phase = 'difference_investigated'; message = 'Leaflet ditemukan di wadah sisa terkendali, identitas dicocokkan dan kembali dihitung sebagai sisa. Catat ulang rekonsiliasi.'; break;
    case 'case_pack':
      if (!s.reconciled || !machineSafe() || action.quantity !== RECIPE.perCase || (s.cases + 1) * RECIPE.perCase > acceptedCount(s)) { fail('Case hanya diisi 12 karton accepted setelah rekonsiliasi; reject dan sampel tidak boleh ikut.'); break; }
      s.cases++; s.phase = 'palletizing'; message = `Case ${s.cases} berisi 12 karton accepted dan label bets yang sesuai.`; break;
    case 'palletize':
      if (!s.reconciled || action.batch !== RECIPE.batch || action.cases !== s.cases || s.cases * RECIPE.perCase !== acceptedCount(s)) { fail('Bets atau jumlah case tidak cocok dengan hasil kemas; pallet ditahan.'); break; }
      s.palletized = true; s.phase = 'documentation'; message = 'Dua case ditata pada pallet dengan label untuk transfer ke FG Karantina.'; break;
    case 'document':
      if (!s.palletized || action.batch !== RECIPE.batch || !action.operator.trim() || !action.note.trim()) { fail('Dokumen memerlukan pallet lengkap, bets sesuai, operator, serta catatan serah terima.'); break; }
      s.documents = true; s.phase = 'handover'; message = 'Dokumen bets, IPC, reject, dan rekonsiliasi disiapkan untuk serah terima.'; break;
    case 'handover':
      if (s.machine === 'running' || s.machine === 'emergency' || !s.reconciled || !s.palletized || !s.documents || action.documents !== true || action.destination !== 'FG_QUARANTINE') { fail('Serah terima hanya ke FG Karantina setelah seluruh bukti dan dokumen lengkap.'); break; }
      s.handover = true; s.goodsStatus = 'FINISHED GOODS — KARANTINA'; s.phase = 'quarantine';
      message = 'Produk dan dokumen diserahkan ke FG Karantina. Keputusan QA belum dilakukan.'; break;
    case 'hint':
      if (s.mode === 'Assessment') { fail('Bantuan langkah dinonaktifkan dalam Assessment. Instruksi alat dan keselamatan tetap tersedia.'); break; }
      s.hints++; message = 'Cocokkan bukti di stasiun dengan dokumen bets; selesaikan interlock yang ditunjukkan sebelum bergerak ke tahap berikutnya.'; break;
    case 'modeling':
      if (s.mode !== 'Training') { fail('Contoh instruktur hanya ditampilkan dalam Training.'); break; }
      s.hints++; message = 'Contoh instruktur: saya membaca identitas pada dokumen dan label fisik. Jika versi artwork atau leaflet berbeda, saya menahan material, memisahkannya, lalu memindai pengganti. Saya tidak menganggap lini siap hanya karena mesin bergerak.'; break;
    case 'reflect':
      if (action.reason.trim().length < 15) { fail('Jelaskan alasan keputusan dengan menghubungkan identitas, isi, reject, dan ketertelusuran.'); break; }
      message = 'Alasan keputusan disimpan sebagai bukti refleksi draf.'; break;
    case 'interaction_denied': fail(action.reason); break;
    case 'personnel_door_request': message = action.open ? 'Pintu akses personel diminta membuka.' : 'Pintu akses personel diminta menutup.'; break;
    default: fail('Tindakan tidak dikenali atau memerlukan alur otorisasi terpisah.');
  }
  if (!ok) s.mistakes++;
  s.feedback = message; s.feedbackKind = ok ? 'success' : 'error';
  const sequence = s.events.length + 1;
  s.events.push({ schema: 'phvr.secondary.r01', client_event_id: `${s.runId}:${sequence}`, sequence, timestamp,
    scene_slug: 'secondary_packing', batch_id: RECIPE.batch, mode: s.mode, scenario: s.scenario,
    action: action.type, accepted: ok, reason: message, category: ok ? 'telemetry' : 'mistake',
    payload: { ...action, production_revision: s.revision, goods_status: s.goodsStatus },
    official_assessment: false, rubric_status: 'DRAFT' });
  return s;
}

export function competencyEvidence(s: State) {
  return [
    { outcome: 'Mencegah mix-up', demonstrated: s.clearanceConfirmed && Object.values(s.scans).every(Boolean), framework: 'CPOB / OBE' },
    { outcome: 'Mengoperasikan lini dengan interlock', demonstrated: s.challenge && s.firstIpc, framework: 'TPACK / CA' },
    { outcome: 'Memutuskan hasil IPC dan reject', demonstrated: s.finalIpcRevision === s.revision && s.firstIpc && pendingRejects(s).length === 0, framework: 'CPOB / OBE' },
    { outcome: 'Menjelaskan keputusan dan merefleksikan risiko', demonstrated: s.events.some(e => e.action === 'reflect' && e.accepted), framework: 'CAMIL / CA' },
    { outcome: 'Menjaga rekonsiliasi dan batas kewenangan QA', demonstrated: s.reconciled && s.handover, framework: 'CPOB / OBE' },
  ].map(row => ({ ...row, rubric_status: 'DRAFT', official_attainment: false }));
}
