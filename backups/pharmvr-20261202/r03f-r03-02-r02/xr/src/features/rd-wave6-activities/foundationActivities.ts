import { adjust, choose, disturbance, round, task, type ActivityDefinition } from './activityTypes';

export const foundationActivities = {
  'S01-FORM': {
    area: 'design',
    title: 'Susun konsep formula dan rekonsiliasi bahan',
    equipment: ['receiving', 'balance_precision', 'balance_analytical'],
    brief: 'Pilih bentuk sediaan untuk produk model, telusuri label dan dokumen bahan, lalu timbang contoh untuk kartu formula.',
    vira: 'Mulai dari kebutuhan bentuk sediaan. Saat pindah ke meja penerimaan, pertahankan hubungan antara bahan, lot dan dokumen.',
    operations: [
      choose('form', 'Tetapkan bentuk sediaan', 'form_selection', 'Bentuk sediaan model', [
        ['tablet', 'Tablet'], ['kapsul', 'Kapsul'], ['serbuk', 'Serbuk terbagi'],
      ], ({ input }) => ({ 'Bentuk dipilih': String(input) })),
      task('scan', 'Pindai wadah dan catatan pemasok', 'material_checks', {
        'ID bahan': 'SIM-FILL-A', 'Lot wadah': 'SIM-MAT-F17', 'Dokumen pembanding': 'SIM-COA-F17',
      }),
      choose('function', 'Petakan fungsi bahan model', 'function_map', 'Peran bahan pada kartu master', [
        ['fill', 'Pengisi'], ['bind', 'Pengikat'], ['coat', 'Bahan salut'],
      ], { 'Fungsi pada kartu master': 'Pengisi' }, ['fill', 'Kartu SIM-FILL-A mencatat peran pengisi. Tinjau identitas kembali.']),
      task('tare', 'Tara wadah kosong', 'material_checks', { 'Massa tara (g)': 12.4, 'Nol neraca (g)': 0 }),
      adjust('weigh', 'Timbang contoh model', 'material_checks', 'Massa kotor terbaca (g)', [13, 42, 0.1], ({ input, previous }) => ({
        'Massa kotor (g)': Number(input), 'Massa bersih (g)': round(Number(input) - Number(previous['Massa tara (g)'])),
      })),
      choose('route', 'Susun kartu proses', 'process_reason', 'Tahap pertama setelah verifikasi bahan', [
        ['stage', 'Siapkan bahan untuk proses bentuk yang dipilih'], ['release', 'Rilis sebagai produk jadi'],
      ], ({ previous }) => ({
        'Kartu konsep': 'SIM-FORM-C01', 'Bentuk pada kartu': String(previous['Bentuk dipilih']), 'Status': 'Draf latihan',
        'Alur bentuk': previous['Bentuk dipilih']==='tablet'?'Penyiapan campuran → kompresi → evaluasi tablet':
          previous['Bentuk dipilih']==='kapsul'?'Penyiapan campuran → pengisian shell → evaluasi kapsul':
            'Penyiapan serbuk → pembagian massa → penandaan wadah',
      }), ['stage', 'Bahan yang baru diverifikasi masih berada di tahap persiapan.']),
    ],
    deviation: disturbance('function', 'Lot pada salinan dokumen berbeda dengan label wadah.', 'Tahan wadah dan cocokkan dokumen pengganti',
      'Dua identitas cocok setelah dokumen yang sesuai ditinjau.', 'Gunakan salinan awal dan timbang langsung'),
  },
  'S02-COMPAT': {
    area: 'pre',
    title: 'Bandingkan campuran dan pembanding',
    equipment: ['stability_chamber', 'hplc', 'uvvis', 'lims'],
    brief: 'Catat pembanding, tempatkan contoh, lalu bandingkan sinyal pada kondisi dan waktu model yang sama.',
    vira: 'Perubahan pada campuran perlu dilihat bersama pembanding. Periksa identitas, kondisi, waktu, dan jejak pembacaan sebelum menarik dugaan.',
    operations: [
      task('register', 'Daftarkan pasangan dengan identitas terpisah', 'risk_pairs', {
        'Pembanding': 'SIM-COMP-REF', 'Campuran': 'SIM-COMP-PAIR-A', 'Analit': 'Penanda model',
      }),
      choose('storage', 'Pilih konfigurasi penyimpanan model', 'study_record', 'Kondisi yang diterapkan ke kedua contoh', [
        ['routine', 'Kondisi awal'], ['challenge', 'Kondisi pemicu latihan'],
      ], ({ input }) => ({ 'Kondisi studi': input === 'challenge' ? 'Pemicu simulasi' : 'Kondisi awal', 'Status chamber': 'Terisi' })),
      adjust('hold', 'Jalankan interval model chamber', 'study_record', 'Interval simulasi (langkah)', [1, 8, 1], ({ input }) => ({
        'Interval chamber (langkah)': Number(input),
      })),
      choose('read', 'Baca pembanding dan campuran', 'study_comparison', 'Saluran pembacaan model', [
        ['hplc', 'Kromatogram model'], ['uv', 'Spektrum model'],
      ], ({ input, previous }) => {
        const ref = input === 'hplc' ? 67 : 53;
        const change = (previous['Kondisi studi'] === 'Pemicu simulasi' ? 3 : 1) * Number(previous['Interval chamber (langkah)']);
        const hplc = input === 'hplc';
        const reading = hplc ? (value: number) => value * 1000 : (value: number) => value / 100;
        return { 'Sinyal pembanding (indeks)': ref, 'Sinyal campuran (indeks)': ref - change, 'Selisih sinyal (indeks)': change,
          'Metode pembanding': hplc ? 'SIM-COMP-HPLC-10.1' : 'SIM-COMP-UV-10.1',
          'Unit sinyal mentah': hplc ? 'mAU·s' : 'AU',
          'Sinyal mentah pembanding': reading(ref), 'Sinyal mentah campuran': reading(ref - change),
          'Sinyal campuran relatif (%)': round((ref - change) / ref * 100),
          'Formula selisih relatif': '(campuran − pembanding) ÷ pembanding × 100%' };
      }),
      choose('interpret', 'Catat usulan tindak lanjut', 'mitigation_options', 'Pilihan setelah pasangan dibaca', [
        ['study', 'Ulangi pada kondisi padu dan telaah penyebab'], ['discard', 'Ganti hasil pembanding dengan data baru tanpa catatan'],
      ], { 'Tindak lanjut': 'Kondisi tercatat, pembanding dipertahankan' }, ['study', 'Simpan data awal agar perubahan dan ulangannya dapat ditelusuri.']),
    ],
    deviation: disturbance('read', 'Vial campuran tidak cocok dengan identitas di lembar kerja.', 'Pisahkan vial dan pindai pasangan yang benar',
      'Vial pembanding dan campuran tercocokkan ke studi yang sama.', 'Baca vial yang belum cocok'),
  },
  'S03-POWDER': {
    area: 'formulation',
    title: 'Campur serbuk dan periksa antarposisi',
    equipment: ['balance_precision', 'mixer_ibc', 'mixer_drum', 'mixer_v'],
    brief: 'Atur pemuatan serbuk model, jalankan mixer dan bandingkan dua sampel yang diambil dari posisi berbeda.',
    vira: 'Pertahankan identitas bahan dan kondisi awal. Gunakan sampel dari dua posisi untuk melihat apakah percampuran model berubah setelah durasi ditambah.',
    operations: [
      choose('method', 'Pilih mesin sesuai rancangan percobaan', 'method_choice', 'Mixer untuk batch model', [
        ['IBC', 'IBC mixer'], ['Drum', 'Drum mixer'], ['V', 'V-blender'],
      ], ({ input }) => ({ 'Mixer dipilih': String(input) })),
      adjust('measure', 'Timbang total serbuk latihan', 'recipe_sequence', 'Massa batch model (g)', [20, 100, 5], ({ input }) => ({
        'Massa serbuk (g)': Number(input), 'Bagian awal (g)': round(Number(input) / 4), 'Bagian tambahan (g)': round(Number(input) * .75),
      })),
      task('load', 'Muat bagian awal lalu bagian tambahan', 'recipe_sequence', { 'Penutup': 'Terkunci', 'Lot pencampuran': 'SIM-MIX-03' }),
      adjust('mix', 'Putar mixer tertutup', 'mixer_history', 'Durasi putar model (langkah)', [1, 12, 1], ({ input }) => ({
        'Durasi putar (langkah)': Number(input), 'Motor': 'Berhenti untuk pengambilan contoh',
      })),
      task('pair', 'Ambil dua sampel dari lokasi berbeda', 'portion_labels', ({ previous }) => {
        const disparity = 12 / (1 + Number(previous['Durasi putar (langkah)']));
        const near=round(50 + disparity), far=round(50 - disparity);
        return {
          'A · sisi dekat (indeks)': near,
          'B · sisi jauh (indeks)': far,
          'Selisih antarlokasi (indeks)': round(2 * disparity),
          'Selisih relatif dua titik (%)': round(Math.abs(near - far) / ((near + far) / 2) * 100),
          'Metode pembanding': 'SIM-BLEND-PAIR-10.1',
        };
      }),
      choose('report', 'Terbitkan catatan perbandingan', 'homogeneity_decision', 'Pilih hasil yang dicatat', [
        ['both', 'Kedua hasil dan posisi masing-masing'], ['average', 'Rata-rata saja, hapus posisi sampel'],
      ], ({ previous }) => {
        const batch=Number(previous['Massa serbuk (g)']);
        const nominal=round(batch/10);
        const variation=round(Number(previous['Selisih antarlokasi (indeks)'])/24);
        return { 'Catatan': 'A dan B tersimpan dengan lokasi berbeda',
          'Pulvis': 'Batch serbuk curah tetap tercatat menurut lot',
          'Pulveres': 'Sepuluh porsi P01–P10 pada etiket lot yang sama',
          'Target per porsi latihan (g)': nominal, 'P01–P05 (g per porsi)': round(nominal-variation),
          'P06–P10 (g per porsi)': round(nominal+variation), 'Total porsi (g)': batch,
          'Rekonsiliasi (g)': round(batch-5*(nominal-variation)-5*(nominal+variation)) };
      }, ['both', 'Posisi kedua sampel diperlukan untuk menilai variasi lokal.']),
    ],
    deviation: disturbance('mix', 'Indikator pengunci tutup masih terbuka.', 'Tutup pengunci dan periksa indikator',
      'Indikator tutup tertutup, kondisi alat siap diperiksa.', 'Putar mixer dengan tutup terbuka'),
  },
  'S04-PSD': {
    area: 'pre',
    title: 'Giling contoh dan rekonsiliasi fraksi',
    equipment: ['mill', 'wet_screen', 'analytical_sieve'],
    brief: 'Bandingkan fraksi sebelum dan sesudah penggilingan. Semua fraksi harus kembali dapat ditelusuri ke contoh yang sama.',
    vira: 'Perubahan sebaran lebih berguna daripada satu angka. Catat bukaan model dan kumpulkan semua fraksi, termasuk pan bawah.',
    operations: [
      adjust('sample', 'Timbang bahan sebelum penggilingan', 'paired_distribution', 'Massa bahan model (g)', [30, 100, 5], ({ input }) => ({
        'Massa masuk (g)': Number(input), 'Awal kasar (g)': round(Number(input) * .6), 'Awal halus (g)': round(Number(input) * .4),
      })),
      choose('screen', 'Pasang saringan giling', 'config_readback', 'Bukaan saringan model', [
        ['coarse', 'Bukaan relatif besar'], ['fine', 'Bukaan relatif kecil'],
      ], ({ input }) => ({ 'Bukaan giling': String(input),
        'Bukaan model (µm)': input==='fine'?500:800, 'Fungsi rotor': 'Mengubah ukuran partikel',
        'Fungsi alat klasifikasi': 'Mengelompokkan fraksi tanpa penggilingan' })),
      task('guard', 'Periksa guard dan wadah tertutup', 'operation_log', { 'Ruang giling': 'Siap', 'Wadah keluaran': 'SIM-PSD-04' }),
      task('grind', 'Jalankan penggiling dalam keadaan tertutup', 'operation_log', { 'Rotor': 'Siklus selesai', 'Pembandingan': 'Lot awal dipertahankan' }),
      task('classify', 'Ayak lalu timbang kedua fraksi', 'paired_distribution', ({ previous }) => {
        const mass = Number(previous['Massa masuk (g)']);
        const fine = round(mass * (previous['Bukaan giling'] === 'fine' ? .74 : .51));
        const coarse = round(mass - fine);
        return { 'Akhir halus (g)': fine, 'Akhir kasar (g)': coarse, 'Selisih neraca massa (g)': round(mass - fine - coarse),
          'Akhir halus (%)': round(fine/mass*100), 'Akhir kasar (%)': round(coarse/mass*100),
          'Metode distribusi latihan': 'SIM-PSD-SIEVE-10.1' };
      }),
      task('reconcile', 'Cocokkan neraca massa dan arsipkan', 'paired_distribution', { 'Arsip': 'SIM-PSD-04 · sebelum/sesudah' }),
    ],
    deviation: disturbance('grind', 'Wadah keluaran tidak terkunci pada dudukan.', 'Pasang ulang wadah dan cek pengunci sebelum jalan',
      'Wadah terkunci dan hubungan lot sumber diperiksa.', 'Jalankan penggiling sebelum wadah terkunci'),
  },
} satisfies Record<string, ActivityDefinition>;
