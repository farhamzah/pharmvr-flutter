import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/assessment/data/repositories/assessment_repository.dart';
import 'package:pharmvrpro/features/auth/presentation/providers/auth_provider.dart';
import 'package:pharmvrpro/features/auth/presentation/providers/session_data_reset.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/features/education/presentation/providers/education_provider.dart';
import 'package:pharmvrpro/features/education/domain/models/learning_module.dart';
import 'package:pharmvrpro/web_student/student_web_app.dart';

import '../features/assessment/saved_result_recovery_test.dart'
    show introFixture, resultFixture;

class WebResultAuth extends AuthNotifier {
  @override
  AuthState build() =>
      const AuthState(isAuthenticated: true, sessionGeneration: 1);

  @override
  Future<void> checkAuth() async {}

  void identity({required bool authenticated}) {
    state = AuthState(
      isAuthenticated: authenticated,
      sessionGeneration: state.sessionGeneration + 1,
    );
    ref.read(sessionDataResetProvider)();
  }
}

class EmptyMaterials extends EdukasiNotifier {
  @override
  Future<List<LearningModule>> build() async => [];
}

class ResultTransport {
  Object? reference = 'default';
  int? resultStatus;
  bool timeout = false;
  bool failed = false;
  bool missingDuration = false;
  bool missingScore = false;
  bool mismatch = false;
  Completer<void>? hold;
  final requests = <String>[];
  late final dio = Dio()
    ..interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          requests.add('${options.method} ${options.path}');
          if (options.method != 'GET') {
            handler.reject(
              DioException(requestOptions: options, error: 'Unexpected write'),
            );
            return;
          }
          if (options.path == '/assessments/hygiene/pretest') {
            final intro = introFixture(
              reference: failed
                  ? {'attempt_id': 83, 'status': 'failed', 'attempt_number': 3}
                  : reference,
            );
            handler.resolve(
              Response(requestOptions: options, data: {'data': intro}),
            );
            return;
          }
          if (options.path != '/assessment-attempts/83/result') {
            handler.reject(
              DioException(requestOptions: options, error: 'Unexpected read'),
            );
            return;
          }
          if (hold != null) await hold!.future;
          if (timeout || resultStatus != null) {
            handler.reject(
              DioException(
                requestOptions: options,
                type: timeout
                    ? DioExceptionType.receiveTimeout
                    : DioExceptionType.badResponse,
                response: resultStatus == null
                    ? null
                    : Response(
                        requestOptions: options,
                        statusCode: resultStatus,
                      ),
              ),
            );
            return;
          }
          final result = resultFixture();
          if (failed) {
            result.addAll({
              'status': 'failed',
              'passed': false,
              'score': 0,
              'percentage': '0%',
            });
          }
          if (missingDuration) {
            (result['summary'] as Map).remove('time_taken_seconds');
          }
          if (missingScore) result.remove('score');
          if (mismatch) result['assessment_id'] = 999;
          result['answer_key'] = 'ANSWER_KEY_MUST_NOT_RENDER';
          handler.resolve(
            Response(requestOptions: options, data: {'data': result}),
          );
        },
      ),
    );
}

Future<ProviderContainer> mount(
  WidgetTester tester,
  ResultTransport transport, {
  String route = '/assessments/hygiene/pre?saved=true',
  double width = 1440,
  bool completedScene = false,
}) async {
  tester.view.physicalSize = Size(width, 1000);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
  studentWebRouter.go(route);
  final container = ProviderContainer(
    overrides: [
      authProvider.overrideWith(WebResultAuth.new),
      assessmentRepositoryProvider.overrideWithValue(
        AssessmentRepository(transport.dio),
      ),
      if (completedScene) ...[
        productionJourneyProvider.overrideWith(
          (ref) async => [
            LearnerScene.fromReadiness(
              (slug: 'hygiene', title: 'Hygiene'),
              {
                'is_unlocked': true,
                'pretest_completed': true,
                'posttest_passed': false,
                'vr_status': 'not_started',
                'next_action': 'launch_vr',
              },
            ),
          ],
        ),
        edukasiProvider.overrideWith(EmptyMaterials.new),
      ],
    ],
  );
  addTearDown(container.dispose);
  await tester.pumpWidget(
    UncontrolledProviderScope(
      container: container,
      child: const StudentWebApp(),
    ),
  );
  await tester.pump();
  return container;
}

