import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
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
          expect(find.textContaining('unknown'), findsWidgets);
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
}
