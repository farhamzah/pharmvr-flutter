import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:pharmvrpro/l10n/app_localizations.dart';
import 'package:pharmvrpro/core/network/authoritative_fields.dart';
import 'package:pharmvrpro/features/assessment/data/repositories/assessment_repository.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/assessment_provider.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/saved_assessment_result_provider.dart';
import 'package:pharmvrpro/features/assessment/presentation/screens/assessment_intro_screen.dart';
import 'package:pharmvrpro/features/assessment/presentation/screens/assessment_result_screen.dart';
import 'package:pharmvrpro/features/auth/presentation/providers/auth_provider.dart';
import '../auth/auth_session_lifecycle_test.dart' show Harness;

// Synthetic contract fixtures only; IDs deliberately differ from disposable QA.
Map<String, dynamic> introFixture({Object? reference = 'default'}) => {
  'id': 37,
  'type': 'pretest',
  'title': 'Hygiene pretest',
  'module_summary': {'slug': 'hygiene', 'title': 'Hygiene'},
  'total_questions': 1,
  'estimated_duration': '5 minutes',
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
final recovery = savedAssessmentResultProvider((
  moduleSlug: 'hygiene',
  type: 'pre_test',
));
const introPath = '/assessments/hygiene/pre_test';
const resultPath = '/assessment-attempts/83/result';

class SignedIn extends AuthNotifier {
  @override
  AuthState build() =>
      const AuthState(isAuthenticated: true, sessionGeneration: 1);
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUp(() => SharedPreferences.setMockInitialValues({}));

  for (final value in [null, 'absent']) {
    test('nullable discovery $value remains absent, never zero', () {
      expect(
        Assessment.fromJson(
          introFixture(reference: value),
        ).attemptInfo.latestCompletedResult,
        isNull,
      );
    });
  }
  for (final value in [
    0,
    [],
    {},
    {'attempt_id': 0, 'status': 'completed', 'attempt_number': 1},
    {'attempt_id': -1, 'status': 'completed', 'attempt_number': 1},
    {'attempt_id': 83.0, 'status': 'completed', 'attempt_number': 1},
    {'attempt_id': '83', 'status': 'completed', 'attempt_number': 1},
    {'attempt_id': 83, 'status': 'in_progress', 'attempt_number': 1},
    {'attempt_id': 83, 'status': 'completed', 'attempt_number': null},
    {'attempt_id': 83, 'status': 'completed', 'attempt_number': 0},
  ]) {
    test('malformed discovery rejected: $value', () {
      expect(
        () => Assessment.fromJson(introFixture(reference: value)),
        throwsA(isA<ContractDataException>()),
      );
    });
  }

  Future<AssessmentResult> readResult(
    Map<String, dynamic> data, {
    Map<String, dynamic>? intro,
  }) {
    final dio = Dio()
      ..interceptors.add(
        InterceptorsWrapper(
          onRequest: (req, handler) {
            expect(req.method, 'GET');
            expect(req.path, resultPath);
            handler.resolve(
              Response(requestOptions: req, data: {'data': data}),
            );
          },
        ),
      );
    return AssessmentRepository(
      dio,
    ).getSavedResult(Assessment.fromJson(intro ?? introFixture()));
  }

  test(
    'owned result preserves official score duration and snapshot provenance',
    () async {
      final result = await readResult(resultFixture());
      expect(result.score, 100);
      expect(result.timeTakenSeconds, 18);
      expect(result.isPretest, true);
      expect(result.provenance, 'immutable_attempt_snapshot');
    },
  );
  test(
    'latest failed final result is not replaced by historical pass',
    () async {
      final data = resultFixture()
        ..addAll({
          'status': 'failed',
          'passed': false,
          'score': 20,
          'percentage': '20%',
        });
      final intro = introFixture(
        reference: {'attempt_id': 83, 'status': 'failed', 'attempt_number': 3},
      );
      final result = await readResult(data, intro: intro);
      expect(Assessment.fromJson(intro).attemptInfo.hasPassed, true);
      expect(result.status, 'failed');
      expect(result.passed, false);
      expect(result.score, 20);
    },
  );
  final corruptions = <String, Object?>{
    'id': 84,
    'assessment_id': 38,
    'assessment_type': 'posttest',
    'module_summary': {'slug': 'gowning'},
    'status': 'in_progress',
    'attempt_number': 2,
    'completed_at': null,
    'score': null,
    'passed': null,
    'integrity': null,
  };
  for (final entry in corruptions.entries) {
    test('reject inconsistent or missing result ${entry.key}', () async {
      final data = resultFixture()..[entry.key] = entry.value;
      await expectLater(readResult(data), throwsA(anything));
    });
  }
  test('negative duration is rejected', () async {
    final data = resultFixture();
    (data['summary'] as Map)['time_taken_seconds'] = -18;
    await expectLater(readResult(data), throwsA(isA<ContractDataException>()));
  });

  for (final value in [null, 'absent']) {
    test(
      'fresh authorized Intro without reference does not request a result: $value',
      () async {
        final h = Harness();
        addTearDown(h.container.dispose);
        await h.login('A');
        final sub = h.container.listen(recovery, (_, _) {});
        addTearDown(sub.close);
        final done = h.container.read(recovery.future);
        (await h.adapter.next(
          introPath,
        )).reply(200, {'data': introFixture(reference: value)});
        expect(await done, isNull);
      },
    );
  }
  test(
    'Intro from another assessment module is rejected before result GET',
    () async {
      final h = Harness();
      addTearDown(h.container.dispose);
      await h.login('A');
      final sub = h.container.listen(recovery, (_, _) {});
      addTearDown(sub.close);
      final done = expectLater(
        h.container.read(recovery.future),
        throwsA(isA<ContractDataException>()),
      );
      (await h.adapter.next(introPath)).reply(200, {
        'data': introFixture()..['module_summary'] = {'slug': 'gowning'},
      });
      await done;
    },
  );
  for (final status in [404, 409, 401]) {
    test(
      'independent result reauthorization handles $status with no cached result',
      () async {
        final h = Harness();
        addTearDown(h.container.dispose);
        await h.login('A');
        final sub = h.container.listen(recovery, (_, _) {});
        addTearDown(sub.close);
        final done = h.container
            .read(recovery.future)
            .then<Object?>((r) => r, onError: (Object e) => e);
        (await h.adapter.next(introPath)).reply(200, {'data': introFixture()});
        (await h.adapter.next(resultPath)).reply(status);
        await done;
        expect(h.container.read(recovery).asData?.value, isNull);
        expect(h.state.isAuthenticated, status != 401);
      },
    );
  }
  for (final switchUser in [false, true]) {
    test(
      'late result cannot survive logout/account switch: $switchUser',
      () async {
        final h = Harness();
        addTearDown(h.container.dispose);
        await h.login('A');
        final sub = h.container.listen(recovery, (_, _) {});
        addTearDown(sub.close);
        final done = h.container
            .read(recovery.future)
            .then<Object?>((r) => r, onError: (Object e) => e);
        (await h.adapter.next(introPath)).reply(200, {'data': introFixture()});
        final old = await h.adapter.next(resultPath);
        await h.logout();
        if (switchUser) {
          await h.login('B');
          // Force the new identity's independent discovery before the old response.
          h.container.read(recovery);
          (await h.adapter.next(
            introPath,
          )).reply(200, {'data': introFixture(reference: null)});
        }
        old.reply(200, {'data': resultFixture()});
        await done;
        await h.container.read(recovery.future);
        expect(h.container.read(recovery).asData?.value, isNull);
        expect(h.state.user?.id, switchUser ? 'B' : null);
      },
    );
  }
  test(
    'cold restart restores session and independently rediscovers server ID',
    () async {
      final first = Harness();
      await first.login('A');
      final token = first.storage.value;
      first.container.dispose();
      final h = Harness();
      addTearDown(h.container.dispose);
      h.storage.value = token;
      final restored = h.auth.checkAuth();
      (await h.adapter.next(
        '/auth/me',
      )).reply(200, {'data': (Harness.response('A')['data'] as Map)['user']});
      await restored;
      expect(h.state.isAuthenticated, true);
      expect(h.container.read(assessmentProvider).attemptId, isNull);
      final sub = h.container.listen(recovery, (_, _) {});
      addTearDown(sub.close);
      final done = h.container.read(recovery.future);
      (await h.adapter.next(introPath)).reply(200, {'data': introFixture()});
      (await h.adapter.next(resultPath)).reply(200, {'data': resultFixture()});
      expect((await done)?.attemptId, 83);
    },
  );

  test('out-of-order refresh cannot restore the older result', () async {
    final h = Harness();
    addTearDown(h.container.dispose);
    await h.login('A');
    final sub = h.container.listen(recovery, (_, _) {});
    addTearDown(sub.close);
    final oldDone = h.container
        .read(recovery.future)
        .then<Object?>((r) => r, onError: (Object e) => e);
    (await h.adapter.next(introPath)).reply(200, {'data': introFixture()});
    final old = await h.adapter.next(resultPath);
    h.container.invalidate(recovery);
    final fresh = h.container.read(recovery.future);
    final intro = introFixture(
      reference: {'attempt_id': 97, 'status': 'failed', 'attempt_number': 4},
    );
    (await h.adapter.next(introPath)).reply(200, {'data': intro});
    final newer = resultFixture()
      ..addAll({
        'id': 97,
        'attempt_number': 4,
        'status': 'failed',
        'passed': false,
        'score': 20,
        'percentage': '20%',
      });
    (await h.adapter.next(
      '/assessment-attempts/97/result',
    )).reply(200, {'data': newer});
    expect((await fresh)?.attemptId, 97);
    old.reply(200, {'data': resultFixture()});
    await oldDone;
    expect(h.container.read(recovery).asData?.value?.attemptId, 97);
    expect(h.container.read(recovery).asData?.value?.passed, false);
  });
  test(
    'stale reference 404 clears on reopen and fresh null discovery',
    () async {
      final h = Harness();
      addTearDown(h.container.dispose);
      await h.login('A');
      final sub = h.container.listen(recovery, (_, _) {});
      addTearDown(sub.close);
      final failed = expectLater(
        h.container.read(recovery.future),
        throwsA(isA<DioException>()),
      );
      (await h.adapter.next(introPath)).reply(200, {'data': introFixture()});
      (await h.adapter.next(resultPath)).reply(404);
      await failed;
      h.container.invalidate(recovery);
      final reopened = h.container.read(recovery.future);
      (await h.adapter.next(
        introPath,
      )).reply(200, {'data': introFixture(reference: null)});
      expect(await reopened, isNull);
    },
  );

  Future<void> mount(
    WidgetTester tester, {
    Object? error,
    AssessmentResult? result,
    bool saved = true,
    Locale locale = const Locale('en'),
  }) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          authProvider.overrideWith(SignedIn.new),
          recovery.overrideWith((ref) async {
            if (error != null) throw error;
            return result;
          }),
          launchReadinessProvider('hygiene').overrideWith(
            (ref) async => throw StateError('synthetic unavailable'),
          ),
        ],
        child: MaterialApp(
          locale: locale,
          localizationsDelegates: AppLocalizations.localizationsDelegates,
          supportedLocales: AppLocalizations.supportedLocales,
          home: AssessmentResultScreen(
            moduleId: 'hygiene',
            type: 'pre',
            recoverSaved: saved,
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
  }

  testWidgets('no in-memory ID terminates with Back, not infinite spinner', (
    tester,
  ) async {
    await mount(tester, saved: false);
    expect(
      find.text('Belum ada hasil tersimpan yang tersedia.'),
      findsOneWidget,
    );
    expect(find.byType(CircularProgressIndicator), findsNothing);
    expect(find.text('Kembali'), findsOneWidget);
  });
  for (final status in [404, 409]) {
    testWidgets('result UI safe inaccessible state $status', (tester) async {
      final req = RequestOptions(path: resultPath);
      await mount(
        tester,
        error: DioException(
          requestOptions: req,
          response: Response(requestOptions: req, statusCode: status),
        ),
      );
      expect(
        find.textContaining('Hasil tidak lagi dapat diakses'),
        findsOneWidget,
      );
      expect(find.text('Kembali'), findsOneWidget);
      expect(find.text('100%'), findsNothing);
    });
  }
  testWidgets('timeout offers Retry and safe Back without raw exception', (
    tester,
  ) async {
    await mount(
      tester,
      error: DioException(
        requestOptions: RequestOptions(path: resultPath),
        type: DioExceptionType.receiveTimeout,
      ),
    );
    expect(find.text('Coba lagi'), findsOneWidget);
    expect(find.text('Kembali'), findsOneWidget);
    expect(find.textContaining('DioException'), findsNothing);
    await tester.tap(find.text('Coba lagi'));
    await tester.pumpAndSettle();
    expect(find.text('Coba lagi'), findsOneWidget);
  });
  testWidgets(
    'official result shows score duration and separate pretest semantics',
    (tester) async {
      await mount(tester, result: AssessmentResult.fromJson(resultFixture()));
      expect(find.text('100%'), findsOneWidget);
      expect(find.text('0m 18s'), findsOneWidget);
      expect(find.text('Pretest completed'), findsOneWidget);
      expect(find.text('Attempt 3 · Completed'), findsOneWidget);
    },
  );
  for (final status in ['completed', 'failed']) {
    testWidgets(
      'Indonesian display localizes $status without altering result',
      (tester) async {
        final fixture = resultFixture()..['status'] = status;
        if (status == 'failed') {
          fixture['passed'] = false;
        }
        final result = AssessmentResult.fromJson(fixture);
        await mount(tester, result: result, locale: const Locale('id'));
        expect(
          find.text(
            'Percobaan 3 · ${status == 'completed' ? 'Selesai' : 'Gagal'}',
          ),
          findsOneWidget,
        );
        expect(find.text('100%'), findsOneWidget);
        expect(find.text('0m 18s'), findsOneWidget);
        expect(result.status, status);
        expect(result.attemptId, 83);
      },
    );
  }
  testWidgets(
    'ordinary Intro Lihat Hasil tap navigates without start/submit or IDs in route',
    (tester) async {
      final router = GoRouter(
        initialLocation: '/intro',
        routes: [
          GoRoute(
            path: '/intro',
            builder: (_, _) =>
                const AssessmentIntroScreen(moduleId: 'hygiene', type: 'pre'),
          ),
          GoRoute(
            path: '/assessment/result/:moduleId/:type',
            builder: (_, state) => Text(state.uri.toString()),
          ),
        ],
      );
      addTearDown(router.dispose);
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            assessmentIntroProvider((
              moduleSlug: 'hygiene',
              type: 'pre_test',
            )).overrideWith((ref) async => Assessment.fromJson(introFixture())),
            launchReadinessProvider('hygiene').overrideWith(
              (ref) async => throw StateError('synthetic unavailable'),
            ),
          ],
          child: MaterialApp.router(routerConfig: router),
        ),
      );
      await tester.pumpAndSettle();
      await tester.ensureVisible(find.text('Lihat Hasil'));
      await tester.tap(find.text('Lihat Hasil'));
      await tester.pumpAndSettle();
      expect(
        find.text('/assessment/result/hygiene/pre?saved=true'),
        findsOneWidget,
      );
    },
  );
}