void main() {
  for (final width in [1440.0, 1280.0, 1024.0, 768.0, 390.0]) {
    testWidgets('saved result uses authenticated contract and fits $width', (
      tester,
    ) async {
      final transport = ResultTransport();
      await mount(tester, transport, width: width);
      await tester.pumpAndSettle();
      expect(find.text('Hygiene · Pre-test'), findsOneWidget);
      expect(find.text('Assessment ID: 37'), findsOneWidget);
      expect(find.text('Attempt: 3'), findsOneWidget);
      expect(find.text('Skor backend: 100 / 100'), findsOneWidget);
      expect(find.text('Durasi: 18 detik'), findsOneWidget);
      expect(find.text('Hasil: Lulus'), findsOneWidget);
      expect(find.textContaining('ANSWER_KEY_MUST_NOT_RENDER'), findsNothing);
      expect(transport.requests, [
        'GET /assessments/hygiene/pretest',
        'GET /assessment-attempts/83/result',
      ]);
      expect(tester.takeException(), isNull);
    });
  }

  testWidgets(
    'Intro Lihat Hasil reopens through module/type, never a stored ID',
    (tester) async {
      final transport = ResultTransport();
      await mount(tester, transport, route: '/assessments/hygiene/pre');
      await tester.pumpAndSettle();
      await tester.tap(find.text('Lihat Hasil'));
      await tester.pumpAndSettle();
      expect(
        studentWebRouter.routeInformationProvider.value.uri.toString(),
        '/assessments/hygiene/pre?saved=true',
      );
      expect(find.text('Durasi: 18 detik'), findsOneWidget);
      await tester.tap(find.text('Kembali ke Assessment'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Lihat Hasil'));
      await tester.pumpAndSettle();
      expect(
        transport.requests.where((path) => path.contains('/83/result')).length,
        2,
      );
      expect(
        transport.requests
            .where((path) => path.contains('/hygiene/pretest'))
            .length,
        3,
      );
    },
  );

  testWidgets(
    'completed pretest has an Intro entry without changing VR readiness',
    (tester) async {
      await mount(
        tester,
        ResultTransport(),
        route: '/module/hygiene',
        completedScene: true,
      );
      await tester.pumpAndSettle();
      await tester.tap(find.text('Pre-test details'));
      await tester.pumpAndSettle();
      expect(find.text('Lihat Hasil'), findsOneWidget);
      expect(
        studentWebRouter.routeInformationProvider.value.uri.path,
        '/assessments/hygiene/pre',
      );
    },
  );

  for (final reference in [null, 'absent']) {
    testWidgets('no discovery $reference shows empty without result request', (
      tester,
    ) async {
      final transport = ResultTransport()..reference = reference;
      await mount(tester, transport);
      await tester.pumpAndSettle();
      expect(
        find.text('Belum ada hasil tersimpan yang tersedia.'),
        findsOneWidget,
      );
      expect(transport.requests, ['GET /assessments/hygiene/pretest']);
      studentWebRouter.go('/assessments/hygiene/pre');
      await tester.pumpAndSettle();
      expect(find.text('Lihat Hasil'), findsNothing);
    });
  }

  testWidgets('latest failed result remains failed despite historical pass', (
    tester,
  ) async {
    await mount(tester, ResultTransport()..failed = true);
    await tester.pumpAndSettle();
    expect(find.text('Hasil: Tidak lulus'), findsOneWidget);
    expect(find.text('Status attempt: Gagal'), findsOneWidget);
    expect(find.text('Skor backend: 0 / 100'), findsOneWidget);
    expect(find.text('Hasil: Lulus'), findsNothing);
  });

  for (final scenario in [
    'invalid',
    'duration',
    'score',
    'mismatch',
    '401',
    '404',
    '409',
    'timeout',
  ]) {
    testWidgets('$scenario is explicit, bounded and never displays a result', (
      tester,
    ) async {
      final transport = ResultTransport();
      if (scenario == 'invalid') transport.reference = {'attempt_id': 0};
      if (scenario == 'duration') transport.missingDuration = true;
      if (scenario == 'score') transport.missingScore = true;
      if (scenario == 'mismatch') transport.mismatch = true;
      transport.resultStatus = int.tryParse(scenario);
      transport.timeout = scenario == 'timeout';
      await mount(tester, transport);
      await tester.pumpAndSettle();
      expect(find.byType(CircularProgressIndicator), findsNothing);
      expect(find.textContaining('Skor backend:'), findsNothing);
      expect(find.text('Kembali ke Assessment'), findsOneWidget);
      expect(find.text('Try again'), findsOneWidget);
      final expected = switch (scenario) {
        '401' => 'Sesi berakhir. Silakan masuk kembali.',
        '404' => 'Hasil tidak tersedia atau tidak lagi dapat diakses.',
        '409' =>
          'Integritas hasil belum dapat diverifikasi. Hasil tidak tersedia.',
        'timeout' =>
          'Hasil belum dapat dimuat. Periksa koneksi lalu coba lagi.',
        _ =>
          'Referensi atau data hasil tidak valid. Muat ulang ketersediaan hasil.',
      };
      expect(find.text(expected), findsOneWidget);
      if (scenario == 'invalid') expect(transport.requests.length, 1);
    });
  }

  testWidgets('retry rediscovers instead of retrying a stale attempt ID', (
    tester,
  ) async {
    final transport = ResultTransport()..resultStatus = 404;
    await mount(tester, transport);
    await tester.pumpAndSettle();
    transport.reference = null;
    await tester.tap(find.text('Try again'));
    await tester.pumpAndSettle();
    expect(
      find.text('Belum ada hasil tersimpan yang tersedia.'),
      findsOneWidget,
    );
    expect(transport.requests, [
      'GET /assessments/hygiene/pretest',
      'GET /assessment-attempts/83/result',
      'GET /assessments/hygiene/pretest',
    ]);
  });

  testWidgets('account change drops displayed result and rediscovers null', (
    tester,
  ) async {
    final transport = ResultTransport();
    final container = await mount(tester, transport);
    await tester.pumpAndSettle();
    expect(find.text('Durasi: 18 detik'), findsOneWidget);
    transport.reference = null;
    (container.read(authProvider.notifier) as WebResultAuth).identity(
      authenticated: true,
    );
    await tester.pumpAndSettle();
    expect(find.textContaining('Skor backend:'), findsNothing);
    expect(
      find.text('Belum ada hasil tersimpan yang tersedia.'),
      findsOneWidget,
    );
  });

  testWidgets('late result after logout never appears in protected Web tree', (
    tester,
  ) async {
    final transport = ResultTransport()..hold = Completer<void>();
    final container = await mount(tester, transport);
    for (var i = 0; i < 8; i++) {
      await tester.pump(const Duration(milliseconds: 20));
    }
    expect(transport.requests.last, 'GET /assessment-attempts/83/result');
    (container.read(authProvider.notifier) as WebResultAuth).identity(
      authenticated: false,
    );
    await tester.pump();
    transport.hold!.complete();
    await tester.pumpAndSettle();
    expect(find.text('Sign in'), findsOneWidget);
    expect(find.textContaining('Skor backend:'), findsNothing);
  });
}
