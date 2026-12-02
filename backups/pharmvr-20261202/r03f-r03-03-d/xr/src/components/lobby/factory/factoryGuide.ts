import type {DepartmentId} from './factoryLayout';

type EquipmentPhoto = readonly [
  sheet: 'production-core' | 'processing-lab' | 'quality-tools' | 'warehouse-tools',
  position: 'top left' | 'top right' | 'bottom left' | 'bottom right',
];
type Equipment = {name: string; room: string; purpose: string; terms: string[]; photo: EquipmentPhoto};

export const equipmentPhotoUrl = ([sheet]: EquipmentPhoto) => '/assets/factory-equipment/' + sheet + '.jpg';

export const factoryEquipment: Record<DepartmentId, readonly Equipment[]> = {
  production: [
    {name: 'Timbangan presisi', room: 'Weighing', purpose: 'Mengukur massa bahan yang akan digunakan untuk satu bets.', photo: ['production-core', 'top left'], terms: ['timbangan presisi', 'penimbangan', 'weighing', 'tare']},
    {name: 'High Shear Granulator', room: 'Granulation', purpose: 'Mencampur serbuk dan cairan pengikat untuk membentuk granul basah.', photo: ['production-core', 'top right'], terms: ['hsg', 'high shear granulator', 'granulator', 'granulasi']},
    {name: 'Fluid Bed Dryer', room: 'Granulation', purpose: 'Mengeringkan granul menggunakan aliran udara yang mengangkat partikel.', photo: ['production-core', 'bottom left'], terms: ['fbd', 'fluid bed dryer', 'pengering granul']},
    {name: 'Rotary Tablet Press', room: 'Tabletting', purpose: 'Memampatkan bahan di dalam cetakan dengan punch dan die hingga terbentuk tablet.', photo: ['production-core', 'bottom right'], terms: ['tablet press', 'tabletting', 'mesin tablet', 'mesin cetak tablet', 'punch', 'turret']},
    {name: 'Mesin pelapis tablet', room: 'Coating', purpose: 'Mengaplikasikan lapisan pada permukaan tablet di dalam drum berputar.', photo: ['processing-lab', 'top left'], terms: ['mesin pelapis tablet', 'pelapis tablet', 'coating', 'coater']},
    {name: 'Mesin blister', room: 'Blistering', purpose: 'Menempatkan tablet ke rongga kemasan dan menutupnya dengan bahan penutup.', photo: ['processing-lab', 'top right'], terms: ['blistering', 'mesin blister', 'kemasan blister']},
  ],
  qc: [
    {name: 'HPLC', room: 'Laboratorium QC', purpose: 'Memisahkan komponen sampel untuk analisis menurut metode uji yang berlaku.', photo: ['processing-lab', 'bottom left'], terms: ['hplc', 'kromatografi']},
    {name: 'Dissolution Tester', room: 'Laboratorium QC', purpose: 'Mengukur pelepasan zat aktif dari sediaan dalam kondisi uji tertentu.', photo: ['processing-lab', 'bottom right'], terms: ['dissolution tester', 'disolusi']},
    {name: 'Hardness Tester', room: 'Laboratorium QC', purpose: 'Mengukur gaya yang diperlukan untuk memecahkan tablet.', photo: ['quality-tools', 'top left'], terms: ['hardness tester', 'kekerasan tablet']},
    {name: 'Friability Tester', room: 'Laboratorium QC', purpose: 'Mengevaluasi kehilangan massa tablet akibat pengikisan dan benturan.', photo: ['quality-tools', 'top right'], terms: ['friability tester', 'friabilitas', 'kerapuhan tablet']},
    {name: 'Timbangan analitik', room: 'Laboratorium QC', purpose: 'Menimbang sampel bermassa kecil dengan ketelitian sesuai metode uji.', photo: ['quality-tools', 'bottom left'], terms: ['timbangan analitik', 'analytical balance']},
  ],
  qa: [
    {name: 'Meja review bets', room: 'Kantor QA', purpose: 'Area untuk meninjau kelengkapan catatan bets dan tindak lanjut penyimpangan.', photo: ['quality-tools', 'bottom right'], terms: ['review bets', 'batch record', 'catatan bets']},
    {name: 'Rak dokumen mutu', room: 'Kantor QA', purpose: 'Menata dokumen terkendali dan referensi sistem mutu.', photo: ['warehouse-tools', 'top left'], terms: ['rak dokumen', 'dokumen mutu']},
  ],
  warehouse: [
    {name: 'Rak bahan baku', room: 'Gudang Bahan Baku', purpose: 'Menata bahan agar identitas, lokasi dan statusnya dapat ditelusuri.', photo: ['warehouse-tools', 'top right'], terms: ['rak bahan baku', 'rak gudang']},
    {name: 'Sampling Booth', room: 'Gudang Bahan Baku', purpose: 'Area terkendali untuk mengambil sampel bahan menurut prosedur yang berlaku.', photo: ['warehouse-tools', 'bottom left'], terms: ['sampling booth', 'sampling', 'pengambilan sampel']},
    {name: 'Pallet Jack', room: 'Gudang Bahan Baku', purpose: 'Memindahkan palet melalui jalur logistik yang ditetapkan.', photo: ['warehouse-tools', 'bottom right'], terms: ['pallet jack', 'hand pallet']},
  ],
  engineering: [],
  ppic: [],
  purchasing: [],
  secondary_packing: [],
  rnd: [],
};

