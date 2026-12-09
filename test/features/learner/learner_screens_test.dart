import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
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

class _RecoveringDashboard extends _DashboardStub {
  _RecoveringDashboard(this.attempt);
  final int Function() attempt;
  @override
  Future<HomeHubData> build() async {
    if (attempt() == 1) throw Exception('offline');
    return super.build();
  }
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
  Locale? locale,
  double textScale = 1,
  bool journeyError = false,
  List<LearningModule> materials = const [],
  List<LearnerScene> scenes = const [_current],
}) => ProviderScope(
  retry: (_, _) => null,
  overrides: [
    dashboardProvider.overrideWith(
      homeLoading ? _PendingDashboard.new : _DashboardStub.new,
    ),
    edukasiProvider.overrideWith(() => _MaterialsStub(materials)),
    vrConnectionProvider.overrideWith(_ConnectionStub.new),
    productionPathReportProvider.overrideWith(_ReportStub.new),
    profileProvider.overrideWith(_ProfileStub.new),
    themeProvider.overrideWith(_ThemeStub.new),
    productionJourneyProvider.overrideWith((ref) async {
      if (journeyError) throw Exception('private raw backend detail');
      return scenes;
    }),
  ],
  child: MaterialApp(
    localizationsDelegates: AppLocalizations.localizationsDelegates,
    supportedLocales: AppLocalizations.supportedLocales,
    locale: locale,
    builder: (context, child) => MediaQuery(
      data: MediaQuery.of(
        context,
      ).copyWith(textScaler: TextScaler.linear(textScale)),
      child: child!,
    ),
    home: screen,
  ),
);

