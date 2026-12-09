import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/assessment_provider.dart';
import 'package:pharmvrpro/features/assessment/presentation/screens/assessment_intro_screen.dart';

void main() {
  testWidgets('assessment intro offers one start action', (tester) async {
    const assessment = Assessment(
      id: 1,
      type: 'post_test',
      title: 'Hygiene post-test',
      description: 'Check your understanding.',
      totalQuestions: 2,
      durationMinutes: 10,
      estimatedDuration: '10 minutes',
      passingScore: 70,
      moduleTitle: 'Hygiene',
      moduleSlug: 'hygiene',
      attemptInfo: AssessmentAttemptInfo(
        hasPreviousAttempt: false,
        highestScore: 0,
        status: 'not_started',
        hasPassed: false,
        vrCompleted: true,
      ),
      isEligible: true,
      canStart: true,
      recommendedAction: 'Start post-test',
    );
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          assessmentIntroProvider((
            moduleSlug: 'hygiene',
            type: 'post_test',
          )).overrideWith((ref) async => assessment),
        ],
        child: const MaterialApp(
          home: AssessmentIntroScreen(moduleId: 'hygiene', type: 'post'),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Start post-test'), findsOneWidget);
    expect(find.text('Not started'), findsOneWidget);
    expect(find.text('NOT_STARTED'), findsNothing);
    expect(tester.takeException(), isNull);
  });
}
