/** Synthetic teaching records. This module never authorizes a manufacturing batch. */
export type LearningMode = 'training' | 'practice' | 'assessment';
export type LabId = 'physics' | 'chemistry' | 'instruments' | 'microbiology' | 'stability';
export type RoomId = LabId | 'reception' | 'documentation' | 'corridor' | 'factory';
export type Point = { x: number; z: number };
export type Scope = 'physical' | 'complete';
export type Result = { lab: LabId; value: number; unit: string; specification: string; oos: boolean; recordedAt: string; raw: readonly number[] };
export type AuditEntry = { sequence: number; at: string; action: string; outcome: 'accepted' | 'blocked'; detail: string };
export type LabProgress = { calibrated: boolean; clean: boolean; prepared: boolean; running: boolean; startedAt?: number; interruptedAt?: number; pausedMs?: number; raw?: readonly number[]; read: boolean; result?: Result };
export type QCRecord = {
  version: 2; sessionId: string; mode: LearningMode; scope: Scope; fixture: 'normal' | 'oos';
  sealChecked: boolean; labelChecked: boolean; quantityChecked: boolean; custodyChecked: boolean; sampleReceived: boolean; registered: boolean;
  labs: Record<LabId, LabProgress>; oos: { preserved: boolean; notified: boolean; investigation: string };
  interpretation: '' | 'within-specification' | 'hold-oos'; rationale: string;
  report: null | { id: string; submittedAt: string; state: 'AWAITING_AUTHORIZED_REVIEW'; scope: Scope; batchReleased: false; results: Result[]; recommendation: string; rationale: string; score: number; criticalErrors: number };
  audit: AuditEntry[]; criticalErrors: number; notice: string;
};
export const LAB_IDS: LabId[] = ['physics', 'chemistry', 'instruments', 'microbiology', 'stability'];
export const LAB_PROTOCOLS: Record<LabId, { title: string; test: string; equipment: string; unit: string; min: number; max: number; normal: number; raw: number[]; seconds: number; check: string; preparation: string; hazard: string; }> = {
  physics: { title: 'Laboratorium Fisika', test: 'Kekerasan tablet', equipment: 'HT-01 · Tablet hardness tester', unit: 'N', min: 60, max: 90, normal: 74.2, raw: [73.4, 75.2, 74.1, 73.9, 74.4], seconds: 3, check: 'Label kalibrasi HT-01 masih berlaku. Lakukan pemeriksaan nol dan pastikan rahang bersih.', preparation: 'Verifikasi ID sampel. Posisikan tablet pada rahang sesuai SOP latihan, lalu tutup pelindung.', hazard: 'Pelindung alat, limbah tablet, meja neraca bebas getaran.' },
  chemistry: { title: 'Laboratorium Kimia', test: 'pH larutan latihan', equipment: 'PH-01 · pH meter', unit: 'pH', min: 6.5, max: 7.5, normal: 6.85, raw: [6.84, 6.86, 6.85], seconds: 3, check: 'Verifikasi buffer, kedaluwarsa, catatan kalibrasi dan kondisi elektroda.', preparation: 'Siapkan larutan sintetis berlabel; bilas elektroda dan gunakan wadah bersih.', hazard: 'Lemari asam dengan ekstraksi lokal, eyewash, spill kit dan pemisahan limbah kimia.' },
  instruments: { title: 'Laboratorium Instrumen', test: 'Kadar HPLC', equipment: 'LC-01 · HPLC system', unit: '%', min: 95, max: 105, normal: 99.3, raw: [99.1, 99.5, 99.3], seconds: 4, check: 'Verifikasi kualifikasi, identitas kolom, fase gerak dan system suitability.', preparation: 'Siapkan vial sintetis dengan ID sampel dan urutan injeksi yang benar.', hazard: 'Pelarut tertutup, baki penahan tumpahan dan suhu ruang instrumen terkendali.' },
  microbiology: { title: 'Laboratorium Mikrobiologi', test: 'Hitungan mikroba sintetis', equipment: 'MB-01 · Incubator / colony counter', unit: 'CFU/g', min: 0, max: 10, normal: 3, raw: [3], seconds: 4, check: 'Verifikasi status inkubator, kontrol media dan rekaman pembersihan.', preparation: 'Pisahkan area persiapan dan pembacaan. Gunakan citra koloni sintetis, tanpa kultur hidup.', hazard: 'Area terpisah, pengendalian akses, kabinet keselamatan sesuai risiko dan alur dekontaminasi.' },
  stability: { title: 'Laboratorium Stabilitas', test: 'Kadar pada titik waktu latihan', equipment: 'ST-01 · Stability chamber', unit: '%', min: 95, max: 105, normal: 98.6, raw: [98.6], seconds: 4, check: 'Verifikasi pemetaan chamber, log kondisi, alarm dan jadwal penarikan sampel.', preparation: 'Cocokkan ID sampel dan titik waktu sintetis T3. Tinjau log 30 °C / 75% RH sebagai skenario latihan.', hazard: 'Chamber termonitor dengan alarm. Pembacaan ini tidak menggantikan studi stabilitas nyata.' },
};
export const SYNTHETIC_SAMPLE = { id: 'SYN-QC-001', batch: 'SIM-TAB-001', product: 'Tablet simulasi PharmVR', quantity: '50 tablet sintetis', seal: 'UTUH', specification: 'SP-QC-TRAIN-R02 · spesifikasi latihan, bukan monografi produk' } as const;
const blankLab = (): LabProgress => ({ calibrated: false, clean: false, prepared: false, running: false, read: false });
export function newRecord(mode: LearningMode = 'training', fixture: 'normal' | 'oos' = 'normal', scope: Scope = 'physical'): QCRecord {
  return { version: 2, sessionId: `QC-R02-${Date.now().toString(36)}`, mode, fixture, scope, sealChecked: false, labelChecked: false, quantityChecked: false, custodyChecked: false, sampleReceived: false, registered: false, labs: Object.fromEntries(LAB_IDS.map(id => [id, blankLab()])) as QCRecord['labs'], oos: { preserved: false, notified: false, investigation: '' }, interpretation: '', rationale: '', report: null, audit: [], criticalErrors: 0, notice: 'Mulai di Penerimaan Sampel. Semua sampel dan data adalah sintetis.' };
}
export function elapsedRun(progress: LabProgress, now = Date.now()) {
  if (progress.startedAt === undefined) return 0;
  return Math.max(0, (progress.interruptedAt ?? now) - progress.startedAt - (progress.pausedMs ?? 0));
}
export function pauseRuns(record: QCRecord, paused: boolean, now=Date.now()): QCRecord {
  let labs = record.labs;
  for (const id of LAB_IDS) {
    const progress = labs[id];
    if (!progress.running || (progress.interruptedAt !== undefined) === paused) continue;
    if (labs === record.labs) labs = { ...labs };
    labs[id] = paused ? { ...progress, interruptedAt: now }
      : { ...progress, pausedMs: (progress.pausedMs ?? 0) + Math.max(0, now - progress.interruptedAt!), interruptedAt: undefined };
  }
  return labs === record.labs ? record : { ...record, labs };
}
export type QCAction =
 | { type: 'check-seal' | 'check-label' | 'check-quantity' | 'check-custody' | 'receive' }
 | { type: 'register'; sampleId: string; batch: string }
 | { type: 'check-equipment' | 'check-clean' | 'prepare' | 'run' | 'read'; lab: LabId }
 | { type: 'record'; lab: LabId; value: string }
 | { type: 'preserve-oos' } | { type: 'notify-supervisor' }
 | { type: 'investigate'; text: string }
 | { type: 'review'; interpretation: QCRecord['interpretation']; rationale: string }
 | { type: 'hint'; context: string }
 | { type: 'submit' };
