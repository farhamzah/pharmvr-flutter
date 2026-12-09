import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/network/authoritative_fields.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/features/production_path_report/domain/models/production_path_report.dart';
import 'package:pharmvrpro/features/dashboard/domain/models/home_hub.dart';
import 'package:pharmvrpro/features/assessment/application/assessment_result_navigation.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmvrpro/features/assessment/data/repositories/assessment_repository.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/assessment_provider.dart';

Map<String, dynamic> intro() => {
  'id': 1,
  'type': 'pretest',
  'title': 'Synthetic assessment',
  'total_questions': 2,
  'estimated_duration': '10 minutes',
  'passing_score': 70,
  'is_eligible': true,
  'can_start': true,
  'attempt_info': {
    'has_previous_attempt': true,
    'latest_score': 20,
    'highest_score': 90,
    'status': 'failed',
    'has_passed': true,
    'vr_completed': false,
  },
};
Map<String, dynamic> result() => {
  'id': 1,
  'assessment_id': 1,
  'assessment_type': 'posttest',
  'score': 20,
  'percentage': '20%',
  'passed': false,
  'status': 'failed',
  'attempt_number': 2,
  'summary': {
    'total_questions': 2,
    'correct_count': 0,
    'incorrect_count': 2,
    'time_taken_seconds': 30,
  },
};
Map<String, dynamic> report() => {
  'production_path_completed': false,
  'total_scenes': 12,
  'completed_scenes': 0,
  'total_hotspots_visited': 0,
  'total_reflections_completed': 0,
  'certificate': {'eligible': false, 'status': 'not_eligible'},
};

