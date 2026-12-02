export interface FAQItem {
  q: string[];
  a: string;
}

export const viraKnowledgeBase: FAQItem[] = [
  {
    q: ["apa itu cpob", "apa kepanjangan cpob", "jelaskan cpob", "cpob adalah"],
    a: "CPOB singkatan dari Cara Pembuatan Obat yang Baik. Ini adalah standar dari BPOM untuk memastikan bahwa obat dibuat secara konsisten dan memenuhi persyaratan mutu yang ditetapkan."
  },
  {
    q: ["siapa kamu", "kamu siapa", "vira itu siapa", "nama kamu siapa"],
    a: "Saya Vira, Asisten Virtual PharmVR. Saya dirancang untuk memandu Anda memahami standar CPOB dan simulasi fasilitas industri farmasi."
  },
  {
    q: ["apa fungsi ruang produksi", "produksi untuk apa", "jelaskan ruang produksi"],
    a: "Ruang Produksi adalah jantung dari pabrik farmasi. Di area ini, bahan baku diolah menjadi sediaan obat jadi seperti tablet, sirup, atau injeksi dengan kondisi lingkungan yang sangat dijaga."
  },
  {
    q: ["apa itu qc", "quality control", "fungsi qc", "tugas qc"],
    a: "Quality Control (QC) atau Pengawasan Mutu bertugas menguji bahan baku, produk antara, dan produk jadi untuk memastikan semuanya memenuhi standar spesifikasi sebelum diedarkan."
  },
  {
    q: ["apa itu qa", "quality assurance", "fungsi qa", "tugas qa"],
    a: "Quality Assurance (QA) atau Pemastian Mutu bertanggung jawab atas seluruh sistem mutu di pabrik, termasuk audit, validasi, dan memastikan seluruh prosedur CPOB dipatuhi."
  },
  {
    q: ["apa itu ppic", "fungsi ppic", "tugas ppic", "kepanjangan ppic"],
    a: "PPIC (Production Planning and Inventory Control) bertugas merencanakan jadwal produksi dan mengelola persediaan bahan baku agar proses pembuatan obat berjalan efisien tanpa kehabisan stok."
  },
  {
    q: ["apa itu gudang", "fungsi gudang", "penyimpanan"],
    a: "Pada Production Path ini, warehouse berarti Finished Goods Staging: area transfer produk jadi setelah Secondary Packing untuk memverifikasi status QA, segregasi hold/released/reject, stock card, FEFO/FIFO, suhu/RH, dan dispatch readiness. Gudang bahan baku dan bahan kemas dapat dibuat sebagai modul terpisah."
  },
  {
    q: ["apa itu ahu", "hvac", "sistem tata udara"],
    a: "HVAC atau AHU (Air Handling Unit) adalah sistem tata udara yang mengatur suhu, kelembapan, dan kebersihan udara di ruang produksi untuk mencegah kontaminasi pada obat."
  },
  {
    q: ["higiene", "kebersihan diri", "cuci tangan"],
    a: "Higiene personil adalah kewajiban dasar di industri farmasi. Sebelum masuk area produksi, Anda harus mencuci tangan dan memastikan tidak membawa kuman dari luar."
  },
  {
    q: ["gowning", "baju kerja", "pakaian steril"],
    a: "Gowning adalah prosedur penggantian pakaian biasa ke pakaian kerja khusus industri farmasi. Tujuannya adalah melindungi produk dari partikel yang terbawa manusia."
  },
  {
    q: ["mixing", "pencampuran"],
    a: "Proses Mixing bertujuan mencampur bahan aktif dengan bahan tambahan secara homogen agar setiap obat memiliki dosis yang sama tepatnya."
  },
  {
    q: ["tablet press", "cetak tablet", "kempa"],
    a: "Tablet Press adalah mesin yang mengempa campuran serbuk menjadi bentuk tablet yang padat dengan tekanan tinggi."
  },
  {
    q: ["packaging", "pengemasan", "blister"],
    a: "Pengemasan adalah langkah terakhir. Obat dimasukkan ke dalam blister atau botol untuk menjamin stabilitasnya hingga sampai ke tangan pasien."
  },
  {
    q: ["cara masuk", "cara ke ruang", "bagaimana cara teleport", "pindah ruangan"],
    a: "Anda bisa menekan lingkaran teleportasi berwarna biru di lantai untuk berpindah tempat, atau mendekati terminal modul interaktif untuk masuk ke ruangan simulasi spesifik."
  }
];

