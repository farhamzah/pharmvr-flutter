class ProductionPathReport {
  final String productionPathSlug;
  final String productionPathTitle;
  final bool productionPathCompleted;
  final int totalScenes;
  final int completedScenes;
  final List<String> completedSceneSlugs;
  final String? lastCompletedScene;
  final DateTime? generatedAt;
  final List<ProductionSceneResult> sceneResults;
  final int totalHotspotsVisited;
  final int totalReflectionsCompleted;
  final double? averageScore;
  final ProductionPathCertificate certificate;

  const ProductionPathReport({
    required this.productionPathSlug,
    required this.productionPathTitle,
    required this.productionPathCompleted,
    required this.totalScenes,
    required this.completedScenes,
    required this.completedSceneSlugs,
    required this.lastCompletedScene,
    required this.generatedAt,
    required this.sceneResults,
    required this.totalHotspotsVisited,
    required this.totalReflectionsCompleted,
    required this.averageScore,
    required this.certificate,
  });

  double? get averageScorePercent {
    final value = averageScore;
    if (value == null) return null;
    return value.clamp(0, 100).toDouble();
  }

  factory ProductionPathReport.fromJson(Map<String, dynamic> json) {
    final sceneResultsJson = json['scene_results'];
    final completedSlugsJson = json['completed_scene_slugs'];

    return ProductionPathReport(
      productionPathSlug:
          json['production_path_slug']?.toString() ??
          'solid_dosage_non_sterile',
      productionPathTitle:
          json['production_path_title']?.toString() ??
          'Non-Sterile Solid Dosage Production Path',
      productionPathCompleted: json['production_path_completed'] == true,
      totalScenes: (json['total_scenes'] as num?)?.toInt() ?? 12,
      completedScenes: (json['completed_scenes'] as num?)?.toInt() ?? 0,
      completedSceneSlugs: completedSlugsJson is List
          ? completedSlugsJson.map((item) => item.toString()).toList()
          : const [],
      lastCompletedScene: json['last_completed_scene']?.toString(),
      generatedAt: DateTime.tryParse(json['generated_at']?.toString() ?? ''),
      sceneResults: sceneResultsJson is List
          ? sceneResultsJson
                .whereType<Map>()
                .map(
                  (item) => ProductionSceneResult.fromJson(
                    Map<String, dynamic>.from(item),
                  ),
                )
                .toList()
          : const [],
      totalHotspotsVisited:
          (json['total_hotspots_visited'] as num?)?.toInt() ?? 0,
      totalReflectionsCompleted:
          (json['total_reflections_completed'] as num?)?.toInt() ?? 0,
      averageScore: (json['average_score'] as num?)?.toDouble(),
      certificate: ProductionPathCertificate.fromJson(
        Map<String, dynamic>.from((json['certificate'] as Map?) ?? const {}),
      ),
    );
  }
}

class ProductionSceneResult {
  final String sceneSlug;
  final String title;
  final bool completed;
  final DateTime? completedAt;
  final double? score;
  final String? completionType;

  const ProductionSceneResult({
    required this.sceneSlug,
    required this.title,
    required this.completed,
    required this.completedAt,
    required this.score,
    required this.completionType,
  });

  double? get scorePercent {
    final value = score;
    if (value == null) return null;
    return value.clamp(0, 100).toDouble();
  }

  factory ProductionSceneResult.fromJson(Map<String, dynamic> json) {
    return ProductionSceneResult(
      sceneSlug: json['scene_slug']?.toString() ?? '',
      title:
          json['title']?.toString() ??
          json['scene_slug']?.toString() ??
          'Scene',
      completed: json['completed'] == true,
      completedAt: DateTime.tryParse(json['completed_at']?.toString() ?? ''),
      score: (json['score'] as num?)?.toDouble(),
      completionType: json['completion_type']?.toString(),
    );
  }
}

class ProductionPathCertificate {
  final bool eligible;
  final String status;
  final String? certificateId;
  final DateTime? issuedAt;
  final String? downloadUrl;

  const ProductionPathCertificate({
    required this.eligible,
    required this.status,
    required this.certificateId,
    required this.issuedAt,
    required this.downloadUrl,
  });

  factory ProductionPathCertificate.fromJson(Map<String, dynamic> json) {
    return ProductionPathCertificate(
      eligible: json['eligible'] == true,
      status: json['status']?.toString() ?? 'not_eligible',
      certificateId: json['certificate_id']?.toString(),
      issuedAt: DateTime.tryParse(json['issued_at']?.toString() ?? ''),
      downloadUrl: json['download_url']?.toString(),
    );
  }
}
