class LearningModule {
  final int id;
  final String code;
  final int? trainingModuleId;
  final String title;
  final String slug;
  final String type; // module, video, document
  final String sourceType; // upload, external
  final String category;
  final String level;
  final String description;
  final String? shortSummary;
  final String? prerequisites;
  final String? relatedMaterials;
  final String? aiContext;
  final String? thumbnailUrl;
  final String? thumbnailType;
  final String? sceneSlug;
  final String? route;
  final int? order;
  final String status;
  final String? fileUrl;
  final String? videoUrl;
  final String? videoId;
  final int? durationMinutes;
  final int? pagesCount;
  final String? ctaLabel;
  final Map<String, dynamic>? learningPath;
  final Map<String, dynamic>? recommendedAction;
  final JourneyProgress? journey;

  LearningModule({
    required this.id,
    required this.code,
    this.trainingModuleId,
    required this.title,
    required this.slug,
    required this.type,
    this.sourceType = 'external',
    required this.category,
    required this.level,
    required this.description,
    this.shortSummary,
    this.prerequisites,
    this.relatedMaterials,
    this.aiContext,
    this.thumbnailUrl,
    this.thumbnailType,
    this.sceneSlug,
    this.route,
    this.order,
    this.status = 'available',
    this.fileUrl,
    this.videoUrl,
    this.videoId,
    this.durationMinutes,
    this.pagesCount,
    this.ctaLabel,
    this.learningPath,
    this.recommendedAction,
    this.journey,
  });

  factory LearningModule.fromJson(Map<String, dynamic> json) {
    return LearningModule(
      id: json['id'] as int,
      code: json['code'] as String? ?? 'N/A',
      trainingModuleId: json['training_module_id'] as int?,
      title: json['title'] as String? ?? 'Untitled',
      slug: json['slug'] as String? ?? '',
      type: json['type'] as String? ?? 'module',
      sourceType: json['source_type'] as String? ?? 'external',
      category:
          json['category'] as String? ??
          json['related_topic'] as String? ??
          'General',
      level: json['level'] as String? ?? 'Beginner',
      description: json['description'] as String? ?? '',
      shortSummary: json['short_summary'] as String?,
      prerequisites: json['prerequisites'] as String?,
      relatedMaterials: json['related_materials'] as String?,
      aiContext: json['ai_context'] as String?,
      thumbnailUrl: json['thumbnail_url'] as String?,
      thumbnailType: json['thumbnail_type'] as String?,
      sceneSlug: _readString(json, ['scene_slug', 'sceneSlug']),
      route: _readString(json, [
        'route',
        'vr_route',
        'vrRoute',
        'webxr_route',
        'webxrRoute',
      ]),
      order: json['order'] as int?,
      status: json['status'] as String? ?? 'available',
      fileUrl: json['file_url'] as String?,
      videoUrl: json['video_url'] as String?,
      videoId: json['video_id'] as String?,
      durationMinutes: json['duration_minutes'] as int?,
      pagesCount: json['pages_count'] as int?,
      ctaLabel: json['cta_label'] as String?,
      learningPath: json['learning_path'] as Map<String, dynamic>?,
      recommendedAction: json['recommended_action'] as Map<String, dynamic>?,
      journey: json['journey'] != null
          ? JourneyProgress.fromJson(json['journey'] as Map<String, dynamic>)
          : null,
    );
  }

  static String? _readString(Map<String, dynamic> json, List<String> keys) {
    for (final key in keys) {
      final value = json[key];
      if (value == null) continue;
      final text = value.toString().trim();
      if (text.isNotEmpty) return text;
    }
    return null;
  }

  String? get effectiveThumbnailUrl {
    if (thumbnailUrl != null && thumbnailUrl!.isNotEmpty) {
      return thumbnailUrl;
    }
    if (type == 'video' && videoId != null && videoId!.isNotEmpty) {
      return 'https://i.ytimg.com/vi/$videoId/hqdefault.jpg';
    }
    return null;
  }

  String? get webXrRoute {
    final explicitRoute = route?.trim();
    if (explicitRoute != null && explicitRoute.startsWith('/scene/')) {
      return explicitRoute;
    }

    final slug = sceneSlug?.trim();
    if (slug != null && slug.isNotEmpty) {
      return '/scene/$slug';
    }

    return null;
  }

  static String? webXrRouteForSceneSlug(String value) {
    final slug = value.trim();
    if (slug.isEmpty) return null;

    final hasScene = productionPathFallback().any(
      (module) => module.sceneSlug == slug,
    );

    return hasScene ? '/scene/$slug' : null;
  }

