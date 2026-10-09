import 'package:dio/dio.dart';

import '../core/models/user.dart';
import '../core/network/dio_provider.dart';
import '../core/services/secure_storage_service.dart';
import '../features/assessment/domain/models/assessment_models.dart';
import '../features/assessment/presentation/providers/assessment_provider.dart';
import '../features/auth/presentation/providers/auth_provider.dart';
import '../features/dashboard/domain/models/home_hub.dart';
import '../features/dashboard/presentation/providers/dashboard_provider.dart';
import '../features/education/domain/models/learning_module.dart';
import '../features/education/presentation/providers/education_provider.dart';
import '../features/learner/application/production_journey_provider.dart';
import '../features/production_path_report/domain/models/production_path_report.dart';
import '../features/production_path_report/presentation/providers/production_path_report_provider.dart';

/// Compiled in only for explicit QA builds. The normal web build defaults false.
const studentQaPresentation = bool.fromEnvironment(
  'PHVR_STUDENT_QA_PRESENTATION',
);

class _QaAuthNotifier extends AuthNotifier {
  @override
  AuthState build() => const AuthState(
    isAuthenticated: true,
    token: 'QA_ONLY_NO_NETWORK',
    user: User(
      id: 'synthetic-qa',
      name: 'QA Learner · Synthetic',
      email: 'qa-learner@example.invalid',
      role: 'student',
    ),
  );

  @override
  Future<void> checkAuth() async {}

  @override
  Future<void> login(String email, String password, bool rememberMe) async {}

  @override
  Future<void> logout() async {}
}

class _QaStorage extends SecureStorageService {
  @override
  Future<String?> getToken() async => null;

  @override
  Future<void> saveToken(String token) async {}

  @override
  Future<void> deleteToken() async {}
}

class _QaDashboardNotifier extends DashboardNotifier {
  @override
  Future<HomeHubData> build() async => HomeHubData.fromJson({
    'user_greeting': {'full_name': 'QA Learner · Synthetic'},
    'vr_status_header': {
      'is_paired': true,
      'connection_status': 'connected',
      'headset_name': 'QA Quest 3',
      'ready_to_enter': true,
      'active_session': {'scene_slug': 'airlock', 'status': 'in_progress'},
    },
    'progress_summary': {'total_modules': 13, 'completed_modules': 2},
  });
}

class _QaEducationNotifier extends EdukasiNotifier {
  @override
  Future<List<LearningModule>> build() async => qaMaterials;
}

class _QaReportNotifier extends ProductionPathReportNotifier {
  @override
  Future<ProductionPathReport> build() async => qaReport;
}

final qaScenes = <LearnerScene>[
  for (final (index, config) in productionScenes.indexed)
    LearnerScene(
      slug: config.slug,
      title: config.title,
      unlocked: index <= 2,
      pretestCompleted: index <= 2,
      vrStatus: index <= 1
          ? 'completed'
          : index == 2
          ? 'in_progress'
          : 'locked',
      posttestPassed: index <= 1,
      nextAction: index == 2 ? 'continue_vr' : '',
    ),
];

final qaMaterials = <LearningModule>[
  LearningModule.fromJson({
    'id': 901,
    'code': 'QA-MAT-01',
    'title': 'Airlock procedure overview',
    'slug': 'qa-airlock-overview',
    'type': 'document',
    'source_type': 'synthetic_qa',
    'category': 'Production pathway',
    'level': 'Foundation',
    'description':
        'Synthetic preview of an approved-resource card. No real course document is attached.',
    'scene_slug': 'airlock',
    'status': 'available',
  }),
  LearningModule.fromJson({
    'id': 902,
    'code': 'QA-MAT-02',
    'title': 'Personnel and material flow',
    'slug': 'qa-personnel-flow',
    'type': 'video',
    'source_type': 'synthetic_qa',
    'category': 'GMP fundamentals',
    'level': 'Foundation',
    'description': 'Synthetic preview card without a video URL.',
    'scene_slug': 'airlock',
    'status': 'available',
  }),
];

final qaReport = ProductionPathReport.fromJson({
  'production_path_slug': 'solid_dosage_non_sterile',
  'production_path_title': 'Synthetic QA production path',
  'production_path_completed': false,
  'total_scenes': 13,
  'completed_scenes': 2,
  'completed_scene_slugs': ['hygiene', 'gowning'],
  'total_hotspots_visited': 8,
  'total_reflections_completed': 1,
  'average_score': 74,
  'certificate': {'eligible': false, 'status': 'not_eligible'},
  'scene_results': [
    {
      'scene_slug': 'hygiene',
      'title': 'Hygiene',
      'completed': true,
      'completed_at': '2026-10-07T09:00:00Z',
      'score': 78,
    },
    {
      'scene_slug': 'gowning',
      'title': 'Gowning',
      'completed': true,
      'completed_at': '2026-10-08T09:00:00Z',
      'score': 70,
    },
  ],
});

LaunchReadiness qaReadiness(String slug) => LaunchReadiness.fromJson({
  'module': {
    'title': productionScenes.firstWhere((item) => item.slug == slug).title,
    'slug': slug,
  },
  'pre_test_completed': true,
  'pre_test_passed': false,
  'can_launch_vr': true,
  'eligible_to_launch': true,
  'quest3_paired': true,
  'quest3_connected': true,
  'vr_status': 'in_progress',
  'next_action': 'continue_vr',
  'recommended_next_action': 'Resume VR session',
  'checklist': [
    {'label': 'Pre-test completed', 'status': true},
    {'label': 'Quest 3 connected', 'status': true},
    {'label': 'Scene available', 'status': true},
  ],
  'blocking_reasons': <String>[],
});

Assessment qaAssessment(String slug, String type) => Assessment.fromJson({
  'id': type == 'pre' ? 930 : 931,
  'type': type == 'pre' ? 'pre_test' : 'post_test',
  'title': type == 'pre' ? 'Airlock pre-test' : 'Airlock post-test',
  'description':
      'Synthetic presentation metadata. Starting an official attempt is disabled in QA mode.',
  'total_questions': 8,
  'estimated_duration': '12 minutes',
  'module_summary': {'title': 'Airlock', 'slug': slug},
  'attempt_info': {
    'has_previous_attempt': type == 'pre',
    'latest_score': type == 'pre' ? 72 : null,
    'status': type == 'pre' ? 'completed' : 'not_started',
  },
  'is_eligible': true,
  'can_start': true,
  'eligibility_message':
      'Synthetic QA state · no backend request will be sent.',
});

/// Overrides every provider reachable by normal Student Web pages. The Dio
/// override rejects any unexpected request before it reaches a network adapter.
final studentQaOverrides = [
  authProvider.overrideWith(_QaAuthNotifier.new),
  secureStorageProvider.overrideWith((ref) => _QaStorage()),
  dioProvider.overrideWith((ref) {
    final dio = Dio();
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          handler.reject(
            DioException(
              requestOptions: options,
              error: StateError(
                'Synthetic QA mode blocks all backend requests',
              ),
            ),
          );
        },
      ),
    );
    return dio;
  }),
  dashboardProvider.overrideWith(_QaDashboardNotifier.new),
  edukasiProvider.overrideWith(_QaEducationNotifier.new),
  productionPathReportProvider.overrideWith(_QaReportNotifier.new),
  productionJourneyProvider.overrideWith((ref) async => qaScenes),
  launchReadinessProvider.overrideWith((ref, slug) async => qaReadiness(slug)),
  assessmentIntroProvider.overrideWith(
    (ref, arg) async => qaAssessment(arg.moduleSlug, arg.type),
  ),
];
