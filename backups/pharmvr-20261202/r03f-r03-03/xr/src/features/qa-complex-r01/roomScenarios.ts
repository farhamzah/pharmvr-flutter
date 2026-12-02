import type {CaseState} from './caseDraft';
import type {Area} from './layout';

export type ReviewRoom = Exclude<Area, 'corridor'>;
type Decision = {label: string; feedback: string};
type Scenario = {
  title: string;
  brief: string;
  objective: string;
  next: string;
  question: string;
  choices: [Decision, Decision, Decision];
  correct: number;
};

export const reviewOrder: ReviewRoom[] = ['foyer','command','documents','deviation','change','validation','audit','batch'];

export const roomScenarios: Record<ReviewRoom, Scenario> = {
  foyer: {
    title: 'Menerima kasus mutu',
    brief: 'Pagi ini tim QA menerima batch tablet SIM-TAB-001 untuk dikaji. Gudang masih menahan batch dan laporan QC sudah tersedia.',
    objective: 'Bedakan peran QA, QC, dan personel yang berwenang mengambil keputusan bets.',
    next: 'Sisi kiri resepsionis menuju Command Center.',
    question: 'Apa tugas Anda sebagai penelaah QA saat pertama menerima kasus ini?',
    choices: [
      {label:'Meninjau rekaman dan menyusun rekomendasi berbasis bukti',feedback:'Penelaah QA menggabungkan bukti dari berbagai bagian dan menyusun rekomendasi untuk ditinjau sesuai kewenangan.'},
      {label:'Melepas batch segera setelah menerima laporan QC',feedback:'Laporan QC mencakup pengujian pada ruang lingkup tertentu. Status proses, kemasan dan kewenangan pelulusan tetap perlu dikaji.'},
      {label:'Menyerahkan seluruh kajian mutu kepada Gudang',feedback:'Gudang menjaga status dan ketertelusuran stok. Kajian bukti mutu tetap menjadi tanggung jawab tim yang berwenang.'},
    ],
    correct: 0,
  },
  command: {
    title: 'Menentukan prioritas investigasi',
    brief: 'Panel lintas bagian menunjukkan hasil QC sesuai, investigasi FBD terbuka, dan distribusi tertahan. Anda akan menyusun urutan penelaahan.',
    objective: 'Hubungkan status Produksi, Engineering, QC, PPIC, dan Gudang dengan bukti yang perlu dicari.',
    next: 'Dokumen terkendali tersedia di ruang Document Control.',
    question: 'Status mana yang perlu dikaji bersama sebelum rekomendasi dibuat?',
    choices: [
      {label:'Hanya status hasil QC',feedback:'QC menjawab bagian pengujian. Status proses dan kemasan masih menyimpan ketidakpastian.'},
      {label:'Produksi, Engineering, dan ketertelusuran kemasan, bersama hasil QC',feedback:'Urutan ini menjaga bukti proses dan kemasan tetap terlihat ketika membaca hasil pengujian dan status karantina.'},
      {label:'Jadwal PPIC saja karena menentukan tenggat distribusi',feedback:'Jadwal membantu koordinasi. Kajian mutu membutuhkan bukti, termasuk investigasi dan rekaman masing-masing bagian.'},
    ],
    correct: 1,
  },
  documents: {
    title: 'Memeriksa versi terkendali',
    brief: 'Dua salinan SOP investigasi berada di meja. Gunakan pemindai untuk melihat versi keduanya, lalu cocokkan dengan status pada kasus dan tinjau dokumen pendukung.',
    objective: 'Pilih dokumen yang berlaku saat kejadian dan pertahankan ketertelusuran salinan historis.',
    next: 'Bawa hasil penelaahan BMR, log FBD, dan rekonsiliasi ke ruang Deviation.',
    question: 'Bagaimana Anda menggunakan salinan SOP versi 01 pada kajian ini?',
    choices: [
      {label:'Sebagai prosedur aktif karena ditemukan lebih dulu',feedback:'Urutan dokumen ditemukan tidak menentukan versi yang berlaku. Periksa status versi pada waktu kejadian.'},
      {label:'Hapus dari rekaman agar tidak membingungkan',feedback:'Salinan historis dapat membantu menelusuri perubahan. Statusnya perlu tetap terdokumentasi.'},
      {label:'Sebagai pembanding historis, dengan versi yang berlaku sebagai dasar kajian',feedback:'Catat kedua versi. Kajian kejadian menggunakan versi yang ditetapkan berlaku saat kejadian.'},
    ],
    correct: 2,
  },
  deviation: {
    title: 'Dari kejadian ke rencana CAPA',
    brief: 'Aliran udara FBD menyimpang pukul 10.14–10.22 dan hitung ulang bahan kemas belum ada. Putar rekaman kejadian lalu nilai keduanya.',
    objective: 'Pisahkan fakta dan dugaan, hitung selisih kemasan, dan rancang verifikasi efektivitas tindakan.',
    next: 'Kaji dampak apabila investigasi memunculkan usulan perubahan peralatan.',
    question: 'Bagaimana mencatat kemungkinan gangguan sensor sebelum bukti teknis lengkap?',
    choices: [
      {label:'Sebagai hipotesis yang perlu diuji terhadap log, kalibrasi, dan kondisi aktual',feedback:'Hipotesis menuntun pemeriksaan. Tetapkan akar masalah setelah bukti mendukung dan catat cara menilai efektivitas tindakan.'},
      {label:'Tetapkan sensor sebagai akar masalah dan tutup CAPA',feedback:'Temuan awal belum membedakan gangguan sensor, damper, atau kondisi lain. Tutup setelah tindakan dan efektivitas ditinjau.'},
      {label:'Lewati hipotesis karena sampel QC sesuai',feedback:'Hasil QC membantu kajian, tetapi tidak menjelaskan penyebab penyimpangan atau dampaknya terhadap proses.'},
    ],
    correct: 0,
  },
  change: {
    title: 'Mengkaji perubahan sebelum diterapkan',
    brief: 'Engineering mengusulkan penggantian sensor atau damper setelah pemeriksaan. Tentukan kajian yang diperlukan sebelum usulan diterapkan.',
    objective: 'Pertimbangkan dampak terhadap proses, rekaman, kalibrasi, kualifikasi dan persetujuan.',
    next: 'Ruang Validation menyimpan peta bukti kualifikasi dan demonstrasi alat.',
    question: 'Apa yang perlu disiapkan sebelum menerapkan usulan perubahan?',
    choices: [
      {label:'Pasang dulu agar investigasi lebih cepat selesai',feedback:'Implementasi dini dapat mengubah bukti dan menambah ketidakpastian. Dokumentasikan kajian dan persetujuan sebelum perubahan.'},
      {label:'Kajian dampak, persetujuan, dan kriteria verifikasi setelah perubahan',feedback:'Gunakan risiko terhadap mutu dan bukti teknis untuk menentukan ruang lingkup pengujian dan penilaian pascapenerapan.'},
      {label:'Cukup perbarui nama sensor di daftar inventaris',feedback:'Daftar inventaris menjelaskan identitas aset. Dampak pada fungsi proses dan rekaman tetap harus dinilai.'},
    ],
    correct: 1,
  },
  validation: {
    title: 'Membedakan pengukuran dan bukti kualifikasi',
    brief: 'Meja kerja memiliki demonstrator tekanan diferensial. Bandingkan pembacaan latihan dengan referensi, lalu tinjau dokumen kalibrasi dan kualifikasi yang masih kurang.',
    objective: 'Tentukan bukti yang relevan untuk fungsi yang berubah, termasuk status kalibrasi dan kebutuhan kualifikasi ulang.',
    next: 'Tinjau ketertelusuran bahan cetak melalui ruang Audit.',
    question: 'Apa yang dapat disimpulkan jika pembacaan contoh terlihat dekat dengan referensi?',
    choices: [
      {label:'Seluruh IQ, OQ, dan PQ untuk FBD otomatis lengkap',feedback:'Pembacaan tunggal tidak mencakup pemasangan, operasi, dan kinerja. Masing-masing memerlukan bukti sesuai tujuannya.'},
      {label:'Gangguan pada batch terdahulu sudah pasti tidak berpengaruh',feedback:'Pembacaan saat ini tidak menjelaskan kondisi pada waktu batch terdampak. Telusuri rekaman dan kisaran waktu yang relevan.'},
      {label:'Pembacaan hanya bukti terbatas dan perlu ditelusuri ke kalibrasi serta rencana verifikasi',feedback:'Bedakan hasil ukur, keterlacakan referensi, dan bukti kualifikasi. Ruang lingkup pemeriksaan mengikuti dampak fungsi yang dikaji.'},
    ],
    correct: 2,
  },
  audit: {
    title: 'Menulis temuan yang dapat diverifikasi',
    brief: 'Pindai label contoh leaflet dan karton. Cocokkan identitas dengan rekaman, lalu catat bukti yang hilang tanpa menebak penyebab selisih.',
    objective: 'Bedakan identitas yang terbaca, temuan yang didukung bukti, dan tanggung jawab pemasok yang belum ditetapkan.',
    next: 'Gunakan temuan Anda sebagai bagian dari paket Batch Review.',
    question: 'Bagaimana menuliskan temuan saat label terbaca tetapi catatan hitung ulang tidak tersedia?',
    choices: [
      {label:'Sebutkan rekaman yang belum ada, risikonya, dan bukti lanjutan yang perlu diperiksa',feedback:'Temuan berbasis bukti dapat ditelusuri dan ditindaklanjuti. Pemeriksaan berikutnya membantu membedakan sumber selisih.'},
      {label:'Nyatakan pemasok pasti salah mencetak atau mengirim',feedback:'Identitas label dan selisih belum membuktikan tindakan pemasok. Periksa rekaman internal dan informasi dari pemasok yang relevan.'},
      {label:'Tutup temuan karena kode label terbaca',feedback:'Pemindaian membantu identifikasi. Ketertelusuran jumlah dan hitung ulang tetap memerlukan rekaman tersendiri.'},
    ],
    correct: 0,
  },
  batch: {
    title: 'Menyusun rekomendasi bets',
    brief: 'Bukti dari ruang lain masuk ke daftar telaah bets. Jelaskan status yang direkomendasikan, alasan, dan apa yang masih perlu ditelusuri.',
    objective: 'Gabungkan bukti, ketidakpastian dan batas kewenangan menjadi rekomendasi yang dapat ditinjau.',
    next: 'Tinjau dampak rekomendasi di Command Center.',
    question: 'Saat bukti investigasi masih terbuka, apa yang Anda sampaikan kepada PPIC dan Gudang?',
    choices: [
      {label:'Siapkan distribusi karena sebagian pengujian sudah sesuai',feedback:'Distribusi mengikuti status bets yang berlaku. Penelaah harus menyampaikan investigasi dan ketidakpastian yang masih terbuka.'},
      {label:'Pertahankan status tertahan sambil melengkapi bukti untuk kajian berwenang',feedback:'Rekomendasi menjelaskan mengapa status ditahan, siapa yang menindaklanjuti, dan bukti apa yang perlu diperiksa kembali.'},
      {label:'Abaikan status sampai pengiriman berikutnya',feedback:'Status dan tindakan berikutnya perlu dikomunikasikan agar PPIC dan Gudang menjalankan pengendalian yang konsisten.'},
    ],
    correct: 1,
  },
};