  static List<LearningModule> productionPathFallback() {
    const modules = [
      (
        'gmp_standard_room',
        'PH-CPOB-00',
        'GMP Standard Room',
        20,
        'gmp_standard_room',
      ),
      (
        'hygiene',
        'PH-CPOB-01',
        'Hygiene & Personnel Preparation',
        20,
        'hygiene',
      ),
      (
        'gowning_airlock',
        'PH-CPOB-02',
        'Gowning & Airlock Procedure',
        25,
        'gowning',
      ),
      (
        'production_corridor',
        'PH-CPOB-03',
        'Production Corridor & Material Flow',
        25,
        'production_corridor',
      ),
      (
        'raw_material_warehouse',
        'PH-CPOB-03A',
        'Raw Material Warehouse / Gudang Bahan Baku',
        25,
        'raw_material_warehouse',
      ),
      ('weighing', 'PH-CPOB-04', 'Weighing & Dispensing', 30, 'weighing'),
      ('granulation', 'PH-CPOB-05', 'Granulation Process', 35, 'granulation'),
      ('final_mixing', 'PH-CPOB-06', 'Final Mixing', 30, 'final_mixing'),
      ('tabletting', 'PH-CPOB-07', 'Tabletting', 35, 'tabletting'),
      ('coating', 'PH-CPOB-08', 'Coating', 35, 'coating'),
      ('blistering', 'PH-CPOB-09', 'Blistering', 30, 'blistering'),
      (
        'secondary_packing',
        'PH-CPOB-10',
        'Secondary Packing',
        30,
        'secondary_packing',
      ),
      (
        'warehouse',
        'PH-CPOB-11',
        'Finished Goods Staging / Transfer Produk Jadi',
        20,
        'warehouse',
      ),
      ('report_certificate', 'PH-CPOB-12', 'Report & Certificate', 15, ''),
    ];

    return [
      for (final (index, item) in modules.indexed)
        LearningModule(
          id: index + 1,
          code: item.$2,
          title: item.$3,
          slug: item.$1,
          type: 'module',
          sourceType: 'local_fallback',
          category: item.$1 == 'gmp_standard_room'
              ? 'Foundation / Dasar CPOB'
              : 'CPOB Non-Sterile Tablet',
          level: index < 4 ? 'Beginner' : 'Intermediate',
          description: item.$1 == 'gmp_standard_room'
              ? 'Ruang Standar CPOB untuk mempelajari lantai, dinding, sudut lengkung, HVAC, tekanan ruang, signage, airlock, dan kesiapan peralatan sebelum masuk Production Path.'
              : item.$1 == 'report_certificate'
              ? 'Review laporan Production Path 12/12 dan sertifikat digital setelah seluruh post-test selesai.'
              : item.$1 == 'raw_material_warehouse'
              ? 'Gudang bahan baku sebelum Weighing: receiving, quarantine, QC sampling, status released/rejected, FEFO, stock card, suhu/RH, dan transfer material.'
              : item.$1 == 'warehouse'
              ? 'Staging produk jadi setelah Secondary Packing: verifikasi status QA, stock card, FEFO/FIFO, dan dispatch readiness. Ini bukan gudang bahan baku atau bahan kemas.'
              : 'Modul Production Path CPOB non-steril tablet untuk tahap ${item.$3}.',
          durationMinutes: item.$4,
          sceneSlug: item.$5.isEmpty ? null : item.$5,
          route: item.$1 == 'report_certificate'
              ? '/vr/production-path-report'
              : null,
          order: index + 1,
          thumbnailType: item.$5.isEmpty ? item.$1 : item.$5,
        ),
    ];
  }
}

class JourneyStep {
  final String status; // locked, available, passed, failed, completed
  final String label;

  JourneyStep({required this.status, required this.label});

  factory JourneyStep.fromJson(Map<String, dynamic> json) {
    return JourneyStep(
      status: json['status'] as String? ?? 'locked',
      label: json['label'] as String? ?? '',
    );
  }
}

class JourneyProgress {
  final JourneyStep preTest;
  final JourneyStep vrSim;
  final JourneyStep postTest;
  final String? lastActiveStep;

  JourneyProgress({
    required this.preTest,
    required this.vrSim,
    required this.postTest,
    this.lastActiveStep,
  });

  factory JourneyProgress.fromJson(Map<String, dynamic> json) {
    return JourneyProgress(
      preTest: JourneyStep.fromJson(json['pre_test'] as Map<String, dynamic>),
      vrSim: JourneyStep.fromJson(json['vr_sim'] as Map<String, dynamic>),
      postTest: JourneyStep.fromJson(json['post_test'] as Map<String, dynamic>),
      lastActiveStep: json['last_active_step'] as String?,
    );
  }
}
