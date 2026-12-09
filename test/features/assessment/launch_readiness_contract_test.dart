import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';

void main() {
  group('LaunchReadiness contract', () {
    LaunchReadiness readiness(Map<String, dynamic> overrides) {
      return LaunchReadiness.fromJson({
        'module': {'slug': 'gmp_standard_room', 'title': 'GMP Standard Room'},
        'pretest_completed': true,
        'pretest_passed': true,
        'vr_status': 'not_started',
        'can_launch_vr': false,
        'eligible_to_launch': false,
        'next_action': 'take_pretest',
        'quest3_paired': false,
        'quest3_connected': false,
        'checklist': const [],
        'blocking_reasons': const [],
        ...overrides,
      });
    }

    test('allows launch when backend can_launch_vr is true', () {
      expect(
        readiness({
          'can_launch_vr': true,
          'eligible_to_launch': true,
        }).canEnterWebXr,
        isTrue,
      );
    });

    test('rejects contradictory launch alias', () {
      expect(
        () => readiness({'eligible_to_launch': true}),
        throwsA(isA<Exception>()),
      );
    });

    test('allows launch and resume canonical next actions', () {
      expect(readiness({'next_action': 'launch_vr'}).canEnterWebXr, isFalse);
      final resume = readiness({
        'next_action': 'continue_vr',
        'vr_status': 'in_progress',
      });
      expect(resume.canEnterWebXr, isTrue);
      expect(resume.shouldResumeWebXr, isTrue);
    });

    test('in_progress alone never grants resume', () {
      final resume = readiness({'vr_status': 'in_progress'});
      expect(resume.canEnterWebXr, isFalse);
      expect(resume.shouldResumeWebXr, isFalse);
    });

    test('keeps backend action text and route separate from action code', () {
      final parsed = readiness({
        'next_action': 'launch_vr',
        'recommended_next_action': 'Luncurkan Pelatihan VR',
        'recommended_next_route': '/vr/launch/gmp_standard_room',
      });

      expect(parsed.nextAction, 'launch_vr');
      expect(parsed.recommendedAction, 'Luncurkan Pelatihan VR');
      expect(parsed.recommendedRoute, '/vr/launch/gmp_standard_room');
    });

    test('keeps pretest_required locked until backend readiness changes', () {
      final locked = readiness({
        'pretest_completed': false,
        'pretest_passed': false,
        'vr_status': 'not_started',
        'can_launch_vr': false,
        'eligible_to_launch': false,
        'next_action': 'take_pretest',
        'locked_reason': 'pretest_required',
      });

      expect(locked.canEnterWebXr, isFalse);
    });
  });

  group('Assessment pretest completion state', () {
    test('detects previously completed pretest attempts', () {
      final assessment = Assessment.fromJson({
        'id': 1,
        'type': 'pretest',
        'title': 'Pre-Test GMP Standard Room',
        'description': '',
        'total_questions': 6,
        'estimated_duration': '10 menit',
        'passing_score': 0,
        'module_summary': {
          'slug': 'gmp_standard_room',
          'title': 'GMP Standard Room',
        },
        'attempt_info': {
          'has_previous_attempt': true,
          'vr_completed': false,
          'status': 'completed',
          'has_passed': true,
        },
        'is_eligible': true,
        'can_start': false,
        'recommended_action': 'Lanjut ke Simulasi',
      });

      expect(assessment.preTestAttemptCompleted, isTrue);
    });

    test(
      'treats a submitted failed pretest as completed without marking it passed',
      () {
        final assessment = Assessment.fromJson({
          'id': 1,
          'type': 'pretest',
          'title': 'Pre-Test GMP Standard Room',
          'description': '',
          'total_questions': 6,
          'estimated_duration': '10 menit',
          'passing_score': 70,
          'module_summary': {
            'slug': 'gmp_standard_room',
            'title': 'GMP Standard Room',
          },
          'attempt_info': {
            'has_previous_attempt': true,
            'vr_completed': false,
            'status': 'failed',
            'has_passed': false,
          },
          'is_eligible': true,
          'can_start': true,
          'recommended_action': 'Ulangi Assessment',
        });

        expect(assessment.preTestAttemptCompleted, isTrue);
        expect(assessment.attemptInfo.hasPassed, isFalse);
        expect(assessment.canLaunchCompletedPretestFromIntro, isFalse);
      },
    );

    test('supports legacy pre_test assessment type spelling', () {
      final assessment = Assessment.fromJson({
        'id': 1,
        'type': 'pre_test',
        'title': 'Pre-Test GMP Standard Room',
        'description': '',
        'total_questions': 6,
        'estimated_duration': '10 menit',
        'passing_score': 0,
        'module_summary': {
          'slug': 'gmp_standard_room',
          'title': 'GMP Standard Room',
        },
        'attempt_info': {
          'has_previous_attempt': true,
          'vr_completed': false,
          'status': 'completed',
          'has_passed': true,
        },
        'is_eligible': true,
        'can_start': false,
        'recommended_action': 'Lanjut ke Simulasi',
      });

      expect(assessment.preTestAttemptCompleted, isTrue);
    });

    test(
      'allows completed eligible pretest intro to request secure VR launch',
      () {
        final assessment = Assessment.fromJson({
          'id': 1,
          'type': 'pretest',
          'title': 'Pre-Test GMP Standard Room',
          'description': '',
          'total_questions': 6,
          'estimated_duration': '10 menit',
          'passing_score': 0,
          'module_summary': {
            'slug': 'gmp_standard_room',
            'title': 'GMP Standard Room',
          },
          'attempt_info': {
            'has_previous_attempt': true,
            'vr_completed': false,
            'status': 'completed',
            'has_passed': true,
          },
          'is_eligible': true,
          'can_start': false,
          'recommended_action': 'Lanjut ke Simulasi',
        });

        expect(assessment.canLaunchCompletedPretestFromIntro, isTrue);
      },
    );

    test(
      'keeps completed pretest intro locked when backend says not eligible',
      () {
        final assessment = Assessment.fromJson({
          'id': 1,
          'type': 'pretest',
          'title': 'Pre-Test Locked Module',
          'description': '',
          'total_questions': 6,
          'estimated_duration': '10 menit',
          'passing_score': 70,
          'module_summary': {
            'slug': 'compression',
            'title': 'Compression Process',
          },
          'attempt_info': {
            'has_previous_attempt': true,
            'vr_completed': false,
            'status': 'completed',
            'has_passed': true,
          },
          'is_eligible': false,
          'can_start': false,
          'recommended_action': 'Selesaikan modul sebelumnya',
        });

        expect(assessment.canLaunchCompletedPretestFromIntro, isFalse);
      },
    );
  });
}
