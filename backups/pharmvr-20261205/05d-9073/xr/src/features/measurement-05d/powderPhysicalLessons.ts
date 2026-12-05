import {METHODS} from '../analytical-c/methods';
import type {Lesson,Stage} from '../mechanism-05c/types';

export type PowderPhysicalId='balance'|'flow'|'density'|'sieve'|'lod'|'dimensions'|'breaking'|'friability'|'capsule'|'visual';

const stage=(id:string,title:string,observe:string,why:string):Stage=>({id,title,observe,why});
function lesson(key:PowderPhysicalId,name:string,overview:string,stages:Stage[],normal:string,deviation:string,modelNote:string):Lesson{
  return {name,stages:[stage('overview','Keseluruhan pengukuran',overview,METHODS[key].principle),...stages],normal,deviation,modelNote};
}

export const powderPhysicalLessons={
  balance:lesson('balance','Neraca Analitik','Ikuti satu unit dari wadah kosong hingga pembacaan massa neto.',[
    stage('vessel','Letakkan wadah','Periksa pan kosong, lalu tempatkan wadah bersih di tengah pan.','Wadah ikut membebani pan. Penempatan di tengah dan meja yang stabil membantu pembacaan.'),
    stage('tare','Tara wadah kosong','Dengan wadah masih di pan, tetapkan tara sebagai acuan nol.','Massa neto = massa bruto − tara wadah. Tara berlaku untuk wadah yang sama.'),
    stage('load','Tambahkan satu unit','Letakkan satu tablet atau kapsul pada wadah. Pertahankan urutan unit.','Setiap pembacaan harus dapat dikaitkan kembali dengan unit yang ditimbang.'),
    stage('stabilize','Tunggu pembacaan stabil','Tutup pelindung angin. Amati unit yang tetap diam di atas pan sebelum membaca.','Aliran udara dan getaran dapat mengganggu pembacaan. Langkah ini menjelaskan kapan angka dicatat.'),
    stage('result','Baca massa neto','Catat massa neto tiap unit dalam mg. Lembar hasil mempertahankan tiap bacaan dan menghitung reratanya.','Model menyimpan massa neto. Massa bruto, tara numerik, dan sinyal kestabilan elektronik memerlukan data tersendiri.'),
  ],'Wadah dan unit tetap di pan selama pembacaan. Setiap unit memiliki satu catatan massa.','Contoh gangguan: pelindung terbuka. Periksa kembali kestabilan sebelum menerima pembacaan.','Gerak peraga bersifat ilustratif. Deret massa neto pada lembar uji adalah masukan metode.'),

  flow:lesson('flow','Alat Uji Alir Serbuk','Perhatikan alikuot melewati orifis dan membentuk tumpukan pada piring penerima.',[
    stage('load','Muat alikuot','Siapkan alikuot serbuk atau granul. Masukkan bahan dengan pintu orifis tertutup.','Gunakan identitas alikuot yang sama untuk massa, waktu, serta dimensi tumpukan.'),
    stage('open','Buka orifis','Geser penutup di bawah corong. Mulai pengamatan waktu sesuai metode.','Awal dan akhir pengamatan harus konsisten saat membandingkan serbuk dengan granul.'),
    stage('drain','Amati aliran dan waktu','Ikuti bahan dari corong sampai piring. Catat waktu alir dan massa yang benar-benar mengalir.','Laju alir dihitung dari massa yang mengalir dibagi waktu, dalam g/s.'),
    stage('heap','Ukur tumpukan','Pada tumpukan akhir, ukur tinggi dari pusat dasar dan jari-jari dari pusat ke tepi menggunakan satuan panjang yang sama.','Metode S06 menghitung sudut diam sebagai arctan(tinggi/jari-jari). Bentuk peraga hanya menunjukkan letak pengukuran.'),
    stage('result','Bandingkan bacaan','Bandingkan laju alir dan sudut diam serbuk serta granul pada kondisi metode yang sama.','Massa dan waktu menjelaskan laju keluar, sedangkan tinggi dan jari-jari menjelaskan kemiringan tumpukan.'),
  ],'Alikuot mengikuti lintasan melalui orifis dan terkumpul untuk diukur.','Contoh aliran tersendat: sebagian bahan tertahan di corong. Massa yang mengalir perlu diperiksa kembali.','Laju dan sudut berasal dari bacaan yang dimasukkan ke metode S06. Animasi tidak memprediksi pola alir suatu bahan.'),

  density:lesson('density','Alat Uji Densitas Curah dan Ketuk','Amati silinder yang sama sebelum serta sesudah pengetukan. Massanya tetap, sementara volume dapat berkurang.',[
    stage('fill','Muat massa yang diketahui','Tuang serbuk atau granul yang sudah ditimbang ke dalam silinder ukur tanpa mengetuknya.','Massa sampel dipakai dalam kedua perhitungan densitas.'),
    stage('initial','Baca volume curah','Baca permukaan bahan terhadap skala silinder sebelum pemadatan. Catat volume awal dalam mL.','Densitas curah = massa sampel dibagi volume awal. Volume mencakup ruang antarpartikel.'),
    stage('tap','Ketuk silinder','Kunci silinder pada dudukan. Penggerak mengangkat dan menjatuhkannya berulang sehingga bahan menata ulang.','Catat jumlah ketukan yang digunakan. Gerak peraga memperlihatkan mekanismenya.'),
    stage('settled','Baca volume ketuk','Setelah urutan ketuk, baca volume akhir dari silinder yang sama.','Densitas ketuk = massa yang sama dibagi volume akhir. Metode memeriksa bahwa volume akhir tidak melebihi volume awal.'),
    stage('result','Bandingkan volume dan indeks','Garis acuan menandai permukaan awal. Bandingkan dengan permukaan akhir serbuk atau granul.','Indeks Carr = 100 × (V awal − V akhir) / V awal. Rasio Hausner = V awal / V akhir.'),
  ],'Bahan menetap setelah pengetukan. Dua bacaan volume merujuk pada massa yang sama.','Contoh pencatatan tidak lengkap: posisi permukaan awal belum ditandai. Periksa data sebelum membandingkan densitas.','Pengetukan dan penyusunan partikel adalah ilustrasi. Hitungan ketukan, massa serta volume berasal dari lembar pengamatan S06.'),

  sieve:lesson('sieve','Pengayak Analitik','Ikuti satu alikuot melewati susunan ayakan sampai fraksi tertahan dan fraksi pan dapat ditimbang.',[
    stage('stack','Susun ayakan dan pan','Tempatkan bukaan terbesar di atas, diikuti bukaan lebih kecil. Pasang pan tanpa bukaan di dasar.','Urutan tersebut menentukan pasangan bukaan dan massa hasil pada setiap tingkat.'),
    stage('load','Muat dan kunci','Timbang massa awal, tuang bahan pada ayakan teratas, pasang tutup lalu kunci tumpukan.','Gunakan massa awal sebagai penyebut untuk seluruh fraksi pada pengujian ini.'),
    stage('shake','Gerakkan tumpukan','Penggerak menggetarkan tumpukan. Partikel yang dapat melewati suatu bukaan mencapai ayakan berikutnya.','Partikel yang tertahan ditimbang pada tingkat tersebut. Yang melewati seluruh ayakan masuk ke pan.'),
    stage('recover','Pisahkan tiap fraksi','Lepas susunan setelah berhenti. Pertahankan identitas ayakan saat memindahkan dan menimbang fraksinya.','Massa nol tetap dicatat sebagai nol. Massa yang tidak terpungut tidak dibagikan kembali ke fraksi lain.'),
    stage('result','Baca distribusi massa','Fraksi (%) = 100 × massa fraksi / massa awal. Bandingkan jumlah fraksi terhadap massa awal.','Pemulihan (%) = 100 × jumlah massa tertampung / massa awal. Selisih massa dilaporkan dalam g.'),
  ],'Setiap tingkat dan pan memiliki pasangan bukaan serta massa.','Periksa massa yang tidak terpungut ketika jumlah fraksi lebih kecil dari massa awal. Fraksi dengan massa nol harus tetap kosong.','Bukaan dan massa pada lembar pengamatan menentukan persentase. Butir yang tampak mewakili bahan dan tidak menjadi hitungan partikel.'),

  lod:lesson('lod','Alat Uji Susut Pengeringan','Ikuti wadah yang sama sejak tara sampai penimbangan residu pada kondisi metode.',[
    stage('tare','Tentukan tara wadah','Tempatkan wadah kosong pada pan dan catat massanya dalam g.','Tara diperlukan untuk memperoleh massa awal sampel dari pembacaan bruto.'),
    stage('wet','Timbang sampel awal','Sebarkan sampel pada wadah. Catat massa wadah bersama sampel sebelum pemanasan.','Massa awal sampel = massa bruto awal − tara wadah.'),
    stage('heat','Jalankan pengeringan','Tutup kap dan amati bahan di bawah pemanas. Catat suhu metode dan kriteria akhir yang dipakai.','Suhu dan kriteria akhir menentukan kondisi uji. Pemanasan dapat menghilangkan air maupun komponen volatil lain.'),
    stage('residue','Timbang residu','Saat kriteria akhir metode tercapai, catat massa wadah bersama residu menggunakan wadah yang sama.','Selisih massa bruto awal dan akhir adalah massa yang hilang selama uji.'),
    stage('result','Hitung susut pengeringan','Susut (%) = 100 × (bruto awal − bruto akhir) / (bruto awal − tara).','Hasil merujuk pada kondisi pengeringan sampel ini. Kadar air neraca model FBD mempunyai dasar dan riwayat tersendiri.'),
  ],'Residu berada pada wadah yang sama dan bacaan akhir dikaitkan dengan kriteria akhir metode.','Contoh penimbangan dini: sampel masih dalam tahap pengeringan. Periksa kriteria akhir yang dicatat.','Perubahan lapisan adalah ilustrasi kehilangan massa. Hasil tidak menetapkan identitas komponen yang menguap.'),

  dimensions:lesson('dimensions','Alat Ukur Dimensi Tablet','Posisikan satu tablet di antara rahang lalu ukur diameter dan ketebalannya pada dua orientasi.',[
    stage('zero','Periksa nol rahang','Bersihkan bidang kontak, pertemukan rahang untuk memeriksa nol, lalu buka kembali.','Permukaan kontak dan acuan nol menentukan titik awal pembacaan.'),
    stage('load','Posisikan tablet','Tempatkan tablet agar kedua rahang menyentuh sisi yang berlawanan pada sumbu yang hendak diukur.','Kontak yang miring dapat menghasilkan pembacaan yang sulit dibandingkan antarunit.'),
    stage('diameter','Ukur diameter','Tutup rahang sampai menyentuh kedua tepi tablet melalui sumbu diameternya. Baca dalam mm.','Nilai ini dipasangkan dengan bacaan ketebalan pada unit yang sama.'),
    stage('thickness','Ukur ketebalan','Ubah orientasi tablet. Dekatkan rahang ke kedua muka tablet, lalu baca ketebalan dalam mm.','Ketebalan dan diameter menggambarkan dua sumbu fisik berbeda.'),
    stage('result','Simpan dua bacaan per unit','Periksa kembali urutan pasangan diameter dan ketebalan, kemudian telaah masing-masing rerata.','Metode memerlukan panjang deret yang sama agar pasangan tiap unit terjaga.'),
  ],'Bidang rahang menyentuh dua sisi berlawanan pada sumbu yang dipilih.','Contoh salah posisi: tablet miring di antara rahang. Posisi perlu dibetulkan sebelum membaca.','Gerak rahang menjelaskan peletakan unit. Hasil dalam mm berasal dari pasangan bacaan yang dicatat.'),

  breaking:lesson('breaking','Alat Uji Gaya Pecah Tablet','Ikuti satu tablet dari posisi awal sampai rahang memberi beban dan tablet pecah.',[
    stage('position','Atur orientasi unit','Tempatkan satu tablet di pusat lintasan antara penahan tetap dan rahang bergerak.','Penempatan dan orientasi tablet perlu diketahui ketika membandingkan hasil gaya pecah.'),
    stage('guard','Pasang pelindung','Tutup pelindung sebelum menggerakkan rahang. Potongan virtual memperlihatkan bagian di dalamnya.','Pelindung memisahkan operator dari bagian bergerak selama pengujian.'),
    stage('load','Berikan beban','Rahang mendekati tablet dan memberikan gaya pada arah lintasan.','Gaya dibaca dalam newton saat unit pecah. Gerak rahang saja tidak menentukan nilai gaya.'),
    stage('fracture','Amati titik pecah','Amati saat tablet terbelah dan catat gaya pecah untuk unit tersebut.','Pengujian merusak unit. Fragmen harus tetap dapat ditelusuri ke pengujian yang benar.'),
    stage('result','Telaah hasil tiap unit','Baca deret gaya pecah dalam N sesuai urutan unit dan lihat rerata kelompok.','Model tidak mengubah gaya pecah menjadi tegangan tarik atau keputusan mutu produk.'),
  ],'Rahang menyentuh unit yang terpusat sebelum tablet pecah.','Contoh salah orientasi: tablet tidak berada di tengah lintasan. Catat kondisinya untuk telaah.','Fragmen merupakan gambaran mekanisme. Nilai gaya pecah berasal dari bacaan pada lembar metode.'),

  friability:lesson('friability','Friabilator','Amati satu kelompok tablet yang diangkat sirip drum, jatuh, lalu ditimbang kembali setelah debu disingkirkan.',[
    stage('weigh','Timbang kelompok awal','Hitung tablet dan timbang kelompok sebelum siklus. Pertahankan identitas kelompok.','Kehilangan massa akan dibandingkan dengan massa awal kelompok yang sama.'),
    stage('load','Masukkan tablet','Pindahkan seluruh kelompok ke drum dan pasang penutupnya.','Kehilangan tablet saat pemindahan dapat mengganggu perbandingan massa.'),
    stage('tumble','Amati angkat dan jatuh','Ketika drum berputar, sirip mengangkat tablet. Tablet kemudian jatuh kembali. Catat jumlah putaran.','Benturan dan gesekan dapat menimbulkan abrasi. Jumlah putaran memberi konteks pada hasil.'),
    stage('dedust','Bersihkan dan timbang ulang','Keluarkan kelompok, singkirkan debu lepas sesuai metode, lalu timbang massa akhir.','Debu lepas yang ikut ditimbang dapat memengaruhi penentuan kehilangan massa.'),
    stage('result','Hitung kehilangan massa','Kehilangan (%) = 100 × (massa awal − massa akhir) / massa awal.','Hasil merujuk pada kelompok. Pembacaan massa kelompok tidak menunjukkan unit mana yang paling terabrasi.'),
  ],'Kelompok yang sama ditimbang sebelum siklus dan setelah debu lepas disingkirkan.','Contoh prosedur: debu masih berada di cawan timbang. Tinjau penghilangan debu sebelum menafsirkan hasil.','Gerak tablet menunjukkan mekanisme drum. Nilai hasil adalah perhitungan dari dua massa kelompok.'),

  capsule:lesson('capsule','Evaluasi Massa Isi Kapsul','Ikuti satu unit dari kapsul utuh hingga cangkang kosongnya ditimbang kembali.',[
    stage('identify','Kenali unit dan cangkang','Pilih satu posisi pada rak dan periksa kondisi cangkang. Pertahankan identitas unit sepanjang pemisahan.','Massa kapsul utuh dan massa cangkang harus berasal dari unit yang sama.'),
    stage('gross','Timbang kapsul utuh','Pindahkan kapsul utuh ke cawan dan catat massanya dalam mg.','Massa utuh mencakup isi serta kedua bagian cangkang.'),
    stage('separate','Pisahkan isi','Pisahkan tutup dari badan. Keluarkan isi ke penampung sambil menjaga pasangan cangkang.','Sisa isi pada cangkang dapat memengaruhi bacaan cangkang kosong.'),
    stage('shell','Timbang pasangan cangkang','Letakkan badan dan tutup kosong milik unit semula pada cawan timbang.','Dua cangkang dari unit berbeda tidak membentuk pasangan tara yang sah.'),
    stage('result','Hitung massa isi tiap unit','Massa isi = massa kapsul utuh − massa cangkang kosong pasangannya. Pertahankan urutan unit dalam kedua deret.','Hasil dalam mg menyatakan massa isi, sedangkan penentuan kadar zat aktif memerlukan metode analitik.'),
  ],'Isi terpisah dan kedua bagian cangkang kosong tetap berpasangan pada cawan.','Contoh pemisahan kurang tuntas: serbuk masih tertahan dalam badan cangkang saat penimbangan.','Uji ini memakai pasangan massa per unit. Temuan proses pengisian yang hanya diketahui secara agregat tidak ditetapkan ke kapsul tertentu.'),

  visual:lesson('visual','Pemeriksaan Visual','Amati kedua sisi setiap unit pada latar kontras, kemudian hubungkan pengamatan dengan posisi unit di baki.',[
    stage('arrange','Susun unit','Bagi tablet atau kapsul ke posisi terpisah di baki. Pertahankan urutan selama pemeriksaan.','Satu posisi merujuk pada satu unit untuk mencegah penghitungan ganda.'),
    stage('light','Atur pencahayaan','Siapkan cahaya merata dan latar kontras. Catat kondisi yang digunakan.','Pencahayaan dan kontras memengaruhi keterlihatan permukaan dan tepi.'),
    stage('turn','Amati seluruh permukaan','Putar satu unit di bawah lampu. Perhatikan muka, tepi atau sambungan cangkang sesuai bentuk sediaan.','Deskripsi pengamatan perlu menjelaskan apa yang terlihat pada unit tersebut.'),
    stage('record','Tandai temuan','Kembalikan unit ke posisinya. Masukkan deskripsi beserta penanda 1 untuk temuan atau 0 untuk tanpa temuan.','Penanda dan deskripsi dicatat dalam urutan yang sama. Satu unit dengan beberapa tanda fisik tetap dihitung sekali.'),
    stage('result','Telaah proporsi temuan','Bandingkan unit utuh dengan contoh tepi sumbing. Metode menghitung 100 × jumlah unit bertanda / jumlah unit diperiksa.','Penyebab cacat serta keputusan mutu memerlukan telaah terpisah. Angka reject agregat hulu tidak menunjuk satu unit.'),
  ],'Contoh tablet utuh memperlihatkan muka dan tepi yang dapat diamati saat diputar.','Contoh temuan adalah tepi tablet sumbing. Pada kapsul, amati kondisi cangkang dan sambungannya pada unit yang sedang diperiksa.','Bentuk di peraga adalah contoh. Hasil pemeriksaan unit berasal dari pasangan deskripsi dan penanda pada lembar observasi S09.'),
} satisfies Record<PowderPhysicalId,Lesson>;