export const factoryAreaNotes: Record<DepartmentId, string> = {
  production: 'Mulai dari Hygiene. Gowning dan airlock mengikuti alur simulasi serta izin akses akun.',
  qc: 'Laboratorium untuk orientasi sampling, analisis, dan pengujian mutu.',
  qa: 'Ruang pemastian mutu, peninjauan catatan bets, dan pengendalian dokumen.',
  warehouse: 'Gudang bahan baku. Jalur pengunjung terpisah dari arus barang.',
  engineering: 'Ruang orientasi utilitas, kalibrasi, dan pemeliharaan.',
  ppic: 'Ruang orientasi perencanaan produksi dan pengendalian persediaan.',
  purchasing: 'Ruang orientasi pemasok dan pengadaan bahan.',
  secondary_packing: 'Ruang pengemasan sekunder. Ikuti pretest, prasyarat modul, dan izin akses akun sebelum masuk.',
  rnd: 'Pintu R&D berada di sebelah QA. Prototipe data sintetis tersedia untuk review Owner staging; akses pelatihan resmi belum tersedia.',
};

export const factoryQuestions = ['Apa itu CPOB?', 'Apa itu PPIC?', 'Apa beda QA dan QC?', 'Di mana Gudang Bahan Baku?', 'Untuk apa Tablet Press?'];

