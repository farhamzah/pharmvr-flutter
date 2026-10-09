import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/assessment_provider.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/web_student/student_web_pages.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';

void main() {
  final unknown = LearnerScene.fromReadiness((
    slug: 'hygiene',
    title: 'Hygiene',
  ), const {});
  for (final width in [390.0, 1280.0]) {
    for (final assessments in [false, true]) {
      testWidgets(
        'unknown shared status at $width in ${assessments ? 'assessments' : 'journey'}',
        (tester) async {
          tester.view.physicalSize = Size(width, 900);
          tester.view.devicePixelRatio = 1;
          addTearDown(tester.view.resetPhysicalSize);
          addTearDown(tester.view.resetDevicePixelRatio);
          await tester.pumpWidget(
            ProviderScope(
              overrides: [
                productionJourneyProvider.overrideWith(
                  (ref) async => [unknown],
                ),
              ],
              child: MaterialApp(
                theme: StudentWebTheme.theme,
                home: Scaffold(
                  body: assessments
                      ? const StudentAssessmentsPage()
                      : const StudentJourneyPage(),
                ),
              ),
            ),
          );
          await tester.pumpAndSettle();
          expect(
            find.textContaining(assessments ? 'unknown' : 'unavailable'),
            findsWidgets,
          );
          expect(find.textContaining('Not passed'), findsNothing);
          expect(find.textContaining('not passed'), findsNothing);
          expect(find.textContaining('Not completed'), findsNothing);
          expect(find.textContaining('Locked'), findsNothing);
          expect(tester.takeException(), isNull);
          if (assessments) {
            for (final button in tester.widgetList<OutlinedButton>(
              find.byType(OutlinedButton),
            )) {
              expect(button.onPressed, isNull);
            }
          }
        },
      );
    }
  }

  for (final (name, unlocked) in [('locked', false), ('available', true)]) {
    testWidgets('explicit $name readiness controls Journey access', (
      tester,
    ) async {
      final scene = LearnerScene.fromReadiness(
        (slug: 'hygiene', title: 'Hygiene'),
        {
          'is_unlocked': unlocked,
          'pretest_completed': false,
          'vr_status': unlocked ? 'not_started' : 'locked',
          'posttest_passed': false,
          'next_action': unlocked ? 'take_pretest' : '',
        },
      );
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            productionJourneyProvider.overrideWith((ref) async => [scene]),
          ],
          child: MaterialApp(
            theme: StudentWebTheme.theme,
            home: const Scaffold(body: StudentJourneyPage()),
          ),
        ),
      );
      await tester.pumpAndSettle();
      expect(find.text('Open'), unlocked ? findsOneWidget : findsNothing);
      expect(
        find.textContaining('Locked'),
        unlocked ? findsNothing : findsWidgets,
      );
      expect(tester.takeException(), isNull);
    });
  }

  testWidgets('latest failed post-test and historical pass stay distinct', (
    tester,
  ) async {
    final assessment = Assessment.fromJson({
      'id': 910,
      'type': 'post_test',
      'title': 'Airlock post-test',
      'description': 'Synthetic assessment metadata',
      'estimated_duration': '12 minutes',
      'total_questions': 8,
      'passing_score': 70,
      'is_eligible': false,
      'can_start': false,
      'module_summary': {'title': 'Airlock', 'slug': 'airlock'},
      'attempt_info': {
        'has_previous_attempt': true,
        'latest_score': 20,
        'highest_score': 80,
        'status': 'failed',
        'has_passed': true,
        'vr_completed': true,
      },
    });
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          assessmentIntroProvider.overrideWith((ref, arg) async => assessment),
        ],
        child: MaterialApp(
          theme: StudentWebTheme.theme,
          home: const Scaffold(
            body: StudentAssessmentPage(slug: 'airlock', type: 'post'),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Latest attempt: Attempt not passed'), findsOneWidget);
    expect(find.text('Historical post-test pass: recorded'), findsOneWidget);
    expect(find.text('Latest backend score: 20'), findsOneWidget);
    expect(find.textContaining('mastery'), findsNothing);
    expect(tester.takeException(), isNull);
  });
}
