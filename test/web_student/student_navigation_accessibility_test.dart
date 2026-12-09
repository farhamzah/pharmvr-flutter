import 'dart:ui' show Tristate;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmvrpro/web_student/student_qa_fixture.dart';
import 'package:pharmvrpro/web_student/student_web_shell.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';

void main() {
  for (final width in [320.0, 390.0, 768.0, 1440.0]) {
    testWidgets('nested route keeps shell semantics at $width', (tester) async {
      tester.view.physicalSize = Size(width, 1000);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      final router = GoRouter(
        initialLocation: '/journey',
        routes: [
          ShellRoute(
            builder: (_, state, child) =>
                StudentWebShell(location: state.uri.path, child: child),
            routes: [
              for (final path in [
                '/journey',
                ...studentSections.map((s) => s.path),
              ])
                GoRoute(
                  path: path,
                  builder: (_, _) =>
                      const Center(child: Text('Konten belajar')),
                ),
            ],
          ),
        ],
      );
      addTearDown(router.dispose);
      await tester.pumpWidget(
        ProviderScope(
          overrides: studentQaOverrides,
          child: MaterialApp.router(
            theme: StudentWebTheme.theme.copyWith(
              platform: TargetPlatform.windows,
            ),
            routerConfig: router,
            builder: (context, child) => MediaQuery(
              data: MediaQuery.of(
                context,
              ).copyWith(textScaler: const TextScaler.linear(2)),
              child: child!,
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(find.bySemanticsLabel('Konten belajar'), findsOneWidget);
      if (width >= 1024) {
        expect(
          tester
              .getSemantics(find.byTooltip('Ringkas sidebar'))
              .flagsCollection
              .isButton,
          isTrue,
        );
        expect(find.bySemanticsLabel('Belajar, halaman aktif'), findsWidgets);
      } else {
        final menu = find.byTooltip('Buka navigasi');
        final node = tester.getSemantics(
          find.byKey(const ValueKey('student-menu-toggle')),
        );
        expect(node.getSemanticsData().flagsCollection.isButton, isTrue);
        expect(
          node.getSemanticsData().flagsCollection.isExpanded != Tristate.none,
          isTrue,
        );
        expect(
          node.getSemanticsData().flagsCollection.isExpanded == Tristate.isTrue,
          isFalse,
        );
        expect(tester.getSize(menu).shortestSide, greaterThanOrEqualTo(48));
        tester
            .widget<IconButton>(
              find.byWidgetPredicate(
                (w) => w is IconButton && w.tooltip == 'Buka navigasi',
              ),
            )
            .focusNode!
            .requestFocus();
        await tester.pump();
        await tester.sendKeyEvent(LogicalKeyboardKey.enter);
        await tester.pumpAndSettle();
        final close = find.byTooltip('Tutup navigasi');
        expect(
          tester
                  .getSemantics(
                    find.byKey(const ValueKey('student-menu-close')),
                  )
                  .getSemanticsData()
                  .flagsCollection
                  .isExpanded ==
              Tristate.isTrue,
          isTrue,
        );
        for (final destination in studentSections) {
          final item = find.widgetWithText(ListTile, destination.label);
          await tester.ensureVisible(item);
          await tester.pumpAndSettle();
          expect(tester.getSemantics(item).label, contains(destination.label));
        }
        await tester.sendKeyEvent(LogicalKeyboardKey.escape);
        await tester.pumpAndSettle();
        expect(close, findsNothing);
        expect(
          tester
              .widget<IconButton>(
                find.byWidgetPredicate(
                  (w) => w is IconButton && w.tooltip == 'Buka navigasi',
                ),
              )
              .focusNode!
              .hasFocus,
          isTrue,
        );
        await tester.sendKeyEvent(LogicalKeyboardKey.space);
        await tester.pumpAndSettle();
        expect(close, findsOneWidget);
        await tester.drag(find.byType(ListView), const Offset(0, 1500));
        await tester.pumpAndSettle();
        await tester.scrollUntilVisible(
          find.widgetWithText(ListTile, 'Asesmen'),
          100,
        );
        await tester.tap(find.widgetWithText(ListTile, 'Asesmen'));
        await tester.pumpAndSettle();
        expect(router.routeInformationProvider.value.uri.path, '/assessments');
        expect(close, findsNothing);
      }
      expect(tester.takeException(), isNull);
    });
  }
}