const topics: {match: RegExp; answer: string}[] = [
  {match: /\b(?:qa|quality assurance)\b.*\b(?:qc|quality control)\b|\b(?:qc|quality control)\b.*\b(?:qa|quality assurance)\b/,
    answer: 'QA atau Quality Assurance mengelola sistem untuk memastikan mutu, misalnya dengan mengendalikan dokumen dan meninjau penyimpangan. QC atau Quality Control mengambil sampel, melakukan pengujian, dan menilai hasil terhadap spesifikasi. Keduanya berperan dalam sistem mutu farmasi.'},
  {match: /\b(?:line clearance|pembersihan jalur)\b/,
    answer: 'Line clearance adalah pemeriksaan sebelum proses dimulai untuk memastikan area dan peralatan siap serta bebas dari bahan, produk, dan dokumen dari kegiatan sebelumnya. Kegiatan ini membantu mencegah campur baur. Periksa rincian dan kriteria penerimaan pada SOP yang berlaku.'},
  {match: /\b(?:capa|deviasi|penyimpangan)\b/,
    answer: 'Penyimpangan adalah kejadian yang berbeda dari prosedur atau persyaratan yang ditetapkan. Kejadiannya dicatat dan dinilai. CAPA adalah tindakan korektif dan pencegahan yang ditetapkan berdasarkan hasil evaluasi, termasuk pemeriksaan efektivitasnya.'},
  {match: /\b(?:coa|certificate of analysis|sertifikat analisis)\b/,
    answer: 'CoA atau Certificate of Analysis memuat hasil analisis sampel dari bets tertentu. Data ini digunakan bersama dokumen dan keputusan mutu lain sesuai sistem yang berlaku untuk menilai kesesuaian terhadap spesifikasi.'},
  {match: /\b(?:karantina|quarantine)\b/,
    answer: 'Karantina adalah status bahan atau produk yang masih menunggu keputusan mutu. Identitas dan statusnya harus jelas, dan penggunaannya dikendalikan sampai ada keputusan yang berwenang.'},
  {match: /\b(?:fefo|fifo)\b/,
    answer: 'FEFO memprioritaskan stok yang kedaluwarsa lebih awal. FIFO memprioritaskan stok yang diterima lebih dulu. Keduanya diterapkan hanya pada stok yang boleh digunakan, sesuai ketentuan fasilitas.'},
  {match: /\b(?:jadwal produksi|rencana produksi|kebutuhan bahan)\b/,
    answer: 'PPIC menyesuaikan jadwal produksi dengan kebutuhan, kapasitas, dan persediaan bahan. Saat ketersediaan bahan berubah, PPIC berkoordinasi dengan Gudang, Purchasing, dan Produksi. Status mutu bahan tetap mengikuti keputusan yang berwenang.'},
  {match: /\b(?:kualifikasi pemasok|vendor qualification|evaluasi pemasok)\b/,
    answer: 'Kualifikasi pemasok menilai kemampuan pemasok memenuhi persyaratan mutu dan layanan. Purchasing berkoordinasi dengan fungsi mutu dan fungsi terkait, lalu menggunakan pemasok yang disetujui sesuai prosedur fasilitas.'},
  {match: /\b(?:kalibrasi|preventive maintenance)\b/,
    answer: 'Kalibrasi membandingkan hasil alat ukur dengan standar acuan. Preventive maintenance merawat peralatan secara terencana untuk menekan risiko gangguan. Engineering mendukung keduanya melalui program dan dokumen fasilitas.'},
  {match: /\b(?:tamu|pengunjung|layanan gedung)\b/,
    answer: 'General Affair dapat membantu layanan umum, pengelolaan tamu, dan fasilitas pendukung. Pengunjung tetap mengikuti pembatasan akses, pendampingan, dan aturan kebersihan yang berlaku untuk area yang dikunjungi.'},
  {match: /\b(?:cpob|cara pembuatan obat yang baik|gmp|good manufacturing practice)\b/,
    answer: 'CPOB adalah Cara Pembuatan Obat yang Baik. Standar BPOM ini mengatur agar obat dibuat dan dikendalikan secara konsisten sesuai persyaratan mutu dan tujuan penggunaannya. Contohnya mencakup personel, fasilitas, peralatan, dokumentasi, produksi, dan pengawasan mutu. Ikuti SOP yang disahkan di fasilitas Anda untuk langkah operasional.'},
  {match: /\b(?:ppic|production planning|inventory control|perencanaan produksi)\b/,
    answer: 'PPIC adalah Production Planning and Inventory Control. Tim ini menyusun jadwal produksi dan menyelaraskan kebutuhan bahan, kapasitas, serta persediaan. Di Factory Lobby, pintunya ada di Bagian Penunjang, di kanan lobi. Pintu mengarah ke ruang orientasi PPIC jika akun Anda berizin.'},
  {match: /\b(?:secondary packing|pengemasan sekunder|kemasan sekunder)\b/,
    answer: 'Pintu Secondary Packing berada di sisi kanan Factory Lobby, paling dekat sisi Produksi. Gunakan peta fasilitas untuk menemukannya. Akses ruang tetap mengikuti pretest, prasyarat modul, dan izin akun.'},
  {match: /\b(?:qc|quality control|pengawasan mutu)\b/,
    answer: 'QC adalah Quality Control atau Pengawasan Mutu. Tim QC mengelola sampling dan pengujian bahan atau produk terhadap spesifikasi. Di laboratorium simulasi tersedia contoh instrumen seperti HPLC, Dissolution Tester, dan timbangan analitik.'},
  {match: /\b(?:qa|quality assurance|pemastian mutu)\b/,
    answer: 'QA adalah Quality Assurance atau Pemastian Mutu. Tim QA memelihara sistem mutu, termasuk pengendalian dokumen, penanganan penyimpangan dan peninjauan catatan bets. Di kiri Factory Lobby, pintu QA berada di antara R&D dan QC.'},
  {match: /\b(?:gudang|warehouse|bahan baku)\b/,
    answer: 'Pintu Gudang mengarah ke Gudang Bahan Baku. Di sana Anda bisa melihat area penerimaan, karantina, sampling, dan penyimpanan. Anda bisa bertanya juga tentang karantina, FEFO, atau fungsi Sampling Booth.'},
  {match: /\b(?:engineering|hvac|ahu|utilitas|kalibrasi|pemeliharaan)\b/,
    answer: 'Engineering menangani fasilitas dan utilitas, misalnya tata udara (HVAC), pemeliharaan peralatan, serta dukungan kalibrasi. Pengaturan dan pemeriksaan peralatan mengikuti spesifikasi dan prosedur fasilitas.'},
  {match: /\b(?:purchasing|pengadaan|pemasok|pembelian)\b/,
    answer: 'Purchasing mengadakan bahan dan jasa sesuai kebutuhan, spesifikasi, dan persetujuan yang berlaku. Prosesnya melibatkan pemasok yang telah dievaluasi dan dokumen pembelian yang dapat ditelusuri.'},
  {match: /\b(?:general affairs?|ga|layanan umum)\b/,
    answer: 'General Affair atau GA menangani layanan umum fasilitas, seperti administrasi sarana, kebersihan area umum, dan layanan pendukung. Scene kunjungannya belum tersedia.'},
  {match: /\b(?:hygiene|higiene|cuci tangan|gowning|locker|loker|airlock|apd|kontaminasi)\b/,
    answer: 'Dalam simulasi, pintu Produksi menuju Hygiene terlebih dahulu, lalu jalur Gowning dan Airlock. Hygiene berfokus pada kebersihan personel, Gowning pada pakaian kerja, dan Airlock pada perpindahan terkendali antararea. Langkah rinci mengikuti SOP yang disahkan.'},
  {match: /\b(?:produksi|pembuatan tablet|alur tablet)\b/,
    answer: 'Jalur Produksi dimulai dari persiapan personel di Hygiene. Katalog peta menampilkan contoh alat untuk penimbangan, granulasi, pencetakan tablet, pelapisan, dan pengemasan. Urutan proses nyata bergantung pada produk dan prosedur yang disahkan.'},
  {match: /\b(?:sop|ipc|in process control)\b/,
    answer: 'SOP adalah prosedur operasi standar yang disahkan untuk mengerjakan suatu kegiatan secara konsisten. IPC atau In-Process Control adalah pemeriksaan selama proses produksi. Batas uji dan langkah operasional harus diambil dari dokumen yang berlaku.'},
  {match: /\b(?:akses|terkunci|pintu|masuk|menuju|di mana|dimana|ke mana|kemana|letak|lokasi|arah)\b/,
    answer: 'Peta fasilitas menampilkan posisi tiap departemen. Di dinding kiri, urutan dari sisi Lobby Premium menuju Produksi adalah R&D, QA, QC, lalu Gudang. R&D masih prototipe khusus review Owner staging. Secondary Packing, Engineering, Purchasing, dan PPIC ada di kanan. Produksi lurus ke depan menuju Hygiene. Akses pintu dalam tetap mengikuti keputusan akun.'},
  {match: /\b(?:halo|hai|selamat|pharmvr|kamu siapa)\b/,
    answer: 'Halo, saya Vira, pemandu Anda di Factory Lobby PharmVR. Anda bisa bertanya tentang departemen, arah ruangan, CPOB, atau fungsi peralatan yang muncul di simulasi.'},
];

