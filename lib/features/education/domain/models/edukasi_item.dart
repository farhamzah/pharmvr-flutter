enum EdukasiType { video, document, module }

class EdukasiItem {
  final String id;
  final String title;
  final String description;
  final String? thumbnailUrl;
  final String contentUrl;
  final EdukasiType type;
  final int durationMinutes;
  final String courseModule;

  const EdukasiItem({
    required this.id,
    required this.title,
    required this.description,
    this.thumbnailUrl,
    required this.contentUrl,
    required this.type,
    required this.durationMinutes,
    required this.courseModule,
  });

  // Future backend serialization
  factory EdukasiItem.fromJson(Map<String, dynamic> json) {
    EdukasiType type;
    switch (json['type']) {
      case 'video':
        type = EdukasiType.video;
        break;
      case 'module':
        type = EdukasiType.module;
        break;
      default:
        type = EdukasiType.document;
    }
    return EdukasiItem(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String,
      thumbnailUrl: json['thumbnail_url'] as String?,
      contentUrl: json['content_url'] as String,
      type: type,
      durationMinutes: json['duration_minutes'] as int? ?? 5,
      courseModule: json['course_module'] as String? ?? 'General CPOB',
    );
  }

  // Mock data for initial frontend build
  static List<EdukasiItem> mockList() {
    return [
      // ── MODULES ──
      const EdukasiItem(
        id: 'PH-CPOB-01',
        title: 'Hygiene & Personnel Preparation',
        description:
            'Modul Production Path untuk hygiene personel, kebersihan tangan, dan persiapan sebelum memasuki area produksi tablet non-steril.',
        thumbnailUrl: null,
        contentUrl: '',
        type: EdukasiType.module,
        durationMinutes: 20,
        courseModule: 'CPOB Non-Sterile Tablet',
      ),
      const EdukasiItem(
        id: 'PH-CPOB-03A',
        title: 'Raw Material Warehouse / Gudang Bahan Baku',
        description:
            'Pelajari receiving, quarantine, QC sampling, released/rejected status, FEFO, stock card, suhu/RH, dan transfer bahan baku menuju Weighing.',
        thumbnailUrl: null,
        contentUrl: '',
        type: EdukasiType.module,
        durationMinutes: 25,
        courseModule: 'CPOB Non-Sterile Tablet',
      ),
      const EdukasiItem(
        id: 'PH-CPOB-07',
        title: 'Tabletting',
        description:
            'Pelajari setup mesin tablet, kontrol bobot dan kekerasan, inspeksi in-process, serta dokumentasi kompresi tablet.',
        thumbnailUrl: null,
        contentUrl: '',
        type: EdukasiType.module,
        durationMinutes: 35,
        courseModule: 'CPOB Non-Sterile Tablet',
      ),
      const EdukasiItem(
        id: 'PH-CPOB-11',
        title: 'Finished Goods Staging / Transfer Produk Jadi',
        description:
            'Pelajari staging produk jadi setelah Secondary Packing: verifikasi status QA, segregasi hold/released/reject, FEFO/FIFO, stock card, suhu/RH, dan dispatch readiness. Ini bukan gudang bahan baku atau bahan kemas.',
        thumbnailUrl: null,
        contentUrl: '',
        type: EdukasiType.module,
        durationMinutes: 20,
        courseModule: 'CPOB Non-Sterile Tablet',
      ),
      const EdukasiItem(
        id: 'PH-CPOB-12',
        title: 'Report & Certificate',
        description:
            'Review laporan Production Path 12/12 dan sertifikat digital setelah seluruh post-test selesai.',
        thumbnailUrl: null,
        contentUrl: '',
        type: EdukasiType.module,
        durationMinutes: 15,
        courseModule: 'CPOB Non-Sterile Tablet',
      ),
      // ── VIDEOS ──
      const EdukasiItem(
        id: '1',
        title: 'Pengenalan CPOB Dasar',
        description:
            'Video pengenalan konsep dasar Cara Pembuatan Obat yang Baik.',
        thumbnailUrl:
            'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&q=80',
        contentUrl: 'https://example.com/video1.mp4',
        type: EdukasiType.video,
        durationMinutes: 12,
        courseModule: 'Module 1',
      ),
      const EdukasiItem(
        id: '3',
        title: 'Peralatan Lab Kromatografi',
        description: 'Pengenalan alat dan tata cara kalibrasi dasar HPLC.',
        thumbnailUrl:
            'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?w=800&q=80',
        contentUrl: 'https://example.com/video2.mp4',
        type: EdukasiType.video,
        durationMinutes: 24,
        courseModule: 'Module 3',
      ),
      const EdukasiItem(
        id: '4',
        title: 'Panduan Gowning & Airlock',
        description:
            'Langkah demonstrasi gowning dan airlock untuk area produksi tablet non-steril.',
        thumbnailUrl:
            'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=800&q=80',
        contentUrl: 'https://example.com/video3.mp4',
        type: EdukasiType.video,
        durationMinutes: 18,
        courseModule: 'Module 1',
      ),
      // ── DOCUMENTS ──
      const EdukasiItem(
        id: '2',
        title: 'SOP Line Clearance Produksi Tablet',
        description:
            'Dokumen standar line clearance, status ruangan, dan pencegahan kontaminasi silang pada produksi tablet.',
        thumbnailUrl: null,
        contentUrl: 'https://example.com/doc1.pdf',
        type: EdukasiType.document,
        durationMinutes: 15,
        courseModule: 'Module 2',
      ),
      const EdukasiItem(
        id: '5',
        title: 'Checklist Validasi Mesin',
        description:
            'Formulir checklist untuk validasi kualifikasi Kinerja (PQ).',
        thumbnailUrl: null,
        contentUrl: 'https://example.com/doc2.pdf',
        type: EdukasiType.document,
        durationMinutes: 5,
        courseModule: 'Module 4',
      ),
    ];
  }
}
