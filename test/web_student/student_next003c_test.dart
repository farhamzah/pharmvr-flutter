import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:dio/dio.dart';
import 'package:pharmvrpro/features/assessment/data/repositories/assessment_repository.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/assessment_provider.dart';
import 'package:pharmvrpro/web_student/student_assessment_type.dart';
import 'package:pharmvrpro/web_student/student_web_app.dart';
import 'package:pharmvrpro/web_student/student_qa_fixture.dart';
import 'package:pharmvrpro/web_student/student_web_shell.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';
import 'premium_visual_fixture.dart' as fixture;

Future<void> shell(WidgetTester tester, double width) async {
  tester.view.physicalSize = Size(width, 1000);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
  await tester.pumpWidget(
    ProviderScope(
      overrides: studentQaOverrides,
      child: MaterialApp(
        theme: StudentWebTheme.theme,
        builder: (context, child) => MediaQuery(
          data: MediaQuery.of(
            context,
          ).copyWith(textScaler: const TextScaler.linear(2)),
          child: child!,
        ),
        home: const StudentWebShell(
          location: '/journey',
          child: Text('Konten sintetis'),
        ),
      ),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    for (final font in [('AtlasSora', 'Sora'), ('AtlasManrope', 'Manrope')]) {
      await (FontLoader(
        font.$1,
      )..addFont(rootBundle.load('assets/fonts/${font.$2}.ttf'))).load();
    }
  });

  for (final type in StudentAssessmentType.values) {
    test(
      'FIX-01 ${type.backendType} discovers its own synthetic result',
      () async {
        final requests = <RequestOptions>[];
        final dio = fixture.premiumFixtureDio(onRequest: requests.add);
        addTearDown(dio.close);
        final repo = AssessmentRepository(dio);
        final intro = await repo.getAssessmentIntro(
          'hygiene',
          type.backendType,
        );
        final result = await repo.getSavedResult(intro);
        expect(intro.type, type.backendType);
        expect(
          intro.title,
          type == StudentAssessmentType.pre
              ? 'Pretest Hygiene'
              : 'Posttest Hygiene',
        );
        expect(result.assessmentId, intro.id);
        expect(result.assessmentType, type.backendType);
        expect(result.attemptNumber, type == StudentAssessmentType.pre ? 3 : 2);
        expect(
          result.timeTakenSeconds,
          type == StudentAssessmentType.pre ? 18 : 24,
        );
        expect(requests.map((r) => r.method), everyElement('GET'));
        expect(
          requests.last.path,
          '/assessment-attempts/${type == StudentAssessmentType.pre ? 83 : 84}/result',
        );
      },
    );

    testWidgets(
      'FIX-01 ${type.routeSegment} Intro opens matching saved result',
      (tester) async {
        tester.view.physicalSize = const Size(1440, 1000);
        tester.view.devicePixelRatio = 1;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);
        final dio = fixture.premiumFixtureDio();
        addTearDown(dio.close);
        final repo = AssessmentRepository(dio);
        studentWebRouter.go('/assessments/hygiene/${type.routeSegment}');
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              ...studentQaOverrides.where(
                (o) => o.origin != assessmentIntroProvider,
              ),
              assessmentRepositoryProvider.overrideWithValue(repo),
              assessmentIntroProvider.overrideWith(
                (ref, arg) => repo.getAssessmentIntro(arg.moduleSlug, arg.type),
              ),
            ],
            child: const StudentWebApp(),
          ),
        );
        await tester.pumpAndSettle();
        expect(
          find.text(
            type == StudentAssessmentType.pre
                ? 'Pretest Hygiene'
                : 'Posttest Hygiene',
          ),
          findsOneWidget,
        );
        await tester.ensureVisible(find.text('Lihat Hasil'));
        await tester.tap(find.text('Lihat Hasil'));
        await tester.pumpAndSettle();
        expect(find.text('Hygiene · ${type.label}'), findsOneWidget);
        expect(
          find.text(
            'ID asesmen: ${type == StudentAssessmentType.pre ? 37 : 38}',
          ),
          findsOneWidget,
        );
        expect(
          find.text(
            'Durasi: ${type == StudentAssessmentType.pre ? 18 : 24} detik',
          ),
          findsOneWidget,
        );
        expect(tester.takeException(), isNull);
        await tester.pumpWidget(const SizedBox.shrink());
      },
    );
  }

  test('FIX-01 shared validator rejects cross-type result identity', () async {
    final dio = fixture.premiumFixtureDio(mode: 'mismatched');
    addTearDown(dio.close);
    final repo = AssessmentRepository(dio);
    final intro = await repo.getAssessmentIntro('hygiene', 'posttest');
    await expectLater(repo.getSavedResult(intro), throwsA(isA<Exception>()));
  });

  test(
    'FIX-01 fixture rejects unknown references and every mutation',
    () async {
      final dio = fixture.premiumFixtureDio();
      addTearDown(dio.close);
      for (final path in [
        '/assessment-attempts/999/result',
        '/assessments/hygiene/pre',
      ]) {
        await expectLater(dio.get<Object>(path), throwsA(isA<DioException>()));
      }
      for (final path in [
        '/assessments/37/start',
        '/assessment-attempts/83/submit',
      ]) {
        await expectLater(dio.post<Object>(path), throwsA(isA<DioException>()));
      }
    },
  );

  testWidgets('AX-01 compact navigation has one name and button role', (
    tester,
  ) async {
    final handle = tester.ensureSemantics();
    await shell(tester, 1440);
    await tester.tap(find.byTooltip('Ringkas sidebar'));
    await tester.pumpAndSettle();
    for (final label in ['Belajar, halaman aktif', 'Beranda']) {
      expect(find.bySemanticsLabel(label), findsOneWidget);
      final tooltip = find.byTooltip(label);
      expect(tooltip, findsOneWidget);
      expect(tester.widget<Tooltip>(tooltip).excludeFromSemantics, isTrue);
      final button = find.descendant(
        of: tooltip,
        matching: find.byType(IconButton),
      );
      expect(tester.widget<IconButton>(button).onPressed, isNotNull);
      expect(tester.getSize(button).shortestSide, greaterThanOrEqualTo(48));
    }
    expect(tester.takeException(), isNull);
    handle.dispose();
  });

  for (final width in [320.0, 390.0, 768.0, 1440.0]) {
    testWidgets('VIS-01 Journey word stays whole with text200 at $width', (
      tester,
    ) async {
      await shell(tester, width);
      final paragraph = tester.renderObject<RenderParagraph>(
        find.descendant(
          of: find.text('Perjalanan belajar'),
          matching: find.byType(RichText),
        ),
      );
      final boxes = paragraph.getBoxesForSelection(
        const TextSelection(baseOffset: 0, extentOffset: 10),
      );
      expect(
        boxes,
        hasLength(1),
        reason: 'Perjalanan must not break within the word',
      );
      expect(paragraph.textScaler.scale(1), 2);
      expect(tester.takeException(), isNull);
    });
  }
}