export function getFactoryViraAnswer(question: string) {
  const normalized = question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  if (/\b(?:r d|rnd|research and development|riset dan pengembangan)\b/.test(normalized))
    return 'Pintu R&D berada di sebelah QA, paling dekat sisi Lobby Premium pada dinding kiri. Ruang pengembangan ini masih prototipe data sintetis untuk review Owner staging; akses pelatihan resmi belum tersedia.';
  const equipment = Object.values(factoryEquipment).flat().find(item =>
    item.terms.some(term => (' ' + normalized + ' ').includes(' ' + term + ' ')));
  if (equipment) return equipment.name + ' ada di ' + equipment.room + '. ' + equipment.purpose;
  if (/\b(?:gudang|warehouse)\b/.test(normalized) && /\b(?:di mana|dimana|letak|lokasi|arah|ke mana|kemana)\b/.test(normalized))
    return 'Gudang Bahan Baku berada di Bagian Mutu & Gudang, di kiri lobi, pada pintu Gudang dekat sisi Produksi. Dekati pintunya dan gunakan pintu dalam untuk masuk jika akun Anda berizin.';
  return topics.find(topic => topic.match.test(normalized))?.answer ??
    'Topik itu belum ada di panduan saya. Coba tanyakan CPOB, salah satu departemen, atau nama peralatan yang ada di peta fasilitas.';
}
