import { adjust, choose, disturbance, round, task, type ActivityDefinition } from './activityTypes';
import { castingCalibration, castingDelivery, doeAnalysis, doeDesign, doeFactorial, doePrediction } from './industrialReadings';

const moldStages = (kind: 'suppositoria' | 'ovula') => {
  const suppository = kind === 'suppositoria';
  const form = suppository ? 'SUP' : 'OVU';
  const moldId = suppository ? 'sup' : 'ovu';
  return [
    {
      ...choose('mold', 'Pilih basis dan cocokkan cetakan', 'basis_preparation', 'Cetakan dan basis latihan', [
        ['sup', 'Cetakan torpedo · basis lemak keras'], ['ovu', 'Cetakan ovoid · basis PEG'],
        ['sup_peg', 'Cetakan torpedo · basis PEG'], ['ovu_fat', 'Cetakan ovoid · basis lemak keras'],
      ], ({ input }) => ({
        'Bentuk model': kind, 'ID cetakan': 'MOLD-' + form, 'Jumlah rongga': 10, 'Metode latihan': 'SIM-CAST-13.v2 · ' + form,
        ...castingCalibration(suppository, input !== moldId),
        'Perhitungan basis': 'Kapasitas kalibrasi × rongga − massa penanda ÷ faktor penggantian; tambah cadangan 5% pada penimbangan.',
      })),
      check: ({ input }: {input: string | number | null}) => input === moldId || input === (suppository ? 'sup_peg' : 'ovu_fat')
        ? undefined : 'Gunakan bentuk cetakan yang ditetapkan pada dokumen latihan.',
    },
    adjust('weigh', 'Timbang basis dan tempatkan ke mangkuk', 'basis_preparation', 'Basis model (g)', [20, 60, 2], ({ input }) => ({
      'Massa basis (g)': Number(input), 'Dokumen bahan': 'SIM-BASIS-' + form,
    })),
    task('condition', 'Lelehkan basis di bejana berjaket', 'melt_record', ({ previous }) => ({
      'Kesiapan basis': 'Meleleh dan siap dicampur pada model', 'Wadah': 'BASIS-' + form,
      'Suhu awal bejana model (°C)': 24,
      'Suhu basis cair model (°C)': previous['Basis terpilih'] === 'PEG model' ? 52 : 39,
    })),
    task('mix', 'Campur penanda inert dan periksa dasar bejana', 'mixing_record', {
      'Catatan campur': 'Penanda menyebar secara visual pada model', 'Putaran pengaduk model (rpm)': 35,
    }),
    adjust('fill', 'Isi sepuluh rongga sesuai orientasi', 'cavity_fill', 'Indeks pengisian relatif', [1, 8, 1], ({ input, previous }) =>
      castingDelivery(Number(previous['Massa basis (g)']), Number(input), Number(previous['Kebutuhan basis bersih model (g)']))),
    task('cool', 'Jalankan mini chiller dan tunggu solidifikasi model', 'cooling_gate', {
      'Status pendinginan': 'Siklus model selesai', 'Cetakan': 'Sudah bisa dibuka untuk inspeksi',
      'Suhu ruang chiller model (°C)': 8, 'Waktu pendinginan model (menit)': 18,
    }),
    task('inspect', 'Buka cetakan dan bandingkan unit awal dan akhir', 'unit_evaluation', ({ previous }) => {
      return {
        'Rongga 1 (g)': Number(previous['Rongga 1 (g)']), 'Rongga 10 (g)': Number(previous['Rongga 10 (g)']),
        'Bentuk contoh': suppository ? 'Contoh torpedo model' : 'Contoh ovoid model',
        'Evaluasi model': previous['Penampakan isi model'],
      };
    }),
    task('archive', 'Simpan pencatatan dengan identitas cetakan', 'batch_document', { 'Dokumen': 'SIM-DOC-13-' + form, 'Label': 'Khusus ' + kind }),
  ];
};

