import type { LabId, Point, RoomId } from './domain';
import { ROOMS } from './layout';

type Position = [number, number, number];
export type InstrumentId = 'receiving' | 'ph' | 'balance' | 'hplc' | 'uvvis' | 'hardness' | 'friability' | 'disintegration' | 'dissolution' | 'counter' | 'chamber' | 'lims';
type Feature = [label: string, detail: string, target: Position];
type Exercise = { steps: [string, string, string, string]; observation: string };
export type Instrument = {
  id: InstrumentId; room: RoomId; name: string; tag: string; position: Position;
  task: string; parts: [Feature, Feature, Feature]; lab?: LabId; exercise?: Exercise;
};

export const instruments: Instrument[] = [
  { id:'receiving', room:'reception', name:'Meja penerimaan sampel', tag:'RC-01', position:[-6.85,1.35,5.2],
    task:'Anda menerima satu wadah tablet. Cocokkan label dan segel dengan formulir serah terima sebelum mendaftarkannya.',
    parts:[['Label wadah','Baca ID SYN-QC-001 dan batch SIM-TAB-001. Keduanya harus sama dengan yang disalin ke LIMS.',[-.24,.29,.19]],['Segel tutup','Pita pengaman menghubungkan tutup dengan badan wadah. Periksa keutuhannya.',[-.22,.52,.13]],['Formulir serah terima','Cocokkan jumlah 50 tablet dan perpindahan dari petugas sampling ke analis QC.',[.35,.10,.05]]] },
  { id:'ph', room:'chemistry', name:'pH meter', tag:'PH-01', position:[-8.85,1.35,-8.36], lab:'chemistry',
    task:'Ukur pH larutan latihan. Bedakan pembacaan yang masih bergerak dengan nilai stabil yang dapat dicatat.',
    parts:[['Elektroda','Ujung elektroda masuk ke larutan. Periksa kebersihan dan kondisi ujung sensor.',[-.28,.37,.08]],['Gelas sampel','Cocokkan identitas larutan dengan sampel terdaftar sebelum menurunkan elektroda.',[-.27,.15,.10]],['Layar meter','Amati perubahan sinyal selama pembacaan, lalu baca nilai stabil tanpa satuan massa.',[.30,.19,.19]]] },
  { id:'balance', room:'chemistry', name:'Neraca analitik', tag:'BAL-01', position:[-10.50,1.32,-6.45],
    task:'Pisahkan massa wadah dari massa sampel. Hembusan udara dapat mengganggu kestabilan pembacaan.',
    parts:[['Pelindung angin','Panel kaca melindungi piring timbang. Tutup ruang timbang sebelum membaca.',[0,.41,.14]],['Piring timbang','Letakkan wadah di tengah lalu gunakan tara sebelum menambahkan sampel.',[0,.20,.02]],['Indikator stabil','Catat massa bersih hanya ketika tampilan stabil.',[0,.10,.33]]],
    exercise:{steps:['Periksa piring dan pelindung','Tara wadah kosong','Tambahkan sampel dan tutup kaca','Baca massa bersih'],observation:'0,5012 g adalah massa bersih latihan setelah tara.'} },
  { id:'hplc', room:'instruments', name:'Kromatograf cair HPLC', tag:'LC-01', position:[-2.40,1.73,-8.43], lab:'instruments',
    task:'Telusuri perjalanan vial dari autosampler sampai kromatogram. Cocokkan identitas vial sebelum membaca kadar latihan.',
    parts:[['Autosampler','Posisi vial terkait dengan identitas sampel dalam urutan injeksi.',[-.42,.37,.18]],['Jalur alir dan kolom','Ikuti pipa dari pompa ke kolom pemisahan dan detektor.',[-.47,.62,.12]],['Kromatogram','Jejak sinyal adalah data mentah. Simpan bersama hasil kadar yang dihitung.',[.43,.49,.12]]] },
  { id:'uvvis', room:'instruments', name:'Spektrofotometer UV-Vis', tag:'UV-01', position:[1.25,1.38,-8.43],
    task:'Bandingkan blanko dengan kuvet sampel. Pembacaan ini menghasilkan absorbansi simulasi.',
    parts:[['Kompartemen optik','Penutup menghalangi cahaya luar selama pembacaan.',[-.28,.27,.02]],['Kuvet','Pegang sisi buram. Sisi bening menghadap lintasan cahaya.',[-.25,.16,.01]],['Layar spektrum','Bedakan puncak spektrum dan besarnya absorbansi pada panjang gelombang latihan.',[.31,.15,.26]]],
    exercise:{steps:['Nyalakan dan buka kompartemen','Pasang blanko dan nolkan','Ganti dengan kuvet sampel','Pindai dan baca absorbansi'],observation:'Contoh absorbansi sampel 0,428 AU setelah koreksi blanko.'} },
  { id:'hardness', room:'physics', name:'Penguji kekerasan tablet', tag:'HT-01', position:[5.20,1.55,-8.43], lab:'physics',
    task:'Letakkan satu tablet di antara rahang. Bandingkan rata-rata gaya pecah dengan spesifikasi latihan 60–90 N.',
    parts:[['Rahang penekan','Satu rahang bergerak mendekati tablet sampai tablet pecah.',[-.21,.525,.03]],['Dudukan tablet','Periksa dudukan bersih dan posisi tablet sebelum menutup pelindung.',[.08,.465,.06]],['Layar gaya','Catat gaya dalam newton. Lima pembacaan asli tetap tersimpan ketika hasil di luar spesifikasi.',[0,.19,.28]]] },
  { id:'friability', room:'physics', name:'Friabilator', tag:'FR-01', position:[6.65,1.58,-8.43],
    task:'Amati bagaimana bilah dalam drum mengangkat dan menjatuhkan tablet. Bandingkan massa sebelum dan sesudah.',
    parts:[['Drum transparan','Tablet bergerak dalam drum sehingga abrasi terlihat dari luar.',[0,.53,.16]],['Bilah pengangkat','Ikuti satu tablet saat terangkat dan jatuh kembali.',[0,.53,.03]],['Data massa','Gunakan massa awal dan akhir. Kehilangan massa berbeda dari gaya pecah.',[0,.13,.26]]],
    exercise:{steps:['Periksa drum kosong','Masukkan tablet yang telah ditimbang','Putar drum simulasi','Bandingkan massa awal dan akhir'],observation:'Dari 10,000 g ke 9,950 g, kehilangan massa latihan adalah 0,50%.'} },
  { id:'disintegration', room:'physics', name:'Penguji waktu hancur', tag:'DT-01', position:[8.40,1.52,-8.43],
    task:'Amati gerak rak tabung dalam medium. Kenali perbedaan antara tablet pecah dan titik akhir pengamatan.',
    parts:[['Rak tabung','Gerak naik-turun membawa tablet melalui medium.',[0,.52,.04]],['Bejana medium','Amati batas cairan dan posisi rak melalui dinding gelas.',[0,.30,.16]],['Pengatur waktu','Titik akhir simulasi dicatat sebagai waktu, terpisah dari kadar terlarut.',[.43,.30,.09]]],
    exercise:{steps:['Periksa rak dan bejana','Tempatkan tablet pada tabung','Jalankan gerak naik-turun','Baca titik akhir simulasi'],observation:'Pada rekaman latihan titik akhir teramati pada 08 menit 20 detik. Waktu animasi dipadatkan.'} },
  { id:'dissolution', room:'physics', name:'Penguji disolusi', tag:'DS-01', position:[10.45,1.55,-8.43],
    task:'Ikuti satu bejana dan amati dayung. Kadar terlarut berasal dari analisis cuplikan pada titik waktu tertentu.',
    parts:[['Dayung','Perhatikan posisi pengaduk terhadap dasar bejana.',[-.28,.55,.03]],['Bejana dan penangas','Dinding transparan membedakan medium uji dari air penangas.',[0,.28,.17]],['Titik cuplikan','Hubungkan identitas cuplikan dengan bejana dan waktu pengambilan.',[.40,.43,.10]]],
    exercise:{steps:['Periksa dayung dan bejana','Masukkan tablet latihan','Jalankan putaran dayung','Tinjau hasil cuplikan berlabel'],observation:'Cuplikan bejana 1 pada T30 berkaitan dengan hasil analisis sintetis 82%. Waktu dipadatkan.'} },
  { id:'counter', room:'microbiology', name:'Penghitung koloni', tag:'MB-01', position:[3.52,1.31,6.48], lab:'microbiology',
    task:'Baca citra cawan sintetis yang sudah disiapkan. Bedakan titik koloni dengan garis kisi dan periksa rekaman kontrol.',
    parts:[['Citra cawan','Amati tiga titik pada citra sintetis. Seluruh pekerjaan di sini berupa pembacaan citra.',[-.18,.22,.03]],['Kisi pembacaan','Telusuri setiap bidang secara berurutan supaya satu titik tidak dihitung dua kali.',[-.09,.17,.12]],['Penghitung','Bedakan jumlah titik yang terlihat dengan hasil latihan terkonversi di lembar kerja.',[.36,.18,.18]]] },
  { id:'chamber', room:'stability', name:'Chamber stabilitas', tag:'ST-01', position:[6.98,1.36,4.90], lab:'stability',
    task:'Tarik catatan sampel T3. Cocokkan ID rak dan log lingkungan dengan hasil analisis kadar yang menyertainya.',
    parts:[['Rak sampel','Temukan vial berlabel T3 dan cek posisinya dalam catatan penarikan.',[-.17,.44,.02]],['Sensor lingkungan','Bandingkan log suhu dan kelembapan dengan kondisi skenario 30 °C / 75% RH.',[.26,.65,.11]],['Rekaman T3','Kadar diperoleh dari hasil analisis sampel yang ditarik. Chamber merekam kondisi penyimpanan.',[.26,.50,.17]]] },
  { id:'lims', room:'documentation', name:'Terminal review LIMS', tag:'LIMS-01', position:[-4.40,1.39,8.40],
    task:'Telusuri hasil ke data mentah, pilih interpretasi, lalu dokumentasikan alasan. Untuk OOS, pertahankan data dan ajukan investigasi.',
    parts:[['Hasil dan satuan','Cocokkan hasil yang disalin dengan data mentah dan spesifikasi latihan.',[0,.53,.09]],['Jejak audit','Urutan tindakan dan ID sampel menautkan catatan dengan pekerjaan analis.',[-.27,.37,.10]],['Status review','Laporan terkunci untuk peninjauan berwenang. Keputusan pelulusan batch berada di luar latihan.',[.32,.37,.10]]] },
];

export const instrumentById = Object.fromEntries(instruments.map(item => [item.id, item])) as Record<InstrumentId, Instrument>;
export const roomInstruments = (room: RoomId) => instruments.filter(item => item.room === room);
export function inInstrumentReach(item: Instrument, room: RoomId, position: Point) {
  if (item.room !== room) return false;
  const station = ROOMS.find(entry => entry.id === room)?.station;
  return Math.hypot(position.x - item.position[0], position.z - item.position[2]) < 3.9
    || (!!station && Math.hypot(position.x - station.x, position.z - station.z) < 1.6);
}

