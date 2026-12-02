/**
 * ViraKnowledgeBase.ts
 * 
 * Knowledge base lokal untuk Vira AI Assistant PharmVR.
 * Siap dikembangkan ke API backend: Gemini, OpenAI, atau server PharmVR.
 */

export interface KnowledgeEntry {
  keywords: string[];
  answer: string;
}

// ─── DATA PENGETAHUAN LOKAL ───────────────────────────────────────────────────
const knowledgeBase: KnowledgeEntry[] = [
  {
    keywords: ['halo', 'hai', 'hi', 'selamat', 'apa kabar', 'permisi'],
    answer: 'Halo! Saya Vira, asisten virtual PharmVR. Senang bisa membantu Anda. Ada yang ingin Anda tanyakan tentang proses industri farmasi?',
  },
  {
    keywords: ['pharmvr', 'aplikasi', 'tentang', 'apa ini', 'ini apa'],
    answer: 'PharmVR adalah aplikasi Virtual Reality untuk pembelajaran farmasi industri. Melalui simulasi ini, Anda akan memahami alur kerja nyata di industri farmasi, mulai dari lobi, gowning, ruang produksi, QC, hingga pengiriman produk, semua sesuai standar CPOB dan GMP.',
  },
  {
    keywords: ['cpob', 'cara pembuatan obat yang baik'],
    answer: 'CPOB adalah singkatan dari Cara Pembuatan Obat yang Baik. Ini adalah standar resmi dari BPOM Indonesia yang mengatur seluruh proses pembuatan obat agar aman, berkualitas, dan efektif. CPOB mencakup standar personel, bangunan, peralatan, dokumentasi, produksi, hingga distribusi.',
  },
  {
    keywords: ['gmp', 'good manufacturing practice'],
    answer: 'GMP atau Good Manufacturing Practice adalah pedoman internasional untuk pembuatan produk farmasi yang baik. GMP memastikan setiap produk dibuat secara konsisten sesuai standar mutu. CPOB di Indonesia adalah implementasi dari GMP internasional yang disesuaikan dengan regulasi lokal.',
  },
  {
    keywords: ['produksi', 'ruang produksi', 'manufacturing'],
    answer: 'Ruang Produksi adalah jantung dari pabrik farmasi. Di area ini, bahan baku diolah menjadi produk obat jadi seperti tablet, kapsul, sirup, atau injeksi. Prosesnya meliputi penimbangan, pencampuran, granulasi, tablet press, hingga coating, semuanya dikerjakan di bawah kondisi lingkungan yang sangat terkontrol sesuai CPOB.',
  },
  {
    keywords: ['qc', 'quality control', 'pengawasan mutu', 'pemeriksaan mutu'],
    answer: 'Quality Control atau QC adalah divisi yang bertanggung jawab melakukan pemeriksaan dan pengujian terhadap bahan baku, produk antara, dan produk jadi. QC memastikan setiap produk memenuhi spesifikasi sebelum disetujui untuk distribusi. Tanpa persetujuan QC, produk tidak boleh dilepaskan ke pasaran.',
  },
  {
    keywords: ['qa', 'quality assurance', 'pemastian mutu'],
    answer: 'Quality Assurance atau QA adalah divisi yang bertanggung jawab memastikan seluruh sistem mutu di pabrik berjalan dengan baik. QA melakukan audit internal, validasi proses, review batch record, dan memastikan setiap produk memenuhi standar CPOB sebelum batch release.',
  },
  {
    keywords: ['ppic', 'production planning', 'perencanaan produksi', 'inventory'],
    answer: 'PPIC atau Production Planning and Inventory Control bertugas merencanakan jadwal produksi dan mengendalikan stok bahan baku maupun produk jadi. PPIC memastikan alur produksi berjalan lancar, tidak kekurangan bahan, dan produk tersedia tepat waktu.',
  },
  {
    keywords: ['gudang', 'warehouse', 'penyimpanan', 'storage'],
    answer: 'Pada Production Path ini, scene warehouse berarti Finished Goods Staging: area transfer produk jadi setelah Secondary Packing untuk cek status QA, segregasi hold/released/reject, stock card, FEFO/FIFO, suhu/RH, dan dispatch readiness. Gudang bahan baku dan gudang bahan kemas sebaiknya menjadi modul terpisah.',
  },
  {
    keywords: ['purchasing', 'pengadaan', 'pembelian'],
    answer: 'Purchasing atau divisi Pengadaan bertugas memilih pemasok, melakukan pembelian bahan baku dan bahan kemas, serta memastikan semua bahan yang masuk memenuhi spesifikasi yang ditetapkan oleh QC dan QA.',
  },
  {
    keywords: ['engineering', 'teknik', 'maintenance', 'perawatan', 'fasilitas'],
    answer: 'Divisi Engineering bertanggung jawab atas pemeliharaan mesin, peralatan, fasilitas bangunan, sistem utilitas seperti HVAC, sistem air murni, serta compressed air. Engineering memastikan semua fasilitas selalu dalam kondisi siap operasional.',
  },
  {
    keywords: ['gowning', 'pakaian kerja', 'apd', 'baju', 'seragam'],
    answer: 'Gowning adalah proses mengenakan pakaian kerja dan Alat Pelindung Diri (APD) sesuai standar area produksi. Prosedur gowning penting untuk mencegah kontaminasi dari personel ke produk. Setiap area produksi memiliki standar pakaian yang berbeda sesuai tingkat kebersihannya.',
  },
  {
    keywords: ['loker', 'locker', 'change room'],
    answer: 'Loker atau change room adalah area transisi sebelum masuk ke ruang produksi. Di sini, personel melepas pakaian luar dan mengenakan pakaian produksi sesuai prosedur. Loker dirancang untuk mencegah kontaminasi silang antara area luar dan area produksi.',
  },
  {
    keywords: ['hygiene', 'kebersihan', 'cuci tangan', 'sanitasi'],
    answer: 'Prosedur hygiene di industri farmasi sangat ketat. Sebelum masuk area produksi, personel wajib mencuci tangan sesuai prosedur, menggunakan hand sanitizer, dan memastikan tidak membawa benda asing ke dalam area produksi.',
  },
  {
    keywords: ['ruang timbang', 'timbang', 'weighing', 'penimbangan'],
    answer: 'Ruang Timbang adalah area khusus untuk menimbang bahan baku sesuai formula yang tercantum dalam Batch Record. Ruang ini biasanya dilengkapi dengan Laminar Air Flow untuk mencegah kontaminasi, dan semua penimbangan harus dilakukan oleh dua orang (four-eye principle).',
  },
  {
    keywords: ['packaging', 'pengemasan', 'kemas', 'packing'],
    answer: 'Area Packaging adalah tempat produk dikemas menjadi bentuk akhir yang siap dipasarkan. Proses ini mencakup pengisian ke blister atau botol, pelabelan, pemberian batch number dan expired date, serta pemeriksaan akhir sebelum produk dikirim ke gudang produk jadi.',
  },
  {
    keywords: ['batch record', 'catatan bets', 'dokumen produksi'],
    answer: 'Batch Record adalah dokumen lengkap yang mencatat seluruh proses pembuatan satu batch produk, mulai dari bahan baku yang digunakan, parameter proses, hasil pemeriksaan IPC, hingga persetujuan QA. Batch Record adalah bukti bahwa suatu produk dibuat sesuai prosedur yang telah divalidasi.',
  },
  {
    keywords: ['ipc', 'in-process control', 'pemeriksaan proses'],
    answer: 'IPC atau In-Process Control adalah pemeriksaan yang dilakukan selama proses produksi berlangsung untuk memastikan produk tetap memenuhi standar di setiap tahap. Contohnya adalah pemeriksaan kekerasan tablet, bobot rata-rata, kerapuhan, dan ketebalan.',
  },
  {
    keywords: ['qc checkpoint', 'checkpoint', 'titik pemeriksaan'],
    answer: 'QC Checkpoint adalah titik pemeriksaan mutu yang harus dilalui produk sebelum bisa lanjut ke tahap berikutnya. Jika produk tidak lolos QC checkpoint, produk akan ditahan dan dilakukan investigasi sebelum keputusan selanjutnya dibuat oleh QA.',
  },
  {
    keywords: ['hvac', 'ahu', 'tata udara', 'air handling'],
    answer: 'HVAC atau sistem tata udara adalah infrastruktur penting di pabrik farmasi. Sistem ini mengatur suhu, kelembapan, dan jumlah partikel di udara untuk memenuhi standar cleanroom. Kegagalan HVAC dapat menyebabkan seluruh area produksi harus dihentikan.',
  },
  {
    keywords: ['teleport', 'pindah', 'pergi ke', 'bagaimana cara', 'navigasi'],
    answer: 'Untuk berpindah tempat di PharmVR, Anda bisa menekan titik teleportasi berwarna biru yang ada di lantai. Selain itu, Anda bisa mengklik ikon modul di terminal interaktif untuk langsung masuk ke area yang ingin dipelajari.',
  },
];