export const specialActivities = {
  'S11-FBC': {
    area: 'pilot',
    title: 'Bentuk bed, semprot dan tampung lapisan partikel',
    equipment: ['fluid_bed_coater', 'analytical_sieve'],
    brief: 'Telusuri udara dari distributor hingga zona pengabutan. Ambil pembacaan saat bed stabil dan catat bentuk hasil.',
    vira: 'Pastikan bed bergerak dan udara terbaca sebelum mengoperasikan pengabutan. Simpan observasi awal ketika pemulihan diperlukan.',
    operations: [
      task('load', 'Pilih wadah partikel dan periksa filter', 'material_setup', {
        'Bahan model': 'SIM-FBC-CORE', 'Massa masuk (g)': 50, 'Filter': 'Tercatat', 'Metode latihan': 'SIM-FBC-11.v2 · semprot bawah',
      }),
      adjust('fluidize', 'Jalankan udara untuk membentuk bed', 'technology_mechanism', 'Setelan udara relatif (indeks)', [1, 10, 1], ({ input }) => ({
        'Udara bed (indeks)': Number(input), 'Ekspansi model (indeks)': round(2.4 * Number(input)),
        'Laju udara model (m³/jam)': 10 + 4 * Number(input), 'Beda tekanan bed model (Pa)': 65 + 23 * Number(input),
        'Suhu udara masuk model (°C)': 42,
      })),
      adjust('spray', 'Jalankan semprot setelah bed terbentuk', 'machine_trace', 'Cairan salut relatif (indeks)', [1, 9, 1], ({ input }) => ({
        'Dosis model (indeks)': Number(input), 'Laju pengikat model (g/menit)': round(.32 * Number(input)),
        'Zona aktivitas': 'Nosel bawah → inti naik dalam insert → kembali melalui anulus',
      })),
      task('dry', 'Hentikan semprot dan stabilkan bed', 'machine_trace', { 'Nozzle': 'Berhenti', 'Arus udara': 'Tetap tersedia pada tahap model' }),
      task('collect', 'Tampung sampel dan bandingkan penampang', 'particle_review', ({ previous }) => {
        const coating = Number(previous['Dosis model (indeks)']) * .35;
        return { 'Sampel': 'ALIQ-FBC-11', 'Massa hasil model (g)': round(50 + coating), 'Kenaikan massa model (g)': round(coating),
          'Kenaikan terhadap inti (%)': round(coating / 50 * 100), 'Penampang hasil': 'Inti tetap ada, lapisan luar bertambah',
          'Pengamatan model': Number(previous['Dosis model (indeks)']) > Number(previous['Udara bed (indeks)']) + 3
            ? 'Waspadai gumpalan bila pembasahan melampaui pengeringan' : 'Partikel bersirkulasi dan menerima lapisan pada model' };
      }),
    ],
    deviation: disturbance('spray', 'Bed kehilangan sirkulasi menjelang pengabutan.', 'Jaga nozzle mati dan pulihkan sirkulasi bed',
      'Gerakan bed dan pembacaan udara kembali tercatat.', 'Jalankan nozzle saat bed tidak bergerak'),
  },
  'S11-SD': {
    area: 'pilot',
    title: 'Atomisasi umpan dan rekonsiliasi penampung',
    equipment: ['spray_dryer', 'analytical_sieve'],
    brief: 'Lacak umpan model dari nozzle ke ruang pengering dan kolektor. Bandingkan keluaran dan sisa ruang pengering.',
    vira: 'Ruang pengering dan penampung punya peran berbeda. Catat siklus umpan, pengabutan dan kolektor secara berurutan.',
    operations: [
      task('setup', 'Cocokkan feed dan periksa penampung', 'material_setup', {
        'Umpan': 'SIM-SD-FEED', 'Massa padatan model (g)': 24, 'Kolektor': 'SIM-SD-REC', 'Metode latihan': 'SIM-SD-11.v2 · dua-fluida',
      }),
      choose('air', 'Siapkan jalur udara dan kolektor', 'technology_mechanism', 'Posisi awal pada diagram model', [
        ['air_first', 'Jalur udara siap, kolektor terpasang'], ['feed_first', 'Umpan masuk sebelum kolektor terpasang'],
      ], { 'Jalur udara': 'Siap', 'Kolektor': 'Terpasang', 'Suhu udara masuk model (°C)': 128 }, ['air_first', 'Periksa jalur pengering dan kolektor sebelum memasukkan umpan.']),
      adjust('atomize', 'Operasikan pengabutan dalam ruang tertutup', 'machine_trace', 'Umpan relatif (indeks)', [1, 10, 1], ({ input }) => ({
        'Umpan model (indeks)': Number(input), 'Laju umpan model (mL/menit)': 2 + Number(input),
        'Suhu gas keluar model (°C)': round(84 - 1.8 * Number(input)),
        'Atomisasi': 'Droplet menyusut saat mengering, partikel turun ke siklon',
      })),
      task('stop', 'Hentikan umpan dan tunggu pengumpulan model', 'machine_trace', { 'Jalur umpan': 'Berhenti sebelum kolektor dibuka' }),
      task('weigh', 'Timbang hasil kolektor dan sisa model', 'particle_review', ({ previous }) => {
        const mass = Number(previous['Massa padatan model (g)']);
        const collected = round(mass * (.91 - Number(previous['Umpan model (indeks)']) / 62));
        return { 'Kolektor (g)': collected, 'Sisa ruang (g)': round(mass - collected), 'Sampel': 'ALIQ-SD-11',
          'Pemulihan terhadap padatan masuk (%)': round(collected / mass * 100),
          'Pengamatan model': Number(previous['Umpan model (indeks)']) >= 7 ? 'Periksa deposisi dinding saat umpan tinggi' : 'Serbuk terpisah dari gas melalui siklon' };
      }),
    ],
    deviation: disturbance('weigh', 'Dudukan penampung ditemukan longgar setelah fase model berhenti.', 'Isolasi hasil dan periksa dudukan serta catatan kolektor',
      'Status kolektor dicatat bersama ulangannya sebelum membuka penampung.', 'Ambil hasil yang tercampur tanpa pencatatan'),
  },
  'S13-SUP': {
    area: 'formulation',
    title: 'Buat dan periksa unit suppositoria model',
    equipment: ['s13_basis_mixer', 'balance_analytical', 's13_mold_supp', 'mini_chiller'],
    brief: 'Verifikasi cetakan bentuk torpedo, siapkan basis, isi sepuluh rongga, pendinginkan dan bandingkan dua unit contoh.',
    vira: 'Catatan rongga menghubungkan bentuk dan massa ke cetakan. Tahan pembukaan sampai indikator model menunjukkan tahap pendinginan selesai.',
    operations: moldStages('suppositoria'),
    deviation: disturbance('inspect', 'Penanda pendinginan model kembali menunjukkan status berjalan.', 'Tahan cetakan dan ulangi pemeriksaan status dingin',
      'Chiller model menunjuk selesai dan identitas cetakan sama.', 'Buka cetakan dengan status pendinginan berjalan'),
  },
  'S13-OVU': {
    area: 'formulation',
    title: 'Cetak dan telusuri unit ovula model',
    equipment: ['s13_basis_mixer', 'balance_analytical', 's13_mold_ovu', 'mini_chiller'],
    brief: 'Gunakan cetakan ovoid dan kartu batch khusus ovula. Bandingkan kedua ujung urutan rongga dengan catatan bentuknya.',
    vira: 'Periksa kartu bentuk sebelum pengisian. Simpan catatan ovula terpisah dari dokumentasi suppositoria.',
    operations: moldStages('ovula'),
    deviation: disturbance('fill', 'Kartu baki mengarah ke cetakan suppositoria.', 'Pisahkan baki dan cocokkan kembali identitas cetakan ovula',
      'Cetakan ovula dan kartu batch selaras sebelum pengisian dilanjutkan.', 'Isi baki tanpa memeriksa bentuk yang diminta'),
  },
  'S14-QBD': {
    area: 'design',
    title: 'Jalankan empat kombinasi faktor dan konfirmasi',
    equipment: ['lims', 'hsg', 'tablet_press', 'coating_pan'],
    brief: 'Tetapkan sasaran mutu model, jalankan empat kombinasi A–B, bandingkan efek dan cek titik konfirmasi terpisah.',
    vira: 'Satu hasil tinggi belum menunjukkan kendali proses. Pisahkan percobaan untuk memahami faktor dari percobaan konfirmasi.',
    operations: [
      {
        ...choose('target', 'Tetapkan respons mutu dan rentang studi', 'qtpp_cqa_map', 'Tujuan dan rancangan uji', [
          ['response', 'Konsistensi unit · rentang faktor awal'], ['cosmetic', 'Warna panel operator'],
          ['response_wide', 'Konsistensi unit · rentang faktor diperluas'],
        ], ({ input }) => ({
          'Sasaran studi': 'Konsistensi unit model', 'Skala': 'Indeks latihan', 'QTPP': 'Tablet oral IR model',
          'Rancangan level faktor': input === 'response_wide' ? 'Diperluas' : 'Awal',
          'CQA yang diamati': 'Konsistensi unit sintetis', 'Konteks transfer': 'Granul sebagai perantara dan kapsul sebagai bentuk banding',
        })),
        check: ({ input }) => input === 'cosmetic' ? 'Pilih respons yang berkaitan dengan mutu unit pada studi ini.' : undefined,
      },
      task('factors', 'Tetapkan dua faktor yang akan diubah', 'risk_factor_register', ({ previous }) => {
        const design = doeDesign(previous['Rancangan level faktor'] === 'Diperluas');
        return {
          'Faktor A': 'Intensitas pencampuran model', 'Faktor B': 'Setelan pemadatan model',
          'CMA yang perlu diperiksa': 'Distribusi ukuran granul dan kelembapan umpan',
          'CPP A · rendah / pusat / tinggi (rpm)': design.mixing.join(' / '), 'CPP B · rendah / pusat / tinggi (kN)': design.pressure.join(' / '),
          'Risiko model': 'Perubahan sifat umpan dapat mengubah pengisian die dan konsistensi unit.',
        };
      }),
      task('factorial_low', 'Jalankan A− B− dan A+ B−', 'doe_design', ({ previous }) => doeFactorial(previous, -1)),
      task('factorial_high', 'Jalankan A− B+ dan A+ B+', 'doe_design', ({ previous }) => doeFactorial(previous, 1)),
      task('centre', 'Rekam ulangan pada titik tengah', 'doe_design', { 'R5 pusat (indeks)': 50, 'R6 pusat (indeks)': 51, 'R7 pusat (indeks)': 49 }),
      task('effects', 'Hitung efek, interaksi dan variasi tiga titik pusat', 'model_analysis', ({ previous }) => doeAnalysis(previous)),
      adjust('confirm', 'Jalankan konfirmasi dengan identitas tersendiri', 'confirmation_control', 'Setelan interpolasi model (indeks)', [1, 7, 1], ({ input, previous }) => {
        const a = (Number(input) - 4) / 4;
        const b = .25;
        const design = doeDesign(previous['Rancangan level faktor'] === 'Diperluas');
        const predicted = doePrediction(previous, a, b);
        const actual = round(predicted + 1);
        return { 'Percobaan': 'SIM-DOE-C1', 'A (kode)': a, 'B (kode)': b, 'Prediksi model (indeks)': predicted,
          'A konfirmasi (rpm)': round(design.mixing[1] + a * (design.mixing[2] - design.mixing[1])),
          'B konfirmasi (kN)': round(design.pressure[1] + b * (design.pressure[2] - design.pressure[1])),
          'Aktual model (indeks)': actual, 'Selisih (indeks)': round(actual - predicted) };
      }),
      task('transfer', 'Catat keterbatasan studi dan usul kontrol', 'reflection_transfer', {
        'Dokumen': 'SIM-DOE-14', 'Ruang lingkup': 'Konsep proses sintetis, membutuhkan validasi',
        'Usul kontrol': 'Periksa ukuran/kelembapan umpan, catat rpm dan kN, dan pantau respons per lot sebelum perubahan setelan.',
        'Ketidakpastian': 'Tiga titik pusat mengestimasi ulang keterulangan lokal. Satu run konfirmasi tidak menetapkan ruang desain.',
      }),
    ],
    deviation: disturbance('effects', 'Duplikat identitas percobaan R4 ditemukan di tabel kerja.', 'Pisahkan duplikat dan rekonsiliasi empat kombinasi',
      'Keempat kombinasi memiliki catatan berbeda sebelum efek dihitung.', 'Gabungkan duplikat dengan hasil yang benar'),
  },
} satisfies Record<string, ActivityDefinition>;
