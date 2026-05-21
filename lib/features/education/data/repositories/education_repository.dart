import 'package:dio/dio.dart';
import '../../domain/models/learning_module.dart';

class EducationRepository {
  final Dio _dio;

  EducationRepository(this._dio);

  Future<List<LearningModule>> getModules({String? type}) async {
    try {
      final response = await _dio.get(
        '/education/modules',
        queryParameters: type != null ? {'content_type': type} : null,
      );
      final List data = response.data['data'];
      return data.map((json) => LearningModule.fromJson(json)).toList();
    } catch (_) {
      final fallback = LearningModule.productionPathFallback();
      if (type == null) return fallback;
      return fallback.where((item) => item.type == type).toList();
    }
  }

  Future<EducationDetail> getModuleDetail(String slug) async {
    try {
      final response = await _dio.get('/education/modules/$slug');
      final module = LearningModule.fromJson(response.data['data']);
      final relatedData = response.data['related_content'] as List? ?? [];
      final relatedContent = relatedData.map((e) => LearningModule.fromJson(e)).toList();

      return EducationDetail(
        module: module,
        relatedContent: relatedContent,
      );
    } catch (_) {
      final fallback = LearningModule.productionPathFallback();
      final module = fallback.firstWhere(
        (item) => item.slug == slug || item.sceneSlug == slug,
        orElse: () => fallback.first,
      );
      return EducationDetail(
        module: module,
        relatedContent: fallback.where((item) => item.slug != module.slug).take(3).toList(),
      );
    }
  }
}

class EducationDetail {
  final LearningModule module;
  final List<LearningModule> relatedContent;

  EducationDetail({
    required this.module,
    required this.relatedContent,
  });
}
