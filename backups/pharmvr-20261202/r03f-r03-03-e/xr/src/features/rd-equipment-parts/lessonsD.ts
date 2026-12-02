import type {PartLesson} from './types';

const visual = "https://digicollections.net/phint/pdf/b/6.2.1.8.Tablets.pdf#page=2";
const balance = "https://www.mt.com/dam/P5/labtec/02_Analytical_Balances/10_Excellence_Line/RM_XPR_Analytical_and_Comparators_EN.pdf";
const flow = "https://www.copleyscientific.com/pharmaceutical-testing/powder-testing/powder-testing-workstation-ptw/";
const density = "https://www.copleyscientific.com/pharmaceutical-testing/powder-testing/tapped-density-jvi-series/";
const sieve = "https://www.retsch.com/products/sieving/sieve-shakers/as-200-control/";
const lod = "https://www.mt.com/dam/P5/labtec/05_Moisture_Analyzer/00_Family/05_Documents/08_Other/User-Manual/UM-HE73/UM-HE73-en.pdf";
const dimensions = "https://www.mitutoyo.com/benchmark/products/digimatic-caliper.html";
const breaking = "https://www.sotax.com/in/physicaltesting/tablet_hardness_tester/manual_tablet_hardness_tester";
const friability = "https://www.erweka.com/products/physical-testers/friability-tester/tar-ii/";
const capsule = "https://digicollections.net/phint/pdf/b/7.5.3.5.2-Uniformity-of-mass-for-single-dose-preparations.pdf#page=1";
const disintegration = "https://www.copleyscientific.com/pharmaceutical-testing/tablet-disintegration-testing/dtgi-series/";
const dissolution = "https://www.erweka.com/products/dissolution-testers/usp-1-2-5-6-single-devices/dt-950/";
const hplc = "https://www.agilent.com/cs/library/usermanuals/public/G1311-90300_QuaternarySystem_ebook.pdf";
const uv = "https://documents.thermofisher.com/TFS-Assets/MSD/Flyers/vis-uvvis-spectroscopy-solutions-industrial-labs-FL52993.pdf#page=2";
const intake = "https://www.labware.com/industries/biopharma";
const lims = "https://www.labware.com/industries/biopharma";

