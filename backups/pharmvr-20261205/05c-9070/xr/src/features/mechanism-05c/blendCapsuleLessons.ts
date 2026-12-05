import type {Lesson,Stage} from './types';

export type BlendCapsuleId='lm'|'mixer'|'ibc'|'drum'|'sa'|'aft';
type BlenderId=Extract<BlendCapsuleId,'lm'|'mixer'|'ibc'|'drum'>;
const stage=(id:string,title:string,observe:string,why:string):Stage=>({id,title,observe,why});

const blenderContent:Record<BlenderId,{name:string;load:string;motion:string;distribution:string;out:string;sample:string;modelNote:string}>={
  lm:{
    name:'Mesin Pencampur Laboratorium',
    load:'Dua bahan contoh masuk dari atas ke wadah yang ditopang garpu. Sisakan ruang agar hamparan dapat jatuh saat wadah berputar.',
    motion:'Poros membalik wadah. Dua sirip di bagian dalam membelokkan sebagian serbuk saat hamparan meluncur.',
    distribution:'Perhatikan penanda dua bahan yang saling melewati sirip. Putaran dan durasi menentukan kesempatan bahan untuk bertukar posisi.',
    out:'Sesudah wadah berhenti pada posisi bongkar, campuran keluar ke penampung. Amati aliran bahan hingga pengeluaran berakhir.',
    sample:'Bandingkan tiga sampel contoh dari posisi atas, tengah dan bawah. Pada operasi LM, buka hasil percobaan yang sudah ditampung untuk membaca penanda ketiga posisi.',
    modelNote:'Operasi LM memiliki neraca massa dan respons penanda simulasi. Warna peraga hanya membedakan dua kelompok bahan.',
  },
  mixer:{
    name:'Mesin Pencampur V',
    load:'Dua lengan berongga menerima bagian muatan. Perhatikan ruang kosong di atas serbuk pada masing-masing lengan.',
    motion:'Saat sambungan V berada di bawah, dua aliran bertemu. Setelah wadah berbalik, campuran terbagi kembali ke dua lengan.',
    distribution:'Ikuti bahan yang berpindah sisi setiap kali aliran melewati sambungan V. Muatan terlalu penuh membatasi gerak bebas.',
    out:'Setelah putaran berhenti, katup pada sambungan bawah terbuka. Kedua lengan mengalirkan bahan melalui satu keluaran.',
    sample:'Bandingkan contoh dari sisi dekat dan jauh. Kesimpulan keseragaman memerlukan rancangan sampling dan metode analisis yang sesuai.',
    modelNote:'Pencampur V menyediakan pengamatan pembelajaran setempat. Penilaian homogenitas fisik memerlukan hasil analisis sampel.',
  },
  ibc:{
    name:'Mesin Pencampur IBC',
    load:'Bahan masuk melalui bagian atas kontainer IBC. Kontainer dikunci pada dudukan sebelum berputar.',
    motion:'Kontainer persegi dan bagian bawah berbentuk corong ikut dibalik sebagai satu kesatuan. Sudut kontainer mengubah lintasan hamparan.',
    distribution:'Serbuk naik bersama dinding lalu meluncur ke sisi lain. Tingkat pengisian, putaran dan sifat alir memengaruhi pertukaran posisi.',
    out:'Posisikan kontainer yang telah berhenti dengan katup di bawah. Katup mengarahkan aliran menuju wadah penerima.',
    sample:'Bandingkan bagian awal dan akhir pengeluaran. Pemindahan bahan dengan ukuran atau densitas berbeda dapat menimbulkan segregasi.',
    modelNote:'Peraga IBC dan percobaan setempat membantu membandingkan pengamatan. Warna atau waktu putar tidak menetapkan homogenitas lot.',
  },
  drum:{
    name:'Mesin Pencampur Drum',
    load:'Muatan masuk melalui mulut drum. Tutup dan klem menahan drum selama pembalikan pada rangka.',
    motion:'Dinding silinder mengangkat hamparan serbuk. Lapisan permukaan jatuh kembali dan bertukar tempat dengan bagian di bawahnya.',
    distribution:'Amati bahan yang turun melintasi permukaan miring. Perubahan putaran, waktu, ukuran dan densitas partikel dapat mengubah distribusinya.',
    out:'Setelah drum berhenti, drum tertutup dilepas dari dudukan. Di posisi bongkar, tutup dibuka dan drum dimiringkan menuju penampung.',
    sample:'Bandingkan contoh bahan dari bagian awal dan akhir aliran keluar. Catat posisi sampel agar pengamatan dapat ditelusuri.',
    modelNote:'Percobaan drum bersifat demonstratif. Warna, gerak dan pengamatan peraga tidak menetapkan kadar atau homogenitas produk.',
  },
};
function blenderLesson(id:BlenderId):Lesson{
  const c=blenderContent[id];
  return {name:c.name,stages:[
    stage('overview','Ikuti perjalanan bahan','Ikuti pengisian, gerak wadah, pembongkaran dan pengambilan sampel. Dua warna menandai dua kelompok bahan.','Pilih satu tahap untuk mengikuti bagian dalam wadah saat bahan bertukar posisi.'),
    stage('input','Isi wadah',c.load,'Pada alat nyata, tingkat pengisian memengaruhi ruang yang tersedia untuk perpindahan serbuk.'),
    stage('motion',id==='mixer'?'Aliran terpisah dan bertemu':'Balikkan wadah',c.motion,'Putaran dan durasi menentukan berapa kali hamparan bahan mendapat kesempatan berpindah.'),
    stage('distribution','Amati distribusi bahan',c.distribution,'Partikel dengan ukuran, densitas atau sifat alir berbeda dapat memisah selama atau sesudah pencampuran.'),
    stage('discharge','Keluarkan campuran',c.out,'Jaga identitas bahan dan wadah penerima ketika bahan berpindah.'),
    stage('sample','Bandingkan lokasi sampel',c.sample,'Sampel mewakili posisi dan waktu tertentu. Kesimpulan tentang seluruh campuran memerlukan titik sampling yang memadai.'),
    stage('result','Bandingkan distribusi contoh','Pilih kondisi umum atau penyimpangan untuk membandingkan pola serbuk antarsampel.','Penanda menggambarkan sebagian bahan. Untuk menilai keseragaman, diperlukan sampel representatif, metode analisis dan kriteria yang disetujui.'),
  ],normal:'Kedua kelompok penanda tersebar pada cuplikan yang berbeda. Periksa hasil pengujian sebelum menyimpulkan keseragaman.',deviation:'Satu kelompok penanda terkumpul terutama pada satu cuplikan. Periksa lokasi sampling, sifat bahan dan kemungkinan segregasi.',modelNote:c.modelNote};
}
const caps=(id:'sa'|'aft'):Lesson=>{
  const auto=id==='aft';
  return {name:auto?'Mesin Pengisi Kapsul Otomatis':'Mesin Pengisi Kapsul Semiotomatis',stages:[
    stage('overview',auto?'Ikuti lintasan indeks':'Ikuti perpindahan ring',
      auto?'Turret bergerak bertahap dan berhenti di antara perpindahan. Amati pasangan cangkang, serbuk, penguncian dan pengeluaran.':'Ring dibawa antartempat kerja. Ikuti satu pasangan cangkang dari persiapan sampai keluar sebagai kapsul.',
      auto?'Model memiliki delapan posisi mekanis. Urutan pengerjaan diperbesar sebagai ilustrasi fungsi komponen.':'Pada S08, identitas cangkang, ukuran tooling dan campuran harus sesuai sebelum penyiapan.'),
    stage('orient','Masukkan dan orientasikan cangkang','Cangkang kosong mengalir ke pengarah. Cap yang lebih lebar dan body yang lebih sempit akhirnya menghadap arah yang sama.','Orientasi yang sesuai memungkinkan kedua belahan ditahan oleh dudukan masing-masing.'),
    stage('separate','Pisahkan cap dari body','Dudukan atas menahan cap. Vakum membantu menarik body ke dudukan bawah. Amati celah yang terbentuk.','Gangguan pemisahan perlu ditangani sebelum penakaran. Cangkang yang belum terbuka tidak siap diisi.'),
    ...(auto?[stage('index','Amati delapan posisi indeks','Ikuti satu segmen bertanda melewati delapan posisi. Angka pada lingkaran menunjukkan posisi geometris model.','Turret berpindah satu langkah dan berhenti sehingga kepala kerja dapat beraksi. Penomoran ini tidak menetapkan tata stasiun OEM.')]:
      [stage('transfer','Pindahkan ring body','Ring bawah yang memegang body terbuka berpindah ke bawah penakar. Ring cap disimpan untuk penyatuan kembali.','Operator memindahkan ring antartempat kerja. Penempatan yang tepat menjaga bukaan body sejajar dengan jalur serbuk.')]),
    stage('dose','Takar serbuk',auto?'Pin tamping membentuk takaran pada lubang takar. Takaran kemudian didorong menuju body yang sejajar.':'Hopper serbuk memasok penakar di atas ring. Amati takaran dan bukaan body sebelum serbuk dilepaskan.',
      auto?'Pemadatan takaran dan pemindahannya ditampilkan secara konseptual. Model indeks belum memprediksi massa dosis atau kapasitas produksi.':'Ketersediaan serbuk, sifat alir, densitas dan volume body memengaruhi pengisian. Massa isi perlu diperiksa.'),
    stage('fill','Isi body kapsul','Takaran berpindah ke dalam body terbuka. Potongan virtual memperlihatkan ruang yang ditempati bahan.','Amati apakah bahan masuk ke dalam body dan apakah jalur ke penguncian tetap bersih.'),
    stage('lock','Satukan dan kunci','Cap dan body kembali segaris. Mekanisme penutup mendorong keduanya hingga saling bertumpang tindih dan terkunci.','Cap yang belum duduk penuh dapat meninggalkan sambungan terbuka. Periksa sambungan dan hasil pemeriksaan.'),
    stage('eject','Keluarkan kapsul','Pendorong mengangkat kapsul dari dudukan. Kapsul meninggalkan mesin melalui saluran keluar.',
      auto?'Kapsul pada gambar merupakan contoh lintasan mekanik. Hasil pencatatan indeks berisi posisi dan pengamatan.':'Pada operasi S08, hasil IPC dan unit yang ditahan dikaitkan ke trial dan identitas unit.'),
    stage('result','Bandingkan sambungan kapsul','Bandingkan pasangan cap dan body yang tertutup dengan contoh sambungan yang masih renggang.','Tampilan luar membantu menemukan kondisi yang perlu diperiksa. Massa isi dan kesesuaian unit memerlukan data IPC.'),
  ],normal:'Cap menutupi bagian atas body dan sambungannya rapat pada contoh visual.',deviation:'Cap pada contoh terangkat sehingga sambungan terlihat renggang. Pemeriksaan diperlukan untuk memastikan kondisi unit.',
    modelNote:auto?'Delapan indeks merupakan demonstrasi mekanis. Model menyimpan posisi dan pengamatan. Produksi, dosis, IPC dan reject otomatis belum dimodelkan.':'Model S08 menyimpan jumlah, massa dan identitas unit IPC serta reject. Buka hasil trial yang sah untuk membaca data aktual model.'};
};
export const blendCapsuleLessons:Record<BlendCapsuleId,Lesson>={
  lm:blenderLesson('lm'),mixer:blenderLesson('mixer'),ibc:blenderLesson('ibc'),drum:blenderLesson('drum'),sa:caps('sa'),aft:caps('aft'),
};
