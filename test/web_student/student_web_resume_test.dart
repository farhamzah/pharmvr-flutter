import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/network/dio_provider.dart';
import 'package:pharmvrpro/core/network/authoritative_fields.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/web_student/student_web_resume.dart';
import 'package:pharmvrpro/web_student/student_web_status.dart';

LaunchReadiness readiness({
  bool canStart = false,
  bool questConnected = false,
  String vrStatus = 'not_started',
  String nextAction = 'launch_vr',
}) => LaunchReadiness.fromJson({
  'module': {'slug': 'airlock', 'title': 'Airlock'},
  'can_launch_vr': canStart,
  'eligible_to_launch': canStart,
  'quest3_connected': questConnected,
  'quest3_paired': questConnected,
  'vr_status': vrStatus,
  'next_action': nextAction,
  'pre_test_completed': true,
  'pre_test_passed': false,
});

const active = WebXrSessionContext(
  id: 7103,
  sceneSlug: 'airlock',
  status: 'playing',
);

void main() {
  test('session snapshot uses only existing read-only endpoints', () async {
    final calls = <String>[];
    final dio = Dio(BaseOptions(baseUrl: 'https://example.invalid'));
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          calls.add('${options.method} ${options.path}');
          final data = switch (options.path) {
            '/vr/webxr/sessions/current' => {
              'session_id': 7103,
              'scene': {'slug': 'airlock'},
              'status': 'playing',
            },
            '/vr/status' => {'active_session_id': 7103},
            _ => throw StateError('Unexpected endpoint'),
          };
          handler.resolve(
            Response(
              requestOptions: options,
              data: {'success': true, 'data': data},
            ),
          );
        },
      ),
    );
    final container = ProviderContainer(
      overrides: [dioProvider.overrideWith((ref) => dio)],
    );
    addTearDown(container.dispose);
    final snapshot = await container.read(
      studentWebSessionSnapshotProvider.future,
    );
    expect(snapshot.webXrSession?.id, 7103);
    expect(snapshot.activeSessionId, 7103);
    expect(calls, ['GET /vr/webxr/sessions/current', 'GET /vr/status']);
  });

  test('1 new session needs authoritative new-start grant', () {
    expect(
      sessionIntent(
        requestedSlug: 'airlock',
        readiness: readiness(canStart: true),
        current: null,
        activeSessionId: null,
      ),
      StudentWebSessionIntent.start,
    );
    expect(
      sessionIntent(
        requestedSlug: 'airlock',
        readiness: readiness(),
        current: null,
        activeSessionId: null,
      ),
      StudentWebSessionIntent.unavailable,
    );
  });

  test('2 active matching session resumes when new-start grants are false', () {
    expect(
      sessionIntent(
        requestedSlug: 'airlock',
        readiness: readiness(
          vrStatus: 'in_progress',
          nextAction: 'continue_vr',
        ),
        current: active,
        activeSessionId: 7103,
      ),
      StudentWebSessionIntent.resume,
    );
  });

  test('3 expired session asks for refresh', () {
    expect(
      sessionIntent(
        requestedSlug: 'airlock',
        readiness: readiness(
          vrStatus: 'in_progress',
          nextAction: 'continue_vr',
        ),
        current: const WebXrSessionContext(
          id: 7103,
          sceneSlug: 'airlock',
          status: 'interrupted',
        ),
        activeSessionId: null,
      ),
      StudentWebSessionIntent.refresh,
    );
  });

  test(
    '4 wrong scene or missing session identity cannot resume or replace',
    () {
      for (final current in [
        const WebXrSessionContext(
          id: 7103,
          sceneSlug: 'gowning',
          status: 'playing',
        ),
        const WebXrSessionContext(
          id: null,
          sceneSlug: 'airlock',
          status: 'playing',
        ),
      ]) {
        expect(
          sessionIntent(
            requestedSlug: 'airlock',
            readiness: readiness(
              vrStatus: 'in_progress',
              nextAction: 'continue_vr',
            ),
            current: current,
            activeSessionId: 7103,
          ),
          isNot(StudentWebSessionIntent.resume),
        );
      }
    },
  );

  test('5 desktop WebXR start does not require Quest connectivity', () {
    expect(
      sessionIntent(
        requestedSlug: 'airlock',
        readiness: readiness(canStart: true, questConnected: false),
        current: null,
        activeSessionId: null,
      ),
      StudentWebSessionIntent.start,
    );
  });

  test('new WebXR session never replaces an active Quest session', () {
    expect(
      sessionIntent(
        requestedSlug: 'airlock',
        readiness: readiness(canStart: true),
        current: null,
        activeSessionId: 8011,
      ),
      StudentWebSessionIntent.unavailable,
    );
  });

  test('resume requires global active ID to match WebXR session ID', () {
    expect(
      sessionIntent(
        requestedSlug: 'airlock',
        readiness: readiness(
          vrStatus: 'in_progress',
          nextAction: 'continue_vr',
        ),
        current: active,
        activeSessionId: 9999,
      ),
      StudentWebSessionIntent.refresh,
    );
  });

  test('6 pretest complete at low score does not mean posttest passed', () {
    final scene = LearnerScene.fromReadiness(
      (slug: 'airlock', title: 'Airlock'),
      {
        'scene_unlocked': true,
        'pre_test_completed': true,
        'pre_test_score': 38,
        'post_test_passed': false,
        'vr_status': 'in_progress',
      },
    );
    expect(sceneAssessmentLabel(scene), 'Pretest selesai');
    expect(sceneProgressLabel(scene), 'Sesi VR berlangsung');
  });

  test('7 posttest pass is shown independently', () {
    final scene = LearnerScene.fromReadiness(
      (slug: 'airlock', title: 'Airlock'),
      {
        'scene_unlocked': true,
        'pre_test_completed': true,
        'post_test_passed': true,
        'vr_status': 'completed',
      },
    );
    expect(sceneProgressLabel(scene), 'Posttest lulus');
  });

  test('8 retake copy makes no formal remediation claim', () {
    const scene = LearnerScene(
      slug: 'airlock',
      title: 'Airlock',
      unlocked: true,
      pretestCompleted: true,
      vrStatus: 'completed',
      posttestPassed: false,
      nextAction: 'retake_posttest',
    );
    expect(nextActivityLabel(scene), 'Tinjau opsi pengulangan');
  });

  test('9 absent and unexpected enums have safe presentation', () {
    expect(vrStatusLabel(null), 'Status belum tersedia');
    expect(vrStatusLabel('alien_status'), 'Status belum tersedia');
    expect(attemptStatusLabel('alien_status'), 'Status belum tersedia');
    expect(certificateStatusLabel('alien_status'), 'Status belum tersedia');
    expect(
      readinessReasonLabel('raw_api_enum'),
      isNot(contains('raw_api_enum')),
    );
  });

  test('10 absent denominator is rejected; explicit zero remains zero', () {
    final source = <String, dynamic>{
      'id': 1,
      'type': 'post_test',
      'title': 'Post-test',
      'estimated_duration': '0 minutes',
      'passing_score': 0,
      'is_eligible': false,
      'can_start': false,
      'attempt_info': {
        'has_previous_attempt': true,
        'status': 'completed',
        'has_passed': false,
        'vr_completed': false,
      },
    };
    expect(
      () => Assessment.fromJson(source),
      throwsA(isA<ContractDataException>()),
    );
    final assessment = Assessment.fromJson({...source, 'total_questions': 0});
    expect(assessment.attemptInfo.latestScore, isNull);
    expect(assessment.totalQuestions, 0);
  });
}
