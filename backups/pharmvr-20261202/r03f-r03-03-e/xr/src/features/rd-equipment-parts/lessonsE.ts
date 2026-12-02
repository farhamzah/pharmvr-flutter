import type {PartLesson} from './types';

const dsc = "https://www.mt.com/ca/en/home/products/Laboratory_Analytics_Browse/TA_Family_Browse/DSC.html";
const ftir = "https://www.bruker.com/content/bruker/int/en/products-and-solutions/infrared-and-raman/ft-ir-routine-spectrometer/alpha-ii-compact-ft-ir-spectrometer.html";
const balance = "https://www.mt.com/us/en/home/phased_out_products/Laboratory_Weighing_Solutions/analytical-balances/XPR205D5-30469150.html";
const bath = "https://www.ika.com/ika/datasheet/download?filename=DataSheet_RCT_basic.pdf&iCountry=408&iLang=1&iProduct=25005927";
const mould = "https://www.labpharmachine.com/Suppository-mold/10-cavities-aluminum-alloy-torpedo-suppository-mold718";
const ovula = "https://www.galeno.it/ecomm/contenitori/2355-stampo-x-10-ovuli-3g-a-striscia.html";
const chiller = "https://www.liebherr.com/en-gb/fridges-freezers/countertop-refrigerators-7777916";
const chamber = "https://www.binder-world.com/int-en/products/climate-chambers/constant-climate-chambers/product/kbf-260";
const monitor = "https://database.ich.org/sites/default/files/Q1A%28R2%29%20Guideline.pdf";
const retain = "https://cdn.who.int/media/docs/default-source/medicines/norms-and-standards/guidelines/inspections/trs986annex2.pdf";
const pull = "https://database.ich.org/sites/default/files/Q1A%28R2%29%20Guideline.pdf";
const sender = "https://www.who.int/publications/m/item/trs1044-annex4";
const receiver = "https://www.who.int/publications/m/item/trs1044-annex4";
const receiving = "https://cdn.who.int/media/docs/default-source/medicines/norms-and-standards/guidelines/inspections/trs986annex2.pdf";
const precision = "https://www.mt.com/dam/P5/labtec/03_Precision_Balances/xpr/UM_XPR_Prec_en.pdf";
const identity = "https://cdn.who.int/media/docs/default-source/medicines/norms-and-standards/guidelines/quality-control/trs1052_annex4.pdf";
const compatibility = "https://ich.org/guidelines/q8/";
const dose = "https://digicollections.net/phint/pdf/b/7.5.3.5.2-Uniformity-of-mass-for-single-dose-preparations.pdf#page=1";
const brief = "https://ich.org/guidelines/q8/";
const risk = "https://ich.org/guidelines/q8/";
const doe = "https://ich.org/guidelines/q8/";
const review = "https://www.who.int/publications/m/item/trs1044-annex4";
const overhead = "https://www.ika.com/ika/pdf/flyer-catalog/20260413_Overhead_Stirrers_brochure_IWS_EN_webspread.pdf#page=7";
const labRecords = "https://cdn.who.int/media/docs/default-source/medicines/norms-and-standards/guidelines/quality-control/trs1052_annex4.pdf";
const mouldConstruction = "https://www.labpharmachine.com/Suppository-mold/10-cavities-aluminum-alloy-torpedo-suppository-mold718";

