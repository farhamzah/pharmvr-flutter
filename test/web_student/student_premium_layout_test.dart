import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/theme/learner_theme.dart';
import 'package:pharmvrpro/web_student/student_qa_fixture.dart';
import 'package:pharmvrpro/web_student/student_web_components.dart';
import 'package:pharmvrpro/web_student/student_web_pages.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';

void main() {
  test('Web uses the accepted Android Atlas color contract', () {
    expect(StudentWebTheme.canvas, LearnerTheme.atlasCanvas);
    expect(StudentWebTheme.ink, LearnerTheme.atlasInk);
    expect(StudentWebTheme.teal, LearnerTheme.atlasTeal);
    expect(StudentWebTheme.navy, LearnerTheme.atlasNavy);
    expect(StudentWebTheme.cyan, LearnerTheme.atlasCyan);
  });

  for (final width in [1440.0, 1280.0, 1024.0, 768.0, 390.0, 320.0]) {
    for (final scale in [1.0, 2.0]) {
      testWidgets('Dashboard and Journey fit $width at text $scale', (
        tester,
      ) async {
        tester.view.physicalSize = Size(width, 1100);
        tester.view.devicePixelRatio = 1;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);
        for (final page in [
          const StudentDashboardPage(),
          const StudentJourneyPage(),
          const StudentModulePage(slug: 'hygiene'),
        ]) {
          await tester.pumpWidget(
            ProviderScope(
              overrides: studentQaOverrides,
              child: MaterialApp(
                theme: StudentWebTheme.theme,
                home: Builder(
                  builder: (context) => MediaQuery(
                    data: MediaQuery.of(
                      context,
                    ).copyWith(textScaler: TextScaler.linear(scale)),
                    child: Scaffold(body: page),
                  ),
                ),
              ),
            ),
          );
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);
          await tester.drag(find.byType(ListView).first, const Offset(0, -700));
          await tester.pumpAndSettle();
          expect(tester.takeException(), isNull);
        }
      });
    }
  }

  testWidgets('long Indonesian hero copy wraps at 200% without hiding action', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(320, 1000);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(
      MaterialApp(
        theme: StudentWebTheme.theme,
        home: MediaQuery(
          data: const MediaQueryData(textScaler: TextScaler.linear(2)),
          child: Scaffold(
            body: SingleChildScrollView(
              child: StudentBrandHero(
                eyebrow: 'RUANG BELAJAR MAHASISWA',
                title: 'Perjalanan pembelajaran produksi sediaan farmasi',
                description:
                    'Periksa ketersediaan materi pembelajaran dan tinjau hasil asesmen Anda sebelum melanjutkan ke aktivitas berikutnya.',
                action: FilledButton(
                  onPressed: () {},
                  child: const Text('Tinjau ruang pembelajaran Anda'),
                ),
              ),
            ),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    await tester.ensureVisible(find.byType(FilledButton));
    expect(tester.takeException(), isNull);
  });
}