export const lessonsD: Record<string, PartLesson[]> = {
  "visual": [
    {
      id: "part0", name: "Sample Tray", alias: "Baki sampel",
      where: "Baki dengan beberapa posisi berada di bawah lampu.",
      use: "Memisahkan unit agar identitasnya tetap dapat diikuti selama pemeriksaan.",
      link: "Temuan seperti tepi terkelupas atau bercak dapat dicatat untuk unit yang tepat.",
      source: visual,
    },
    {
      id: "part1", name: "Inspection Light", alias: "Lampu inspeksi",
      where: "Lampu diarahkan dari atas ke permukaan baki.",
      use: "Memberi pencahayaan yang membantu pengamatan warna, permukaan dan tepi.",
      link: "Pencahayaan yang konsisten memudahkan perbandingan penampakan antarunit.",
      source: visual,
    },
    {
      id: "part2", name: "Magnifier", alias: "Kaca pembesar",
      where: "Lensa bulat ditopang dudukan di samping baki.",
      use: "Memperbesar bagian kecil pada permukaan sampel.",
      link: "Pengamatan melalui lensa membantu mendeskripsikan letak dan bentuk cacat yang tampak.",
      source: visual,
    },
  ],
  "balance": [
    {
      id: "part0", name: "Weighing Pan", alias: "Piring timbang",
      where: "Piring berada di tengah ruang timbang.",
      use: "Menopang wadah dan sampel agar massanya dapat diukur.",
      link: "Setelah massa wadah ditara, hasil menunjukkan massa sampel yang ditambahkan.",
      source: balance,
    },
    {
      id: "part1", name: "Draft Shield", alias: "Pelindung angin",
      where: "Dinding bening mengelilingi piring timbang.",
      use: "Mengurangi pengaruh aliran udara pada pembacaan massa.",
      link: "Menutup pelindung membantu memperoleh pembacaan stabil sebelum massa dicatat.",
      source: balance,
    },
    {
      id: "part2", name: "Weighing Terminal", alias: "Terminal penimbangan",
      where: "Layar dan tombol berada pada bagian depan alat.",
      use: "Menampilkan hasil timbang dan menyediakan akses ke fungsi tara.",
      link: "Massa beserta satuan dicatat untuk unit yang tepat sehingga hasil antarunit dapat dibandingkan.",
      source: balance,
    },
  ],
  "flow": [
    {
      id: "part0", name: "Flow Funnel", alias: "Corong uji alir",
      where: "Corong terpasang pada penyangga di atas piring penampung.",
      use: "Menahan sampel serbuk di atas lubang keluaran.",
      link: "Bentuk corong dan ukuran bukaan memengaruhi hasil uji. Keduanya perlu dipertahankan saat membandingkan sampel.",
      source: flow,
    },
    {
      id: "part1", name: "Orifice Gate", alias: "Pintu bukaan corong",
      where: "Pintu berada pada leher bawah corong.",
      use: "Membuka jalur sehingga serbuk mulai mengalir melalui lubang.",
      link: "Awal aliran menjadi acuan waktu untuk menilai laju alir pada kondisi yang ditetapkan.",
      source: flow,
    },
    {
      id: "part2", name: "Collection Plate and Gauge", alias: "Piring penampung dan pengukur tinggi",
      where: "Piring datar terletak di bawah corong, di samping batang ukur.",
      use: "Menampung tumpukan serbuk dan memungkinkan tinggi kerucut diukur.",
      link: "Tinggi dan jari-jari alas digunakan untuk memperkirakan sudut diam.",
      source: flow,
    },
  ],
  "density": [
    {
      id: "part0", name: "Graduated Cylinder", alias: "Gelas ukur",
      where: "Silinder bertanda skala berdiri di atas unit pengetuk.",
      use: "Menunjukkan volume serbuk sebelum dan sesudah pengetukan.",
      link: "Massa sampel dibagi volume yang sesuai untuk mendapatkan densitas curah atau densitas ketuk.",
      source: density,
    },
    {
      id: "part1", name: "Cylinder Holder", alias: "Dudukan silinder",
      where: "Dudukan melingkar menjepit bagian bawah silinder.",
      use: "Menahan silinder pada posisi tegak selama pengetukan.",
      link: "Posisi yang tetap membantu gerak pengetuk diteruskan ke sampel secara konsisten.",
      source: density,
    },
    {
      id: "part2", name: "Tapping Drive", alias: "Penggerak pengetuk",
      where: "Mekanisme berada dalam alas di bawah silinder.",
      use: "Mengangkat dan menjatuhkan silinder berulang kali sesuai metode.",
      link: "Pengetukan membuat partikel menata ulang susunannya sehingga perubahan volume dapat dibandingkan.",
      source: density,
    },
  ],
  "sieve": [
    {
      id: "part0", name: "Sieve Stack", alias: "Tumpukan ayakan",
      where: "Ayakan bertingkat berada di atas penggetar.",
      use: "Memisahkan partikel menurut bukaan pada tiap tingkat.",
      link: "Menimbang fraksi tertahan dan fraksi pada penampung menghasilkan distribusi ukuran berbasis massa.",
      source: sieve,
    },
    {
      id: "part1", name: "Clamping Assembly", alias: "Penjepit dan tutup ayakan",
      where: "Palang melintang di atas tutup, di antara dua batang vertikal.",
      use: "Mengunci tumpukan selama pengayakan.",
      link: "Sambungan rapat mengurangi keluarnya bahan di sela ayakan dan membantu pemulihan massa sampel.",
      source: sieve,
    },
    {
      id: "part2", name: "Vibratory Drive", alias: "Unit penggetar",
      where: "Unit berada tepat di bawah tumpukan ayakan.",
      use: "Menggerakkan partikel agar bertemu dengan bukaan ayakan.",
      link: "Waktu dan intensitas pengayakan memengaruhi fraksi yang lolos.",
      source: sieve,
    },
  ],
  "lod": [
    {
      id: "part0", name: "Sample Pan", alias: "Piring sampel",
      where: "Piring dangkal berada di tengah ruang pemanas.",
      use: "Menopang sampel yang disebarkan untuk pengeringan.",
      link: "Lapisan yang terlalu tebal dapat memperlambat penguapan dan mengubah hasil susut pengeringan.",
      source: lod,
    },
    {
      id: "part1", name: "Halogen Heating Module", alias: "Modul pemanas halogen",
      where: "Pemanas berada pada kap di atas piring sampel.",
      use: "Memanaskan sampel sehingga komponen mudah menguap meninggalkan bahan.",
      link: "Suhu dan lama pemanasan memengaruhi kehilangan massa. Selain air, zat volatil lain juga dapat ikut hilang.",
      source: lod,
    },
    {
      id: "part2", name: "Weighing Unit", alias: "Unit timbang",
      where: "Unit berada di bawah piring dan terhubung ke layar depan.",
      use: "Mengikuti perubahan massa selama sampel dipanaskan.",
      link: "Selisih massa awal dan akhir menjadi dasar perhitungan susut pengeringan.",
      source: lod,
    },
  ],
  "dimensions": [
    {
      id: "part0", name: "Fixed Jaw", alias: "Rahang tetap",
      where: "Rahang menyatu dengan batang berskala di satu sisi alat.",
      use: "Menyediakan bidang acuan untuk pengukuran dimensi luar.",
      link: "Bersama rahang geser, bidang ini menentukan jarak yang dibaca pada tablet.",
      source: dimensions,
    },
    {
      id: "part1", name: "Sample Support", alias: "Landasan tablet",
      where: "Landasan berada di antara kedua rahang.",
      use: "Menyangga tablet pada orientasi pengukuran yang dipilih.",
      link: "Tablet harus diletakkan pada sumbu yang sama agar hasil tebal atau diameter dapat dibandingkan.",
      source: dimensions,
    },
    {
      id: "part2", name: "Sliding Jaw", alias: "Rahang geser",
      where: "Rahang terpasang pada bagian yang bergeser sepanjang batang.",
      use: "Mendekat ke permukaan tablet dan menampilkan jarak terhadap rahang tetap.",
      link: "Tekanan yang berlebihan dapat merusak tablet dan memengaruhi pembacaan.",
      source: dimensions,
    },
  ],
  "breaking": [
    {
      id: "part0", name: "Test Platform and Anvil", alias: "Landasan dan rahang tetap",
      where: "Landasan datar dan penahan tetap berada di depan rahang bergerak.",
      use: "Menempatkan tablet pada lintasan gaya.",
      link: "Orientasi tablet terhadap rahang memengaruhi gaya pecah dan perlu dicatat.",
      source: breaking,
    },
    {
      id: "part1", name: "Safety Cover", alias: "Pelindung uji",
      where: "Panel bening mengelilingi area di atas landasan.",
      use: "Membatasi akses ke rahang dan area pecahnya tablet.",
      link: "Operator dapat mengamati posisi sampel dari luar pelindung.",
      source: breaking,
    },
    {
      id: "part2", name: "Loading Jaw", alias: "Rahang penekan",
      where: "Rahang bergerak menghadap penahan tetap pada landasan.",
      use: "Menambah gaya pada tablet sampai tablet pecah.",
      link: "Gaya pecah dicatat per unit dalam newton dan dibandingkan bersama bentuk serta orientasi tablet.",
      source: breaking,
    },
  ],
  "friability": [
    {
      id: "part0", name: "Friability Drum", alias: "Drum uji kerapuhan",
      where: "Drum bening terpasang pada poros mendatar.",
      use: "Menampung kelompok tablet yang telah ditimbang selama pengujian.",
      link: "Setelah pengujian dan pembersihan debu sesuai metode, massa kelompok ditimbang kembali.",
      source: friability,
    },
    {
      id: "part1", name: "Drum Lock", alias: "Pengunci drum",
      where: "Pengunci berada di tengah penutup pada sumbu drum.",
      use: "Menahan susunan drum dan penutup saat berputar.",
      link: "Penutup yang terpasang baik menjaga unit uji tetap berada di dalam selama siklus.",
      source: friability,
    },
    {
      id: "part2", name: "Lifting Baffle", alias: "Sirip pengangkat",
      where: "Sirip berada pada dinding dalam drum.",
      use: "Mengangkat lalu menjatuhkan tablet berulang kali saat drum berputar.",
      link: "Benturan dan gesekan dapat mengikis tablet. Kehilangan massa menunjukkan kecenderungan kerapuhan.",
      source: friability,
    },
  ],
  "capsule": [
    {
      id: "part0", name: "Sample Rack", alias: "Rak kapsul",
      where: "Rak berlubang berada di satu sisi meja evaluasi.",
      use: "Memisahkan kapsul menurut posisi atau nomor unit.",
      link: "Massa kapsul utuh dan massa cangkang kosong perlu berasal dari unit yang sama.",
      source: capsule,
    },
    {
      id: "part1", name: "Capsule Holder", alias: "Dudukan pemisah kapsul",
      where: "Dudukan berada di samping rak unit.",
      use: "Menopang kapsul ketika tutup dan badan dipisahkan.",
      link: "Pemisahan yang terkendali membantu mencegah tertukarnya bagian dari kapsul berbeda.",
      source: capsule,
    },
    {
      id: "part2", name: "Tare Dish", alias: "Cawan tara",
      where: "Cawan dangkal berada di sebelah dudukan kapsul.",
      use: "Menampung bagian unit yang akan ditimbang secara terpisah.",
      link: "Massa isi diperoleh dari selisih massa kapsul utuh dan cangkang kosong pada unit yang sama.",
      source: capsule,
    },
  ],
  "disintegration": [
    {
      id: "part0", name: "Basket-Rack Assembly", alias: "Keranjang tabung uji",
      where: "Sekumpulan tabung tegak tergantung pada lengan penggerak.",
      use: "Menahan unit di dalam tabung selama keranjang bergerak melewati media.",
      link: "Sisa unit pada tiap tabung diamati untuk menentukan endpoint uji sesuai metode.",
      source: disintegration,
    },
    {
      id: "part1", name: "Immersion Vessel", alias: "Bejana media",
      where: "Bejana terletak di bawah keranjang dan menampung media uji.",
      use: "Memungkinkan unit berkontak dengan media pada kondisi yang ditetapkan.",
      link: "Jenis media dan suhunya memengaruhi waktu hancur, sehingga kondisi uji perlu dicatat.",
      source: disintegration,
    },
    {
      id: "part2", name: "Reciprocating Drive", alias: "Penggerak naik-turun",
      where: "Lengan penggerak berada di atas keranjang.",
      use: "Menggerakkan keranjang berulang kali secara vertikal.",
      link: "Gerak yang konsisten menjaga perbandingan waktu hancur antarunit.",
      source: disintegration,
    },
  ],
  "dissolution": [
    {
      id: "part0", name: "Vessels and Water Bath", alias: "Bejana dan penangas air",
      where: "Deretan bejana berada dalam penangas di bawah kepala penggerak.",
      use: "Menampung media disolusi dan menjaga suhu melalui penangas.",
      link: "Volume dan suhu media memengaruhi profil pelepasan zat dari sediaan.",
      source: dissolution,
    },
    {
      id: "part1", name: "Spindle and Agitator", alias: "Poros dan pengaduk",
      where: "Poros turun dari kepala penggerak ke setiap bejana.",
      use: "Memutar dayung atau keranjang sesuai konfigurasi metode.",
      link: "Posisi dan kecepatan alat pengaduk menentukan pola aliran di sekitar sediaan.",
      source: dissolution,
    },
    {
      id: "part2", name: "Sampling Cannula", alias: "Kanula pengambilan sampel",
      where: "Pipa kecil masuk ke media di sisi poros.",
      use: "Mengambil alikuot dari lokasi dan waktu yang ditetapkan.",
      link: "Identitas bejana dan waktu harus mengikuti alikuot sampai analisis konsentrasi.",
      source: dissolution,
    },
  ],
  "hplc": [
    {
      id: "part0", name: "Solvent Reservoirs and Pump", alias: "Botol fase gerak dan pompa",
      where: "Botol pelarut berada di atas susunan modul dan terhubung ke pompa.",
      use: "Pompa menyalurkan fase gerak ke jalur injeksi dan kolom.",
      link: "Komposisi serta laju alir fase gerak memengaruhi waktu retensi dan pemisahan.",
      source: hplc,
    },
    {
      id: "part1", name: "Autosampler and Column", alias: "Penyuntik otomatis dan kolom",
      where: "Vial berada pada modul pengambil sampel dan kolom berada di kompartemen samping.",
      use: "Autosampler memasukkan sejumlah larutan. Kolom memisahkan komponen berdasarkan interaksinya dengan fase diam dan fase gerak.",
      link: "Identitas vial, volume injeksi, dan kondisi kolom diperlukan untuk membandingkan puncak kromatogram.",
      source: hplc,
    },
    {
      id: "part2", name: "Detector and Waste Line", alias: "Detektor dan saluran limbah",
      where: "Modul detektor terhubung ke keluaran kolom dan wadah limbah.",
      use: "Merekam respons komponen yang keluar dari kolom, lalu menyalurkan eluen ke wadah limbah.",
      link: "Luas puncak dapat dibandingkan dengan standar dalam metode yang sesuai untuk menilai kadar.",
      source: hplc,
    },
  ],
  "uv": [
    {
      id: "part0", name: "Light Source and Monochromator", alias: "Sumber cahaya dan pemilih panjang gelombang",
      where: "Komponen optik berada dalam rumah alat sebelum kompartemen sampel.",
      use: "Menghasilkan cahaya dan memilih pita panjang gelombang untuk pengukuran.",
      link: "Panjang gelombang yang sama harus digunakan saat membandingkan blanko, standar dan sampel.",
      source: uv,
    },
    {
      id: "part1", name: "Cuvette Holder", alias: "Dudukan kuvet",
      where: "Dudukan berada di ruang sampel pada lintasan cahaya.",
      use: "Memposisikan kuvet berisi larutan pada jalur yang tetap.",
      link: "Kuvet yang kotor, bergelembung, atau berbeda panjang lintasan dapat mengubah absorbansi.",
      source: uv,
    },
    {
      id: "part2", name: "Photodetector", alias: "Detektor cahaya",
      where: "Detektor berada setelah kuvet pada jalur optik.",
      use: "Mengukur cahaya yang diteruskan oleh larutan.",
      link: "Instrumen membandingkan respons dengan acuan untuk menghitung absorbansi yang dapat dikaitkan dengan konsentrasi.",
      source: uv,
    },
  ],
  "intake": [
    {
      id: "display", name: "Sample Registration Terminal", alias: "Terminal registrasi sampel",
      where: "Layar berada di meja penerimaan Ruang 05.",
      use: "Menyediakan tempat mencocokkan identitas sampel dengan permintaan pengujian.",
      link: "Nomor sampel yang tepat menjaga hasil uji tetap terhubung dengan lot asal.",
      source: intake,
    },
  ],
  "lims": [
    {
      id: "display", name: "LIMS Review Terminal", alias: "Terminal telaah data laboratorium",
      where: "Layar berada di area telaah Ruang 05.",
      use: "Menampilkan catatan pengujian untuk peninjauan hasil dan identitas sampel.",
      link: "Penelaah mencocokkan hasil, metode, sampel, dan lot sebelum menggunakan data untuk keputusan pengembangan.",
      source: lims,
    },
  ],
};