void main() {
  test('unavailable recovered attempt clears the previous result', () async {
    final dio = Dio();
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (request, handler) {
          handler.resolve(
            Response(
              requestOptions: request,
              data: {
                'data': request.path.contains('/1/')
                    ? result()
                    : {'id': 2, 'assessment_id': 1},
              },
            ),
          );
        },
      ),
    );
    final container = ProviderContainer(
      overrides: [
        assessmentRepositoryProvider.overrideWithValue(
          AssessmentRepository(dio),
        ),
      ],
    );
    addTearDown(container.dispose);
    final notifier = container.read(assessmentProvider.notifier);
    await notifier.loadResult(1);
    expect(container.read(assessmentProvider).result?.score, 20);
    await notifier.loadResult(2);
    expect(container.read(assessmentProvider).result, isNull);
    expect(container.read(assessmentProvider).error, isNotNull);
  });
  test('missing home progress values are unknown, not zero percent', () {
    final home = HomeHubData.fromJson({
      'vr_status_header': {'is_paired': false, 'ready_to_enter': false},
    });
    expect(home.progressSummary['completed_modules'], isNull);
    expect(home.progressSummary['total_modules'], isNull);
    expect(home.progressSummary['progress_percentage'], isNull);
    expect(home.progressSummary['vr_sessions_count'], isNull);
  });
  test(
    'failed result without a recommendation does not invent remediation',
    () {
      final action = AssessmentResultNextAction.resolve(
        result: AssessmentResult.fromJson(result()),
      );
      expect(action.enabled, isFalse);
      expect(action.title, 'Rekomendasi belum tersedia');
    },
  );
  const config = (slug: 'hygiene', title: 'Hygiene');
  test(
    'canonical facts and legacy-only facts are accepted; conflicts never OR',
    () {
      expect(
        LearnerScene.fromReadiness(config, {'is_unlocked': true}).unlocked,
        isTrue,
      );
      expect(
        LearnerScene.fromReadiness(config, {'scene_unlocked': false}).status,
        LearnerSceneStatus.locked,
      );
      for (final pair in [
        ['is_unlocked', 'scene_unlocked'],
        ['pretest_completed', 'pre_test_completed'],
        ['posttest_passed', 'post_test_passed'],
      ]) {
        expect(
          () => LearnerScene.fromReadiness(config, {
            pair[0]: false,
            pair[1]: true,
          }),
          throwsA(isA<ContractDataException>()),
        );
        expect(
          () => LearnerScene.fromReadiness(config, {
            pair[0]: null,
            pair[1]: true,
          }),
          throwsA(isA<ContractDataException>()),
        );
      }
    },
  );
  test('completion, pass, VR verification and mastery are separate facts', () {
    final scene = LearnerScene.fromReadiness(config, {
      'is_unlocked': true,
      'pretest_completed': true,
      'pretest_passed': false,
      'vr_status': 'completed',
      'posttest_passed': false,
      'is_completed': false,
    });
    expect(scene.pretestCompleted, isTrue);
    expect(scene.posttestPassed, isFalse);
    expect(scene.moduleCompleted, isFalse);
    expect(scene.mastery, isNull);
    expect(scene.vrLabel, 'VR completion verified');
    final completed = LearnerScene.fromReadiness(config, {
      'is_unlocked': true,
      'is_completed': true,
    });
    expect(completed.status, LearnerSceneStatus.completed);
    expect(completed.posttestPassed, isNull);
    expect(completed.mastery, isNull);
  });
  test('missing outcome facts remain unknown despite VR completion', () {
    final scene = LearnerScene.fromReadiness(config, {
      'is_unlocked': true,
      'vr_status': 'completed',
    });
    expect(scene.assessmentLabel, 'Post-test status unknown');
    expect(scene.pretestCompleted, isNull);
    expect(scene.posttestPassed, isNull);
  });
  test('failed latest attempt preserves separate historical pass', () {
    final metadata = Assessment.fromJson(intro());
    final latest = AssessmentResult.fromJson(result());
    expect(metadata.attemptInfo.status, 'failed');
    expect(metadata.attemptInfo.latestScore, 20);
    expect(metadata.attemptInfo.hasPassed, isTrue);
    expect(latest.passed, isFalse);
    expect(metadata.preTestAttemptCompleted, isTrue);
  });
  for (final field in [
    'passing_score',
    'total_questions',
    'estimated_duration',
    'is_eligible',
    'can_start',
  ]) {
    test('missing assessment $field is an error, not a guessed value', () {
      final json = intro()..remove(field);
      expect(
        () => Assessment.fromJson(json),
        throwsA(isA<ContractDataException>()),
      );
    });
  }
  for (final field in [
    'score',
    'percentage',
    'passed',
    'status',
    'attempt_number',
  ]) {
    test('missing result $field is unavailable', () {
      expect(
        () => AssessmentResult.fromJson(result()..remove(field)),
        throwsA(isA<ContractDataException>()),
      );
    });
  }
  for (final field in [
    'total_scenes',
    'completed_scenes',
    'production_path_completed',
  ]) {
    test('missing report $field never becomes zero or incomplete', () {
      expect(
        () => ProductionPathReport.fromJson(report()..remove(field)),
        throwsA(isA<ContractDataException>()),
      );
    });
  }
  test('missing attempt state never means not started or not passed', () {
    expect(
      () => AssessmentAttemptInfo.fromJson({}),
      throwsA(isA<ContractDataException>()),
    );
  });
  test('unknown highest score remains nullable; no remediation invented', () {
    final json = intro();
    (json['attempt_info'] as Map).remove('highest_score');
    expect(Assessment.fromJson(json).attemptInfo.highestScore, isNull);
    final parsed = AssessmentResult.fromJson(result());
    expect(parsed.recommendationAction, isEmpty);
    expect(parsed.recommendationRoute, isEmpty);
  });
  test(
    'report preserves explicit zero and backend scene count, not local 13',
    () {
      final parsed = ProductionPathReport.fromJson(report());
      expect(parsed.completedScenes, 0);
      expect(parsed.totalScenes, 12);
      expect(parsed.averageScorePercent, isNull);
      expect(
        () => ProductionPathReport.fromJson(report()..['total_scenes'] = 0),
        throwsA(isA<ContractDataException>()),
      );
    },
  );
}
