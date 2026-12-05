import {calculate, exampleRaw} from '../analytical-c/methods';
import type {Lesson} from '../mechanism-05c/types';

export type AnalyticalId = 'disintegration' | 'dissolution' | 'hplc' | 'uv';

const format = (value:number) => value.toLocaleString('id-ID',{maximumFractionDigits:2});
const dt = exampleRaw('disintegration','tablet');
const dtResult = calculate('disintegration',dt);
const hplc = exampleRaw('hplc','dispersion');
const uv = exampleRaw('uv','dispersion');
const sourceAmount = (id:'hplc'|'uv') => {
  const result = calculate(id,id==='hplc'?hplc:uv);
  return format(result.values.find(row=>row.label==='Konsentrasi preparasi asal')!.value);
};

export const analyticalLessons:Record<AnalyticalId,Lesson> = {
  disintegration:{
    name:'Alat Uji Waktu Hancur',
    stages:[
      {id:'overview',title:'Dari unit utuh ke pengamatan akhir',observe:'Ikuti unit di dalam tabung berjaring. Rak bergerak naik-turun di dalam media, lalu kondisi tiap unit diamati.',why:'Nomor unit menghubungkan waktu pengamatan dengan sediaan yang diperiksa.'},
      {id:'medium',title:'Siapkan media dan penangas',observe:'Cairan biru muda menunjukkan media dalam bejana. Periksa identitas media dan suhu yang ditentukan pada lembar metode.',why:'Kondisi media diperlukan agar waktu dari pengujian yang berbeda dapat ditafsirkan.'},
      {id:'load',title:'Tempatkan unit di tabung terpisah',observe:'Perhatikan tiga unit contoh yang diturunkan ke tiga tabung berbeda. Setiap tabung memiliki alas jaring.',why:'Menjaga urutan tabung mencegah waktu satu unit tertukar dengan waktu unit lain.'},
      {id:'reciprocate',title:'Gerakkan basket-rack',observe:'Penggerak menaikkan dan menurunkan seluruh rak. Media melewati jaring dan membasahi sediaan.',why:'Motor memberi gerak pada rak. Perubahan kondisi unit tetap harus diamati selama pengujian.'},
      {id:'endpoint',title:'Amati titik akhir tiap unit',observe:'Bandingkan unit utuh, bagian yang melunak atau terurai, dan residu pada jaring. Tetapkan titik akhir mengikuti metode untuk sediaan tersebut.',why:'Waktu bergeraknya motor saja belum menetapkan keadaan setiap unit. Pengamatan ini memberi waktu hancur, sedangkan kadar terlarut memerlukan analisis lain.'},
      {id:'result',title:'Hubungkan waktu dengan unitnya',observe:`Lembar contoh tablet sintetis memuat waktu ${dt.times.split(',').join(', ')} detik. Reratanya ${format(dtResult.values[dtResult.values.length-1].value)} detik.`,why:'Nilai rata-rata melengkapi catatan tiap unit. Keputusan mutu memerlukan metode dan kriteria yang sesuai dengan sediaan.'},
    ],
    normal:'Pada contoh ini unit terurai. Pemeriksa dapat mencatat titik akhir yang diamati untuk masing-masing tabung.',
    deviation:'Contoh pembanding menunjukkan satu inti padat masih tertahan pada jaring. Periksa kembali titik akhir unit itu sebelum mencatat waktunya.',
    modelNote:'Perubahan bentuk dan laju gerak bersifat ilustratif. Waktu hasil pengujian bersumber dari pengamatan yang dicatat pada HMI.'
  },
  dissolution:{
    name:'Alat Uji Disolusi',
    stages:[
      {id:'overview',title:'Dari bejana ke profil pelepasan',observe:'Ikuti pengaduk, sediaan, lalu kanula yang mengambil sebagian media ke vial. Konsentrasi dalam alikuot diperlukan untuk menghitung pelepasan analit.',why:'Motor menetapkan pengadukan. Jumlah analit yang terlarut diperoleh dari data analitik untuk sampel dan waktu yang sesuai.'},
      {id:'condition',title:'Kondisikan media',observe:'Letakkan bejana pada penangas dan cocokkan identitas media, volume awal, suhu serta kecepatan pengaduk dengan metode latihan.',why:'Volume di dalam bejana menentukan bagaimana konsentrasi diubah menjadi massa analit.'},
      {id:'paddle',title:'Tempatkan tablet di bawah paddle',observe:'Pada contoh tablet, dayung berputar di atas unit yang berada di dasar bejana. Titik-titik berwarna menggambarkan analit yang mulai menyebar.',why:'Gambar penyebaran menjelaskan konsep pelepasan. Konsentrasi setiap saat memerlukan data alikuot.'},
      {id:'basket',title:'Tempatkan kapsul di dalam basket',observe:'Pada contoh kapsul, masukkan sediaan ke keranjang berjaring yang berputar bersama poros. Media dapat melewati jaring.',why:'Geometri basket berbeda dari paddle. Jenis pengaduk, laju putaran dan perlakuan media harus mengikuti metode sampel.'},
      {id:'granules',title:'Gunakan porsi granul teridentifikasi',observe:'Pada contoh granul lepas, porsi yang ditimbang masuk ke bejana. Cocokkan identitas porsi dan massa fraksi dengan catatan alokasi.',why:'Massa porsi granul adalah dasar penelusuran sampel. Dosis analit acuan tersedia terpisah pada dataset latihan yang sesuai.'},
      {id:'aliquot',title:'Ambil dan telusuri alikuot',observe:'Kanula menarik sebagian media ke vial. Ikat setiap vial dengan bejana, sampel dan waktu pengambilannya. Catat volume yang diambil serta apakah media segar ditambahkan kembali.',why:'Analit yang sudah keluar bersama alikuot sebelumnya harus ikut dihitung. Bila tanpa penggantian media, volume bejana turun pada pengambilan berikutnya.'},
      {id:'concentration',title:'Pasangkan konsentrasi dengan waktu',observe:'Pasangkan bacaan analitik setiap vial dengan waktu sampling. Periksa faktor pengenceran dan dosis analit acuan pada lembar data.',why:'Pada sampel placebo terintegrasi, operasi dan volume sampling tetap dapat dicatat. Profil pelepasan memerlukan dataset analit yang sah.'},
      {id:'result',title:'Baca profil dari data analit',observe:'Setiap titik pada layar alat menunjukkan persen pelepasan pada satu waktu sampling untuk sediaan contoh yang dipilih. Angka dan satuannya tersedia pada data latihan.',why:'Perhitungan menggabungkan analit dalam volume bejana saat itu dengan analit yang terambil sebelumnya. Waktu hancur unit tidak memberikan konsentrasi ini.'},
    ],
    normal:'Layar memperlihatkan profil terhitung dari pasangan waktu dan konsentrasi untuk sediaan contoh.',
    deviation:'Tampilan pembanding memperlihatkan alikuot dengan identitas belum cocok. Titik profil disembunyikan hingga pasangan data dapat ditelusuri.',
    modelNote:'Warna media dan penanda analit bersifat kualitatif. Profil contoh diambil dari dataset sintetis dan kalkulasi PharmVR. Transfer ke HPLC atau UV-Vis menunggu kontrak metode.'
  },
  hplc:{
    name:'Kromatografi Cair Kinerja Tinggi (HPLC)',
    stages:[
      {id:'overview',title:'Ikuti fase gerak sampai detektor',observe:'Reservoir memasok pompa. Setelah injektor, fase gerak membawa sampel melewati kolom dan sel detektor. Eluen keluar ke wadah limbah.',why:'Detektor merekam respons komponen yang keluar dari kolom. Data akuisisi kemudian dapat dipadankan dengan standar dan identitas vial.'},
      {id:'pump',title:'Alirkan fase gerak',observe:'Ikuti jalur dari botol fase gerak ke kepala pompa. Gerakan piston dan penanda aliran menunjukkan arah aliran menuju injektor.',why:'Fase gerak membawa sampel sepanjang kolom. Gambar piston menjelaskan fungsi pompa dan tidak memberikan pembacaan tekanan.'},
      {id:'inject',title:'Injeksikan blanko, standar dan sampel',observe:'Jarum mengambil cairan dari vial yang dipilih. Injektor memasukkan porsi tersebut ke aliran fase gerak menuju kolom.',why:'Urutan vial mengikat respons dengan blanko, tingkat standar atau preparasi sampel. Salah identitas membuat area puncak sulit ditafsirkan.'},
      {id:'column',title:'Amati pemisahan di dalam kolom',observe:'Pada potongan kolom, dua pita ilustratif memasuki bahan pengisi. Perbedaan interaksi dengan fase diam membuat kedua pita bergerak dengan kecepatan yang berbeda.',why:'Komponen dapat keluar dari kolom pada waktu berbeda. Jumlah dan warna pita peraga tidak menyatakan komposisi sampel latihan.'},
      {id:'detect',title:'Hubungkan elusi dengan sinyal',observe:'Ikuti pita yang melewati sel detektor. Layar menampilkan ilustrasi kromatogram berlabel, dengan waktu pada sumbu mendatar dan respons pada sumbu tegak.',why:'Posisi puncak menyatakan waktu retensi dan luas di bawah puncak memberikan area. Dataset latihan menyimpan waktu retensi dan area, tanpa deret sinyal terhadap waktu.'},
      {id:'calibrate',title:'Kalibrasikan area terhadap konsentrasi',observe:`Titik pada layar berasal dari standar ${hplc.standardId}. Koreksi respons standar dan sampel dengan blanko, lalu gunakan titik standar untuk regresi linear.`,why:'Konsentrasi standar harus konsisten dengan konsentrasi stok, volume yang dipipet, dan volume akhir labu. Periksa rentang sebelum membaca sampel.'},
      {id:'result',title:'Telusuri hasil ke preparasi',observe:`Pada dataset ${hplc.samplePrep}, waktu retensi tercatat ${format(Number(hplc.retention))} menit dan area sampel ${hplc.sampleSignal} satuan respons. Hasil preparasi asal ${sourceAmount('hplc')} µg/mL setelah koreksi blanko dan pengenceran.`,why:'Waktu retensi membantu pelacakan puncak. Estimasi konsentrasi menggunakan kalibrasi respons dan faktor pengenceran.'},
    ],
    normal:'Kalibrasi standar dan penanda sampel berada dalam rentang pada lembar latihan. Warna berbeda menandai sampel.',
    deviation:'Contoh tertukar identitas vial menghentikan penempatan penanda sampel pada kalibrasi. Periksa kembali urutan dan catatan preparasi.',
    modelNote:'Kromatogram dua puncak adalah ilustrasi tanpa skala kuantitatif. Kalibrasi menggunakan dataset sintetis. Integrasi alikuot HPLC dari proses masih diblokir.'
  },
  uv:{
    name:'Spektrofotometer UV-Vis',
    stages:[
      {id:'overview',title:'Ikuti cahaya sampai detektor',observe:'Ikuti jalur dari sumber ke pemilih panjang gelombang, kuvet dan detektor. Warna berkas pada peraga digunakan agar lintasan optik terlihat.',why:'Untuk membandingkan larutan, standar dan sampel dibaca pada panjang gelombang dan kondisi optik yang sama.'},
      {id:'wavelength',title:'Pilih panjang gelombang metode',observe:`Celah dan elemen pemilih meneruskan pita cahaya menuju kuvet. Setelan dataset latihan ialah ${uv.wavelength} nm.`,why:'Respons bergantung pada panjang gelombang. Satu setelan pada contoh ini memberi pembacaan pada satu pita, sehingga spektrum lengkap tidak tersedia.'},
      {id:'blank',title:'Pasang kuvet blanko',observe:'Tempatkan kuvet berisi blanko pada dudukan. Bidang optik kuvet menghadap berkas, lalu kompartemen ditutup untuk membaca.',why:'Pembacaan blanko dipakai untuk mengoreksi latar pelarut dan kondisi pengukuran pada metode latihan.'},
      {id:'standards',title:'Bandingkan deret standar',observe:`Ukur deret ${uv.standardId} pada setelan yang sama. Setiap titik kalibrasi menghubungkan konsentrasi standar dengan respons setelah koreksi blanko.`,why:'Rentang standar menentukan rentang interpolasi. Pada perhitungan latihan, pengenceran standar harus cocok dengan label konsentrasinya.'},
      {id:'sample',title:'Tempatkan larutan sampel',observe:'Ganti kuvet blanko dengan kuvet berisi preparasi sampel. Sejajarkan permukaan optik yang bersih pada jalur cahaya.',why:'Gelembung, permukaan kotor atau posisi kuvet yang keliru dapat mengganggu transmisi. Kondisi seperti ini perlu diperiksa sebelum menginterpretasikan respons.'},
      {id:'detect',title:'Amati cahaya yang diteruskan',observe:'Detektor menerima berkas setelah melewati larutan. Respons yang dicatat pada dataset latihan berupa absorbansi. Bandingkan dengan blanko dan standar yang sama.',why:'Peraga memperlihatkan jejak cahaya. Nilai absorbansi berasal dari lembar latihan dan tidak dihitung dari warna atau kecerahan gambar.'},
      {id:'result',title:'Hitung konsentrasi dari kalibrasi',observe:`Pada ${uv.samplePrep}, absorbansi contoh ${Number(uv.sampleSignal).toLocaleString('id-ID',{maximumFractionDigits:3})} dan faktor pengenceran ${uv.dilution}. Konsentrasi preparasi asal dari kalibrasi ${sourceAmount('uv')} µg/mL.`,why:'Gunakan respons yang dikoreksi blanko, kemiringan dan intersep. Periksa rentang konsentrasi sebelum mengalikan hasil interpolasi dengan faktor pengenceran.'},
    ],
    normal:'Kuvet bersih dan posisi optik sesuai. Layar memperlihatkan kalibrasi standar dan sampel pada dataset sintetis.',
    deviation:'Gelembung di lintasan kuvet merupakan contoh gangguan optik. Periksa preparasi dan kuvet sebelum menafsirkan hasil.',
    modelNote:'Warna dan intensitas berkas bersifat ilustratif. Peraga tidak membentuk spektrum atau bacaan baru. Sumber alikuot proses untuk UV-Vis masih diblokir.'
  }
};
