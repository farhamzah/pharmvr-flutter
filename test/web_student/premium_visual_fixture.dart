// PHVR-UI-004 visual fixture entrypoint. Never imported by lib/main_web.dart.
// Deterministic transport only. This is not live Laravel acceptance.
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmvrpro/features/assessment/data/repositories/assessment_repository.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/assessment_provider.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/web_student/student_qa_fixture.dart';
import 'package:pharmvrpro/web_student/student_web_app.dart';
import 'package:pharmvrpro/web_student/student_assessment_type.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';

// Identities below belong only to this disconnected synthetic transport.
int _assessmentId(StudentAssessmentType type) =>
    type == StudentAssessmentType.pre ? 37 : 38;
int _attemptId(StudentAssessmentType type) =>
    type == StudentAssessmentType.pre ? 83 : 84;
int _attemptNumber(StudentAssessmentType type) =>
    type == StudentAssessmentType.pre ? 3 : 2;

Map<String, dynamic> introFixture({
  StudentAssessmentType type = StudentAssessmentType.pre,
  Object? reference = 'default',
}) => {
  'id': _assessmentId(type),
  'type': type.backendType,
  'title':
      '${type == StudentAssessmentType.pre ? 'Pretest' : 'Posttest'} Hygiene',
  'description':
      'Tinjau catatan asesmen kebersihan personel sebelum melanjutkan perjalanan pembelajaran produksi sediaan farmasi.',
  'module_summary': {'slug': 'hygiene', 'title': 'Hygiene'},
  'total_questions': 1,
  'estimated_duration': '5 menit',
  'passing_score': 80,
  'is_eligible': true,
  'can_start': false,
  'recommended_action': 'Continue',
  'attempt_info': {
    'has_previous_attempt': true,
    'latest_score': 100,
    'highest_score': 100,
    'status': 'completed',
    'has_passed': true,
    'vr_completed': false,
    if (reference != 'absent')
      'latest_completed_result': reference == 'default'
          ? {
              'attempt_id': _attemptId(type),
              'status': 'completed',
              'attempt_number': _attemptNumber(type),
            }
          : reference,
  },
};
Map<String, dynamic> resultFixture({
  StudentAssessmentType type = StudentAssessmentType.pre,
}) => {
  'id': _attemptId(type),
  'assessment_id': _assessmentId(type),
  'assessment_type': type.backendType,
  'module_summary': {'slug': 'hygiene', 'title': 'Hygiene'},
  'score': 100,
  'percentage': '100%',
  'passed': true,
  'status': 'completed',
  'attempt_number': _attemptNumber(type),
  'completed_at': '2026-10-10T01:00:18Z',
  'summary': {
    'total_questions': 1,
    'correct_count': 1,
    'incorrect_count': 0,
    'time_taken_seconds': type == StudentAssessmentType.pre ? 18 : 24,
  },
  'integrity': {
    'state': 'captured_complete',
    'provenance': 'immutable_attempt_snapshot',
    'snapshot_version': 1,
  },
};

Dio premiumFixtureDio({
  String? mode,
  void Function(RequestOptions)? onRequest,
}) {
  var reads = 0;
  Map<String, dynamic> intro(StudentAssessmentType type) =>
      introFixture(type: type, reference: mode == 'null' ? null : 'default');
  return Dio()
    ..interceptors.add(
      InterceptorsWrapper(
        onRequest: (request, handler) async {
          onRequest?.call(request);
          if (mode == 'loading') {
            await Future<void>.delayed(const Duration(seconds: 12));
          }
          if (mode == 'error' || (mode == 'retry' && reads++ == 0)) {
            handler.reject(
              DioException(
                requestOptions: request,
                type: DioExceptionType.connectionTimeout,
              ),
            );
            return;
          }
          final fixture = switch ((request.method, request.path)) {
            ('GET', '/assessments/hygiene/pretest') => intro(
              StudentAssessmentType.pre,
            ),
            ('GET', '/assessments/hygiene/posttest') => intro(
              StudentAssessmentType.post,
            ),
            ('GET', '/assessment-attempts/83/result') => resultFixture(),
            ('GET', '/assessment-attempts/84/result') => resultFixture(
              type: mode == 'mismatched'
                  ? StudentAssessmentType.pre
                  : StudentAssessmentType.post,
            ),
            _ => null,
          };
          if (fixture == null) {
            handler.reject(
              DioException(
                requestOptions: request,
                error: 'Fixture forbids network',
              ),
            );
          } else {
            handler.resolve(
              Response(requestOptions: request, data: {'data': fixture}),
            );
          }
        },
      ),
    );
}

void main() {
  if (!studentQaPresentation) {
    throw StateError('Explicit synthetic QA flag required');
  }
  WidgetsFlutterBinding.ensureInitialized();
  final mode = Uri.base.queryParameters['result_state'];
  final journeyState = Uri.base.queryParameters['journey_state'];
  var journeyReads = 0;
  final dio = premiumFixtureDio(mode: mode);
  runApp(
    ProviderScope(
      overrides: [
        // Replace only the named Intro provider; never depend on override order.
        ...studentQaOverrides
            .where((o) => o.origin != assessmentIntroProvider)
            .where(
              (o) =>
                  journeyState == null || o.origin != productionJourneyProvider,
            ),
        if (journeyState != null)
          productionJourneyProvider.overrideWith((ref) async {
            if (journeyState == 'loading') {
              await Future<void>.delayed(const Duration(seconds: 8));
            }
            if (journeyState == 'error' ||
                (journeyState == 'retry' && journeyReads++ == 0)) {
              throw StateError('Disconnected synthetic journey error');
            }
            if (journeyState == 'empty') return <LearnerScene>[];
            if (journeyState == 'historical_resume') {
              return [
                for (final scene in qaScenes)
                  if (scene.slug == 'airlock')
                    LearnerScene(
                      slug: scene.slug,
                      title: scene.title,
                      unlocked: true,
                      pretestCompleted: true,
                      vrStatus: 'in_progress',
                      posttestPassed: true,
                      moduleCompleted: true,
                      nextAction: 'continue_vr',
                    )
                  else
                    scene,
              ];
            }
            if (journeyState == 'long') {
              return [
                LearnerScene(
                  slug: 'hygiene',
                  title:
                      'Perjalanan pembelajaran produksi sediaan farmasi — contoh teks panjang sintetis',
                  unlocked: null,
                  pretestCompleted: null,
                  vrStatus: 'unknown',
                  posttestPassed: null,
                  nextAction: '',
                ),
              ];
            }
            return qaScenes;
          }),
        assessmentRepositoryProvider.overrideWithValue(
          AssessmentRepository(dio),
        ),
        assessmentIntroProvider.overrideWith(
          (ref, arg) => ref
              .watch(assessmentRepositoryProvider)
              .getAssessmentIntro(arg.moduleSlug, arg.type),
        ),
      ],
      child: MaterialApp.router(
        theme: StudentWebTheme.theme,
        debugShowCheckedModeBanner: false,
        routerConfig: studentWebRouter,
        builder: (context, child) => MediaQuery(
          data: MediaQuery.of(context).copyWith(
            textScaler: TextScaler.linear(
              Uri.base.queryParameters['text_scale'] == '2' ? 2 : 1,
            ),
          ),
          child: child!,
        ),
      ),
    ),
  );
}