void main() {
  testWidgets(
    'View pretest result retains Intro discovery and closes native sheet',
    (tester) async {
      const scene = LearnerScene(
        slug: 'gowning',
        title: 'Gowning',
        unlocked: true,
        pretestCompleted: true,
        vrStatus: 'not_started',
        posttestPassed: false,
        nextAction: 'launch_vr',
      );
      final router = GoRouter(
        routes: [
          GoRoute(path: '/', builder: (_, _) => const LearnerLearnScreen()),
          GoRoute(
            path: '/assessment/intro/:slug/pre',
            builder: (_, state) =>
                Scaffold(body: Text('Intro ${state.uri.path}')),
          ),
        ],
      );
      addTearDown(router.dispose);
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            productionJourneyProvider.overrideWith((ref) async => [scene]),
            edukasiProvider.overrideWith(() => _MaterialsStub([])),
          ],
          child: MaterialApp.router(
            routerConfig: router,
            locale: const Locale('id'),
            localizationsDelegates: AppLocalizations.localizationsDelegates,
            supportedLocales: AppLocalizations.supportedLocales,
          ),
        ),
      );
      await tester.pumpAndSettle();
      await tester.tap(find.text('Gowning'));
      await tester.pumpAndSettle();
      await tester.ensureVisible(find.text('Lihat hasil pretest'));
      await tester.tap(find.text('Lihat hasil pretest'));
      await tester.pumpAndSettle();
      expect(find.text('Intro /assessment/intro/gowning/pre'), findsOneWidget);
      expect(find.byType(BottomSheet), findsNothing);
    },
  );

  testWidgets(
    'Home retry refreshes readiness as well as dashboard after offline',
    (tester) async {
      var homeReads = 0;
      var readinessReads = 0;
      await tester.pumpWidget(
        ProviderScope(
          retry: (_, _) => null,
          overrides: [
            dashboardProvider.overrideWith(
              () => _RecoveringDashboard(() => ++homeReads),
            ),
            productionJourneyProvider.overrideWith((ref) async {
              readinessReads++;
              return readinessReads == 1 ? <LearnerScene>[] : [_current];
            }),
          ],
          child: MaterialApp(
            localizationsDelegates: AppLocalizations.localizationsDelegates,
            supportedLocales: AppLocalizations.supportedLocales,
            home: const LearnerHomeScreen(),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(find.text('Try again'), findsOneWidget);
      await tester.tap(find.text('Try again'));
      await tester.pumpAndSettle();
      expect(homeReads, 2);
      expect(readinessReads, 2);
      expect(find.text('Start pre-test'), findsOneWidget);
    },
  );

  testWidgets(
    'pilot keeps all 13 canonical rooms searchable without granting access',
    (tester) async {
      final scenes = productionScenes
          .map((s) => LearnerScene.fromReadiness(s, const {}))
          .toList();
      await tester.pumpWidget(_app(const LearnerLearnScreen(), scenes: scenes));
      await tester.pumpAndSettle();
      for (final scene in productionScenes) {
        await tester.enterText(find.byType(TextField), scene.title);
        await tester.pumpAndSettle();
        expect(
          find.byWidgetPredicate((w) => w is Text && w.data == scene.title),
          findsOneWidget,
        );
        expect(find.text('Status unknown'), findsOneWidget);
        expect(find.text('Available'), findsNothing);
      }
      await tester.enterText(find.byType(TextField), 'no matching scene');
      await tester.pumpAndSettle();
      expect(find.text('No matching rooms'), findsOneWidget);
    },
  );

  testWidgets('Home uses authorized non-Hygiene scene and separates Resume', (
    tester,
  ) async {
    const gowning = LearnerScene(
      slug: 'gowning',
      title: 'Gowning',
      unlocked: true,
      pretestCompleted: true,
      vrStatus: 'in_progress',
      posttestPassed: false,
      nextAction: 'continue_vr',
    );
    await tester.pumpWidget(_app(const LearnerHomeScreen(), scenes: [gowning]));
    await tester.pumpAndSettle();
    expect(find.text('Gowning'), findsOneWidget);
    expect(find.text('Resume VR session'), findsOneWidget);
    expect(find.text('Hygiene'), findsNothing);
    expect(find.text('Start pre-test'), findsNothing);
    expect(find.text('PHARMVR / LEARNING SPACE'), findsOneWidget);
    expect(find.textContaining('ATLAS'), findsNothing);
  });

  testWidgets('empty Home never claims all posttests passed', (tester) async {
    await tester.pumpWidget(_app(const LearnerHomeScreen(), scenes: []));
    await tester.pumpAndSettle();
    expect(find.text('Learning position unavailable'), findsOneWidget);
    expect(find.text('All scene post-tests passed'), findsNothing);
  });

  testWidgets(
    'scene inspection preserves saved pretest entry without fabricating VR',
    (tester) async {
      const scene = LearnerScene(
        slug: 'hygiene',
        title: 'Hygiene',
        unlocked: true,
        pretestCompleted: true,
        vrStatus: 'not_started',
        posttestPassed: false,
        nextAction: 'launch_vr',
      );
      await tester.pumpWidget(
        _app(const LearnerLearnScreen(), scenes: [scene]),
      );
      await tester.pumpAndSettle();
      await tester.tap(find.text('Hygiene'));
      await tester.pumpAndSettle();
      expect(find.text('View pretest result'), findsOneWidget);
      expect(
        tester.getSize(find.byType(FilledButton)).height,
        greaterThanOrEqualTo(48),
      );
      expect(
        tester.getSize(find.byType(OutlinedButton).last).height,
        greaterThanOrEqualTo(48),
      );
      expect(find.text('Check VR readiness'), findsOneWidget);
      expect(find.text('VR completion verified'), findsNothing);
      expect(find.text('Passed'), findsNothing);
    },
  );

  testWidgets('error is safe and retryable', (tester) async {
    await tester.pumpWidget(
      _app(const LearnerLearnScreen(), journeyError: true),
    );
    await tester.pumpAndSettle();
    expect(find.textContaining('private raw backend detail'), findsNothing);
    expect(find.text('Try again'), findsOneWidget);
  });

  for (final width in [390.0, 900.0]) {
    for (final screen in [
      const LearnerHomeScreen(),
      const LearnerLearnScreen(),
    ]) {
      testWidgets(
        'Atlas ${screen.runtimeType} Indonesian 200% font at $width',
        (tester) async {
          tester.view.physicalSize = Size(width, 844);
          tester.view.devicePixelRatio = 1;
          addTearDown(tester.view.resetPhysicalSize);
          addTearDown(tester.view.resetDevicePixelRatio);
          await tester.pumpWidget(
            _app(
              screen,
              locale: const Locale('id'),
              textScale: 2,
              scenes: productionScenes
                  .map((s) => LearnerScene.fromReadiness(s, const {}))
                  .toList(),
            ),
          );
          await tester.pumpAndSettle();
          expect(find.bySemanticsLabel('PharmVR'), findsOneWidget);
          final scroll = find
              .descendant(
                of: find.byType(ListView).first,
                matching: find.byType(Scrollable),
              )
              .first;
          for (var i = 0; i < 14; i++) {
            await tester.drag(scroll, const Offset(0, -500));
            await tester.pumpAndSettle();
            expect(tester.takeException(), isNull);
          }
        },
      );
    }
  }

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
    expect(find.textContaining('Status unknown'), findsOneWidget);
    expect(find.byIcon(Icons.help_outline), findsOneWidget);
    expect(find.textContaining('Locked'), findsNothing);
    expect(find.textContaining('Post-test not passed'), findsNothing);
  });

  testWidgets('Home prioritizes real next activity and progress', (
    tester,
  ) async {
    await tester.pumpWidget(_app(const LearnerHomeScreen()));
    await tester.pumpAndSettle();
    expect(find.text('Welcome, Alya'), findsOneWidget);
    expect(find.text('Start pre-test'), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('2 of 13 learning modules completed'),
      200,
      scrollable: find
          .descendant(
            of: find.byType(ListView).first,
            matching: find.byType(Scrollable),
          )
          .first,
    );
    expect(find.text('2 of 13 learning modules completed'), findsOneWidget);
  });

  testWidgets('Learn shows current scene and locked future scenes', (
    tester,
  ) async {
    await tester.pumpWidget(_app(const LearnerLearnScreen()));
    await tester.pumpAndSettle();
    expect(find.text('Hygiene'), findsOneWidget);
    expect(find.textContaining('Available'), findsOneWidget);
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
    await tester.scrollUntilVisible(
      find.text('Locked module'),
      100,
      scrollable: find
          .descendant(
            of: find.byType(ListView).first,
            matching: find.byType(Scrollable),
          )
          .first,
    );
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
