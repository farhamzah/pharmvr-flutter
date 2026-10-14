// PHVR-UI-004 visual fixture entrypoint. Never imported by lib/main_web.dart.
// Deterministic transport only. This is not live Laravel acceptance.
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmvrpro/features/assessment/data/repositories/assessment_repository.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/assessment_provider.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/web_student/student_qa_fixture.dart';
import 'package:pharmvrpro/web_student/student_web_app.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';

Map<String, dynamic> introFixture({Object? reference = 'default'}) => {
  'id': 37,
  'type': 'pretest',
  'title': 'Pretest Hygiene',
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
          ? {'attempt_id': 83, 'status': 'completed', 'attempt_number': 3}
          : reference,
  },
};
Map<String, dynamic> resultFixture() => {
  'id': 83,
  'assessment_id': 37,
  'assessment_type': 'pretest',
  'module_summary': {'slug': 'hygiene', 'title': 'Hygiene'},
  'score': 100,
  'percentage': '100%',
  'passed': true,
  'status': 'completed',
  'attempt_number': 3,
  'completed_at': '2026-10-10T01:00:18Z',
  'summary': {
    'total_questions': 1,
    'correct_count': 1,
    'incorrect_count': 0,
    'time_taken_seconds': 18,
  },
  'integrity': {
    'state': 'captured_complete',
    'provenance': 'immutable_attempt_snapshot',
    'snapshot_version': 1,
  },
};

void main() {
  if (!studentQaPresentation) {
    throw StateError('Explicit synthetic QA flag required');
  }
  WidgetsFlutterBinding.ensureInitialized();
  final mode = Uri.base.queryParameters['result_state'];
  final journeyState = Uri.base.queryParameters['journey_state'];
  var journeyReads = 0;
  var reads = 0;
  Map<String, dynamic> intro() =>
      introFixture(reference: mode == 'null' ? null : 'default');
  final dio = Dio()
    ..interceptors.add(
      InterceptorsWrapper(
        onRequest: (request, handler) async {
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
            ('GET', '/assessments/hygiene/pretest') => intro(),
            ('GET', '/assessment-attempts/83/result') => resultFixture(),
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
  runApp(
    ProviderScope(
      overrides: [
        // Reuse the existing QA providers, replacing only their final Intro override.
        ...studentQaOverrides
            .take(studentQaOverrides.length - 1)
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
          (ref, arg) async => Assessment.fromJson(intro()),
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
