import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/network/dio_provider.dart';
import 'package:pharmvrpro/features/auth/presentation/providers/auth_provider.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/web_student/student_qa_fixture.dart';

void main() {
  test('QA presentation is absent from ordinary builds', () {
    expect(studentQaPresentation, isFalse);
  });

  test('synthetic scene state keeps pretest and posttest distinct', () async {
    final container = ProviderContainer(overrides: studentQaOverrides);
    addTearDown(container.dispose);
    final scenes = await container.read(productionJourneyProvider.future);
    expect(scenes, hasLength(13));
    expect(scenes[2].pretestCompleted, isTrue);
    expect(scenes[2].posttestPassed, isFalse);
    expect(scenes[2].unlocked, isTrue);
    expect(scenes[3].unlocked, isFalse);
    expect(
      container.read(authProvider).user?.email,
      'qa-learner@example.invalid',
    );
  });

  test('QA Dio rejects requests before network transport', () async {
    final container = ProviderContainer(overrides: studentQaOverrides);
    addTearDown(container.dispose);
    await expectLater(
      container.read(dioProvider).get('https://example.invalid/blocked'),
      throwsA(isA<DioException>()),
    );
  });
}