export const reviewRequirements = [
  {room:'documents',label:'Dokumen kasus',step:'document_reviewed'},
  {room:'deviation',label:'Ruang lingkup deviasi',step:'deviation_assessed'},
  {room:'deviation',label:'Rekonsiliasi kemasan',step:'packaging_reconciled'},
  {room:'deviation',label:'Kajian risiko',step:'risk_assessment_recorded'},
  {room:'deviation',label:'Rencana CAPA',step:'capa_drafted'},
  {room:'change',label:'Kajian perubahan',step:'change_assessed'},
  {room:'validation',label:'Kajian kualifikasi',step:'validation_reviewed'},
  {room:'audit',label:'Temuan audit',step:'audit_reviewed'},
] as const;
export const caseDocuments = ['bmr','sop','qc','engineering','packaging'] as const;

export function evidenceReady(state: CaseState, step: string) {
  if (step === 'document_reviewed') return caseDocuments.every(id => Boolean(state.reviewed_documents[id]));
  return state.completed_steps.includes(step);
}

export function hasRoomScenario(room: Area): room is ReviewRoom {
  return room !== 'corridor';
}

export const learningReferences = [
  {title:'Badan POM · Standar CPOB',url:'https://jdih.pom.go.id/view/slide/1564/7/2024/71aee1450231710059711b01712affb8'},
  {title:'ICH Q9(R1) · Manajemen Risiko Mutu',url:'https://database.ich.org/sites/default/files/ICH_Q9%28R1%29_Guideline_Step4_2022_1219.pdf'},
  {title:'ICH Q10 · Sistem Mutu Farmasi',url:'https://database.ich.org/sites/default/files/Q10_Guideline.pdf'},
] as const;
