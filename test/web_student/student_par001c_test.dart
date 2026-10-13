import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';
import 'package:pharmvrpro/web_student/student_web_resume.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/web_student/student_qa_fixture.dart';
import 'package:pharmvrpro/web_student/student_web_components.dart';
import 'package:pharmvrpro/web_student/student_web_pages.dart';
import 'package:pharmvrpro/web_student/student_web_shell.dart';
import 'package:pharmvrpro/web_student/student_web_status.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';

const continuing = LearnerScene(
  slug: 'airlock',
  title: 'Airlock',
  unlocked: true,
  pretestCompleted: true,
  vrStatus: 'in_progress',
  posttestPassed: true,
  moduleCompleted: true,
  nextAction: 'continue_vr',
);

void main() {
  test(
    'current VR activity remains distinct from historical posttest pass',
    () {
      expect(sceneProgressLabel(continuing), 'Sesi VR berlangsung');
      expect(sceneAssessmentLabel(continuing), 'Posttest lulus');
    },
  );

  testWidgets('historical pass cannot hide navigation to session validation', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(1440, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    final router = GoRouter(
      routes: [
        GoRoute(
          path: '/',
          builder: (_, _) => const Scaffold(body: StudentDashboardPage()),
        ),
        GoRoute(
          path: '/simulation/airlock',
          builder: (_, _) => const Text('Session validation workspace'),
        ),
      ],
    );
    addTearDown(router.dispose);
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          ...studentQaOverrides.where(
            (o) => o.origin != productionJourneyProvider,
          ),
          productionJourneyProvider.overrideWith(
            (ref) async => [continuing, ...qaScenes.skip(3)],
          ),
        ],
        child: MaterialApp.router(
          theme: StudentWebTheme.theme,
          routerConfig: router,
        ),
      ),
    );
    await tester.pumpAndSettle();
    final action = find.byKey(const ValueKey('student-primary-activity'));
    expect(tester.getBottomLeft(action).dy, lessThan(650));
    expect(find.text('Tinjau sesi VR aktif'), findsOneWidget);
    await tester.tap(action);
    await tester.pumpAndSettle();
    expect(find.text('Session validation workspace'), findsOneWidget);
  });

  test(
    'B-F reproduction: accepted shared and Web adapters disagree on explicit denial',
    () {
      final readiness = LaunchReadiness.fromJson({
        'module': {'slug': 'airlock', 'title': 'Airlock'},
        'is_unlocked': false,
        'can_launch_vr': false,
        'pretest_completed': true,
        'quest3_paired': false,
        'quest3_connected': false,
        'vr_status': 'in_progress',
        'next_action': 'continue_vr',
      });
      expect(readiness.shouldResumeWebXr, isFalse);
      // Records the EXISTING discrepancy for B/F; this is not an authority PASS.
      expect(
        sessionIntent(
          requestedSlug: 'airlock',
          readiness: readiness,
          current: const WebXrSessionContext(
            id: 7,
            sceneSlug: 'airlock',
            status: 'playing',
          ),
          activeSessionId: 7,
        ),
        StudentWebSessionIntent.resume,
      );
    },
  );

  testWidgets(
    'explicitly locked scene does not advertise review-session navigation',
    (tester) async {
      final denied = LearnerScene.fromReadiness(productionScenes[2], {
        'is_unlocked': false,
        'pretest_completed': true,
        'posttest_passed': true,
        'vr_status': 'in_progress',
        'next_action': 'continue_vr',
      });
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            ...studentQaOverrides.where(
              (o) => o.origin != productionJourneyProvider,
            ),
            productionJourneyProvider.overrideWith((ref) async => [denied]),
          ],
          child: MaterialApp(
            theme: StudentWebTheme.theme,
            home: const Scaffold(body: StudentDashboardPage()),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(find.text('Tinjau sesi VR aktif'), findsNothing);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets('unknown status retry rereads without inventing a grant', (
    tester,
  ) async {
    var reads = 0;
    final unknown = LearnerScene.fromReadiness(
      productionScenes.first,
      const {},
    );
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          ...studentQaOverrides.where(
            (o) => o.origin != productionJourneyProvider,
          ),
          productionJourneyProvider.overrideWith((ref) async {
            reads++;
            return [unknown];
          }),
        ],
        child: MaterialApp(
          theme: StudentWebTheme.theme,
          home: const Scaffold(body: StudentDashboardPage()),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Status belum tersedia'), findsOneWidget);
    expect(find.text('Terkunci'), findsNothing);
    await tester.tap(find.text('Periksa status'));
    await tester.pumpAndSettle();
    expect(reads, 2);
    expect(find.text('Status belum tersedia'), findsOneWidget);
  });

  testWidgets('empty/error/loading states have bounded readable recovery', (
    tester,
  ) async {
    for (final state in ['empty', 'error', 'loading']) {
      final pending = Completer<List<LearnerScene>>();
      await tester.pumpWidget(
        ProviderScope(
          key: ValueKey(state),
          overrides: [
            ...studentQaOverrides.where(
              (o) => o.origin != productionJourneyProvider,
            ),
            productionJourneyProvider.overrideWith((ref) {
              if (state == 'loading') return pending.future;
              if (state == 'error') {
                throw StateError('Deterministic offline failure');
              }
              return <LearnerScene>[];
            }),
          ],
          child: MaterialApp(
            theme: StudentWebTheme.theme,
            home: const Scaffold(body: StudentDashboardPage()),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 200));
      expect(tester.takeException(), isNull);
      if (state != 'loading') expect(find.text('Coba lagi'), findsWidgets);
      if (state == 'loading') {
        expect(find.text('Memeriksa aktivitas belajar Anda…'), findsOneWidget);
        pending.complete(qaScenes);
        await tester.pumpAndSettle();
        expect(
          find.byKey(const ValueKey('student-primary-activity')),
          findsOneWidget,
        );
      }
    }
  });

  for (final width in [320.0, 390.0, 768.0, 1024.0, 1440.0]) {
    testWidgets('all remaining destinations reflow at $width / 200%', (
      tester,
    ) async {
      tester.view.physicalSize = Size(width, 1100);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      for (final page in [
        const StudentLearnPage(),
        const StudentSimulationPage(),
        const StudentSimulationPage(slug: 'airlock'),
        const StudentAssessmentsPage(),
        const StudentProgressPage(),
        const StudentKnowledgePage(),
        const StudentProfilePage(),
      ]) {
        await tester.pumpWidget(const SizedBox());
        await tester.pumpWidget(
          ProviderScope(
            overrides: studentQaOverrides,
            child: MaterialApp(
              theme: StudentWebTheme.theme,
              home: MediaQuery(
                data: MediaQueryData(
                  textScaler: const TextScaler.linear(2),
                  size: Size(width, 1100),
                ),
                child: Scaffold(body: page),
              ),
            ),
          ),
        );
        await tester.pumpAndSettle();
        expect(
          tester.takeException(),
          isNull,
          reason: '$page initial at $width',
        );
        for (var i = 0; i < 4; i++) {
          await tester.drag(find.byType(ListView).first, const Offset(0, -750));
          await tester.pumpAndSettle();
          expect(
            tester.takeException(),
            isNull,
            reason: '$page scroll $i at $width',
          );
        }
      }
    });
  }

  testWidgets('active parent remains named in expanded and collapsed sidebar', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(1440, 1100);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    final handle = tester.ensureSemantics();
    for (final item in [
      ('/journey', 'Belajar'),
      ('/module/hygiene', 'Belajar'),
      ('/simulation/airlock', 'Simulasi'),
      ('/assessments/hygiene/pre', 'Asesmen'),
    ]) {
      await tester.pumpWidget(const SizedBox());
      await tester.pumpWidget(
        ProviderScope(
          overrides: studentQaOverrides,
          child: MaterialApp(
            theme: StudentWebTheme.theme,
            home: StudentWebShell(
              location: item.$1,
              child: const Text('Protected workspace'),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(
        find.bySemanticsLabel('${item.$2}, halaman aktif'),
        findsOneWidget,
      );
      await tester.tap(find.byTooltip('Ringkas sidebar'));
      await tester.pumpAndSettle();
      expect(
        find.bySemanticsLabel('${item.$2}, halaman aktif'),
        findsOneWidget,
      );
      final selectedButton = tester.widget<IconButton>(
        find.byWidgetPredicate(
          (widget) =>
              widget is IconButton &&
              widget.tooltip == '${item.$2}, halaman aktif',
        ),
      );
      final border = selectedButton.style!.side!.resolve({
        WidgetState.focused,
      })!;
      expect(border.width, 3);
      expect(border.color, StudentWebTheme.navy);
      expect(tester.takeException(), isNull);
    }
    handle.dispose();
  });

  testWidgets('reduced motion loading is static and announced', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        theme: StudentWebTheme.theme,
        home: const MediaQuery(
          data: MediaQueryData(disableAnimations: true),
          child: Scaffold(
            body: StudentAsyncState(message: 'Memuat catatan…', loading: true),
          ),
        ),
      ),
    );
    expect(find.byType(CircularProgressIndicator), findsNothing);
    expect(find.byIcon(Icons.hourglass_empty), findsOneWidget);
    expect(
      tester
          .widgetList<Semantics>(find.byType(Semantics))
          .any((s) => s.properties.liveRegion == true),
      isTrue,
    );
  });

  testWidgets('long Indonesian task and metadata retain text at 320 / 200%', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(320, 1100);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(
      MaterialApp(
        theme: StudentWebTheme.theme,
        home: MediaQuery(
          data: const MediaQueryData(textScaler: TextScaler.linear(2)),
          child: Scaffold(
            body: ListView(
              children: [
                StudentTaskPanel(
                  eyebrow: 'AKTIVITAS PEMBELAJARAN',
                  title: 'Perjalanan pembelajaran produksi sediaan farmasi',
                  status:
                      'Kesiapan aktivitas belum tersedia. Periksa kembali catatan pembelajaran Anda.',
                  action: FilledButton(
                    onPressed: () {},
                    child: const Text(
                      'Periksa ketersediaan aktivitas berikutnya',
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    await tester.ensureVisible(find.byType(FilledButton));
    expect(tester.takeException(), isNull);
    expect(
      tester.getSize(find.byType(FilledButton)).height,
      greaterThanOrEqualTo(48),
    );
  });
}
