import { adjust, choose, disturbance, round, task, type ActivityDefinition } from './activityTypes';
import { dissolutionMethod, dissolutionPercentKey, dissolutionSamples, filmDrying, filmPattern, qcMassReadings, qcMethods, sampleDissolution } from './industrialReadings';

export const qualityActivities = {
  'S09-QC-PAIR': {
    area: 'testing',
    title: 'Susun panel uji tablet dan kapsul',
    equipment: ['balance_analytical', 'hardness', 'friability', 'disintegration', 'lims'],
    brief: 'Gunakan instrumen yang ditugaskan sesuai jenis sampel. Catat penerimaan, sampel awal, pembacaan alat dan ukuran turunan.',
    vira: 'Mulai dari catatan identitas tablet dan kapsul. Pembacaan yang menyimpang perlu ditandai, ditelusuri dan dipertahankan di catatan.',
    operations: [
      task('labels', 'Pindai lot tablet dan kapsul', 'qc_report', {
        'Tablet': 'SIM-QC-T09', 'Kapsul': 'SIM-QC-C09', 'Catatan': 'Dua kelompok terpisah',
        'Dokumen metode latihan': 'SIM-QC-09.v2 · data sintetis',
      }),
      choose('panel', 'Pilih panel untuk tugas model', 'method_panel', 'Lembar kerja mengarahkan kekerasan dan friabilitas untuk tablet', [
        ['assigned', 'Hardness/friabilitas tablet, disintegrasi kedua kelompok'], ['same', 'Gunakan metode pecah tablet pada kedua kelompok'],
      ], {
        'Panel model': 'Tablet dan kapsul sesuai lembar kerja',
        'T09-A · pengamatan fisik': 'Tepi utuh, permukaan rata',
        'C09-A · pengamatan fisik': 'Sambungan rata, tanpa retak tampak',
      }, ['assigned', 'Cocokkan metode dengan bentuk sebagaimana tertera pada lembar kerja.']),
      task('weigh', 'Catat massa model tablet dan kapsul', 'unique_valid_tests', qcMassReadings),
      {
        ...adjust('hardness', 'Ukur ketebalan lalu rekam gaya pecah tablet', 'unique_valid_tests',
          'Batas pembebanan alat latihan (N)', [20, 100, 1], ({ input }) => ({
            'Batas pembebanan (N)': Number(input), 'Tablet · gaya pecah (satuan model)': 57,
            'Tablet · gaya pecah (N)': 57, 'Tablet · ketebalan (mm)': 3.74, 'Unit diuji': 'SIM-QC-T09-A',
          })),
        check: ({ input }) => Number(input) < 57 ? 'Alat mencapai batas sebelum unit pecah. Catat kejadian dan atur ulang batas pembebanan.' : undefined,
      },
      adjust('friability', 'Timbang lot tablet setelah putaran', 'unique_valid_tests', 'Massa akhir dari 20 g awal model (g)', [18, 20, 0.1], ({ input }) => ({
        'Massa tablet sebelum (g)': 20, 'Massa tablet sesudah (g)': Number(input), 'Susut massa model (%)': round((20 - Number(input)) / 20 * 100),
        'Sampel drum': 'SIM-QC-T09-F', 'Putaran model (rpm)': 25, 'Jumlah putaran model': 100,
      })),
      task('disintegration', 'Baca akhir pengamatan masing-masing basket', 'unique_valid_tests', {
        'Tablet · waktu model (langkah)': 13, 'Kapsul · waktu model (langkah)': 8,
        'Tablet · waktu model (menit)': 13, 'Kapsul · waktu model (menit)': 8,
        'Identitas basket': 'SIM-QC-T09-D / SIM-QC-C09-D', 'Media model (°C)': 37,
      }),
      task('report', 'Buka rekap tanpa memutus jejak data mentah', 'qc_interpretation', {
        'Metode model unik': qcMethods.length,
        'Metode yang direkam': qcMethods.map(([, label]) => label).join(', '),
        'Aturan ulangan': 'Pengulangan metode tidak menambah jumlah metode unik.',
        'Keputusan': 'Untuk telaah, spesifikasi dan rancangan cap 69 menunggu pengesahan',
      }),
    ],
    deviation: disturbance('friability', 'Wadah timbangan akhir memuat lot tablet yang berbeda.', 'Pisahkan wadah dan timbang ulang lot sumber',
      'Lot pada catatan massa awal dan wadah akhir cocok.', 'Gunakan angka akhir dari wadah yang berbeda'),
  },
  'S10-FILM': {
    area: 'pilot',
    title: 'Seimbangkan semprot dan pengeringan salut film',
    equipment: ['coating_pan', 'balance_analytical'],
    brief: 'Catat muatan inti, aliran udara dan semprot. Keringkan, ambil unit, lalu periksa hasil sebelum mengarsipkan lot.',
    vira: 'Pemindahan cairan, perputaran bed dan pengeringan saling terkait. Bandingkan pengamatan dua setelan pada lot model yang setara.',
    operations: [
      task('load', 'Muat inti dan periksa panel konfigurasi', 'coat_config', {
        'Massa inti model (g)': 80, 'Lot inti': 'SIM-FILM-10', 'Baffle': 'Siap', 'Metode latihan': 'SIM-COAT-F10.v2 · film',
      }),
      adjust('air', 'Atur aliran udara dan putar pan', 'coat_config', 'Udara relatif (indeks)', [1, 9, 1], ({ input }) => ({
        'Udara simulasi (indeks)': Number(input), 'Aliran udara model (m³/jam)': 8 + 3 * Number(input),
        'Suhu udara masuk model (°C)': 38 + 2 * Number(input), 'Putaran pan model (rpm)': 5 + Number(input), 'Pan': 'Berputar',
      })),
      adjust('spray', 'Operasikan pengabutan cairan model', 'coat_trace', 'Dosis semprot relatif (indeks)', [1, 9, 1], ({ input }) => ({
        'Dosis semprot (indeks)': Number(input), 'Laju semprot model (g/menit)': round(.5 + .55 * Number(input)),
        'Nozzle': 'Menyemprot pada bed',
      })),
      task('dry', 'Hentikan semprot dan lanjutkan pengeringan', 'coat_trace', ({ previous }) =>
        filmDrying(Number(previous['Dosis semprot (indeks)']), Number(previous['Udara simulasi (indeks)']))),
      task('inspect', 'Ambil contoh dan periksa kedua sisi', 'coat_defect_review', ({ previous }) => ({
        'Contoh': 'ALIQ-FILM-10',
        'Kesan visual simulasi': filmPattern(Number(previous['Dosis semprot (indeks)']), Number(previous['Udara simulasi (indeks)'])),
      })),
    ],
    deviation: disturbance('spray', 'Sensor udara model kehilangan pembacaan ketika pan telah berputar.', 'Pertahankan semprot mati dan pulihkan aliran udara',
      'Kanal aliran udara kembali memberikan pembacaan sebelum semprot diuji ulang.', 'Mulai semprot meskipun sensor tidak terbaca'),
  },
  'S10-SUGAR': {
    area: 'pilot',
    title: 'Bangun dan poles lapisan gula bertahap',
    equipment: ['sugar_pan', 'balance_analytical'],
    brief: 'Amati urutan lapis pelindung, pembangunan lapisan, perataan, warna dan pemolesan pada inti model.',
    vira: 'Setiap tahap punya tujuan berbeda. Periksa permukaan sebelum maju dan pertahankan catatan saat pengeringan harus diulang.',
    operations: [
      task('prepare', 'Periksa inti dan pan', 'coat_config', {
        'Lot inti': 'SIM-SUGAR-10', 'Awal massa model (g)': 80, 'Pan': 'Siap', 'Metode latihan': 'SIM-COAT-S10.v2 · gula',
      }),
      task('seal', 'Buat lapis awal model', 'coat_trace', { 'Permukaan': 'Lapis awal menutup inti' }),
      adjust('build', 'Bangun lapisan dengan siklus bertahap', 'coat_trace', 'Jumlah siklus model', [1, 5, 1], ({ input }) => ({
        'Siklus pembangunan': Number(input), 'Massa setelah build (g)': round(80 + Number(input) * 1.3),
      })),
      task('smooth', 'Ratakan lalu keringkan lapisan', 'coat_trace', ({ previous }) => ({
        'Permukaan': 'Lapisan model diratakan dan dikeringkan',
        'Waktu pengeringan model (menit)': 4 + 2 * Number(previous['Siklus pembangunan']),
        'Sisa kelembapan model (indeks)': Math.max(0, Number(previous['Siklus pembangunan']) * 2 - 6),
      })),
      choose('colour', 'Terapkan tanda warna latihan', 'coat_method', 'Warna contoh untuk membedakan lot', [
        ['blue', 'Biru model'], ['tan', 'Krem model'],
      ], ({ input }) => ({ 'Warna model': input === 'blue' ? 'Biru' : 'Krem' })),
      task('polish', 'Poles, lepaskan sampel dan periksa hasil', 'coat_defect_review', ({ previous }) => ({
        'Sampel poles': 'ALIQ-SUGAR-10', 'Massa setelah tahapan (g)': round(Number(previous['Massa setelah build (g)']) + .5),
        'Kenaikan massa inti (%)': round((Number(previous['Massa setelah build (g)']) + .5 - 80) / 80 * 100),
        'Permukaan': Number(previous['Sisa kelembapan model (indeks)']) > 2
          ? 'Lapisan tidak rata pada muatan sirup tinggi di simulasi' : 'Contoh model siap dibandingkan',
      })),
    ],
    deviation: disturbance('colour', 'Permukaan model masih lengket setelah perataan.', 'Ulangi pengeringan dan periksa permukaan',
      'Permukaan model sudah dapat diperiksa tanpa menempel sebelum pemberian warna.', 'Masukkan warna saat permukaan masih lengket'),
  },
  'S12-PROFILE': {
    area: 'testing',
    title: 'Ambil alikuot waktu dan hitung profil model',
    equipment: ['dissolution', 'uvvis', 'hplc', 'lims'],
    brief: 'Jaga identitas tablet, kapsul dan granul pada tiga bejana. Simulasikan pengambilan berdasarkan waktu, lalu bandingkan perubahan tiap profil.',
    vira: 'Label waktu dan bejana harus dipertahankan bersama pembacaan. Bedakan perbandingan pada waktu yang sama dengan perubahan dari satu titik ke titik berikutnya.',
    operations: [
      {
        ...choose('method', 'Pilih perangkat dan kondisi dari protokol model', 'dissolution_method',
          'Konfigurasi instrumen latihan', [
            ['paddle', 'Dayung · media 900 mL · 37 °C · 50 rpm'], ['basket', 'Keranjang tanpa revisi dokumen'],
            ['paddle_fast', 'Dayung · media 900 mL · 37 °C · 75 rpm'],
          ], ({ input }) => ({ 'Perangkat latihan': 'Dayung model', 'Revisi metode': dissolutionMethod.revision,
            'Putaran dayung model (rpm)': input === 'paddle_fast' ? 75 : dissolutionMethod.rpm })),
        check: ({ input }) => input === 'basket' ? 'Cocokkan perangkat dengan protokol simulasi yang sedang digunakan.' : undefined,
      },
      task('load', 'Siapkan media dan tempatkan tiga contoh', 'dissolution_record', ({ previous }) => ({
        'Bejana 1': 'Tablet SIM-DIS-T12', 'Bejana 2': 'Kapsul SIM-DIS-C12', 'Bejana 3': 'Granul SIM-DIS-G12',
        'Media latihan': 'Media air sintetis, homogen', 'Volume tiap bejana (mL)': dissolutionMethod.volumeMl,
        'Suhu media model (°C)': dissolutionMethod.temperatureC, 'Putaran dayung model (rpm)': Number(previous['Putaran dayung model (rpm)']),
        'Kadar nominal ekuivalen (mg)': dissolutionMethod.nominalMg, 'Perlakuan alikuot': 'Ganti dengan volume media segar yang sama.',
      })),
      adjust('first', 'Ambil alikuot awal dari setiap bejana', 'timed_samples', 'Waktu awal model (langkah)', [1, 4, 1], ({ input, previous }) => {
        const t = Number(input);
        const minutes = t * dissolutionMethod.minutesPerStep;
        return { 'Waktu awal (langkah)': t, 'T1 tablet (indeks)': 8 + t * 4, 'T1 kapsul (indeks)': 10 + t * 5, 'T1 granul (indeks)': 14 + t * 6,
          'Waktu awal (menit)': minutes, 'Volume alikuot (mL)': dissolutionMethod.aliquotMl, ...sampleDissolution(1, minutes, previous) };
      }),
      adjust('second', 'Ambil alikuot lanjut dari bejana yang sama', 'timed_samples', 'Jarak dari titik awal (langkah)', [1, 6, 1], ({ input, previous }) => {
        const d = Number(input);
        const step = Number(previous['Waktu awal (langkah)']) + d;
        const minutes = step * dissolutionMethod.minutesPerStep;
        return {
          'Waktu lanjut (langkah)': step,
          'T2 tablet (indeks)': Number(previous['T1 tablet (indeks)']) + 6 * d,
          'T2 kapsul (indeks)': Number(previous['T1 kapsul (indeks)']) + 5 * d,
          'T2 granul (indeks)': Number(previous['T1 granul (indeks)']) + 4 * d,
          'Waktu lanjut (menit)': minutes, ...sampleDissolution(2, minutes, previous),
        };
      }),
      task('compare', 'Hitung perubahan profil per bejana', 'profile_calculation', ({ previous }) => ({
        'Perubahan tablet (indeks)': Number(previous['T2 tablet (indeks)']) - Number(previous['T1 tablet (indeks)']),
        'Perubahan kapsul (indeks)': Number(previous['T2 kapsul (indeks)']) - Number(previous['T1 kapsul (indeks)']),
        'Perubahan granul (indeks)': Number(previous['T2 granul (indeks)']) - Number(previous['T1 granul (indeks)']),
        ...Object.fromEntries(dissolutionSamples.map(sample => [`Perubahan ${sample.name.toLowerCase()} (poin %)`,
          round(Number(previous[dissolutionPercentKey(2, sample)]) - Number(previous[dissolutionPercentKey(1, sample)]))])),
        'Perhitungan profil': 'Q = (C × V + Σ C sebelumnya × v) ÷ (1000 × massa nominal mg) × 100. C dalam µg/mL.',
        'Interpretasi': 'Bandingkan bentuk dan perubahan kurva. Granul adalah pembanding pembelajaran. Dua titik tidak cukup untuk menyatakan kesetaraan.',
      })),
    ],
    deviation: disturbance('second', 'Label alikuot lanjut untuk bejana 1 dan 2 tertukar.', 'Tandai hasil meragukan dan ambil ulang dengan label yang cocok',
      'Identitas bejana dan titik waktu kini tercatat pada setiap alikuot.', 'Gabungkan hasil tanpa menelusuri bejana'),
  },
} satisfies Record<string, ActivityDefinition>;
