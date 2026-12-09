import 'dart:ui' show SemanticsRole, Tristate;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmvrpro/features/auth/presentation/providers/auth_provider.dart';
import 'package:pharmvrpro/web_student/student_web_shell.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';

class _OfflineAuth extends AuthNotifier {
  @override
  AuthState build() => const AuthState(isAuthenticated: true);
}

void main() {
  const skipKey = ValueKey('student-skip-to-content');
  const mainKey = ValueKey('student-main-content');
  Future<void> pumpShell(
    WidgetTester tester, {
    double width = 1440,
    double scale = 1,
    String location = '/journey',
    Widget? content,
  }) async {
    tester.view.physicalSize = Size(width, 1000);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(
      ProviderScope(
        overrides: [authProvider.overrideWith(_OfflineAuth.new)],
        child: MaterialApp(
          theme: StudentWebTheme.theme.copyWith(
            platform: TargetPlatform.windows,
          ),
          home: MediaQuery(
            data: MediaQueryData(
              size: Size(width, 1000),
              textScaler: TextScaler.linear(scale),
              disableAnimations: true,
            ),
            child: StudentWebShell(
              location: location,
              child:
                  content ??
                  ListView(
                    children: [
                      const Text(
                        'Informasi perjalanan pembelajaran produksi farmasi',
                      ),
                      TextButton(
                        onPressed: () {},
                        child: const Text('Buka materi'),
                      ),
                      TextButton(
                        onPressed: () {},
                        child: const Text('Kembali ke daftar'),
                      ),
                    ],
                  ),
            ),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
  }

  Future<void> tab(WidgetTester tester, {bool reverse = false}) async {
    if (reverse) await tester.sendKeyDownEvent(LogicalKeyboardKey.shiftLeft);
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    if (reverse) await tester.sendKeyUpEvent(LogicalKeyboardKey.shiftLeft);
    await tester.pumpAndSettle();
  }

  for (final activation in [
    LogicalKeyboardKey.enter,
    LogicalKeyboardKey.space,
  ]) {
    testWidgets(
      'skip ${activation.keyLabel} transfers focus and continues in content',
      (tester) async {
        await pumpShell(tester);
        await tab(tester);
        expect(find.byKey(skipKey), findsOneWidget);
        expect(
          tester.getSemantics(find.byKey(skipKey)).flagsCollection.isFocused ==
              Tristate.isTrue,
          isTrue,
        );
        await tester.sendKeyEvent(activation);
        await tester.pumpAndSettle();
        expect(
          FocusManager.instance.primaryFocus?.debugLabel,
          'Student main content',
        );
        final main = tester.getSemantics(find.byKey(mainKey));
        expect(main.getSemanticsData().role, SemanticsRole.main);
        expect(main.flagsCollection.isFocused == Tristate.isTrue, isTrue);
        await tab(tester);
        expect(FocusManager.instance.primaryFocus?.context?.widget, isNotNull);
        expect(
          tester
                  .getSemantics(find.widgetWithText(TextButton, 'Buka materi'))
                  .flagsCollection
                  .isFocused ==
              Tristate.isTrue,
          isTrue,
        );
        await tab(tester);
        expect(
          tester
                  .getSemantics(
                    find.widgetWithText(TextButton, 'Kembali ke daftar'),
                  )
                  .flagsCollection
                  .isFocused ==
              Tristate.isTrue,
          isTrue,
        );
        await tab(tester, reverse: true);
        expect(
          tester
                  .getSemantics(find.widgetWithText(TextButton, 'Buka materi'))
                  .flagsCollection
                  .isFocused ==
              Tristate.isTrue,
          isTrue,
        );
        await tab(tester, reverse: true);
        expect(
          FocusManager.instance.primaryFocus?.debugLabel,
          isNot('Student main content'),
        );
        expect(tester.takeException(), isNull);
      },
    );
  }

  for (final width in [320.0, 390.0, 768.0, 1440.0]) {
    for (final scale in [1.0, 2.0]) {
      testWidgets('skip visible without clipping at $width / $scale', (
        tester,
      ) async {
        await pumpShell(tester, width: width, scale: scale);
        await tab(tester);
        final skip = find.byKey(skipKey);
        expect(skip, findsOneWidget);
        final bounds = tester.getRect(skip);
        expect(bounds.left, greaterThanOrEqualTo(0));
        expect(bounds.right, lessThanOrEqualTo(width));
        expect(bounds.height, greaterThanOrEqualTo(48));
        expect(
          bounds.bottom,
          lessThan(tester.getRect(find.byKey(mainKey)).top),
        );
        expect(find.text('Lewati ke konten utama'), findsOneWidget);
        expect(tester.takeException(), isNull);
      });
    }
  }

  testWidgets('drawer Escape restores menu focus and does not trap Tab', (
    tester,
  ) async {
    await pumpShell(tester, width: 390);
    await tab(tester);
    await tab(tester);
    expect(
      FocusManager.instance.primaryFocus?.debugLabel,
      'Student navigation menu',
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pumpAndSettle();
    expect(find.byTooltip('Tutup navigasi'), findsOneWidget);
    await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    await tester.pumpAndSettle();
    expect(find.byTooltip('Tutup navigasi'), findsNothing);
    expect(
      FocusManager.instance.primaryFocus?.debugLabel,
      'Student navigation menu',
    );
    await tab(tester, reverse: true);
    expect(
      tester.getSemantics(find.byKey(skipKey)).flagsCollection.isFocused ==
          Tristate.isTrue,
      isTrue,
    );
  });

  testWidgets(
    'active page has one name and retained selected semantics in both sidebar sizes',
    (tester) async {
      await pumpShell(tester);
      for (var compact = 0; compact < 2; compact++) {
        final active = find.bySemanticsLabel('Belajar, halaman aktif');
        expect(active, findsOneWidget);
        expect(
          tester.getSemantics(active).flagsCollection.isSelected ==
              Tristate.isTrue,
          isTrue,
        );
        expect(find.bySemanticsLabel(RegExp('Belajar.*Belajar')), findsNothing);
        if (compact == 0) {
          await tester.tap(find.byTooltip('Ringkas sidebar'));
          await tester.pumpAndSettle();
        }
      }
    },
  );

  testWidgets('rebuild and location update do not steal focused content', (
    tester,
  ) async {
    await pumpShell(tester);
    await tab(tester);
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pumpAndSettle();
    await tab(tester);
    final focused = FocusManager.instance.primaryFocus;
    await pumpShell(tester, location: '/module/hygiene');
    expect(FocusManager.instance.primaryFocus, same(focused));
    await tester.pumpWidget(const SizedBox());
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets(
    'nested route initial Tab reaches skip; navigation does not reset it',
    (tester) async {
      final router = GoRouter(
        initialLocation: '/journey',
        routes: [
          ShellRoute(
            builder: (context, state, child) =>
                StudentWebShell(location: state.uri.path, child: child),
            routes: [
              for (final path in ['/journey', '/learn'])
                GoRoute(
                  path: path,
                  builder: (context, state) => Scaffold(
                    body: Column(
                      children: [
                        const TextField(
                          decoration: InputDecoration(labelText: 'Cari materi'),
                        ),
                        TextButton(
                          onPressed: () {},
                          child: const Text('Buka materi'),
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ],
      );
      addTearDown(router.dispose);
      await tester.pumpWidget(
        ProviderScope(
          overrides: [authProvider.overrideWith(_OfflineAuth.new)],
          child: MaterialApp.router(
            theme: StudentWebTheme.theme.copyWith(
              platform: TargetPlatform.windows,
            ),
            routerConfig: router,
          ),
        ),
      );
      await tester.pumpAndSettle();
      await tab(tester);
      expect(
        tester.getSemantics(find.byKey(skipKey)).flagsCollection.isFocused ==
            Tristate.isTrue,
        isTrue,
      );
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pumpAndSettle();
      expect(
        FocusManager.instance.primaryFocus?.debugLabel,
        'Student main content',
      );
      await tab(tester);
      expect(
        tester
            .widget<EditableText>(find.byType(EditableText))
            .focusNode
            .hasPrimaryFocus,
        isTrue,
      );
      router.go('/learn');
      await tester.pumpAndSettle();
      expect(
        FocusManager.instance.primaryFocus?.debugLabel,
        isNot('Skip student navigation'),
      );
      await tab(tester);
      expect(
        FocusManager.instance.primaryFocus?.debugLabel,
        isNot('Skip student navigation'),
      );
    },
  );

  testWidgets('pointer interaction keeps subsequent Tab in chosen content', (
    tester,
  ) async {
    await pumpShell(
      tester,
      content: Column(
        children: [
          const TextField(
            decoration: InputDecoration(labelText: 'Cari materi'),
          ),
          TextButton(onPressed: () {}, child: const Text('Kembali ke daftar')),
        ],
      ),
    );
    await tester.tap(find.byType(TextField));
    await tester.pumpAndSettle();
    expect(
      tester
          .widget<EditableText>(find.byType(EditableText))
          .focusNode
          .hasPrimaryFocus,
      isTrue,
    );
    await tab(tester);
    expect(
      tester
              .getSemantics(
                find.widgetWithText(TextButton, 'Kembali ke daftar'),
              )
              .flagsCollection
              .isFocused ==
          Tristate.isTrue,
      isTrue,
    );
    expect(find.byKey(skipKey), findsNothing);
  });

  testWidgets(
    'tablet rail names each destination once and retains current page',
    (tester) async {
      await pumpShell(tester, width: 768);
      for (final section in studentSections) {
        final node = tester.getSemantics(
          find.bySemanticsLabel(RegExp('^${section.label}')),
        );
        expect(RegExp(section.label).allMatches(node.label).length, 1);
        expect(
          node.flagsCollection.isSelected == Tristate.isTrue,
          section.path == '/learn',
        );
        if (section.path == '/learn') {
          expect(node.label, contains('Belajar, halaman aktif'));
        }
      }
    },
  );
}
