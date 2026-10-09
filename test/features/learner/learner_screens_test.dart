import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/dashboard/domain/models/home_hub.dart';
import 'package:pharmvrpro/features/dashboard/presentation/providers/dashboard_provider.dart';
import 'package:pharmvrpro/features/education/domain/models/learning_module.dart';
import 'package:pharmvrpro/features/education/presentation/providers/education_provider.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/features/learner/presentation/learner_screens.dart';
import 'package:pharmvrpro/features/production_path_report/domain/models/production_path_report.dart';
import 'package:pharmvrpro/features/production_path_report/presentation/providers/production_path_report_provider.dart';
import 'package:pharmvrpro/features/vr_experience/presentation/providers/vr_connection_provider.dart';
import 'package:pharmvrpro/features/profile/presentation/providers/profile_provider.dart';
import 'package:pharmvrpro/features/profile/presentation/screens/profile_screen.dart';
import 'package:pharmvrpro/core/theme/theme_provider.dart';
import 'package:pharmvrpro/core/models/user.dart';
import 'package:pharmvrpro/l10n/app_localizations.dart';

const _current = LearnerScene(
  slug: 'hygiene',
  title: 'Hygiene',
  unlocked: true,
  pretestCompleted: false,
  vrStatus: 'locked',
  posttestPassed: false,
  nextAction: 'take_pretest',
);

