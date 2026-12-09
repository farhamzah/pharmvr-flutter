// Device-only visual QA entry point. All learner data below is synthetic.
// Run with: flutter run -t qa/android_002_main.dart -d emulator-5554
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';
import 'package:pharmvrpro/core/models/user.dart';
import 'package:pharmvrpro/core/network/dio_provider.dart';
import 'package:pharmvrpro/core/theme/theme_provider.dart';
import 'package:pharmvrpro/core/theme/learner_theme.dart';
import 'package:pharmvrpro/core/services/local_storage_service.dart';
import 'package:pharmvrpro/core/widgets/states/pharm_error_state.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/assessment_provider.dart';
import 'package:pharmvrpro/features/assessment/presentation/screens/assessment_intro_screen.dart';
import 'package:pharmvrpro/features/assessment/presentation/screens/assessment_question_screen.dart';
import 'package:pharmvrpro/features/assessment/presentation/screens/assessment_result_screen.dart';
import 'package:pharmvrpro/features/auth/presentation/screens/login_screen.dart';
import 'package:pharmvrpro/features/dashboard/domain/models/home_hub.dart';
import 'package:pharmvrpro/features/dashboard/presentation/providers/dashboard_provider.dart';
import 'package:pharmvrpro/features/education/domain/models/learning_module.dart';
import 'package:pharmvrpro/features/education/presentation/providers/education_provider.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/features/learner/presentation/learner_screens.dart';
import 'package:pharmvrpro/features/production_path_report/domain/models/production_path_report.dart';
import 'package:pharmvrpro/features/production_path_report/presentation/providers/production_path_report_provider.dart';
import 'package:pharmvrpro/features/profile/presentation/providers/profile_provider.dart';
import 'package:pharmvrpro/features/profile/presentation/screens/profile_screen.dart';
import 'package:pharmvrpro/features/profile/presentation/screens/appearance_screen.dart';
import 'package:pharmvrpro/features/vr_experience/presentation/providers/vr_connection_provider.dart';
import 'package:pharmvrpro/features/vr_experience/presentation/providers/vr_readiness_provider.dart';
import 'package:pharmvrpro/features/vr_experience/presentation/screens/vr_launch_screen.dart';
import 'package:pharmvrpro/l10n/app_localizations.dart';

class QaDashboard extends DashboardNotifier {
  @override
  Future<HomeHubData> build() async => HomeHubData(
    userGreeting: {'full_name': 'QA Learner'},
    vrStatusHeader: VrStatusHeader(
      isPaired: false,
      deviceType: 'meta_quest_3',
      connectionStatus: 'offline',
      pairedStatus: 'inactive',
      headsetName: 'No device',
      readyToEnter: false,
      launchReadinessHints: const [],
      recommendedNextAction: '',
      recommendedNextRoute: '',
    ),
    progressSummary: const {'completed_modules': 2, 'total_modules': 13},
    featuredLearningPreview: const {},
    latestNewsPreview: const [],
    smartActions: const [],
  );
}

class QaMaterials extends EdukasiNotifier {
  @override
  Future<List<LearningModule>> build() async => const [];
}

class QaConnection extends VrConnectionNotifier {
  @override
  VrConnectionState build() => const VrConnectionState();

  @override
  Future<void> syncConnectionStatus() async {}
}

class QaReadiness extends VrReadinessNotifier {
  @override
  VrReadinessState build() => VrReadinessState(
    checklist: [
      VrChecklistItem(label: 'Pre-test completed', status: true),
      VrChecklistItem(label: 'Supported headset connected', status: false),
    ],
    blockingReasons: ['Connect a supported headset.'],
  );

  @override
  Future<void> fetchReadiness(String moduleSlug) async {}
}