// ─── FUNGSI PENCARIAN JAWABAN ─────────────────────────────────────────────────

/**
 * Mencari jawaban dari knowledge base lokal berdasarkan keyword.
 * Mengembalikan jawaban dengan skor kecocokan tertinggi.
 */
export function findLocalAnswer(question: string): string | null {
  const normalized = question.toLowerCase().replace(/[?!.,]/g, '').trim();
  if (!normalized) return null;

  let bestAnswer = '';
  let highestScore = 0;

  for (const entry of knowledgeBase) {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (normalized.includes(keyword)) {
        score += keyword.length; // Keyword lebih panjang = skor lebih tinggi
      }
    }
    if (score > highestScore) {
      highestScore = score;
      bestAnswer = entry.answer;
    }
  }

  return highestScore > 0 ? bestAnswer : null;
}

// ─── PLACEHOLDER UNTUK AI BACKEND (SIAP DIKEMBANGKAN) ────────────────────────

/**
 * [PLACEHOLDER] Terhubung ke AI backend: Gemini, OpenAI, atau server PharmVR.
 * 
 * Cara mengembangkan:
 * - Ganti implementasi ini dengan fetch/axios ke API AI Anda.
 * - Contoh Gemini: POST https://generativelanguage.googleapis.com/v1beta/models/...
 * - Contoh OpenAI: POST https://api.openai.com/v1/chat/completions
 * - Sertakan context PharmVR sebagai system prompt.
 */
export async function askAIBackend(question: string): Promise<string> {
  // TODO: Implementasi API call ke Gemini / OpenAI / Backend PharmVR
  // Contoh:
  // const response = await fetch('/api/vira/ask', {
  //   method: 'POST',
  //   body: JSON.stringify({ question, context: 'PharmVR CPOB training' }),
  // });
  // const data = await response.json();
  // return data.answer;

  return 'Maaf, saya belum memiliki informasi itu di knowledge base PharmVR. Bagian ini nantinya bisa dihubungkan ke AI backend seperti Gemini, OpenAI, atau server PharmVR untuk menjawab pertanyaan yang lebih kompleks.';
}

/**
 * Fungsi utama: Cari jawaban lokal dulu, baru backend.
 */
export async function getViraAnswer(question: string): Promise<string> {
  const localAnswer = findLocalAnswer(question);
  if (localAnswer) return localAnswer;
  return askAIBackend(question);
}
