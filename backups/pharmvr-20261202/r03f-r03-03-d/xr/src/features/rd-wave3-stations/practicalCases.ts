type Operation = readonly [action: string, observation: string];

export const practicalCases: Record<string, { evidence: string; operations: readonly Operation[] }> = {
  'S01-FORM': { evidence: 'material_checks', operations: [
    ['Pindai wadah A', 'A · lot FORM-A17 · bahan pengisi model'],
    ['Pindai wadah B', 'B · lot FORM-B04 · bahan pengikat model'],
    ['Periksa wadah C', 'C · label bahan terbaca · nomor lot terhapus'],
  ] },
  'S02-COMPAT': { evidence: 'study_comparison', operations: [
    ['Ambil pembanding', 'COMP-A · pembanding setelah penyimpanan · profil awal tercatat'],
    ['Bandingkan campuran A', 'COMP-B · profil kelompok A · perubahan visual rendah'],
    ['Bandingkan campuran B', 'COMP-C · profil kelompok B · perubahan visual tinggi'],
  ] },
  'S03-POWDER': { evidence: 'mixer_history', operations: [
    ['Timbang dan siapkan bagian awal', 'POW-01-A · neraca simulasi · bagian awal dicatat'],
    ['Masukkan bagian ulang', 'POW-01-B · bagian berikut masuk · label operator tercatat'],
    ['Ambil sampel dari dua posisi', 'POW-01-L/R · dua posisi · hasil visual berbeda tipis'],
  ] },
  'S04-PSD': { evidence: 'operation_log', operations: [
    ['Ambil sampel sebelum penggilingan', 'PSD-04-A · distribusi kasar lebih banyak'],
    ['Jalankan penggiling siap bersih', 'PSD-04-M · rotor berputar · wadah tertutup'],
    ['Kumpulkan fraksi ayakan', 'PSD-04-B · fraksi halus bertambah · lot sama'],
  ] },
  'S05-DRY-DIRECT': { evidence: 'server_run', operations: [
    ['Padatkan serbuk rute kering', 'DRY-05-A · pita pemadatan simulasi'],
    ['Uraikan pita dan pisahkan fraksi', 'DRY-05-B · granul kering tersedia'],
    ['Ambil sampel kempa langsung', 'DIR-05-C · pembanding bahan sebelum kempa'],
  ] },
  'S06-FOUR-METHODS': { evidence: 'paired_raw_result', operations: [
    ['Baca sampel perbandingan ukuran', 'EV-06-A · fraksi kasar dan halus tercatat'],
    ['Ambil pembacaan alir', 'EV-06-B · indeks alir sintetis tercatat'],
    ['Ambil pembacaan densitas awal dan ketuk', 'EV-06-C · kedua pembacaan berasal dari sampel sama'],
    ['Ambil pembacaan kelembapan', 'EV-06-D · kondisi sampel dan metode tercatat'],
  ] },
  'S07-PRESS': { evidence: 'press_trace', operations: [
    ['Lakukan line clearance', 'PRESS-07-A · punch atas dan bawah terpasang'],
    ['Tutup guard press', 'PRESS-07-B · guard tertutup · feeder siap'],
    ['Jalankan siklus kompresi', 'PRESS-07-C · pengisian die → kompresi → ejeksi'],
    ['Ambil sampel IPC', 'PRESS-07-D · sampel terlacak ke siklus'],
  ] },
  'S08-CAPSULE': { evidence: 'filler_trace', operations: [
    ['Pisahkan cap dan body', 'CAP-08-A · cap dan body menghadap arah benar'],
    ['Isi body model', 'CAP-08-B · body berpindah ke posisi pengisian'],
    ['Tutup dan periksa kapsul', 'CAP-08-C · sampel dari keluaran setelah penguncian'],
  ] },
  'S09-QC-PAIR': { evidence: 'unique_valid_tests', operations: [
    ['Baca identitas kelompok tablet', 'QC-09-T · panel tablet model'],
    ['Baca identitas kelompok kapsul', 'QC-09-K · panel kapsul model'],
    ['Catat penampilan', 'QC-09-01 · foto sampel dicocokkan dengan lot'],
    ['Catat pemeriksaan massa', 'QC-09-02 · catatan pengukuran unit'],
    ['Catat kekerasan tablet', 'QC-09-03 · hanya kelompok tablet'],
    ['Catat friabilitas tablet', 'QC-09-04 · hanya kelompok tablet'],
    ['Catat disintegrasi dua bentuk', 'QC-09-05 · identitas kedua kelompok dipertahankan'],
  ] },
  'S10-FILM': { evidence: 'coat_trace', operations: [
    ['Muat inti tablet', 'FILM-10-A · inti terlihat pada pan'],
    ['Putar dan mulai semprot cairan model', 'FILM-10-B · pan berputar · semprotan aktif'],
    ['Hentikan semprot dan keringkan', 'FILM-10-C · lapisan tipis menyelimuti inti'],
    ['Keluarkan sampel', 'FILM-10-D · unit terpilih untuk inspeksi lapisan'],
  ] },
  'S10-SUGAR': { evidence: 'coat_trace', operations: [
    ['Siapkan inti dan lapisan awal', 'SUGAR-10-A · lapisan awal tercatat'],
    ['Bangun lapisan bertahap', 'SUGAR-10-B · lapisan bertambah pada inti'],
    ['Ratakan dan beri warna model', 'SUGAR-10-C · perubahan permukaan terlihat'],
    ['Poles dan keluarkan sampel', 'SUGAR-10-D · unit terpilih untuk inspeksi lapisan'],
  ] },
  'S12-PROFILE': { evidence: 'timed_samples', operations: [
    ['Ambil alikuot waktu T1', 'T1 · tablet 21 · kapsul 33 · granul 42'],
    ['Ambil alikuot waktu T2', 'T2 · tablet 39 · kapsul 55 · granul 63'],
    ['Ambil alikuot waktu T3', 'T3 · tablet 62 · kapsul 71 · granul 78'],
    ['Ambil alikuot waktu T4', 'T4 · tablet 75 · kapsul 82 · granul 84'],
  ] },
  'S14-QBD': { evidence: 'doe_design', operations: [
    ['Jalankan A− B−', 'R1 · A− B− · respons sintetik 32'],
    ['Jalankan A+ B−', 'R2 · A+ B− · respons sintetik 49'],
    ['Jalankan A− B+', 'R3 · A− B+ · respons sintetik 48'],
    ['Jalankan A+ B+', 'R4 · A+ B+ · respons sintetik 72'],
    ['Jalankan titik tengah 1', 'R5 · titik tengah · respons sintetik 50'],
    ['Jalankan titik tengah 2', 'R6 · ulangan tengah · respons sintetik 51'],
    ['Jalankan titik tengah 3', 'R7 · ulangan tengah · respons sintetik 49'],
    ['Jalankan konfirmasi terpisah', 'C1 · titik konfirmasi · respons sintetik 63'],
  ] },
};