// Simple keyword matching algorithm
export function askVira(question: string): string {
  const normalized = question.toLowerCase().replace(/[?.,!]/g, "").trim();
  
  if (!normalized) return "Tanyakan sesuatu tentang CPOB atau pabrik farmasi ini kepada saya.";

  // Cari jawaban dengan kecocokan keyword terbanyak
  let bestMatch = "";
  let highestScore = 0;

  for (const item of viraKnowledgeBase) {
    for (const keyword of item.q) {
      if (normalized.includes(keyword)) {
        // Hitung bobot berdasarkan panjang keyword yang cocok
        if (keyword.length > highestScore) {
          highestScore = keyword.length;
          bestMatch = item.a;
        }
      }
    }
  }

  if (bestMatch) {
    return bestMatch;
  }

  // Fallback
  const fallbacks = [
    "Maaf, saya belum mempelajari hal itu. Ada pertanyaan lain seputar CPOB?",
    "Pertanyaan yang bagus, tapi database saya saat ini difokuskan pada pengenalan dasar CPOB dan navigasi PharmVR.",
    "Bisa tolong ulangi dengan kata kunci yang berbeda? Misalnya tentang Produksi, QC, atau Gudang."
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

// Global Text-to-Speech Function
export function speakVira(text: string) {
  if (!('speechSynthesis' in window)) return;

  const performSpeak = () => {
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    
    // Parameter untuk suara wanita muda, berpendidikan, dan ramah
    utterance.rate = 1.05; // Sedikit lebih cepat untuk kesan cerdas
    utterance.pitch = 1.15; // Sedikit lebih tinggi untuk kesan wanita muda
    utterance.volume = 1.0;
    
    const voices = window.speechSynthesis.getVoices();
    
    // Log untuk debugging (bisa dilihat di Console F12)
    console.log("Daftar Suara Tersedia:", voices.map(v => `${v.name} (${v.lang})`));
    
    // Prioritas Suara Wanita Indonesia Berpendidikan:
    const idVoice = 
      // 1. Microsoft Gadis (Windows Desktop - Jernih)
      voices.find(v => (v.lang.includes('id') || v.lang.includes('ID')) && v.name.includes('Gadis')) ||
      // 2. Google Bahasa Indonesia (Android/Chrome - Modern)
      voices.find(v => (v.lang.includes('id') || v.lang.includes('ID')) && v.name.includes('Google')) ||
      // 3. Damayanti (Apple/iOS - Elegan)
      voices.find(v => (v.lang.includes('id') || v.lang.includes('ID')) && v.name.includes('Damayanti')) ||
      // 4. Suara Indonesia apapun yang mengandung 'female' atau 'wanita'
      voices.find(v => (v.lang.includes('id') || v.lang.includes('ID')) && (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('wanita'))) ||
      // 5. Terakhir, cari bahasa Indonesia apapun
      voices.find(v => v.lang.includes('id') || v.lang.includes('ID'));

    if (idVoice) {
      utterance.voice = idVoice;
      console.log("Suara Terpilih:", idVoice.name);
    } else {
      console.warn("Peringatan: Suara Bahasa Indonesia tidak ditemukan di sistem ini. Menggunakan suara default browser.");
    }

    utterance.onstart = () => window.dispatchEvent(new CustomEvent('vira-speak-start', { detail: { text } }));
    utterance.onend = () => window.dispatchEvent(new CustomEvent('vira-speak-end'));
    utterance.onerror = () => window.dispatchEvent(new CustomEvent('vira-speak-end'));

    window.speechSynthesis.speak(utterance);
  };

  // Kadang voices belum load saat pertama kali dipanggil (async)
  if (window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.onvoiceschanged = () => {
      performSpeak();
      window.speechSynthesis.onvoiceschanged = null; // Clean up
    };
  } else {
    performSpeak();
  }
}
