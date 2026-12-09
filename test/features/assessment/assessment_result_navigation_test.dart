import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/assessment/application/assessment_result_navigation.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';

void main() {
  AssessmentResult result({
    String type = 'pretest',
    int score = 45,
    bool passed = false,
    String action = 'Luncurkan Pelatihan VR',
  }) {
    return AssessmentResult.fromJson({
      'id': 10,
      'assessment_id': 20,
      'assessment_type': type,
      'score': score,
      'percentage': '$score%',
      'passed': passed,
      'status': passed ? 'completed' : 'failed',
      'attempt_number': 1,
      'completed_at': '2026-09-09T10:00:00+07:00',
      'summary': {
        'total_questions': 10,
        'correct_count': 4,
        'incorrect_count': 6,
        'time_taken_seconds': 90,
      },
      'recommendation': {
        'action': action,
        'route': '/vr/launch/tablet-production',
      },
      'journey_relevance': 'Pre-Test selesai.',
    });
  }

  LaunchReadiness readiness({
    bool canLaunch = false,
    String nextAction = 'scene_locked',
    String recommendedAction = 'Scene terkunci',
    String vrStatus = 'not_started',
    List<String> blockingReasons = const [],
  }) {
    return LaunchReadiness.fromJson({
      'module': {'slug': 'tablet-production', 'title': 'Tablet Production'},
      'pretest_completed': true,
      'pretest_passed': false,
      'can_launch_vr': canLaunch,
      'eligible_to_launch': canLaunch,
      'vr_status': vrStatus,
      'next_action': nextAction,
      'recommended_next_action': recommendedAction,
      'recommended_next_route': '/vr/launch/tablet-production',
      'blocking_reasons': blockingReasons,
      'quest3_paired': false,
      'quest3_connected': false,
      'checklist': const [],
    });
  }

  test(
    'failed completed pretest keeps backend score and recommendation route',
    () {
      final parsed = result(score: 40, passed: false);

      expect(parsed.score, 40);
      expect(parsed.passed, isFalse);
      expect(parsed.status, 'failed');
      expect(parsed.isPretest, isTrue);
      expect(parsed.recommendationRoute, '/vr/launch/tablet-production');
    },
  );

  test('failed pretest launches VR when backend declares readiness', () {
    final action = AssessmentResultNextAction.resolve(
      result: result(passed: false),
      readiness: readiness(
        canLaunch: true,
        nextAction: 'launch_vr',
        recommendedAction: 'Luncurkan Pelatihan VR',
      ),
    );

    expect(action.kind, AssessmentResultNextActionKind.launchVr);
    expect(action.enabled, isTrue);
    expect(action.title, 'Luncurkan Pelatihan VR');
  });

  test(
    'failed pretest resumes VR only when backend reports an active session',
    () {
      final action = AssessmentResultNextAction.resolve(
        result: result(passed: false),
        readiness: readiness(
          nextAction: 'continue_vr',
          recommendedAction: 'Lanjutkan Sesi VR',
          vrStatus: 'in_progress',
        ),
      );

      expect(action.kind, AssessmentResultNextActionKind.resumeVr);
      expect(action.enabled, isTrue);
    },
  );

  test(
    'failed pretest never becomes a local retake when backend blocks VR',
    () {
      final action = AssessmentResultNextAction.resolve(
        result: result(passed: false, action: 'Ulangi Pre-Test'),
        readiness: readiness(
          recommendedAction: 'Scene terkunci',
          blockingReasons: const ['previous_scene_required'],
        ),
      );

      expect(action.kind, AssessmentResultNextActionKind.blockedByBackend);
      expect(action.enabled, isFalse);
      expect(action.title, 'Scene terkunci');
      expect(action.subtitle, 'previous_scene_required');
    },
  );

  test('readiness failure offers a refresh without granting VR access', () {
    final action = AssessmentResultNextAction.resolve(
      result: result(passed: false),
      hasReadinessError: true,
    );

    expect(action.kind, AssessmentResultNextActionKind.retryReadiness);
    expect(action.enabled, isTrue);
  });

  test('failed posttest remains a distinct remediation action', () {
    final action = AssessmentResultNextAction.resolve(
      result: result(
        type: 'posttest',
        passed: false,
        action: 'Ulangi Assessment',
      ),
    );

    expect(action.kind, AssessmentResultNextActionKind.posttestRemediation);
    expect(action.enabled, isTrue);
    expect(action.title, 'Ulangi Assessment');
  });
}
