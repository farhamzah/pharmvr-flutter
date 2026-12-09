import 'package:pharmvrpro/features/assessment/presentation/screens/assessment_intro_screen.dart'
    deferred as warm_intro;
import 'package:pharmvrpro/features/assessment/presentation/screens/assessment_result_screen.dart'
    deferred as warm_result;
import 'package:pharmvrpro/features/profile/presentation/screens/profile_screen.dart'
    deferred as warm_profile;
import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/main.dart';
import 'package:pharmvrpro/core/router/app_router.dart';
import 'offline_app.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/assessment_provider.dart';

void main() {
  setUpAll(() async {
    await warm_intro.loadLibrary();
    await warm_result.loadLibrary();
    await warm_profile.loadLibrary();
  });
  // Eager-load route libraries in the VM test runner; production keeps deferred routes.
  test('ordinary screen libraries are available', () {
    expect(warm_profile.ProfileScreen(), isA<Widget>());
    expect(
      warm_intro.AssessmentIntroScreen(moduleId: 'hygiene', type: 'pre'),
      isA<Widget>(),
    );
    expect(
      warm_result.AssessmentResultScreen(moduleId: 'hygiene', type: 'pre'),
      isA<Widget>(),
    );
  });
  Future<ProviderContainer> open(
    WidgetTester tester,
    String path, {
    double width = 390,
    double scale = 1,
    String scenario = 'normal',
  }) async {
    tester.view.physicalSize = Size(width, 1000);
    tester.view.devicePixelRatio = 1;
    tester.platformDispatcher.textScaleFactorTestValue = scale;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    final container = fixtureContainer();
    addTearDown(() async {
      await tester.pumpWidget(const SizedBox.shrink());
      container.dispose();
    });
    container.read(scenarioProvider.notifier).select(scenario);
    container.read(appRouterProvider).go(path);
    if (path.contains('intro')) {
      await tester.runAsync(
        () => container.read(
          assessmentIntroProvider((
            moduleSlug: 'hygiene',
            type: 'pre_test',
          )).future,
        ),
      );
    }
    await tester.pumpWidget(
      UncontrolledProviderScope(
        container: container,
        child: const PharmVrApp(),
      ),
    );
    await tester.runAsync(
      () => Future<void>.delayed(const Duration(milliseconds: 200)),
    );
    for (var frame = 0; frame < 12; frame++) {
      await tester.pump(const Duration(milliseconds: 100));
      await tester.runAsync(
        () => Future<void>.delayed(const Duration(milliseconds: 50)),
      );
    }
    if (path == '/profile') {
      expect(find.byType(warm_profile.ProfileScreen), findsOneWidget);
    }
    return container;
  }

  testWidgets('empty VR cannot announce that posttests passed', (tester) async {
    await open(tester, '/vr', scenario: 'empty');
    expect(find.textContaining('Semua posttest'), findsNothing);
    expect(find.text('Kesiapan belum tersedia'), findsOneWidget);
    expect(find.text('Buka perjalanan belajar'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('700dp retains five rail destinations across every Android tab', (
    tester,
  ) async {
    final container = await open(tester, '/dashboard', width: 700);
    for (final path in [
      '/dashboard',
      '/education',
      '/vr',
      '/progress',
      '/profile',
    ]) {
      container.read(appRouterProvider).go(path);
      await tester.runAsync(
        () => Future<void>.delayed(const Duration(milliseconds: 200)),
      );
      for (var frame = 0; frame < 12; frame++) {
        await tester.pump(const Duration(milliseconds: 100));
        await tester.runAsync(
          () => Future<void>.delayed(const Duration(milliseconds: 50)),
        );
      }
      expect(find.byType(NavigationRail), findsOneWidget, reason: path);
      expect(
        tester.widget<NavigationRail>(find.byType(NavigationRail)).destinations,
        hasLength(5),
      );
      expect(find.byType(NavigationBar), findsNothing);
      expect(tester.takeException(), isNull, reason: path);
    }
  });

  testWidgets(
    'search can be cleared with a labelled 48dp action and keyboard focus',
    (tester) async {
      await open(tester, '/education');
      await tester.enterText(find.byType(TextField), 'tidak ditemukan');
      await tester.runAsync(
        () => Future<void>.delayed(const Duration(milliseconds: 200)),
      );
      for (var frame = 0; frame < 12; frame++) {
        await tester.pump(const Duration(milliseconds: 100));
        await tester.runAsync(
          () => Future<void>.delayed(const Duration(milliseconds: 50)),
        );
      }
      expect(find.text('Tidak ada ruang yang cocok'), findsOneWidget);
      final clear = find.byTooltip('Hapus pencarian');
      expect(clear, findsOneWidget);
      expect(tester.getSize(clear).height, greaterThanOrEqualTo(48));
      await tester.tap(clear);
      await tester.runAsync(
        () => Future<void>.delayed(const Duration(milliseconds: 200)),
      );
      for (var frame = 0; frame < 12; frame++) {
        await tester.pump(const Duration(milliseconds: 100));
        await tester.runAsync(
          () => Future<void>.delayed(const Duration(milliseconds: 50)),
        );
      }
      expect(find.text('Hygiene'), findsOneWidget);
      expect(find.text('Tidak ada ruang yang cocok'), findsNothing);
      expect(
        tester.widget<TextField>(find.byType(TextField)).focusNode!.hasFocus,
        isTrue,
      );
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets(
    'long Android Intro metadata wraps at 200 percent without overflow',
    (tester) async {
      await open(
        tester,
        '/assessment/intro/hygiene/pre',
        scale: 2,
        scenario: 'long',
      );
      expect(
        find.text('5 menit untuk membaca petunjuk dan menjawab pertanyaan'),
        findsOneWidget,
      );
      expect(tester.takeException(), isNull);
      await tester.ensureVisible(find.text('Lihat Hasil'));
      await tester.tap(find.text('Lihat Hasil'));
      await tester.runAsync(
        () => Future<void>.delayed(const Duration(milliseconds: 200)),
      );
      for (var frame = 0; frame < 12; frame++) {
        await tester.pump(const Duration(milliseconds: 100));
        await tester.runAsync(
          () => Future<void>.delayed(const Duration(milliseconds: 50)),
        );
      }
      expect(find.textContaining('Pretest selesai'), findsWidgets);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets('missing recommendation has a named disabled Android action', (
    tester,
  ) async {
    await open(tester, '/assessment/intro/hygiene/pre');
    final action = find.widgetWithText(ElevatedButton, 'Belum tersedia');
    expect(action, findsOneWidget);
    expect(tester.widget<ElevatedButton>(action).onPressed, isNull);
    expect(find.text('Lihat Hasil'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  for (final width in [390.0, 768.0]) {
    for (final path in [
      '/dashboard',
      '/education',
      '/vr',
      '/progress',
      '/profile',
    ]) {
      testWidgets('$path long text 200 percent at $width has no layout error', (
        tester,
      ) async {
        await open(tester, path, width: width, scale: 2, scenario: 'long');
        expect(tester.takeException(), isNull);
        expect(
          find.byType(NavigationDestination).evaluate().length +
              (find.byType(NavigationRail).evaluate().isEmpty ? 0 : 5),
          5,
        );
      });
    }
  }

  test(
    'fixture has thirteen canonical scenes and independent unknown/denied facts',
    () {
      final scenes = fixtureScenes('normal');
      expect(scenes, hasLength(13));
      expect(scenes.first.pretestCompleted, isTrue);
      expect(scenes.first.posttestPassed, isFalse);
      expect(scenes.first.vrStatus, 'not_started');
      expect(scenes[1].unlocked, isFalse);
      expect(scenes[2].unlocked, isNull);
      expect(scenes.last.slug, 'warehouse');
    },
  );

  test(
    'fixture transport blocks writes and external HTTP before any call',
    () async {
      final adapter = FixtureAdapter(() => 'normal');
      await expectLater(
        adapter.fetch(
          RequestOptions(
            path: '/assessment-attempts/9083/submit',
            method: 'POST',
          ),
          null,
          null,
        ),
        throwsStateError,
      );
      expect(adapter.reads, isEmpty);
      expect(() => NoNetwork().createHttpClient(null), throwsStateError);
    },
  );
}