class QaReport extends ProductionPathReportNotifier {
  @override
  Future<ProductionPathReport> build() async => const ProductionPathReport(
    productionPathSlug: 'solid_dosage_non_sterile',
    productionPathTitle: 'Production Path',
    productionPathCompleted: false,
    totalScenes: 13,
    completedScenes: 2,
    completedSceneSlugs: [],
    lastCompletedScene: null,
    generatedAt: null,
    sceneResults: [],
    totalHotspotsVisited: 4,
    totalReflectionsCompleted: 1,
    averageScore: null,
    certificate: ProductionPathCertificate(
      eligible: false,
      status: 'not_eligible',
      certificateId: null,
      issuedAt: null,
      downloadUrl: null,
    ),
  );
}

class QaProfile extends ProfileNotifier {
  @override
  ProfileState build() => const ProfileState(
    user: User(
      id: 1,
      name: 'QA Learner',
      email: 'qa@example.invalid',
      role: 'Student',
    ),
  );
}

class QaTheme extends ThemeNotifier {
  @override
  ThemeMode build() => ThemeMode.light;

  @override
  Future<void> setThemeMode(ThemeMode mode) async {
    state = mode;
  }
}

class QaLocalStorage extends LocalStorageService {
  @override
  Future<String?> getRememberMeEmail() async => null;

  @override
  Future<void> saveRememberMeEmail(String email) async {}

  @override
  Future<void> clearRememberMeEmail() async {}
}

const qaAssessment = Assessment(
  id: 1,
  type: 'pre_test',
  title: 'Hygiene pre-test',
  description: 'Check your preparation before VR training.',
  totalQuestions: 2,
  durationMinutes: 10,
  estimatedDuration: '10 minutes',
  passingScore: 70,
  moduleTitle: 'Hygiene',
  moduleSlug: 'hygiene',
  attemptInfo: AssessmentAttemptInfo(
    hasPreviousAttempt: false,
    highestScore: 0,
    status: 'not_started',
    hasPassed: false,
    vrCompleted: false,
  ),
  isEligible: true,
  canStart: true,
  recommendedAction: 'Start pre-test',
);

class QaAssessment extends AssessmentNotifier {
  @override
  AssessmentState build() => const AssessmentState(
    assessment: qaAssessment,
    attemptId: 1,
    questions: [
      Question(
        id: 1,
        questionNumber: 1,
        questionText: 'Which step comes first in the production journey?',
        options: [
          AssessmentOption(id: 1, label: 'A', text: 'Hygiene'),
          AssessmentOption(id: 2, label: 'B', text: 'Coating'),
        ],
      ),
      Question(
        id: 2,
        questionNumber: 2,
        questionText: 'Which room follows gowning?',
        options: [
          AssessmentOption(id: 3, label: 'A', text: 'Airlock'),
          AssessmentOption(id: 4, label: 'B', text: 'Blistering'),
        ],
      ),
    ],
  );
}

class QaResultAssessment extends QaAssessment {
  @override
  AssessmentState build() => super.build().copyWith(
    result: const AssessmentResult(
      attemptId: 1,
      assessmentId: 1,
      assessmentType: 'pre_test',
      score: 60,
      percentage: '60%',
      passed: false,
      status: 'completed',
      attemptNumber: 1,
      totalQuestions: 2,
      correctCount: 1,
      incorrectCount: 1,
      recommendationAction: '',
      recommendationRoute: '',
      journeyRelevance: '',
      timeTakenSeconds: 72,
    ),
  );
}

final qaScenes = List<LearnerScene>.unmodifiable([
  const LearnerScene(
    slug: 'hygiene',
    title: 'Hygiene',
    unlocked: true,
    pretestCompleted: true,
    vrStatus: 'completed',
    posttestPassed: false,
    nextAction: 'take_posttest',
  ),
  for (final scene in productionScenes.skip(1))
    LearnerScene(
      slug: scene.slug,
      title: scene.title,
      unlocked: false,
      pretestCompleted: false,
      vrStatus: 'locked',
      posttestPassed: false,
      nextAction: '',
    ),
]);

