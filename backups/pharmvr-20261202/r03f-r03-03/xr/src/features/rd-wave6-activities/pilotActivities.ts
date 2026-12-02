import { adjust, choose, disturbance, round, task, type ActivityDefinition } from './activityTypes';
import {pressTrainingRange} from '../rd-wave7-machines/pressLesson';

export const pilotActivities = {
  'S05-S06-WET-COMPARISON': {
    area: 'pilot',
    title: 'Jaga asal alikuot dari HSG ke ruang pengujian',
    equipment: ['hsg', 'wet_screen', 'fluid_bed_dryer', 'receiving', 'analytical_sieve', 'powder_flow', 'bulk_tap_density', 'moisture_loss'],
    brief: 'Latih persiapan, transfer dan penerimaan sampel. Gunakan HSG di Pilot 04 untuk menjalankan mekanisme 3D. Jejak pada meja latihan ini berdiri sendiri.',
    vira: 'Catat bagian mana dari lot yang dipindahkan. Evaluasi akan kehilangan makna bila alikuot granul dan pembanding serbuk tercampur identitasnya.',
    operations: [
      choose('route', 'Tentukan tujuan perlakuan model', 'route_reason', 'Dokumen batch memerlukan granul dengan pengikat cair', [
        ['wet', 'Granulasi basah'], ['dry', 'Granulasi kering'], ['direct', 'Kempa langsung'],
      ], { 'Rute batch latihan': 'Basah' }, ['wet', 'Tinjau rute di dokumen batch model dan bedakan kebutuhan pengikat cair.']),
      task('check', 'Cocokkan identitas material, guard dan wadah', 'ready_evidence', {
        'Bahan': 'SIM-WET-FEED', 'Guard': 'Tertutup', 'Wadah kosong': 'SIM-WET-TOTE',
      }),
      adjust('observe', 'Rekam pengamatan massa pada keluaran model', 'outcome_review', 'Massa granul teramati (g)', [20, 120, 5], ({ input }) => ({
        'Hasil granul (g)': Number(input), 'Catatan proses': 'Pemeriksaan bentuk granul latihan',
      })),
      adjust('take', 'Ambil alikuot dan pertahankan label lot', 'traceable_transfer', 'Massa alikuot (g)', [2, 15, 1], ({ input, previous }) => ({
        'Massa alikuot (g)': Number(input), 'Granul tersisa (g)': Number(previous['Hasil granul (g)']) - Number(input),
        'Alikuot': 'ALIQ-GRAN-A', 'Lot sumber alikuot': 'Sama dengan lot kegiatan',
      })),
      choose('receive', 'Periksa dokumen penerimaan sebelum menguji', 'receipt_trace', 'Pasangan untuk dikirim ke meja uji', [
        ['matched', 'Alikuot granul dan serbuk pembanding yang berlabel'], ['mixed', 'Campuran kedua contoh dalam satu wadah'],
      ], { 'Pembanding': 'SIM-POW-COMP', 'Penerimaan': 'Dua contoh, dua label' }, ['matched', 'Pertahankan kedua identitas agar perbandingan dapat ditelusuri.']),
      task('compare', 'Rekam ukuran fraksi granul dan pembanding', 'paired_raw_result', ({ previous }) => {
        const aliquot = Number(previous['Massa alikuot (g)']);
        return { 'Fraksi kasar granul (g)': round(aliquot * .64), 'Fraksi kasar pembanding (g)': round(aliquot * .38), 'Massa uji masing-masing (g)': aliquot };
      }),
    ],
    deviation: disturbance('receive', 'Penerima melihat label alikuot terlepas dari wadah.', 'Karantina alikuot dan cocokkan catatan pemindahan sebelum pelabelan ulang',
      'Penerima menelusuri catatan wadah, alikuot dan lot sebagai satu rantai.', 'Uji kedua contoh tanpa identitas'),
  },
  'S05-DRY-DIRECT': {
    area: 'pilot',
    title: 'Padatkan pita dan bandingkan dengan serbuk langsung',
    equipment: ['roller_compactor', 'mill', 'tablet_press'],
    brief: 'Ambil bahan awal dari lot yang sama untuk rute kering dan pembanding kempa langsung. Rekonsiliasi keluaran sesuai label.',
    vira: 'Ikuti serbuk dari screw feeder ke rol. Bandingkan fraksi hasil penghancuran pita dengan bagian pembanding yang tidak dipadatkan.',
    operations: [
      task('split', 'Bagi bahan awal menjadi dua rute', 'route_comparison', { 'Rute percobaan': 'SIM-DRY', 'Rute pembanding': 'SIM-DIR', 'Massa setiap cabang (g)': 40 }),
      task('lock', 'Periksa hopper, guard, dan wadah pengumpul', 'ready_evidence', { 'Guard': 'Terkunci', 'Jalur masuk': 'Screw feeder siap', 'Lubang keluar': 'Wadah terpasang' }),
      adjust('compact', 'Operasikan rol dan ambil pita model', 'process_design', 'Pengaturan pemadatan (indeks)', [2, 9, 1], ({ input }) => ({
        'Setelan pemadatan (indeks)': Number(input), 'Pita padat (g)': 27 + Number(input),
      })),
      task('mill', 'Uraikan pita dan timbang hasil', 'outcome_review', ({ previous }) => {
        const ribbon = Number(previous['Pita padat (g)']);
        return { 'Granul kering (g)': round(ribbon * .82), 'Sisa halus (g)': round(ribbon - round(ribbon * .82)), 'Serbuk pembanding (g)': 40 };
      }),
      choose('transfer', 'Arsipkan kedua cabang', 'traceable_transfer', 'Penandaan yang digunakan', [
        ['split', 'Label rute dan hubungan ke satu lot asal'], ['same', 'Label yang sama pada kedua cabang'],
      ], { 'Transfer': 'Dua cabang terpisah dan terlacak' }, ['split', 'Bandingkan rute dengan label cabang yang tetap unik.']),
    ],
    deviation: disturbance('compact', 'Indikator hopper menunjukkan sekat umpan macet.', 'Hentikan putaran dan pulihkan umpan model',
      'Jalur umpan tertutup dan indikator bahan siap.', 'Tambah daya rol saat umpan macet'),
  },
  'S06-FOUR-METHODS': {
    area: 'testing',
    title: 'Bandingkan granul dan serbuk dengan empat metode',
    equipment: ['analytical_sieve', 'powder_flow', 'bulk_tap_density', 'moisture_loss'],
    brief: 'Terima dua contoh, pilih kondisi ayak model, lalu latih pembacaan aliran, densitas dan susut massa pada pasangan yang sama.',
    vira: 'Gunakan pasangan yang sama pada semua metode. Bedakan hasil yang dibaca langsung dengan besaran turunan yang Anda hitung.',
    operations: [
      task('receive', 'Cocokkan alikuot dan pembanding', 'receipt_trace', { 'Contoh A': 'SIM-GRAN-06', 'Pembanding B': 'SIM-PWD-06', 'Massa awal per contoh (g)': 20 }),
      choose('sieve', 'Pilih dan jalankan susunan ayak', 'paired_raw_result', 'Susunan untuk kedua contoh', [
        ['coarse', 'Potongan fraksi relatif kasar'], ['fine', 'Potongan fraksi relatif halus'],
      ], ({ input }) => ({
        'Tertahan A (g)': input === 'coarse' ? 12 : 16, 'Tertahan B (g)': input === 'coarse' ? 7 : 10, 'Neraca massa kedua contoh (g)': 40,
      })),
      adjust('flow', 'Baca aliran kedua contoh', 'paired_raw_result', 'Orifis model (indeks)', [1, 7, 1], ({ input, previous }) => {
        const a=round(43/Number(input)), b=round(71/Number(input));
        const mass=Number(previous['Massa awal per contoh (g)']);
        return { 'Waktu alir A (unit simulasi)': a, 'Waktu alir B (unit simulasi)': b,
          'Waktu alir A (s)': a, 'Waktu alir B (s)': b,
          'Laju alir A (g/s)': round(mass/a), 'Laju alir B (g/s)': round(mass/b),
          'Metode waktu alir': 'SIM-FLOW-10.1' };
      }),
      adjust('tap', 'Rekam volume curah dan setelah ketuk', 'paired_raw_result', 'Ketukan sintetis (langkah)', [1, 20, 1], ({ input }) => {
        const taps = Number(input);
        return { 'Curah A (mL)': 34, 'Ketuk A (mL)': round(34 - taps * .25), 'Curah B (mL)': 43, 'Ketuk B (mL)': round(43 - taps * .54) };
      }),
      adjust('dry', 'Uji susut massa kedua contoh', 'paired_raw_result', 'Interval pemanas model (langkah)', [1, 7, 1], ({ input }) => ({
        'Sisa massa A (g)': round(20 - Number(input) * .08), 'Sisa massa B (g)': round(20 - Number(input) * .14),
      })),
      task('compare', 'Hitung densitas dan susut massa dari hasil mentah', 'comparison_reason', ({ previous }) => {
        const mass = Number(previous['Massa awal per contoh (g)']);
        return {
          'Densitas ketuk A (g/mL)': round(mass / Number(previous['Ketuk A (mL)'])),
          'Densitas ketuk B (g/mL)': round(mass / Number(previous['Ketuk B (mL)'])),
          'Densitas curah A (g/mL)': round(mass / Number(previous['Curah A (mL)'])),
          'Densitas curah B (g/mL)': round(mass / Number(previous['Curah B (mL)'])),
          'Rasio Hausner A': round(Number(previous['Curah A (mL)']) / Number(previous['Ketuk A (mL)'])),
          'Rasio Hausner B': round(Number(previous['Curah B (mL)']) / Number(previous['Ketuk B (mL)'])),
          'Indeks Carr A (%)': round(100*(1-Number(previous['Ketuk A (mL)'])/Number(previous['Curah A (mL)']))),
          'Indeks Carr B (%)': round(100*(1-Number(previous['Ketuk B (mL)'])/Number(previous['Curah B (mL)']))),
          'Susut model A (%)': round((mass - Number(previous['Sisa massa A (g)'])) / mass * 100),
          'Susut model B (%)': round((mass - Number(previous['Sisa massa B (g)'])) / mass * 100),
        };
      }),
    ],
    deviation: disturbance('tap', 'Silinder B menunjukkan sisa contoh sebelum tara.', 'Bersihkan dan ulangi tara silinder B',
      'Status kosong dan tara pada kedua silinder tercatat.', 'Teruskan pembacaan tanpa tara'),
  },
  'S07-PRESS': {
    area: 'pilot',
    title: 'Jalankan kompresi lalu periksa IPC tablet',
    equipment: ['mixer_ibc', 'tablet_press', 'hardness', 'balance_analytical'],
    brief: 'Lakukan pencampuran akhir, pemeriksaan kesiapan, siklus feeder dan punch, serta pengambilan unit IPC.',
    vira: 'Sampel IPC perlu hubungan dengan setelan dan siklus yang menghasilkannya. Jaga catatan fase pengisian die, kompresi dan ejeksi.',
    operations: [
      task('mix', 'Pindai catatan final mix', 'mix_record', { 'Campuran': 'SIM-TAB-MIX', 'Wadah feed': 'SIM-HOPPER-07' }),
      task('clear', 'Periksa kebersihan jalur dan susunan punch', 'press_config', { 'Line clearance': 'Tercatat', 'Punch atas dan bawah': 'Sesuai konfigurasi model' }),
      choose('guard', 'Siapkan guard sebelum siklus', 'press_trace', 'Status yang diajukan ke panel', [
        ['closed', 'Tutup guard'], ['open', 'Biarkan guard terbuka'],
      ], { 'Guard': 'Terkunci' }, ['closed', 'Press model menolak gerak ketika guard terbuka.']),
      adjust('compress', 'Jalankan isi die, kompresi dan ejeksi', 'press_trace', 'Setelan tekanan relatif (indeks)', pressTrainingRange, ({ input }) => ({
        'Tekanan model (indeks)': Number(input), 'Urutan punch': 'Isi die → kompresi → ejeksi', 'Jumlah unit contoh': 3,
      })),
      task('ipc', 'Ambil contoh dan baca massa serta gaya model', 'ipc_review', ({ previous }) => {
        const force = Number(previous['Tekanan model (indeks)']);
        const spread=10-Math.min(8,force);
        return { 'Massa rata-rata model (g)': .26, 'Gaya pecah sintetis (indeks)': round(21 + force * 4.3), 'Sampel IPC': 'IPC-TAB-07',
          'Unit IPC A (mg)': 260-spread, 'Unit IPC B (mg)': 260, 'Unit IPC C (mg)': 260+spread,
          'Rentang massa IPC (mg)': 2*spread, 'Bacaan gaya pecah model (N)': round(21+force*4.3),
          'Metode IPC latihan': 'SIM-PRESS-IPC-10.1' };
      }),
      task('record', 'Arsipkan hasil bersama setelan siklus', 'ipc_review', { 'Catatan IPC': 'Setelan dan siklus terhubung ke sampel' }),
    ],
    deviation: disturbance('compress', 'Indikator feeder menunjukkan pasokan terputus.', 'Hentikan press, pulihkan umpan dan periksa kembali',
      'Feeder mengalir dan die kosong telah diperiksa sebelum siklus ulang.', 'Teruskan kompresi saat feeder kosong'),
  },
  'S08-CAPSULE': {
    area: 'pilot',
    title: 'Isi badan kapsul dan periksa sambungan',
    equipment: ['capsule_filler', 'balance_analytical', 'receiving'],
    brief: 'Jalankan pengisi kapsul semiotomatis. Bandingkan feed, pemisahan dan ejeksi pada model otomatis, lalu catat lot dan hasil timbang.',
    vira: 'Periksa badan dan tutup sebelum menurunkan kepala pengunci. Selisih massa kotor dan tara berasal dari sampel yang sama.',
    operations: [
      choose('shell', 'Cocokkan shell dengan baki', 'shell_fill_selection', 'Identitas model shell pada lembar kerja', [
        ['capA', 'SIM-CAP-A · ukuran 0 (simulasi)'], ['capB', 'SIM-CAP-B · ukuran 00 (simulasi)'],
      ], { 'Shell': 'SIM-CAP-A', 'Ukuran shell latihan': '0', 'Isi': 'SIM-FILL-08' }, ['capA', 'Baki latihan disiapkan untuk lot SIM-CAP-A.']),
      task('split', 'Pisahkan cap dan body di baki', 'filler_config', { 'Body': 'Menghadap feeder', 'Cap': 'Terpisah di holder', 'Massa shell tara (mg)': 82 }),
      adjust('fill', 'Atur isi dan operasikan feeder', 'filler_trace', 'Massa isi model (mg)', [90, 250, 5], ({ input }) => ({
        'Massa isi model (mg)': Number(input), 'Pengisian': 'Body terisi',
      })),
      task('lock', 'Satukan cap dengan body dan kunci', 'filler_trace', { 'Sambungan': 'Terpasang', 'Lajur keluaran': 'Lot dicatat' }),
      task('inspect', 'Timbang sampel dan hitung isi bersih', 'capsule_ipc', ({ previous }) => {
        const tare = Number(previous['Massa shell tara (mg)']);
        const gross = tare + Number(previous['Massa isi model (mg)']);
        return { 'Massa kotor (mg)': gross, 'Isi bersih (mg)': gross - tare, 'Contoh': 'ALIQ-CAP-08',
          'Metode neraca latihan': 'SIM-CAPSULE-NET-10.1', 'Formula isi bersih': 'massa kotor − tara shell' };
      }),
    ],
    deviation: disturbance('lock', 'Posisi cap miring pada holder.', 'Hentikan penguncian dan atur ulang cap',
      'Cap kembali sejajar dengan body pada dudukan yang sesuai.', 'Tekan cap ketika holder miring'),
  },
} satisfies Record<string, ActivityDefinition>;
