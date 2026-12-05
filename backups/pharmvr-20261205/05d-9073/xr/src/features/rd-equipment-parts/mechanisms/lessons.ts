export type DemoStage = readonly [part: string, title: string, explanation: string];
export type Visual = 'atr' | 'bath' | 'breaking' | 'caliper' | 'capsule' | 'capsuleMass' | 'chill' | 'climate' | 'coat' | 'compare' | 'disintegrate' | 'dissolve' | 'divide' | 'dsc' | 'flow' | 'friability' | 'handoff' | 'hplc' | 'inspect' | 'lod' | 'mould' | 'sieve' | 'spray' | 'storage' | 'tap' | 'transfer' | 'tumble' | 'uv' | 'weigh' | 'workflow' | 'wurster';
export type DemoLesson = { visual: Visual; stages: readonly [DemoStage, DemoStage, DemoStage] };

// Keys are scoped by room because the testing and formulation balances have different parts.
export const demonstrations: Readonly<Record<string, DemoLesson>> = {
  "pilot/lm": {
    visual: 'tumble',
    stages: [
      ["port","Isi wadah","Dua warna mewakili dua kelompok serbuk yang masuk lewat port pengisian."],
      ["baffle","Balikkan campuran","Wadah berputar pada garpu. Sekat membantu mengalihkan serbuk saat bahan jatuh kembali."],
      ["port","Periksa sebaran","Amati penyebaran kedua warna. Keseragaman campuran sesungguhnya diperiksa dari sampel beberapa posisi."],
    ],
  },
  "pilot/ibc": {
    visual: 'tumble',
    stages: [
      ["container","Pasang IBC","Serbuk berada di dalam kontainer yang dapat dipindah. Penjepit menahan IBC pada dudukannya."],
      ["clamp","Balikkan IBC","Putaran rangka membalik seluruh IBC. Lapisan serbuk berpindah dan bergabung kembali karena gravitasi."],
      ["out","Keluarkan campuran","Setelah putaran berhenti dan wadah berada pada posisi pelepasan, katup bawah mengarahkan bahan ke wadah penerima."],
    ],
  },
  "pilot/drum": {
    visual: 'tumble',
    stages: [
      ["container","Isi drum","Dua kelompok serbuk masuk ke dalam drum. Tutup dan penjepit menahan drum selama pembalikan."],
      ["container","Amati aliran serbuk","Drum berputar dan permukaan serbuk bergeser lalu jatuh. Perhatikan pertemuan lapisan serbuk dari sisi berbeda."],
      ["out","Periksa campuran","Sesudah drum berhenti, ambil sampel sesuai rencana. Sebaran warna adalah contoh untuk mengamati perpindahan bahan."],
    ],
  },
  "formulation/mixer": {
    visual: 'tumble',
    stages: [
      ["lids","Isi kedua lengan","Masukkan bahan melalui tutup pengisian. Kedua lengan V bertemu di bagian tengah."],
      ["vessel","Pisahkan dan gabungkan","Saat bejana V berputar, serbuk terbagi ke kedua lengan lalu bertemu kembali. Amati perubahan sebaran warna."],
      ["out","Tampung campuran","Setelah bejana berhenti, campuran dikeluarkan melalui katup. Periksa keseragaman dengan sampel yang mewakili."],
    ],
  },
  "pilot/sa": {
    visual: 'capsule',
    stages: [
      ["ring","Susun cangkang pada ring","Mekanisme orientasi menyusun cangkang pada ring. Vakum memisahkan tutup dari badan kapsul."],
      ["meter","Isi badan kapsul","Operator memindahkan ring ke posisi pengisian. Pengumpan menyalurkan serbuk ke badan kapsul yang terbuka."],
      ["close","Satukan dan keluarkan","Di stasiun penutupan, tutup dan badan dipertemukan kembali. Kapsul tertutup dikeluarkan dan diperiksa."],
    ],
  },
  "pilot/aft": {
    visual: 'capsule',
    stages: [
      ["index","Indeks cangkang","Turret mengindeks cangkang dari pengumpanan ke stasiun pemisahan. Vakum membuka cangkang."],
      ["tamp","Bentuk dosis serbuk","Tamping pins memadatkan serbuk di ruang dosis. Dosis kemudian ditransfer ke badan kapsul."],
      ["close","Tutup dan ejeksikan","Putaran terindeks membawa tutup dan badan ke stasiun penutupan, lalu kapsul keluar melalui saluran."],
    ],
  },
  "pilot/film": {
    visual: 'coat',
    stages: [
      ["drum","Gerakkan inti tablet","Drum berlubang berputar. Inti tablet terangkat dan berguling sehingga permukaan baru melewati zona semprot."],
      ["gun","Semprotkan suspensi","Nosel menyemprotkan tetes halus pada permukaan inti yang bergerak. Amati sisi tablet yang baru terbasahi."],
      ["air","Keringkan lapisan","Udara proses membantu penguapan pelarut. Paparan berulang membentuk lapisan film di permukaan inti."],
    ],
  },
  "pilot/sugar": {
    visual: 'coat',
    stages: [
      ["drum","Gulingkan inti","Pan miring membalik inti tablet sehingga permukaan yang terpapar terus berganti."],
      ["gun","Tambahkan sirup","Sirup ditambahkan dalam porsi pada bed yang bergulir. Pergerakan inti meratakan sirup pada permukaan."],
      ["air","Keringkan tiap penambahan","Udara membantu mengeringkan lapisan. Pengulangan pemberian sirup dan pengeringan membangun lapisan gula."],
    ],
  },
  "pilot/wurster": {
    visual: 'wurster',
    stages: [
      ["air","Angkat partikel","Udara dari distributor mengangkat partikel ke atas melalui pipa Wurster."],
      ["nozzle","Lapisi dari bawah","Partikel melewati zona semprot di bawah pipa. Tetes cairan pelapis membasahi permukaan partikel."],
      ["inside","Sirkulasikan kembali","Di atas pipa, partikel melambat dan turun di sisi luar. Sirkulasi serta pengeringan berulang membangun lapisan."],
    ],
  },
  "pilot/spray": {
    visual: 'spray',
    stages: [
      ["feed","Alirkan umpan cair","Ilustrasi dimulai dengan cairan contoh di jalur umpan menuju nosel."],
      ["nozzle","Bentuk dan keringkan tetes","Nosel memecah cairan menjadi tetes. Saat bertemu udara pengering, pelarut menguap dan partikel padat terbentuk."],
      ["inside","Pisahkan serbuk","Aliran membawa partikel ke siklon. Perubahan arah aliran membantu memisahkan serbuk ke penampung."],
    ],
  },
  "pilot/press": {
    visual: 'transfer',
    stages: [
      ["controls","Cocokkan identitas","Periksa identitas campuran dan wadah penerima pada contoh pemindahan premiks."],
      ["receiver","Pindahkan premiks","Bahan berpindah dari wadah sumber ke wadah penerima. Perhatikan bahwa bentuk bahan tetap berupa serbuk."],
      ["receiver","Telusuri wadah","Label tujuan menghubungkan premiks dengan sumbernya sebelum pencampuran akhir dan pencetakan tablet."],
    ],
  },
  "testing/visual": {
    visual: 'inspect',
    stages: [
      ["part0","Susun sampel","Letakkan tablet sehingga permukaan dan tepinya dapat diamati."],
      ["part1","Arahkan cahaya","Pencahayaan dan pembesaran membantu membedakan permukaan rata dari tepi yang gompal."],
      ["part2","Catat temuan","Uraikan ciri yang tampak dan lokasi cacat. Pemeriksaan lanjutan diperlukan untuk menelusuri penyebabnya."],
    ],
  },
  "testing/balance": {
    visual: 'weigh',
    stages: [
      ["part0","Tara wadah","Letakkan wadah kosong di tengah pan dan gunakan massa wadah sebagai acuan tara."],
      ["part1","Tambahkan sampel","Setelah bahan ditempatkan, pelindung angin membantu membatasi gangguan pada pembacaan."],
      ["part2","Baca massa bersih","Tunggu indikator stabil. Pembacaan setelah tara menyatakan massa bahan di dalam wadah."],
    ],
  },
  "testing/flow": {
    visual: 'flow',
    stages: [
      ["part0","Isi corong","Masukkan sampel serbuk ke corong dalam keadaan bukaan tertutup."],
      ["part1","Buka pintu aliran","Setelah pintu dibuka, serbuk mengalir melalui orifis menuju pelat. Amati aliran dan bentuk tumpukan."],
      ["part2","Amati tumpukan","Tinggi dan jari-jari tumpukan mendasari sudut diam. Uji waktu alir menggunakan catatan massa dan waktu sesuai metode."],
    ],
  },
  "testing/density": {
    visual: 'tap',
    stages: [
      ["part0","Baca volume awal","Masukkan massa serbuk yang diketahui ke silinder. Baca tinggi permukaan sebelum pengetukan."],
      ["part2","Ketuk silinder","Gerak berulang menata ulang partikel sehingga ruang kosong di antara partikel dapat berkurang."],
      ["part0","Bandingkan volume","Pada massa yang sama, volume akhir yang lebih kecil memberikan densitas ketuk lebih besar daripada densitas curah awal."],
    ],
  },
  "testing/sieve": {
    visual: 'sieve',
    stages: [
      ["part0","Susun ayakan","Tempatkan bukaan terbesar di atas, bukaan lebih kecil di bawah, dan pan sebagai penampung."],
      ["part2","Getarkan sampel","Partikel berulang kali bertemu mesh. Partikel yang lolos bergerak ke lapisan berikutnya."],
      ["part0","Bandingkan fraksi","Timbang bahan yang tertahan pada setiap ayakan dan di pan. Periksa perolehan kembali terhadap massa sampel awal."],
    ],
  },
  "testing/lod": {
    visual: 'lod',
    stages: [
      ["part0","Timbang sampel awal","Sebarkan sampel pada pan agar permukaan terkena pemanasan secara merata."],
      ["part1","Panaskan sampel","Modul pemanas memberikan energi. Saat komponen volatil keluar, unit timbang mengikuti perubahan massa."],
      ["part2","Bandingkan massa","Susut pengeringan dihitung dari selisih massa terhadap massa awal menurut metode. Komponen volatil selain air juga dapat berkontribusi."],
    ],
  },
  "testing/dimensions": {
    visual: 'caliper',
    stages: [
      ["part0","Posisikan tablet","Letakkan tablet dengan arah yang sesuai untuk pengukuran diameter atau tebal."],
      ["part2","Dekatkan rahang","Geser rahang sampai kedua sisi menyentuh sampel dengan tekanan ringan."],
      ["part1","Baca jarak","Jarak antarrahang menyatakan dimensi pada arah pengukuran. Ulangi dengan orientasi yang sesuai untuk dimensi lainnya."],
    ],
  },
  "testing/breaking": {
    visual: 'breaking',
    stages: [
      ["part0","Posisikan tablet","Letakkan tablet pada orientasi yang ditentukan terhadap penahan tetap."],
      ["part2","Naikkan gaya","Rahang bergerak menekan tablet. Amati kenaikan beban dan saat tablet mulai patah."],
      ["part0","Kenali gaya pecah","Besaran yang dicatat adalah gaya pada saat tablet pecah. Bentuk dan orientasi tablet memengaruhi perbandingan antarhasil."],
    ],
  },
  "testing/friability": {
    visual: 'friability',
    stages: [
      ["part0","Timbang sampel awal","Hilangkan debu lepas sesuai metode lalu timbang kelompok tablet sebelum masuk drum."],
      ["part2","Angkat dan jatuhkan","Sekat mengangkat tablet saat drum berputar. Tablet jatuh dan bergesekan dengan tablet lain serta dinding."],
      ["part0","Timbang kembali","Setelah pengujian, bersihkan debu lepas dan timbang ulang. Kehilangan massa relatif menggambarkan kerapuhan sampel."],
    ],
  },
  "testing/capsule": {
    visual: 'capsuleMass',
    stages: [
      ["part0","Kenali unit sampel","Pilih satu kapsul dan pertahankan identitasnya pada kedua penimbangan."],
      ["part1","Pisahkan isi","Timbang kapsul berisi, lalu keluarkan isinya dan siapkan cangkang kosong sesuai metode."],
      ["part2","Bandingkan massa","Selisih massa kapsul berisi dan cangkang kosong memberi massa isi untuk unit tersebut."],
    ],
  },
  "testing/disintegration": {
    visual: 'disintegrate',
    stages: [
      ["part0","Tempatkan unit uji","Masukkan unit sediaan ke tabung rak. Bagian bawah tabung memiliki kasa penahan."],
      ["part2","Gerakkan rak","Rak bergerak naik turun dalam medium. Cairan membasahi tablet dan tablet terurai menjadi fragmen."],
      ["part0","Amati sisa unit","Periksa sisa unit pada kasa sesuai kriteria metode. Waktu hancur menggambarkan pecahnya bentuk sediaan."],
    ],
  },
  "testing/dissolution": {
    visual: 'dissolve',
    stages: [
      ["part0","Tempatkan sediaan","Masukkan tablet ke medium dalam bejana dengan kondisi metode yang dipilih."],
      ["part1","Aduk medium","Pengaduk menggerakkan medium. Zat dari sediaan larut dan tersebar dalam medium."],
      ["part2","Ambil sampel","Ambil alikuot pada waktu dan posisi yang ditentukan. Analisis alikuot diperlukan untuk memperoleh jumlah zat yang terlarut."],
    ],
  },
  "testing/hplc": {
    visual: 'hplc',
    stages: [
      ["part0","Alirkan fase gerak","Pompa membawa fase gerak melalui sistem. Injeksi memasukkan sejumlah kecil larutan sampel ke aliran."],
      ["part1","Pisahkan di kolom","Dua komponen contoh berinteraksi berbeda dengan fase diam sehingga bergerak melalui kolom dengan kecepatan berbeda."],
      ["part2","Baca sinyal detektor","Komponen yang keluar menghasilkan puncak pada waktu berbeda. Penetapan kadar memerlukan standar, metode dan integrasi yang sesuai."],
    ],
  },
  "testing/uv": {
    visual: 'uv',
    stages: [
      ["part0","Pilih panjang gelombang","Monokromator memilih pita panjang gelombang. Blanko memberikan acuan intensitas cahaya."],
      ["part1","Lewatkan cahaya","Kuvet sampel berada pada lintasan cahaya. Analit yang menyerap pada panjang gelombang itu mengurangi intensitas yang diteruskan."],
      ["part2","Bandingkan intensitas","Detektor menangkap cahaya yang diteruskan untuk memperoleh absorbansi relatif terhadap blanko. Kadar memerlukan kalibrasi yang sesuai."],
    ],
  },
  "testing/intake": {
    visual: 'workflow',
    stages: [
      ["display","Terima sampel","Cocokkan label wadah dengan permintaan uji. Identitas menghubungkan sampel dengan asalnya."],
      ["display","Hubungkan permintaan","Pasangkan identitas sampel dengan pengujian yang diminta agar hasil dapat ditelusuri."],
      ["display","Teruskan ke pengujian","Contoh permintaan berpindah ke antrean pengujian bersama identitas sampelnya."],
    ],
  },
  "testing/lims": {
    visual: 'workflow',
    stages: [
      ["display","Temukan hasil","Pilih catatan contoh berdasarkan identitas sampel dan pengujiannya."],
      ["display","Telaah bukti","Bandingkan hasil dengan metode, satuan dan sumber catatan sebelum menafsirkan angka."],
      ["display","Telusuri asalnya","Ikuti hubungan hasil, pengujian dan sampel untuk melihat asal data yang ditelaah."],
    ],
  },
  "pre/dsc": {
    visual: 'dsc',
    stages: [
      ["pans","Pasangkan dua pan","Pan berisi sampel dan pan referensi ditempatkan pada posisi masing-masing."],
      ["cell","Ikuti program suhu","Sel pengukuran mengikuti program suhu yang sama untuk sampel dan referensi."],
      ["cell","Amati perbedaan aliran panas","Peristiwa termal pada sampel menimbulkan penyimpangan dari garis dasar. Identifikasi peristiwa memerlukan konteks bahan dan metode."],
    ],
  },
  "pre/ftir": {
    visual: 'atr',
    stages: [
      ["crystal","Kenali jalur cahaya","Sinar inframerah mengalami pemantulan internal di dalam kristal ATR."],
      ["arm","Buat kontak sampel","Lengan membantu sampel padat menyentuh kristal. Medan di dekat permukaan berinteraksi dengan sampel."],
      ["plate","Bandingkan pita serapan","Penyerapan pada bilangan gelombang tertentu membentuk pola spektrum yang dapat dibandingkan dengan referensi."],
    ],
  },
  "formulation/balance": {
    visual: 'weigh',
    stages: [
      ["pan","Tara wadah","Letakkan wadah kosong pada piring timbang dan tetapkan tara."],
      ["shield","Tambahkan bahan","Tambahkan bahan ke wadah dan tutup pelindung untuk mengurangi pengaruh aliran udara."],
      ["display","Baca massa neto","Setelah bacaan stabil, massa yang tampil mewakili bahan di dalam wadah yang telah ditara."],
    ],
  },
  "pilot/precision": {
    visual: 'weigh',
    stages: [
      ["pan","Tempatkan wadah","Pusatkan wadah kosong pada piringan neraca preparasi dan lakukan tara."],
      ["pan","Masukkan bahan","Bahan yang ditambahkan membebani piringan. Jaga agar wadah tidak menyentuh sekitarnya."],
      ["display","Amati pembacaan","Tunggu indikasi stabil sebelum menggunakan massa neto untuk penyiapan bahan."],
    ],
  },
  "formulation/bath": {
    visual: 'bath',
    stages: [
      ["heater","Salurkan panas","Pelat pemanas menyalurkan panas melalui dasar wadah menuju basis."],
      ["stirrer","Sebarkan panas dan bahan","Pengaduk menggerakkan basis cair sehingga panas dan bahan tersebar di dalam wadah."],
      ["transfer","Pindahkan basis cair","Wadah transfer membawa basis yang masih dapat dituang ke cetakan."],
    ],
  },
  "formulation/mould": {
    visual: 'mould',
    stages: [
      ["clamps","Rapatkan cetakan","Pengikat menyatukan dua belahan cetakan sehingga rongga torpedo terbentuk."],
      ["deck","Isi rongga","Basis yang dapat dituang mengisi rongga dari permukaan pengisian."],
      ["cavities","Lepaskan setelah memadat","Saat basis cukup padat, belahan dibuka dan unit suppositoria mempertahankan profil torpedo."],
    ],
  },
  "formulation/ovula": {
    visual: 'mould',
    stages: [
      ["clamps","Pasangkan belahan","Dua belahan yang sejajar membentuk rongga ovoid."],
      ["deck","Tuangkan basis","Basis cair mengalir ke rongga hingga membentuk profil ovula."],
      ["cavities","Amati bentuk padat","Setelah basis memadat, belahan dilepas. Kontur setiap unit mengikuti dinding rongganya."],
    ],
  },
  "formulation/chiller": {
    visual: 'chill',
    stages: [
      ["shelves","Tempatkan cetakan","Rak menopang cetakan dan menyediakan ruang di sekelilingnya untuk perpindahan panas."],
      ["door","Amati pelepasan panas","Saat pintu tertutup, panas berpindah dari basis yang lebih hangat ke lingkungan yang lebih dingin."],
      ["display","Bedakan suhu dan kondisi basis","Tampilan menunjukkan kondisi ruang pendingin. Kepadatan basis perlu diperiksa tersendiri."],
    ],
  },
  "stability/chamber": {
    visual: 'climate',
    stages: [
      ["shelves","Susun sampel","Tempatkan sampel berlabel di rak agar kondisi penyimpanan dan lokasi dapat ditelusuri."],
      ["door","Kondisikan ruang","Setelah pintu tertutup, sistem mengatur lingkungan di sekeliling sampel sesuai kondisi studi."],
      ["display","Pantau kondisi","Bandingkan kondisi ruang yang tercatat dengan rencana studi. Stabilitas produk dinilai dari pengujian sampel pada titik waktu."],
    ],
  },
  "stability/monitor": {
    visual: 'workflow',
    stages: [
      ["display","Pilih periode","Tentukan periode dan ruang penyimpanan yang ingin ditelaah."],
      ["display","Amati tren kondisi","Lihat perubahan kondisi sepanjang waktu dan tandai penyimpangan yang perlu ditelaah."],
      ["notebook","Tautkan catatan studi","Hubungkan periode pemantauan dengan catatan studi untuk menelusuri dampaknya pada sampel."],
    ],
  },
  "stability/retain": {
    visual: 'storage',
    stages: [
      ["labels","Cocokkan identitas","Baca label contoh sampel dan lokasi penyimpanannya."],
      ["drawers","Tempatkan di kompartemen","Simpan sampel pada kompartemen yang sesuai agar letaknya dapat ditemukan kembali."],
      ["labels","Telusuri kembali","Gunakan identitas dan lokasi untuk menemukan sampel yang sama."],
    ],
  },
  "stability/pull": {
    visual: 'handoff',
    stages: [
      ["record","Tentukan titik waktu","Periksa jadwal dan identitas sampel untuk penarikan pada titik waktu studi."],
      ["vials","Pilih vial yang sesuai","Pilih vial berdasarkan label, kondisi penyimpanan dan titik waktunya."],
      ["record","Hubungkan dengan pengujian","Catatan penarikan menyertai sampel yang akan diuji agar riwayatnya tetap terhubung."],
    ],
  },
  "review/sender": {
    visual: 'workflow',
    stages: [
      ["dossier","Susun berkas pengirim","Kumpulkan metode, spesifikasi dan riwayat yang diperlukan oleh unit penerima."],
      ["display","Cocokkan versi","Telaah identitas, versi dokumen dan kelengkapan bukti."],
      ["dossier","Serahkan paket","Paket contoh yang sudah diperiksa berpindah ke unit penerima dengan identitas yang sama."],
    ],
  },
  "review/receiver": {
    visual: 'handoff',
    stages: [
      ["samples","Periksa yang diterima","Cocokkan identitas sampel referensi dengan daftar dalam paket transfer."],
      ["display","Telaah kebutuhan","Telusuri metode dan prasyarat yang diperlukan unit penerima."],
      ["display","Kembalikan temuan","Catat pertanyaan atau perbedaan untuk ditindaklanjuti bersama unit pengirim."],
    ],
  },
  "receiving/receiving": {
    visual: 'handoff',
    stages: [
      ["incoming","Terima wadah","Wadah berlabel ditempatkan pada baki penerimaan."],
      ["incoming","Periksa kecocokan","Bandingkan identitas pada wadah dengan identitas pada daftar penerimaan."],
      ["checked","Pisahkan yang cocok","Wadah yang cocok dipindahkan ke baki terverifikasi. Status ini menyatakan pemeriksaan identitas pada tahap penerimaan."],
    ],
  },
  "pre/identity": {
    visual: 'handoff',
    stages: [
      ["samples","Baca label vial","Periksa identitas sampel dan pembanding pada vial masing-masing."],
      ["record","Cocokkan dengan catatan","Pasangkan label dengan sumber dan catatan penerimaan agar vial tidak tertukar."],
      ["samples","Pertahankan pasangan","Gunakan identitas sampel dan pembanding saat menyiapkan pemeriksaan berikutnya."],
    ],
  },
  "pre/compatibility": {
    visual: 'compare',
    stages: [
      ["sets","Siapkan pembanding","Kenali bahan tunggal dan bahan pendamping sebagai acuan."],
      ["sets","Sejajarkan dengan campuran","Bandingkan campuran dengan masing-masing pembanding pada kondisi yang sesuai."],
      ["sets","Tandai perbedaan","Perubahan menjadi alasan untuk pemeriksaan lanjutan. Satu perbedaan saja belum menetapkan inkompatibilitas."],
    ],
  },
  "formulation/dose": {
    visual: 'divide',
    stages: [
      ["mortar","Siapkan campuran","Mortir dan alu membantu menghaluskan serta mencampur serbuk sebelum pembagian."],
      ["portions","Bagi menjadi porsi","Sebarkan campuran ke kertas pembagi sesuai rancangan dosis."],
      ["portions","Periksa tiap porsi","Periksa pembagian sebelum pengemasan. Kemiripan ukuran visual tidak menetapkan keseragaman kandungan."],
    ],
  },
  "design/brief": {
    visual: 'workflow',
    stages: [
      ["display","Tentukan tujuan","Mulai dari kebutuhan sediaan dan karakteristik mutu yang ingin dicapai."],
      ["display","Hubungkan dengan rancangan","Pilih rancangan formula contoh dan kaitkan dengan tujuan pengembangan."],
      ["display","Kenali versi","Hubungkan rancangan dengan versi dan catatan percobaan agar perubahan dapat ditelusuri."],
    ],
  },
  "design/risk": {
    visual: 'workflow',
    stages: [
      ["display","Kenali sumber risiko","Pilih contoh atribut bahan atau kondisi proses yang dapat memengaruhi mutu."],
      ["display","Hubungkan dengan dampak","Hubungkan penyebab, dampak terhadap atribut mutu dan bukti yang tersedia."],
      ["display","Rancang pengendalian","Tentukan pengamatan atau tindakan yang relevan untuk menelaah risiko tersebut."],
    ],
  },
  "design/doe": {
    visual: 'workflow',
    stages: [
      ["display","Pilih faktor dan respons","Tentukan faktor yang akan divariasikan dan respons yang akan diamati."],
      ["display","Susun kombinasi","Bandingkan kombinasi tingkat faktor pada rancangan percobaan."],
      ["display","Bandingkan respons","Amati pola respons antarkombinasi untuk menyusun pertanyaan tentang pengaruh faktor dan interaksinya."],
    ],
  },
  "review/review": {
    visual: 'workflow',
    stages: [
      ["display","Kumpulkan bukti","Satukan rancangan, alasan pemilihan dan hasil contoh yang akan ditelaah."],
      ["display","Cocokkan dengan tujuan","Bandingkan bukti dengan tujuan pengembangan dan identifikasi informasi yang belum cukup."],
      ["display","Rumuskan tindak lanjut","Hubungkan kesimpulan dengan bukti serta tindakan yang masih diperlukan."],
    ],
  },
};
export function isWorkflow(visual: Visual) {
  return visual === 'workflow' || visual === 'handoff' || visual === 'storage' || visual === 'compare' || visual === 'transfer' || visual === 'divide';
}