void main() {
  runApp(
    ProviderScope(
      overrides: [
        dioProvider.overrideWith((ref) {
          final dio = Dio(BaseOptions(baseUrl: 'http://127.0.0.1:9'));
          dio.interceptors.add(
            InterceptorsWrapper(
              onRequest: (options, handler) => handler.reject(
                DioException(
                  requestOptions: options,
                  type: DioExceptionType.cancel,
                  error: 'Visual QA does not connect to a backend',
                ),
              ),
            ),
          );
          ref.onDispose(dio.close);
          return dio;
        }),
        dashboardProvider.overrideWith(QaDashboard.new),
        edukasiProvider.overrideWith(QaMaterials.new),
        productionJourneyProvider.overrideWith((ref) async => qaScenes),
        vrConnectionProvider.overrideWith(QaConnection.new),
        vrReadinessProvider.overrideWith(QaReadiness.new),
        productionPathReportProvider.overrideWith(QaReport.new),
        profileProvider.overrideWith(QaProfile.new),
        themeProvider.overrideWith(QaTheme.new),
        localStorageProvider.overrideWith((ref) => QaLocalStorage()),
        assessmentProvider.overrideWith(QaAssessment.new),
        assessmentIntroProvider((
          moduleSlug: 'hygiene',
          type: 'pre_test',
        )).overrideWith((ref) async => qaAssessment),
        launchReadinessProvider('hygiene').overrideWith(
          (ref) async => const LaunchReadiness(
            moduleTitle: 'Hygiene',
            moduleSlug: 'hygiene',
            preTestCompleted: false,
            preTestPassed: false,
            canLaunchVr: false,
            quest3Paired: false,
            quest3Connected: false,
            eligibleToLaunch: false,
            vrStatus: 'not_started',
            nextAction: 'take_pretest',
            checklist: [],
            blockingReasons: [],
            recommendedAction: 'Start pre-test',
            recommendedRoute: '',
          ),
        ),
      ],
      child: Consumer(
        builder: (context, ref, _) => MaterialApp(
          theme: LearnerTheme.androidTheme,
          darkTheme: LearnerTheme.androidDarkTheme,
          themeMode: ref.watch(themeProvider),
          debugShowCheckedModeBanner: false,
          localizationsDelegates: AppLocalizations.localizationsDelegates,
          supportedLocales: AppLocalizations.supportedLocales,
          home: const QaGallery(),
        ),
      ),
    ),
  );
}

class QaGallery extends StatelessWidget {
  const QaGallery({super.key});

  @override
  Widget build(BuildContext context) {
    final pages = <(String, Widget)>[
      ('Login', const LoginScreen()),
      ('Home', const LearnerHomeScreen()),
      ('Learn', const LearnerLearnScreen()),
      ('Journey', const LearnerLearnScreen()),
      (
        'Assessment',
        const AssessmentIntroScreen(moduleId: 'hygiene', type: 'pre'),
      ),
      (
        'Questions',
        const AssessmentQuestionScreen(moduleId: 'hygiene', type: 'pre'),
      ),
      (
        'Result',
        ProviderScope(
          overrides: [assessmentProvider.overrideWith(QaResultAssessment.new)],
          child: const AssessmentResultScreen(moduleId: 'hygiene', type: 'pre'),
        ),
      ),
      ('VR', const LearnerVrScreen()),
      ('VR readiness', const VrLaunchScreen(moduleSlug: 'hygiene')),
      ('Progress', const LearnerProgressScreen()),
      ('Profile', const ProfileScreen()),
      ('Appearance', const AppearanceScreen()),
      (
        'Offline error',
        Scaffold(body: PharmErrorState.offline(onRetry: () {})),
      ),
      (
        'Session error',
        Scaffold(body: PharmErrorState.sessionExpired(onSignIn: () {})),
      ),
      (
        'VR error',
        Scaffold(body: PharmErrorState.vrUnavailable(onRetry: () {})),
      ),
    ];
    return Scaffold(
      appBar: AppBar(title: const Text('Android visual QA · fixtures')),
      body: ListView.builder(
        itemCount: pages.length,
        itemBuilder: (context, index) => ListTile(
          title: Text(pages[index].$1),
          onTap: () => Navigator.of(
            context,
          ).push(MaterialPageRoute<void>(builder: (_) => pages[index].$2)),
        ),
      ),
    );
  }
}