class _DashboardStub extends DashboardNotifier {
  @override
  Future<HomeHubData> build() async => HomeHubData(
    userGreeting: {'full_name': 'Alya'},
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

class _PendingDashboard extends DashboardNotifier {
  @override
  Future<HomeHubData> build() => Completer<HomeHubData>().future;
}

class _MaterialsStub extends EdukasiNotifier {
  _MaterialsStub(this.materials);
  final List<LearningModule> materials;

  @override
  Future<List<LearningModule>> build() async => materials;
}

class _ConnectionStub extends VrConnectionNotifier {
  @override
  VrConnectionState build() => const VrConnectionState();
}

class _ReportStub extends ProductionPathReportNotifier {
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

class _ProfileStub extends ProfileNotifier {
  @override
  ProfileState build() => const ProfileState(
    user: User(id: 1, name: 'Alya', email: 'alya@example.com', role: 'Student'),
  );
}

class _ThemeStub extends ThemeNotifier {
  @override
  ThemeMode build() => ThemeMode.light;
}

Widget _app(
  Widget screen, {
  bool homeLoading = false,
  List<LearningModule> materials = const [],
  List<LearnerScene> scenes = const [_current],
}) => ProviderScope(
  overrides: [
    dashboardProvider.overrideWith(
      homeLoading ? _PendingDashboard.new : _DashboardStub.new,
    ),
    edukasiProvider.overrideWith(() => _MaterialsStub(materials)),
    vrConnectionProvider.overrideWith(_ConnectionStub.new),
    productionPathReportProvider.overrideWith(_ReportStub.new),
    profileProvider.overrideWith(_ProfileStub.new),
    themeProvider.overrideWith(_ThemeStub.new),
    productionJourneyProvider.overrideWith((ref) async => scenes),
  ],
  child: MaterialApp(
    localizationsDelegates: AppLocalizations.localizationsDelegates,
    supportedLocales: AppLocalizations.supportedLocales,
    home: screen,
  ),
);

void main() {
  testWidgets('unknown readiness never renders a locked or failed scene', (
    tester,
  ) async {
    final unknown = LearnerScene.fromReadiness((
      slug: 'hygiene',
      title: 'Hygiene',
    ), const {});
    await tester.pumpWidget(
      _app(const LearnerLearnScreen(), scenes: [unknown]),
    );
    await tester.pumpAndSettle();
    expect(find.textContaining('STATUS UNKNOWN'), findsOneWidget);
    expect(find.textContaining('Readiness is unavailable'), findsOneWidget);
    expect(find.textContaining('LOCKED'), findsNothing);
    expect(find.textContaining('Post-test not passed'), findsNothing);
  });

  testWidgets('Home prioritizes real next activity and progress', (
    tester,
  ) async {
    await tester.pumpWidget(_app(const LearnerHomeScreen()));
    await tester.pumpAndSettle();
    expect(find.text('Welcome, Alya'), findsOneWidget);
    expect(find.text('Start pre-test'), findsOneWidget);
    expect(find.text('2 of 13 learning modules completed'), findsOneWidget);
  });

  testWidgets('Learn shows current scene and locked future scenes', (
    tester,
  ) async {
    await tester.pumpWidget(_app(const LearnerLearnScreen()));
    await tester.pumpAndSettle();
    expect(find.text('Hygiene'), findsOneWidget);
    expect(find.textContaining('AVAILABLE'), findsOneWidget);
    expect(find.text('Learning materials'), findsOneWidget);
  });

  testWidgets('VR directs an unready learner to learning', (tester) async {
    await tester.pumpWidget(_app(const LearnerVrScreen()));
    await tester.pumpAndSettle();
    expect(find.text('No headset paired'), findsOneWidget);
    expect(find.text('Open learning journey'), findsOneWidget);
    expect(find.text('Check readiness'), findsNothing);
  });

  testWidgets('Learn keeps locked and unvalidated materials unavailable', (
    tester,
  ) async {
    final materials = [
      LearningModule(
        id: 1,
        code: 'LOCK',
        title: 'Locked module',
        slug: 'locked',
        type: 'module',
        category: 'Course',
        level: 'Beginner',
        description: '',
        status: 'locked',
      ),
      LearningModule(
        id: 2,
        code: 'DRAFT',
        title: 'Draft module',
        slug: 'draft',
        type: 'module',
        category: 'Course',
        level: 'Beginner',
        description: 'CONTENT_VALIDATION_REQUIRED',
      ),
    ];
    await tester.pumpWidget(
      _app(const LearnerLearnScreen(), materials: materials),
    );
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('Locked module'), 100);
    expect(find.text('Draft module'), findsNothing);
    expect(find.text('Locked'), findsOneWidget);
    final tile = tester.widget<ListTile>(
      find.ancestor(
        of: find.text('Locked module'),
        matching: find.byType(ListTile),
      ),
    );
    expect(tile.onTap, isNull);
  });

  testWidgets('Progress separates completion, scores and VR activity', (
    tester,
  ) async {
    await tester.pumpWidget(_app(const LearnerProgressScreen()));
    await tester.pumpAndSettle();
    expect(find.text('2 of 13 recorded scenes completed'), findsOneWidget);
    expect(find.text('No score reported yet'), findsOneWidget);
    expect(find.textContaining('4 hotspots visited'), findsOneWidget);
  });

  testWidgets('Progress names backend-required post-test remediation', (
    tester,
  ) async {
    const retake = LearnerScene(
      slug: 'hygiene',
      title: 'Hygiene',
      unlocked: true,
      pretestCompleted: true,
      vrStatus: 'completed',
      posttestPassed: false,
      nextAction: 'retake_posttest',
    );
    await tester.pumpWidget(
      _app(const LearnerProgressScreen(), scenes: const [retake]),
    );
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('Retake post-test'), 100);
    expect(
      find.textContaining('the backend recommends a post-test retake'),
      findsOneWidget,
    );
  });

  testWidgets('Home fits a narrow Android viewport', (tester) async {
    tester.view.physicalSize = const Size(320, 640);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(_app(const LearnerHomeScreen()));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets('Home uses a skeleton while learner data loads', (tester) async {
    await tester.pumpWidget(_app(const LearnerHomeScreen(), homeLoading: true));
    await tester.pump();
    expect(
      find.byKey(const ValueKey('learner_loading_skeleton')),
      findsOneWidget,
    );
    expect(find.text('Welcome, Alya'), findsNothing);
  });

  testWidgets('Home fits a large Android viewport', (tester) async {
    tester.view.physicalSize = const Size(900, 1200);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(_app(const LearnerHomeScreen()));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets('Profile shows actual identity and settings groups', (
    tester,
  ) async {
    await tester.pumpWidget(_app(const ProfileScreen()));
    await tester.pumpAndSettle();
    expect(find.text('alya@example.com'), findsOneWidget);
    expect(find.text('user@pharmvr.cloud'), findsNothing);
    expect(find.text('Alya'), findsOneWidget);
  });
}