export const requiredLabs = (record: QCRecord): LabId[] => record.scope === 'physical' ? ['physics'] : LAB_IDS;
export function teachingValue(record: QCRecord, lab: LabId): number { return lab === 'physics' && record.fixture === 'oos' ? 42.7 : LAB_PROTOCOLS[lab].normal; }
export function assessmentScore(record: QCRecord): number {
  const flags = [record.sealChecked, record.labelChecked, record.quantityChecked, record.custodyChecked, record.sampleReceived, record.registered, ...requiredLabs(record).flatMap(id => { const l = record.labs[id]; return [l.calibrated, l.clean, l.prepared, !!l.result]; }), !!record.interpretation, record.rationale.trim().length >= 20];
  return Math.max(0, Math.round(flags.filter(Boolean).length / flags.length * 100) - record.criticalErrors * 10);
}
/** Prerequisites are enforced here, independently of DOM buttons or legacy instrument callbacks. */
export function transition(record: QCRecord, action: QCAction, room: RoomId, now = Date.now()): QCRecord {
  const next: QCRecord = { ...record, labs: Object.fromEntries(LAB_IDS.map(id => [id, { ...record.labs[id] }])) as QCRecord['labs'], oos: { ...record.oos }, audit: [...record.audit] };
  const at = new Date(now).toISOString();
  const log = (outcome: AuditEntry['outcome'], detail: string) => { next.audit.push({ sequence: next.audit.length + 1, at, action: action.type + ('lab' in action ? `:${action.lab}` : ''), outcome, detail }); next.notice = detail; return next; };
  const block = (detail: string, critical = false) => { if (critical && record.mode === 'assessment') next.criticalErrors += 1; return log('blocked', detail); };
  if (record.report) return block('Laporan telah dikunci untuk review. Mulai sesi baru untuk latihan berikutnya.');
  if (action.type === 'hint') { if (record.mode === 'assessment') return block('Petunjuk tidak tersedia selama Assessment.'); return log('accepted', 'Petunjuk dibuka: ' + action.context); }
  if (['check-seal', 'check-label', 'check-quantity', 'check-custody', 'receive', 'register'].includes(action.type) && room !== 'reception') return block('Lakukan penerimaan dan registrasi di ruang Penerimaan Sampel.');
  if (action.type === 'check-seal') { next.sealChecked = true; return log('accepted', 'Segel utuh dan wadah sesuai; kondisi penerimaan dicatat.'); }
  if (action.type === 'check-label') { next.labelChecked = true; return log('accepted', 'Identitas sampel, batch, jumlah dan spesifikasi latihan telah dicocokkan.'); }
  if (action.type === 'check-quantity') { next.quantityChecked = true; return log('accepted', 'Jumlah 50 tablet sintetis dan kondisi wadah sesuai formulir pengiriman.'); }
  if (action.type === 'check-custody') { next.custodyChecked = true; return log('accepted', 'Chain of custody latihan: Petugas Sampling SIM → Analis QC SIM; serah terima, waktu dan ID wadah dicatat.'); }
  if (action.type === 'receive') {
    if (!record.sealChecked || !record.labelChecked || !record.quantityChecked || !record.custodyChecked) return block('Periksa segel, label, jumlah dan chain of custody terlebih dahulu.', true);
    if (record.sampleReceived) return block('Penerimaan sudah dicatat; tidak dibuat duplikat.');
    next.sampleReceived = true; return log('accepted', 'Sampel sintetis diterima. Daftarkan identitasnya di LIMS latihan.');
  }
  if (action.type === 'register') {
    if (!record.sampleReceived) return block('Terima sampel sebelum registrasi LIMS.', true);
    if (record.registered) return block('ID LIMS ini sudah terdaftar; tidak dibuat duplikat.');
    if (action.sampleId.trim() !== SYNTHETIC_SAMPLE.id || action.batch.trim() !== SYNTHETIC_SAMPLE.batch) return block('ID sampel atau batch tidak sesuai label. Periksa kembali; data belum disimpan.', true);
    next.registered = true; return log('accepted', 'LIMS latihan terdaftar: SYN-QC-001. Buka pintu Fisika dan periksa alat.');
  }
  if ('lab' in action) {
    const lab = action.lab, protocol = LAB_PROTOCOLS[lab], progress = next.labs[lab];
    if (room !== lab) return block(`Datangi ${protocol.title} untuk melakukan tindakan ini.`);
    if (!record.registered) return block('Sampel harus terdaftar di LIMS sebelum pengujian.', true);
    if (progress.result) return block('Hasil telah dicatat dan tidak dapat ditimpa. Pengujian ulang memerlukan otorisasi.');
    if (action.type === 'check-equipment') { progress.calibrated = true; return log('accepted', protocol.check); }
    if (action.type === 'check-clean') { progress.clean = true; return log('accepted', 'Kebersihan, kesiapan area, dan fasilitas keselamatan sesuai fungsi telah diperiksa.'); }
    if (action.type === 'prepare') {
      if (!progress.calibrated || !progress.clean) return block('Periksa status alat dan kebersihan sebelum menyiapkan sampel.', true);
      progress.prepared = true; return log('accepted', protocol.preparation);
    }
    if (action.type === 'run') {
      if (!progress.calibrated || !progress.clean || !progress.prepared) return block('Kalibrasi, kebersihan dan persiapan sampel harus lengkap.', true);
      if (progress.startedAt !== undefined) return block('Run awal telah dimulai. Jangan mengulang pengujian untuk mencari hasil lulus.', true);
      progress.running = true; progress.startedAt = now;
      return log('accepted', 'Pengujian sintetis berjalan. Tunggu alat selesai sebelum membaca hasil.');
    }
    if (action.type === 'read') {
      if (progress.startedAt === undefined || elapsedRun(progress, now) < protocol.seconds * 1000) return block('Run belum selesai. Hasil belum tersedia.');
      progress.running = false; progress.read = true;
      progress.raw = lab === 'physics' && record.fixture === 'oos' ? [42.1, 43.2, 42.7, 42.5, 43.0] : [...protocol.raw];
      return log('accepted', 'Data mentah tersedia. Baca layar alat, lalu catat nilai dengan satuan yang benar.');
    }
    if (action.type === 'record') {
      if (!progress.read || !progress.raw) return block('Baca hasil alat sebelum mencatat hasil.', true);
      const rawText = action.value.trim().replace(',', '.'), value = Number(rawText), expected = teachingValue(record, lab);
      if (!rawText || !Number.isFinite(value) || Math.abs(value - expected) > 0.0001) return block('Catatan tidak cocok dengan layar alat. Data mentah tetap dipertahankan.', true);
      progress.result = { lab, value, unit: protocol.unit, specification: `${protocol.min}–${protocol.max} ${protocol.unit} (latihan)`, oos: value < protocol.min || value > protocol.max, raw: [...progress.raw], recordedAt: at };
      return log('accepted', record.mode === 'assessment' ? 'Hasil dicatat. Bandingkan nilai dengan spesifikasi latihan dan tentukan tindak lanjutnya.' : progress.result.oos ? 'OOS terdeteksi. Pertahankan data asli, laporkan ke supervisor dan buat catatan investigasi.' : 'Hasil dicatat ke LIMS latihan. Tinjau interpretasinya di Dokumentasi.');
    }
  }
  const anyOos = LAB_IDS.some(id => record.labs[id].result?.oos);
  if (action.type === 'preserve-oos' || action.type === 'notify-supervisor' || action.type === 'investigate') {
    if (!anyOos) return block('Belum ada hasil OOS yang memerlukan investigasi.');
    if (room !== 'documentation' && room !== 'physics') return block('Tangani OOS di Fisika atau Dokumentasi.');
    if (action.type === 'preserve-oos') { next.oos.preserved = true; return log('accepted', 'Data awal, sampel dan rekaman alat dipertahankan; tidak dihapus atau dirata-ratakan dengan run ulang.'); }
    if (action.type === 'notify-supervisor') { next.oos.notified = true; return log('accepted', 'Eskalasi supervisor dicatat dalam simulasi lokal. Tidak mengirim pesan ke orang nyata.'); }
    if (!record.oos.preserved || !record.oos.notified) return block('Pertahankan data dan catat eskalasi supervisor terlebih dahulu.');
    if (action.text.trim().length < 20 || action.text.length > 2000) return block('Tulis temuan awal dan rencana penelusuran 20–2000 karakter. Jangan mengasumsikan akar penyebab.');
    next.oos.investigation = action.text.trim(); return log('accepted', 'Catatan investigasi awal disimpan. Status OOS tetap HOLD sampai keputusan berwenang.');
  }
  if (action.type === 'review' || action.type === 'submit') {
    if (room !== 'documentation') return block('Review dan laporan dilakukan di ruang Dokumentasi.');
    if (requiredLabs(record).some(id => !record.labs[id].result)) return block('Lengkapi hasil untuk lingkup pengujian yang dipilih.', true);
    if (anyOos && (!record.oos.preserved || !record.oos.notified || !record.oos.investigation)) return block('Penanganan dan catatan investigasi OOS belum lengkap.', true);
    if (action.type === 'review') {
      if (action.interpretation !== (anyOos ? 'hold-oos' : 'within-specification')) return block('Interpretasi belum sesuai hasil dan spesifikasi latihan. Pelulusan batch bukan wewenang mahasiswa.', true);
      if (action.rationale.trim().length < 20 || action.rationale.length > 2000) return block('Jelaskan hubungan hasil, spesifikasi dan batas kewenangan QC dalam 20–2000 karakter.');
      next.interpretation = action.interpretation; next.rationale = action.rationale.trim(); return log('accepted', 'Review dicatat. Laporan QC siap diajukan untuk review berwenang.');
    }
    if (!record.interpretation || record.rationale.trim().length < 20) return block('Lengkapi interpretasi dan alasan sebelum mengajukan laporan.', true);
    next.report = { id: `RPT-${record.sessionId}`, submittedAt: at, state: 'AWAITING_AUTHORIZED_REVIEW', scope: record.scope, batchReleased: false, results: LAB_IDS.flatMap(id => record.labs[id].result ? [{ ...record.labs[id].result! }] : []), recommendation: anyOos ? 'HOLD_OOS_INVESTIGATION' : 'QC_RESULTS_FOR_AUTHORIZED_REVIEW', rationale: record.rationale, score: assessmentScore(record), criticalErrors: record.criticalErrors };
    return log('accepted', 'Laporan dikunci: menunggu review berwenang. Batch tidak diluluskan oleh simulasi QC.');
  }
  return block('Tindakan tidak dikenal.');
}
