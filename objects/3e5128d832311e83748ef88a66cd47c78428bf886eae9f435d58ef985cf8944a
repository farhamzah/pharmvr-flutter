import { apiFetch } from '../core/config/runtime';
/**
 * Knowledge Base for VIRA AI in Warehouse Module
 */
export interface ViraResponse {
  answer: string;
  highlightArea?: string; // ID of the zone to highlight
  action?: string; // Optional custom action
}

export const WAREHOUSE_KNOWLEDGE: Record<string, ViraResponse> = {
  "apa itu quarantine area": {
    answer: "Quarantine Area adalah zona penyimpanan sementara untuk bahan baku yang baru datang. Di sini, bahan menunggu pemeriksaan QC dan keputusan QA sebelum boleh digunakan dalam produksi.",
    highlightArea: "quarantine"
  },
  "mengapa bahan tidak boleh langsung masuk approved": {
    answer: "Sesuai standar CPOB, setiap bahan harus diuji identitas dan kemurniannya terlebih dahulu. Jika langsung masuk ke Approved Storage, berisiko terjadi penggunaan bahan yang salah atau terkontaminasi.",
    highlightArea: "approved"
  },
  "apa fungsi sampling booth": {
    answer: "Sampling Booth adalah area bersih bertekanan negatif yang digunakan untuk mengambil sampel bahan baku. Ini mencegah kontaminasi silang antara bahan dan lingkungan luar.",
    highlightArea: "sampling"
  },
  "apa bedanya approved dan quarantine": {
    answer: "Quarantine (Kuning) berarti bahan sedang menunggu hasil uji. Approved (Hijau) berarti bahan sudah lulus uji dan siap digunakan. Rejected (Merah) berarti bahan tidak memenuhi syarat dan harus dipisahkan.",
    highlightArea: "quarantine"
  },
  "apa itu fefo": {
    answer: "FEFO (First Expired First Out) adalah prinsip pengeluaran bahan berdasarkan tanggal kedaluwarsa terdekat. Hal ini kritikal untuk mencegah adanya bahan kedaluwarsa yang masuk ke jalur produksi.",
    highlightArea: "approved"
  },
  "apa fungsi coa": {
    answer: "Certificate of Analysis (CoA) adalah dokumen yang menyatakan spesifikasi mutu bahan baku. Kita harus mencocokkan data fisik dengan CoA saat penerimaan barang.",
    highlightArea: "receiving"
  },
  "mengapa suhu harus dipantau": {
    answer: "Banyak bahan farmasi sangat sensitif terhadap suhu dan kelembapan. Perubahan kondisi penyimpanan dapat merusak stabilitas dan efikasi bahan obat.",
    highlightArea: "cold_room"
  },
  "risiko mix-up": {
    answer: "Mix-up adalah risiko tertukarnya bahan yang berbeda karena identitas atau pelabelan yang buruk. Hal ini bisa berakibat fatal bagi pasien jika obat diproduksi dengan bahan yang salah.",
    highlightArea: "qa_desk"
  }
};

/**
 * Service to simulate AI Chat Logic
 * Ready for integration with Laravel API / RAG
 */
export class ViraKnowledgeService {
  // Simulating: POST /api/v1/ai/chat
  static async ask(question: string, context: any = {}): Promise<ViraResponse> {
    const q = question.toLowerCase();
    
    // Simple local matching for MVP
    for (const key in WAREHOUSE_KNOWLEDGE) {
      if (q.includes(key)) {
        return WAREHOUSE_KNOWLEDGE[key];
      }
    }

    return {
      answer: "Maaf, saya belum memiliki informasi detail mengenai hal tersebut. Anda bisa bertanya tentang Karantina, Sampling, FEFO, atau CoA.",
      highlightArea: undefined
    };
  }

  /**
   * Future implementation for real API
   */
  static async askRemote(question: string, userId: string, moduleId: string): Promise<ViraResponse> {
    const response = await apiFetch('/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, module_id: moduleId, question })
    });
    return response.json();
  }
}
