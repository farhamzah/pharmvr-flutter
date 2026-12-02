import type {GalleryRun} from '../learning-gallery-r01/galleryEquipment';
import { fluidBedNextCheck } from './privateFbd';

type ModelGuide = {
  path: string;
  distinguish: string;
  check: (run: GalleryRun) => string;
};

export const modelGuides:Partial<Record<string,ModelGuide>>={
  'wet-screen':{
    path:'Massa basah masuk dari hopper, didorong rotor melewati ayakan, lalu turun ke wadah sebelum FBD.',
    distinguish:'Amati perubahan gumpalan pada keluaran. Kesiapan pengeringan tetap dipertimbangkan di tahap FBD.',
    check:run=>run.running?'Amati pola keluaran. Jika aliran tersumbat, hentikan alat sebelum memeriksa ayakan.':
      'Periksa kondisi ayakan dan siapkan wadah yang sesuai dengan label lot.',
  },
  'dry-mill':{
    path:'Granul kering → hopper → rotor → ayakan → fraksi lolos dan fraksi tertahan.',
    distinguish:'Rotor memberi aksi mekanik pada bahan. Bukaan ayakan memberi batas klasifikasi. Bandingkan fraksi beberapa setelan dari sumber yang sama.',
    check:run=>run.running?'Amati aliran menuju wadah. Tunggu rotor berhenti sebelum menilai fraksi.':
      'Cocokkan ayakan dengan pengaturan latihan. Periksa guard dan penampung sebelum mulai.',
  },
  fbd:{
    path:'Udara masuk ke plenum di bawah pelat distributor, naik melalui granul, melewati filter, lalu udara lembap keluar melalui saluran atas.',
    distinguish:'Panah menunjukkan arah udara selama pengeringan. Jalur hijau muda menunjukkan udara setelah melewati filter. Pada model ini, aliran berhenti saat kelompok filter dibersihkan.',
    check:fluidBedNextCheck,
  },
  ibc:{
    path:'Bahan masuk ke bin. Poros memutar seluruh bin. Setelah posisi bongkar tercapai, bahan turun karena gravitasi.',
    distinguish:'Amati tiga zona bahan dengan jumlah putaran berbeda pada kondisi muat yang sama. Perubahan visual merupakan model distribusi, sedangkan keseragaman diputuskan dari sampel.',
    check:run=>run.running?'Bandingkan perpindahan bahan antar zona. Tunggu posisi bongkar sebelum membuka pendukung bin.':
      'Bila START ditahan, periksa pengunci bin dan pelindung. Pastikan wadah penerima tersedia sebelum membongkar.',
  },
  'v-blender':{
    path:'Bahan membelah ke dua kaki tabung, lalu bergabung saat orientasi berubah. Hasil dikumpulkan dari katup bawah.',
    distinguish:'Gunakan potongan visual untuk mengikuti bed. Bandingkan dua bahan dengan ukuran berbeda tanpa mengganti jumlah putaran pada percobaan pembanding.',
    check:run=>run.running?'Perhatikan apakah bed kembali terbagi di setiap putaran. Bandingkan pembacaan zona sesudah alat berhenti.':
      'Periksa dua penutup, posisi katup, dan pelindung. Jika hasil tidak homogen, tinjau kondisi muat dan sifat bahan.',
  },
  drum:{
    path:'Dinding drum mengangkat bagian bed. Bahan jatuh kembali melewati permukaan bed dan bercampur dengan bagian lain.',
    distinguish:'Amati perubahan orientasi dan pembacaan tiga zona. Muatan yang berbeda dapat memberi pola jatuh yang berbeda.',
    check:run=>run.running?'Amati pola jatuh dari luar pelindung. Catat kondisi awal untuk membandingkan hasil.':
      'Periksa penutup, pengunci drum, pelindung, dan posisi bongkar. Tinjau jumlah muatan sebelum mengubah putaran.',
  },
  press:{
    path:'Hopper → pengisian die → prakompresi → kompresi utama → ejeksi. Potongan tooling menunjukkan hubungan rol, punch dan die.',
    distinguish:'Ubah satu pengaturan tekanan relatif. Bandingkan kedalaman gerak dengan contoh keluaran, lalu hubungkan hasil dengan tindakan IPC pada S07.',
    check:run=>run.running?'Amati tahapan dari luar pelindung. Hentikan untuk memeriksa punch atau hasil.':
      'Jika putaran tertahan, periksa guard. Jika hasil latihan menyimpang, mulai dari aliran bahan dan pemeriksaan IPC.',
  },
  capsule:{
    path:'Cangkang masuk hopper dan dipisah, hopper bahan memasok dosis, lalu turret membawa cangkang ke penutupan dan sortir.',
    distinguish:'Gunakan cangkang yang sama ketika membandingkan dua takaran. Amati jumlah yang diterima dan ditolak sebelum melakukan pemeriksaan pada S08.',
    check:run=>run.running?'Perhatikan penutupan dan jalur sortir. Tunggu siklus berhenti sebelum menyentuh ruang turret.':
      'Periksa bahan, cangkang, dan guard. Selidiki salah satu perubahan takaran dahulu bila banyak keluaran ditolak.',
  },
  film:{
    path:'Tangki dan pompa memasok larutan ke spray lance. Pan dan baffle membalik bed, lalu udara mengeringkan lapisan.',
    distinguish:'Ubah satu pengaturan per percobaan. Bandingkan penyebaran lapisan ketika laju semprot, suplai udara, atau putaran berubah.',
    check:run=>run.running?'Jika bed terlihat terlalu basah, hentikan semprotan dan periksa kecukupan pengeringan pada model.':
      'Periksa persediaan larutan, jalur semprot, guard, dan udara. Siapkan kondisi awal yang sama untuk percobaan pembanding.',
  },
  hardness:{
    path:'Letakkan satu tablet pada dudukan. Rahang bergerak hingga tablet pecah dan layar menyimpan hasil gaya.',
    distinguish:'Bandingkan hanya hasil yang memakai orientasi dan metode uji yang setara. Simpan hasil awal jika perlu evaluasi ulang.',
    check:run=>run.running?'Jauhkan tangan dari rahang. Amati waktu pembacaan dan perubahan pada tablet.':
      'Cocokkan identitas dan orientasi sampel. Periksa dudukan sebelum mengulangi pembacaan yang meragukan.',
  },
  friability:{
    path:'Drum dan bilah mengangkat tablet, lalu tablet jatuh. Bandingkan penimbangan sebelum dan sesudah sesuai tugas S09.',
    distinguish:'Gerak drum mensimulasikan benturan dan abrasi. Periksa serpihan dan kondisi tablet saat menginterpretasi kehilangan massa.',
    check:run=>run.running?'Amati jatuhnya tablet melalui penutup dan tunggu siklus berhenti.':
      'Verifikasi massa awal dan penutup. Simpan observasi fisik serta pembacaan sebelum menyimpulkan hasil.',
  },
  disintegration:{
    path:'Batang menggerakkan basket berisi sampel di dalam medium. Hasil dilihat dari kondisi fisik tablet di rak.',
    distinguish:'Perhatikan beda waktu hancur dan disolusi. Pengamatan fisik basket tidak mengukur zat yang terlarut.',
    check:run=>run.running?'Amati langkah basket dan kondisi sampel. Tunggu alat berhenti sebelum mengeluarkan rak.':
      'Cocokkan kondisi medium dan susunan basket dengan metode latihan. Catat perubahan yang terlihat.',
  },
  dissolution:{
    path:'Dayung mengaduk medium di dalam bejana. Ikuti jadwal pengambilan sampel dan baca profil melalui metode analisis yang ditetapkan.',
    distinguish:'Perhatikan perbedaan antara unit yang hancur dan profil senyawa yang terlarut. Kesimpulan mengikuti data analitik yang sah.',
    check:run=>run.running?'Amati kondisi bejana dan sepakatkan titik pengambilan sampel sebelum membandingkan profil.':
      'Periksa posisi dayung, medium, dan identitas sampel. Pertahankan pembacaan awal jika perlu investigasi.',
  },
  hplc:{
    path:'Wadah fase gerak → pompa → injektor vial → kolom → detektor. Layar menampilkan kromatogram simulasi setelah fase analisis dimulai.',
    distinguish:'Kesiapan aliran dan posisi autosampler menentukan interlock. Sinyal kromatogram adalah hasil model latihan; identitas sampel berasal dari dokumen.',
    check:run=>!run.powered?'Nyalakan instrumen dan cocokkan identitas vial dengan dokumen.':
      !run.flowReady?'Periksa kesiapan aliran fase gerak sebelum mulai.':
      !run.sample?'Pasang vial latihan pada autosampler.':
      !run.guardClosed?'Tutup autosampler sebelum memulai analisis latihan.':
      'Bandingkan kromatogram dengan dokumen latihan. Simpan pembacaan asli jika sinyal tidak sesuai dan hentikan analisis untuk memeriksa penyebab.',
  },
};