export const lessonsE: Record<string, PartLesson[]> = {
  "dsc": [
    {
      id: "pans", name: "Sample and Reference Pans", alias: "Cawan sampel dan pembanding",
      where: "Dua cawan kecil terletak berdampingan di dalam sel termal.",
      use: "Menempatkan sampel serta pembanding pada dua posisi pengukuran.",
      link: "Perbedaan aliran panas selama program suhu membantu mengenali peristiwa seperti peleburan atau kristalisasi.",
      source: dsc,
    },
    {
      id: "cell", name: "Measuring Cell", alias: "Sel pengukuran termal",
      where: "Sel berada di bawah tutup dan menopang kedua cawan.",
      use: "Memberi lingkungan termal terkendali untuk pengukuran aliran panas.",
      link: "Kontak cawan dengan sensor memengaruhi sinyal dan perbandingan termogram.",
      source: dsc,
    },
    {
      id: "lid", name: "Furnace Lid", alias: "Tutup ruang pemanas",
      where: "Tutup terpasang di atas sel pada lengan pengangkat.",
      use: "Menutup ruang pemanas selama pengukuran.",
      link: "Tutup membantu mempertahankan lingkungan pengukuran yang konsisten bagi sampel dan pembanding.",
      source: dsc,
    },
  ],
  "ftir": [
    {
      id: "crystal", name: "ATR Crystal", alias: "Kristal ATR",
      where: "Kristal kecil berada di tengah permukaan aksesori, tepat di bawah penekan.",
      use: "Menjadi permukaan kontak yang mempertemukan sampel dengan medan optik di dekat permukaan kristal.",
      link: "Kontak yang baik membantu menghasilkan pita serapan yang dapat dibandingkan dengan spektrum pembanding.",
      source: ftir,
    },
    {
      id: "arm", name: "Pressure Arm", alias: "Lengan penekan sampel",
      where: "Lengan berada di atas kristal, dengan ujung penekan menghadap ke bawah.",
      use: "Menahan sampel padat agar menyentuh kristal secara merata.",
      link: "Perbedaan tekanan atau kontak dapat mengubah intensitas spektrum yang direkam.",
      source: ftir,
    },
    {
      id: "plate", name: "ATR Sample Plate", alias: "Pelat dudukan sampel",
      where: "Pelat datar mengelilingi kristal pada permukaan alat.",
      use: "Menopang aksesori dan membantu penempatan sampel di atas kristal.",
      link: "Sisa sampel pada area kontak dapat mengganggu spektrum sampel berikutnya.",
      source: ftir,
    },
  ],
  "balance": [
    {
      id: "pan", name: "Weighing Pan", alias: "Piring timbang",
      where: "Piring berada di dalam ruang timbang, di balik pelindung bening.",
      use: "Menopang bahan atau wadah yang ditimbang.",
      link: "Massa yang benar diperlukan untuk menyusun formula dan membagi porsi bahan.",
      source: balance,
    },
    {
      id: "shield", name: "Draft Shield", alias: "Pelindung angin",
      where: "Panel bening mengelilingi piring timbang.",
      use: "Mengurangi gangguan aliran udara pada sampel kecil.",
      link: "Pembacaan yang stabil memudahkan pencatatan massa bahan secara konsisten.",
      source: balance,
    },
    {
      id: "display", name: "Weighing Terminal", alias: "Terminal penimbangan",
      where: "Layar berada di depan ruang timbang.",
      use: "Menampilkan pembacaan massa serta menyediakan fungsi nol dan tara.",
      link: "Tara yang tepat memisahkan massa bahan dari massa wadah dalam catatan formula.",
      source: balance,
    },
  ],
  "bath": [
    {
      id: "vessel", name: "Melting Vessel", alias: "Bejana pelebur",
      where: "Bejana logam berada di atas permukaan pemanas, di bawah pengaduk.",
      use: "Menampung basis selama pelelehan dan pencampuran.",
      link: "Distribusi panas dan pengadukan memengaruhi keseragaman campuran yang akan dicetak.",
      source: bath,
    },
    {
      id: "heater", name: "Heating Plate", alias: "Pelat pemanas",
      where: "Pelat berada tepat di bawah bejana pelebur.",
      use: "Mengalirkan panas melalui dasar bejana ke bahan.",
      link: "Suhu bahan dapat berbeda dengan suhu pelat. Kondisi campuran perlu dipantau sebelum penuangan.",
      source: bath,
    },
    {
      id: "stirrer", name: "Overhead Stirrer", alias: "Pengaduk atas",
      where: "Poros turun dari kepala penggerak ke dalam bejana.",
      use: "Menggerakkan basis dan bahan yang terdispersi di dalamnya.",
      link: "Pencampuran membantu membatasi pengendapan sebelum campuran dibagi ke rongga cetakan.",
      source: overhead,
    },
    {
      id: "transfer", name: "Transfer Cup", alias: "Cawan pemindah",
      where: "Cawan kecil berada di samping bejana utama.",
      use: "Menampung sebagian campuran untuk dipindahkan ke cetakan.",
      link: "Sisa pada alat pemindah dapat mengurangi jumlah bahan yang mencapai cetakan.",
      source: bath,
    },
  ],
  "mould": [
    {
      id: "cavities", name: "Torpedo Cavities", alias: "Rongga berbentuk torpedo",
      where: "Sepuluh rongga tersusun dalam dua baris pada blok cetakan.",
      use: "Membentuk profil suppositoria dan menentukan volume yang dapat diisi per rongga.",
      link: "Massa yang mengisi satu rongga bergantung pada basis dan komposisi. Kalibrasi menggunakan basis yang dipilih.",
      source: mould,
    },
    {
      id: "deck", name: "Filling Surface", alias: "Permukaan pengisian",
      where: "Bidang datar berada di sekeliling mulut rongga.",
      use: "Menjadi bidang acuan saat campuran dituangkan dan kelebihan bahan diratakan.",
      link: "Perataan yang konsisten membantu mengurangi perbedaan isi antarunit.",
      source: mould,
    },
    {
      id: "clamps", name: "Mould Fasteners", alias: "Pengunci cetakan",
      where: "Pengunci berada di sisi depan blok cetakan.",
      use: "Menjaga bagian cetakan tetap sejajar selama pengisian dan pendinginan.",
      link: "Sambungan yang bergeser dapat membentuk garis sambungan menonjol atau menyebabkan bahan merembes.",
      source: mould,
    },
  ],
  "ovula": [
    {
      id: "cavities", name: "Ovoid Cavities", alias: "Rongga berbentuk oval",
      where: "Sepuluh rongga oval tersusun dalam dua baris pada cetakan.",
      use: "Membentuk profil ovula selama basis memadat.",
      link: "Volume rongga dan massa jenis basis menentukan massa isi tiap rongga.",
      source: ovula,
    },
    {
      id: "deck", name: "Filling Surface", alias: "Permukaan pengisian",
      where: "Permukaan datar mengelilingi bukaan rongga oval.",
      use: "Menopang pengisian dan menjadi acuan untuk perataan.",
      link: "Rongga yang tidak terisi penuh dapat menghasilkan unit dengan bentuk atau massa yang berbeda.",
      source: ovula,
    },
    {
      id: "clamps", name: "Mould Fasteners", alias: "Pengunci cetakan",
      where: "Pengunci terdapat di tepi depan model cetakan logam.",
      use: "Menahan bagian cetakan agar sejajar saat campuran mendingin.",
      link: "Keselarasan membantu mempertahankan bentuk unit. Acuan cetakan logam digunakan untuk fungsi pengunci.",
      source: mouldConstruction,
    },
  ],
  "chiller": [
    {
      id: "shelves", name: "Storage Shelves", alias: "Rak pendingin",
      where: "Rak mendatar berada di dalam kabinet pendingin.",
      use: "Menopang cetakan selama campuran memadat.",
      link: "Penempatan cetakan perlu memberi ruang bagi aliran udara dan menjaga permukaan isi tetap datar.",
      source: chiller,
    },
    {
      id: "door", name: "Cabinet Door", alias: "Pintu kabinet",
      where: "Pintu bening berada di depan rak.",
      use: "Menutup ruang penyimpanan dan membatasi pertukaran udara dengan ruangan.",
      link: "Pembukaan yang lama dapat mengubah kondisi pendinginan cetakan.",
      source: chiller,
    },
    {
      id: "display", name: "Temperature Display", alias: "Layar suhu",
      where: "Layar kecil berada di bagian depan bawah kabinet.",
      use: "Menunjukkan kondisi suhu kabinet saat pendinginan.",
      link: "Suhu kabinet dan lama pendinginan membantu menafsirkan kesiapan unit untuk dilepas dari cetakan.",
      source: chiller,
    },
  ],
  "chamber": [
    {
      id: "shelves", name: "Sample Shelves", alias: "Rak sampel",
      where: "Tiga rak berada di dalam ruang penyimpanan.",
      use: "Menopang wadah sampel pada posisi studi yang tercatat.",
      link: "Pemetaan posisi rak menghubungkan sampel dengan riwayat kondisi penyimpanan dan jadwal penarikan.",
      source: chamber,
    },
    {
      id: "door", name: "Outer Door", alias: "Pintu luar berinsulasi",
      where: "Pintu tebal dengan pegangan menutup bagian depan lemari.",
      use: "Mengurangi pertukaran panas dan kelembapan dengan ruangan.",
      link: "Pembukaan pintu dapat menimbulkan perubahan kondisi yang perlu dinilai terhadap riwayat studi.",
      source: chamber,
    },
    {
      id: "inner-door", name: "Inner Glass Door", alias: "Pintu kaca dalam",
      where: "Pintu bening berada di belakang pintu luar, di depan rak.",
      use: "Memungkinkan pengamatan susunan sampel dengan ruang dalam tetap tertutup.",
      link: "Pengamatan melalui kaca membantu membatasi gangguan pada kondisi penyimpanan.",
      source: chamber,
    },
    {
      id: "display", name: "Climate Controller", alias: "Panel kondisi iklim",
      where: "Panel kecil berada di bagian depan atas lemari.",
      use: "Menampilkan kondisi suhu dan kelembapan relatif sesuai perangkat studi.",
      link: "Pembacaan saat ini perlu dihubungkan dengan riwayat dan durasi penyimpangan untuk menilai paparan sampel.",
      source: chamber,
    },
  ],
  "monitor": [
    {
      id: "display", name: "Monitoring Terminal", alias: "Terminal pemantauan kondisi",
      where: "Layar berada di meja pemantauan dekat lemari stabilitas.",
      use: "Menampilkan riwayat suhu, kelembapan dan kejadian yang berkaitan dengan studi.",
      link: "Waktu kejadian digunakan untuk menentukan sampel dan periode penyimpanan yang mungkin terdampak.",
      source: monitor,
    },
    {
      id: "notebook", name: "Study Logbook", alias: "Buku catatan studi",
      where: "Buku berada di samping terminal pemantauan.",
      use: "Menampung identitas studi, waktu, dan penjelasan pengamatan.",
      link: "Catatan membantu menafsirkan tren alat serta menelusuri tindak lanjut.",
      source: labRecords,
    },
  ],
  "retain": [
    {
      id: "drawers", name: "Retain Compartments", alias: "Kompartemen sampel simpan",
      where: "Kompartemen tersusun bertingkat di dalam lemari arsip.",
      use: "Memisahkan sampel yang disimpan menurut lokasi dan identitasnya.",
      link: "Pemisahan lokasi membantu menemukan kembali sampel untuk pemeriksaan yang ditetapkan.",
      source: retain,
    },
    {
      id: "labels", name: "Location Labels", alias: "Label lokasi penyimpanan",
      where: "Label kecil terdapat pada muka tiap kompartemen.",
      use: "Menunjukkan lokasi yang harus dicocokkan dengan catatan sampel.",
      link: "Kode lokasi dan identitas lot bersama-sama mencegah pengambilan sampel yang keliru.",
      source: retain,
    },
  ],
  "pull": [
    {
      id: "vials", name: "Sample Vials", alias: "Vial sampel penarikan",
      where: "Vial ditempatkan pada baki di permukaan meja penarikan.",
      use: "Menampung sampel teridentifikasi untuk pengujian pada waktu yang dijadwalkan.",
      link: "Waktu penarikan dan identitas wadah menghubungkan hasil uji dengan paparan selama penyimpanan.",
      source: pull,
    },
    {
      id: "record", name: "Sampling Record", alias: "Catatan penarikan sampel",
      where: "Catatan berada di sisi baki sampel.",
      use: "Merekam identitas, waktu, kondisi dan tujuan pengujian.",
      link: "Catatan mengikuti sampel ke pengujian sehingga hasil dapat dibandingkan antartitik waktu.",
      source: pull,
    },
  ],
  "sender": [
    {
      id: "display", name: "Transfer Review Terminal", alias: "Terminal telaah pengirim",
      where: "Layar terletak di meja unit pengirim pada Ruang 07.",
      use: "Menyajikan informasi pengembangan yang diperlukan unit penerima.",
      link: "Peninjauan versi dan bukti mengurangi kemungkinan prosedur lama digunakan saat transfer.",
      source: sender,
    },
    {
      id: "dossier", name: "Transfer Dossier", alias: "Berkas transfer teknologi",
      where: "Berkas berada di samping terminal pengirim.",
      use: "Menghimpun pengetahuan produk, metode, risiko dan hasil pendukung.",
      link: "Paket yang teridentifikasi membantu penerima menilai kesenjangan sebelum menerapkan proses.",
      source: sender,
    },
  ],
  "receiver": [
    {
      id: "display", name: "Receiving Unit Terminal", alias: "Terminal unit penerima",
      where: "Layar berada di meja unit penerima pada Ruang 07.",
      use: "Menyediakan tempat meninjau kesiapan dan kecukupan informasi yang diterima.",
      link: "Kesenjangan antara proses asal dan fasilitas penerima perlu didokumentasikan sebelum keputusan transfer.",
      source: receiver,
    },
    {
      id: "samples", name: "Reference Sample Tray", alias: "Baki sampel pembanding",
      where: "Baki dengan vial berada di samping layar penerima.",
      use: "Menjaga sampel pembanding bersama identitasnya selama penelaahan.",
      link: "Sampel yang dapat ditelusuri membantu membandingkan bukti produk dari unit pengirim dan penerima.",
      source: receiver,
    },
  ],
  "receiving": [
    {
      id: "incoming", name: "Incoming Sample Tray", alias: "Baki sampel masuk",
      where: "Baki awal berada di meja penerimaan bahan Ruang 00B.",
      use: "Memisahkan sampel yang belum dicocokkan dengan dokumen pendamping.",
      link: "Status yang jelas mencegah sampel belum terverifikasi masuk ke pengujian.",
      source: receiving,
    },
    {
      id: "checked", name: "Verified Sample Tray", alias: "Baki sampel terverifikasi",
      where: "Baki kedua berada di sebelah baki sampel masuk.",
      use: "Menampung wadah setelah identitasnya cocok dengan dokumen penerimaan.",
      link: "Pemisahan lokasi membantu menjaga ketertelusuran saat sampel dialokasikan ke tujuan berikutnya.",
      source: receiving,
    },
  ],
  "precision": [
    {
      id: "pan", name: "Weighing Pan", alias: "Piring timbang",
      where: "Piring bundar berada di atas neraca pada meja preparasi.",
      use: "Menopang wadah dan bahan yang akan ditimbang.",
      link: "Tara wadah memisahkan massa bersih bahan dari massa kotor pada langkah preparasi.",
      source: precision,
    },
    {
      id: "display", name: "Weight Display", alias: "Layar pembacaan massa",
      where: "Layar berada di sisi depan neraca.",
      use: "Menunjukkan pembacaan massa beserta satuannya.",
      link: "Pembacaan yang stabil dan identitas wadah digunakan untuk mendokumentasikan porsi bahan.",
      source: precision,
    },
  ],
  "identity": [
    {
      id: "samples", name: "Sample Vials", alias: "Vial bahan masuk",
      where: "Vial berada pada baki di meja penerimaan preformulasi.",
      use: "Memisahkan bahan uji dan pembanding dengan identitas masing-masing.",
      link: "Kesesuaian label dengan dokumen diperlukan sebelum hasil karakterisasi ditafsirkan.",
      source: identity,
    },
    {
      id: "record", name: "Sample Logbook", alias: "Buku penerimaan sampel",
      where: "Buku berada di samping baki vial.",
      use: "Mengaitkan bahan, lot, tanggal terima dan tujuan pengujian.",
      link: "Catatan memungkinkan hasil DSC atau FTIR ditelusuri kembali ke bahan asal.",
      source: identity,
    },
  ],
  "compatibility": [
    {
      id: "sets", name: "Compatibility Sample Sets", alias: "Set sampel kompatibilitas",
      where: "Beberapa kelompok vial ditempatkan pada alas terpisah.",
      use: "Menjaga komponen tunggal dan campuran pembanding tetap teridentifikasi.",
      link: "Perbandingan pengamatan pada kondisi yang setara membantu menilai kemungkinan interaksi bahan.",
      source: compatibility,
    },
  ],
  "dose": [
    {
      id: "mortar", name: "Mortar and Pestle", alias: "Mortir dan alu",
      where: "Mortir berada di sisi kiri meja pembagian serbuk.",
      use: "Membantu menghaluskan dan mencampur serbuk sebelum dibagi.",
      link: "Pencampuran yang baik mendukung pembagian dosis, dengan massa tiap porsi diperiksa tersendiri.",
      source: dose,
    },
    {
      id: "portions", name: "Powder Papers", alias: "Kertas pembagi serbuk",
      where: "Lembar kertas tersusun di atas bidang kerja.",
      use: "Memisahkan porsi serbuk satu per satu sebelum dikemas.",
      link: "Urutan tiap porsi menghubungkan unit dengan hasil penimbangan terkait.",
      source: dose,
    },
  ],
  "brief": [
    {
      id: "display", name: "Project Workspace", alias: "Terminal rancangan produk",
      where: "Layar berada di meja rancangan formulasi Ruang 01.",
      use: "Menampilkan tujuan pengembangan dan versi formula terkait.",
      link: "Tujuan mutu membantu memilih pengujian yang diperlukan untuk membandingkan rancangan.",
      source: brief,
    },
  ],
  "risk": [
    {
      id: "display", name: "Risk Assessment Workspace", alias: "Terminal penilaian risiko",
      where: "Layar berada di meja penilaian risiko pada Ruang 01.",
      use: "Menyajikan kaitan antara risiko, kemungkinan penyebab, dan rencana pengendalian.",
      link: "Risiko yang diidentifikasi membantu memilih percobaan atau pengamatan yang membedakan penyebab.",
      source: risk,
    },
  ],
  "doe": [
    {
      id: "display", name: "Design of Experiments Workspace", alias: "Terminal desain eksperimen",
      where: "Layar terletak pada meja desain eksperimen Ruang 01.",
      use: "Menyajikan rencana perbandingan faktor dan respons pada percobaan.",
      link: "Pencatatan kondisi percobaan memungkinkan perbedaan respons dihubungkan dengan faktor yang diuji.",
      source: doe,
    },
  ],
  "review": [
    {
      id: "display", name: "Development Review Terminal", alias: "Terminal telaah pengembangan",
      where: "Layar berada pada meja telaah hasil di Ruang 07.",
      use: "Menyatukan ringkasan rancangan, hasil dan justifikasi pengembangan.",
      link: "Penelaahan bukti dan versi metode membantu menentukan informasi yang siap ditransfer.",
      source: review,
    },
  ],
};
