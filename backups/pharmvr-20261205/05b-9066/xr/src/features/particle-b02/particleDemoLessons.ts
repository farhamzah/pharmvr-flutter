import type {ParticleSample,ParticleStation,ParticleStep} from './ParticleStudio';

export type Lesson = {
  name:string;
  stages:Record<ParticleStep,[title:string, observation:string, explanation:string]>;
  samples?:Partial<Record<ParticleSample,[label:string, observation:string]>>;
};

export const lessons:Partial<Record<ParticleStation,Lesson>> = {
  hsg:{
    name:'Mesin Granulasi Basah',
    stages:{
      overview:['Dari premiks ke granul basah','Ikuti serbuk ke bowl, amati penambahan larutan pengikat dan temukan granul basah di sisi keluaran.','Impeller mengedarkan bahan. Cairan pengikat membantu partikel melekat saat bersentuhan.'],
      input:['Memuat dan mencampur premiks','Serbuk halus masuk ke bowl. Impeller menyapu dasar bowl dan mengedarkan premiks sebelum pembasahan.','Lama premixing dan kecepatan impeller memengaruhi pencampuran. Model mencatat muatan dan densitas premiks.'],
      mechanism:['Impeller dan chopper','Perhatikan sapuan impeller di dasar dan putaran chopper di sisi bowl. Chopper membantu memecah gumpalan.','Pengaruh kecepatan keduanya bergantung pada formulasi, tingkat pengisian dan geometri alat.'],
      transform:['Pembasahan dan aglomerasi','Larutan pengikat mengenai serbuk yang bergerak. Bagian yang basah saling melekat dan membentuk granul.','Jumlah, cara dan lama penambahan pengikat memengaruhi pembasahan. Di model ini massa larutan dan fraksi pelarut masuk ke neraca.'],
      discharge:['Mengeluarkan granul basah','Granul yang terbentuk bergerak keluar melalui saluran pelepasan menuju wadah penerima.','Pada operasi, penampungan menyimpan lot dan massa alikuot anak untuk penggiling kerucut.'],
      result:['Bandingkan bentuk bahan','Amati ukuran dan permukaan empat contoh dari serbuk sampai aglomerat berlebihan.','Kondisi granul perlu dinilai dengan metode proses. Model belum menghitung endpoint dari putaran, waktu atau bentuk.']
    },
    samples:{initial:['Serbuk premiks','Butir halus terpisah sebelum ditambah pengikat.'],partial:['Massa basah','Bagian serbuk yang terkena cairan mulai melekat.'],default:['Granul basah','Kumpulan partikel membentuk butiran yang lebih besar.'],excess:['Aglomerat berlebihan','Contoh gumpalan yang jauh lebih besar untuk pembandingan visual.']}
  },
  cw:{
    name:'Penggiling Kerucut',
    stages:{
      overview:['Sizing granul basah','Ikuti alikuot granul basah dari hopper ke screen berbentuk kerucut dan wadah penerima.','Jalur basah memakai alat ini sesudah granulasi dan sebelum pengeringan.'],
      input:['Granul masuk ke hopper','Gumpalan granul basah turun dari hopper ke ruang impeller.','Kohesi dan kadar cairan bahan memengaruhi kemudahan pengumpanan.'],
      mechanism:['Sapuan impeller','Impeller menyapu bahan di sisi dalam screen kerucut. Amati tempat bahan bertemu permukaan screen.','Bentuk impeller, kecepatan dan screen bersama-sama memengaruhi interaksi bahan. Konfigurasi screen pada latihan ini tetap.'],
      transform:['Granul melewati screen','Gumpalan terurai saat didorong melewati lubang screen. Bandingkan bentuk masuk dan keluar.','Perbedaan ukuran pada peraga bersifat kualitatif. Pengukuran distribusi ukuran memerlukan analisis sampel.'],
      discharge:['Menampung granul tersizing','Granul yang sudah melewati screen jatuh ke wadah penerima.','Setelah ditampung, alikuot anak membawa identitas lot yang sama ke pengering.'],
      result:['Sebelum dan sesudah sizing','Bandingkan gumpalan masukan dengan hasil yang lebih kecil dan tetap basah.','Wet sizing menyiapkan granul untuk pengeringan. Ukuran bukaan dan rpm belum menjadi setelan model.']
    },samples:{initial:['Granul masukan','Gumpalan granul basah sebelum sizing.'],default:['Granul tersizing','Granul basah setelah melalui screen.']}
  },
  fbd:{
    name:'Mesin Pengering Granul',
    stages:{
      overview:['Aliran udara dan granul','Ikuti udara dari distributor ke bed granul, lalu melalui filter menuju saluran keluar.','Aliran udara menopang bed, membawa panas ke bahan dan mengangkut uap keluar.'],
      input:['Mengisi product bowl','Granul basah tersizing berada di atas distributor. Bowl terpasang dan filter berada di atas ruang proses.','Alikuot parsial juga dapat menjadi umpan pengeringan lanjutan dengan identitas sumber tersimpan.'],
      mechanism:['Fluidisasi','Udara mengalir dari bawah distributor. Butir dalam bed terangkat dan bersirkulasi. Filter membantu menahan partikel halus.','Aliran yang dibutuhkan dipengaruhi ukuran partikel, densitas dan kelembapan bahan.'],
      transform:['Penguapan dan udara keluar','Air menguap dari granul dan terbawa aliran keluar melalui jalur filter. Amati perubahan bahan pada bed.','Aliran, suhu dan kelembapan udara serta waktu memengaruhi pengeringan. Suhu produk dapat berbeda dari suhu udara masuk.'],
      discharge:['Pengeluaran dan sampel','Sesudah siklus pengeringan, granul dapat dikeluarkan dan diambil sampelnya untuk diperiksa.','Dalam operasi simulasi, operator memasukkan massa air yang teruapkan. Penampungan membuat alikuot dan menyimpan kondisi yang sah.'],
      result:['Awal, parsial dan endpoint','Bandingkan tiga kondisi granul. Penampilan hanya membantu mengamati tahapan pengeringan.','Endpoint memerlukan evaluasi eksplisit dan target kadar air model yang terpenuhi. Pengukuran susut pengeringan menggunakan sampel dan metode tersendiri.']
    },samples:{initial:['Granul awal','Granul basah sebelum pengeringan.'],partial:['Kering parsial','Alikuot dapat dilanjutkan pada siklus berikut.'],endpoint:['Endpoint lokal','Contoh granul sesudah evaluasi target pada metode trial.']}
  },
  bt:{
    name:'Mesin Granulasi Kering',
    stages:{
      overview:['Dari serbuk ke ribbon','Ikuti serbuk yang diumpankan oleh ulir ke antara dua rol. Bahan keluar sebagai pita kompak atau ribbon.','Kompaksi kering memadatkan serbuk dengan tekanan rol sebelum pita digiling.'],
      input:['Mengumpankan premiks','Premiks turun dari hopper. Pengumpan ulir membawa serbuk menuju celah rol.','Aliran dan kemampuan serbuk untuk dipadatkan memengaruhi kontinuitas umpan.'],
      mechanism:['Dua rol berlawanan arah','Amati permukaan kedua rol yang bergerak menuju celah tempat serbuk ditarik masuk.','Kecepatan pengumpan dan rol perlu sesuai agar daerah kompaksi menerima umpan yang cukup.'],
      transform:['Membentuk pita kompak','Serbuk tertekan di daerah celah rol. Bahan yang telah dipadatkan keluar dalam bentuk pita.','Gaya kompaksi dan celah rol bersama sifat bahan memengaruhi kerapatan dan kekuatan pita. Peraga ini memperlihatkan bentuknya secara kualitatif.'],
      discharge:['Menampung ribbon','Pita bergerak keluar dari celah rol ke penerima untuk dipindahkan ke penggiling.','Model memeriksa kecukupan muatan berdasarkan laju massa analog laktosa dan durasi.'],
      result:['Bandingkan serbuk dan ribbon','Amati perbedaan antara partikel awal yang lepas dan pita kompak.','Setelah Tampung, massa pita dan asal lot dapat ditelusuri. Gaya, celah dan kekuatan pita memerlukan pengukuran tersendiri.']
    },samples:{initial:['Serbuk premiks','Serbuk awal dari jalur granulasi kering.'],default:['Pita kompak','Pita hasil kompaksi menjadi umpan penggiling palu.']}
  },
  hw:{
    name:'Penggiling Palu',
    stages:{
      overview:['Menggiling bahan kering','Ikuti pita kompak dari hopper menuju rotor palu, screen dan wadah penerima.','Alat ini juga dapat menerima granul kering dari jalur basah setelah evaluasi endpoint yang sah.'],
      input:['Memasukkan bahan kering','Potongan pita masuk melalui hopper menuju ruang rotor.','Kerapuhan, ukuran awal dan kadar air memengaruhi perilaku bahan saat digiling.'],
      mechanism:['Benturan palu pada rotor','Palu yang bergerak bersama rotor membentur bahan. Fragmen kemudian bertemu dengan screen.','Pada conical mill, impeller menyapu bahan sepanjang screen kerucut. Pada hammer mill, benturan palu berperan dalam pemecahan.'],
      transform:['Memecah dan melewatkan fragmen','Fragmen yang dapat melalui bukaan screen keluar dari head. Amati perubahan bentuk pita menjadi butiran.','Putaran, bukaan screen dan sifat bahan dapat memengaruhi distribusi ukuran. Profil alat memakai screen tetap.'],
      discharge:['Mengumpulkan hasil giling','Granul kering yang lolos screen jatuh ke wadah penerima.','Massa yang ditampung dan kehilangan menentukan neraca. Alikuot hasil giling dapat diambil untuk pengayakan.'],
      result:['Bandingkan pita dan granul','Bandingkan pita masukan dengan granul hasil giling.','Untuk mengetahui distribusi ukuran, analisis sampel yang mewakili hasil.']
    },samples:{initial:['Pita masukan','Potongan pita kering sebelum digiling.'],default:['Granul hasil giling','Fragmen setelah penggilingan bahan kering.']}
  },
  as:{
    name:'Pengayak Analitik',
    stages:{
      overview:['Memisahkan sampel menjadi fraksi','Ikuti sampel melewati dua susun ayakan dengan bukaan menurun ke arah pan.','Pengayakan memisahkan sampel menurut kemampuan partikel melewati bukaan selama metode dijalankan.'],
      input:['Menimbang dan memuat sampel','Sampel kering yang sudah ditimbang diletakkan di ayakan teratas. Pan berada paling bawah.','Sampel yang mewakili lot diperlukan untuk menafsirkan fraksi. Catat identitas sampel dan massa umpan.'],
      mechanism:['Menggerakkan susunan ayakan','Gerakan ayakan membuat partikel berulang kali bertemu permukaan dan bukaan mesh.','Durasi dan amplitudo pengayakan serta kondisi bahan memengaruhi pemisahan. Model menggunakan susunan dua ayakan dan satu pan.'],
      transform:['Pemisahan pada setiap mesh','Partikel yang tertahan tetap di atas mesh. Bahan yang lolos bergerak ke ayakan berikutnya dan fraksi terkecil masuk ke pan.','Bentuk partikel dan aglomerasi dapat memengaruhi kelolosan. Ilustrasi ini tidak menentukan massa fraksi lot.'],
      discharge:['Mengambil dan menimbang fraksi','Setelah gerak berhenti, amati ayakan atas, ayakan bawah dan pan. Timbang bahan dari setiap posisi.','Catat juga kehilangan. Jumlah ketiga fraksi dan kehilangan harus sesuai dengan massa umpan.'],
      result:['Membaca hasil tiap fraksi','Bandingkan bahan yang tertahan di ayakan atas dan bawah dengan yang terkumpul di pan.','Pada hasil operasi, massa tiap fraksi berasal dari catatan operator. Persentase memakai massa umpan sebagai penyebut.']
    }
  }
};
export function hasParticleLesson(key:string):key is ParticleStation {
  return Object.prototype.hasOwnProperty.call(lessons,key);
}
