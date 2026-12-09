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
import 'student_web_resume.dart';

/// Compiled in only for explicit QA builds. The normal web build defaults false.
const studentQaPresentation = bool.fromEnvironment(
  'PHVR_STUDENT_QA_PRESENTATION',
);
// URL scenario selection exists only in a deliberately flagged QA build.
String get studentQaScenario => studentQaPresentation
    ? Uri.base.queryParameters['qa_scenario'] ?? 'resume'
    : 'disabled';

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
    if (index == 2 && studentQaScenario == 'status_unknown')
      LearnerScene.fromReadiness(config, const {})
    else if (index == 2 && studentQaScenario == 'scene_locked')
      LearnerScene.fromReadiness(config, const {
        'is_unlocked': false,
        'pretest_completed': false,
        'vr_status': 'locked',
        'posttest_passed': false,
      })
    else if (index == 2 && studentQaScenario == 'scene_available')
      LearnerScene.fromReadiness(config, const {
        'is_unlocked': true,
        'pretest_completed': false,
        'vr_status': 'not_started',
        'posttest_passed': null,
        'next_action': 'take_pretest',
      })
    else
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
        'Synthetic preview of an available resource card. No real course document is attached.',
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
  'can_launch_vr':
      studentQaScenario == 'start' ||
      studentQaScenario == 'desktop' ||
      studentQaScenario == 'quest_active',
  'eligible_to_launch':
      studentQaScenario == 'start' ||
      studentQaScenario == 'desktop' ||
      studentQaScenario == 'quest_active',
  'quest3_paired': studentQaScenario != 'desktop',
  'quest3_connected': studentQaScenario != 'desktop',
  'vr_status':
      studentQaScenario == 'start' ||
          studentQaScenario == 'desktop' ||
          studentQaScenario == 'quest_active'
      ? 'not_started'
      : 'in_progress',
  'next_action':
      studentQaScenario == 'start' ||
          studentQaScenario == 'desktop' ||
          studentQaScenario == 'quest_active'
      ? 'launch_vr'
      : 'continue_vr',
  'checklist': [
    {'label': 'Pre-test completed', 'status': true},
    if (studentQaScenario == 'desktop')
      {'label': 'Desktop WebXR available', 'status': true}
    else
      {'label': 'Quest 3 connected', 'status': true},
    {'label': 'Scene available', 'status': true},
  ],
  'blocking_reasons': <String>[],
});

WebXrSessionContext? qaCurrentSession() => switch (studentQaScenario) {
  'start' || 'desktop' || 'quest_active' => null,
  'expired' => const WebXrSessionContext(
    id: 7101,
    sceneSlug: 'airlock',
    status: 'interrupted',
  ),
  'wrong' => const WebXrSessionContext(
    id: 7102,
    sceneSlug: 'gowning',
    status: 'playing',
  ),
  _ => const WebXrSessionContext(
    id: 7103,
    sceneSlug: 'airlock',
    status: 'playing',
  ),
};

Assessment qaAssessment(String slug, String type) => Assessment.fromJson({
  'id': type == 'pre' ? 930 : 931,
  'type': type == 'pre' ? 'pre_test' : 'post_test',
  'title': type == 'pre' ? 'Airlock pre-test' : 'Airlock post-test',
  'description':
      'Synthetic presentation metadata. Starting an official attempt is disabled in QA mode.',
  'total_questions': 8,
  'passing_score': 70,
  'estimated_duration': '12 minutes',
  'module_summary': {'title': 'Airlock', 'slug': slug},
  'attempt_info': {
    'has_previous_attempt':
        type == 'pre' || studentQaScenario == 'historical_fail',
    'latest_score': type == 'pre'
        ? 38
        : studentQaScenario == 'historical_fail'
        ? 20
        : null,
    'has_passed': type == 'post' && studentQaScenario == 'historical_fail',
    'vr_completed': studentQaScenario == 'historical_fail',
    'status': type == 'pre'
        ? 'completed'
        : studentQaScenario == 'historical_fail'
        ? 'failed'
        : 'not_started',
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
  studentWebCurrentSessionProvider.overrideWith(
    (ref) async => qaCurrentSession(),
  ),
  studentWebSessionSnapshotProvider.overrideWith(
    (ref) async => (
      webXrSession: qaCurrentSession(),
      activeSessionId: studentQaScenario == 'quest_active'
          ? 8011
          : qaCurrentSession()?.active == true
          ? qaCurrentSession()?.id
          : null,
    ),
  ),
  assessmentIntroProvider.overrideWith(
    (ref, arg) async => qaAssessment(arg.moduleSlug, arg.type),
  ),
];
