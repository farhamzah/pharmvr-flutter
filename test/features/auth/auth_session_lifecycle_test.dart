import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:pharmvrpro/core/network/dio_provider.dart';
import 'package:pharmvrpro/core/router/app_router.dart';
import 'package:pharmvrpro/core/services/secure_storage_service.dart';
import 'package:pharmvrpro/features/auth/presentation/providers/auth_provider.dart';
import 'package:pharmvrpro/features/profile/presentation/providers/profile_provider.dart';
import 'package:pharmvrpro/features/assessment/presentation/providers/assessment_provider.dart';
import 'package:pharmvrpro/features/news/presentation/providers/news_provider.dart';
import 'package:pharmvrpro/web_student/student_web_app.dart';
import 'package:pharmvrpro/web_student/student_web_resume.dart';

// Synthetic transport only. No QA or production server is contacted.
class PendingRequest {
  PendingRequest(this.options);
  final RequestOptions options;
  final result = Completer<ResponseBody>();

  void reply(int status, [Object? data]) => result.complete(
    ResponseBody.fromString(
      jsonEncode(data ?? <String, Object?>{}),
      status,
      headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      },
    ),
  );
}

class ControlledAdapter implements HttpClientAdapter {
  final _requests = <String, List<PendingRequest>>{};
  final _waiters = <String, Completer<PendingRequest>>{};

  Future<PendingRequest> next(String path) {
    final queue = _requests[path];
    if (queue != null && queue.isNotEmpty) {
      return Future.value(queue.removeAt(0));
    }
    return (_waiters[path] = Completer<PendingRequest>()).future;
  }

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? stream,
    Future<void>? cancelFuture,
  ) {
    final request = PendingRequest(options);
    final waiter = _waiters.remove(options.path);
    if (waiter != null) {
      waiter.complete(request);
    } else {
      (_requests[options.path] ??= []).add(request);
    }
    return request.result.future;
  }

  @override
  void close({bool force = false}) {}
}

class MemoryStorage extends SecureStorageService {
  String? value;
  bool failDelete = false;
  Completer<void>? deleteGate;
  Completer<void>? readGate;
  final readStarted = Completer<void>();
  @override
  Future<String?> getToken() async {
    final captured = value;
    if (!readStarted.isCompleted) readStarted.complete();
    await readGate?.future;
    return captured;
  }

  @override
  Future<void> saveToken(String token) async => value = token;
  @override
  Future<void> deleteToken() async {
    await deleteGate?.future;
    if (failDelete) throw StateError('Synthetic storage failure');
    value = null;
  }
}

class QuietGoogle extends GoogleSignIn {
  @override
  Future<GoogleSignInAccount?> signOut() async => null;
}

class Harness {
  Harness() {
    container = ProviderContainer(
      overrides: [
        secureStorageProvider.overrideWithValue(storage),
        googleSignInProvider.overrideWithValue(QuietGoogle()),
      ],
    );
    dio = container.read(dioProvider)..httpClientAdapter = adapter;
  }
  final storage = MemoryStorage();
  final adapter = ControlledAdapter();
  late final ProviderContainer container;
  late final Dio dio;
  AuthNotifier get auth => container.read(authProvider.notifier);
  AuthState get state => container.read(authProvider);

  static Map<String, Object?> response(String user) => {
    'data': {
      'token': 'synthetic-session-$user',
      'user': {
        'id': user,
        'name': 'Learner $user',
        'email': '$user@example.invalid',
        'role': 'student',
      },
    },
  };

  Future<void> login(String user) async {
    final done = auth.login(
      '$user@example.invalid',
      'synthetic-password',
      false,
    );
    (await adapter.next('/auth/login')).reply(200, response(user));
    await done;
    expect(state.user?.id, user);
  }

  Future<void> logout([int status = 200]) async {
    final done = auth.logout();
    (await adapter.next('/auth/logout')).reply(status);
    await done;
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  late Harness h;
  setUp(() {
    SharedPreferences.setMockInitialValues({});
    h = Harness();
  });
  tearDown(() => h.container.dispose());

  Future<void> cancelled(Future<Response<dynamic>> request) async {
    await expectLater(
      request,
      throwsA(
        isA<DioException>().having(
          (error) => error.type,
          'type',
          DioExceptionType.cancel,
        ),
      ),
    );
  }

  test(
    'A: logout 200 followed by old readiness 401 stays intentional logout',
    () async {
      await h.login('A');
      final old = h.dio.get('/vr/modules/hygiene/launch-readiness');
      final assertion = cancelled(old);
      final readiness = await h.adapter.next(
        '/vr/modules/hygiene/launch-readiness',
      );
      await h.logout();
      readiness.reply(401);
      await assertion;
      expect(h.state.isAuthenticated, false);
      expect(h.state.error, isNull);
      expect(h.storage.value, isNull);
    },
  );

  test('B: old A 401 cannot expire newly authenticated B', () async {
    await h.login('A');
    final old = h.dio.get('/vr/status');
    final assertion = cancelled(old);
    final request = await h.adapter.next('/vr/status');
    await h.logout();
    await h.login('B');
    request.reply(401);
    await assertion;
    expect(h.state.user?.id, 'B');
    expect(h.state.isAuthenticated, true);
    expect(h.state.error, isNull);
    expect(h.storage.value, 'synthetic-session-B');
  });

  test('C: genuine active-session 401 expires and clears storage', () async {
    await h.login('A');
    final request = h.dio.get('/vr/status');
    final assertion = expectLater(request, throwsA(isA<DioException>()));
    (await h.adapter.next('/vr/status')).reply(401);
    await assertion;
    await Future<void>.delayed(Duration.zero);
    expect(h.state.isAuthenticated, false);
    expect(h.state.error, 'Session expired. Please login again.');
    expect(h.storage.value, isNull);
    await h.auth.checkAuth();
    expect(h.state.isAuthenticated, false);
  });

  test('C: accepted-status 401 still expires the current session', () async {
    await h.login('A');
    final request = h.dio.get(
      '/vr/certificates/production-path/download',
      options: Options(validateStatus: (_) => true),
    );
    final assertion = expectLater(request, throwsA(isA<DioException>()));
    (await h.adapter.next(
      '/vr/certificates/production-path/download',
    )).reply(401);
    await assertion;
    expect(h.state.isAuthenticated, false);
    expect(h.state.error, 'Session expired. Please login again.');
  });

  test(
    'startup storage read cannot restore a session after explicit logout',
    () async {
      h.storage.value = 'synthetic-session-A';
      h.storage.readGate = Completer<void>();
      final restore = h.auth.checkAuth();
      await h.storage.readStarted.future;
      await h.auth.logout();
      h.storage.readGate!.complete();
      await restore;
      expect(h.state.isAuthenticated, false);
      expect(h.state.token, isNull);
      expect(h.state.error, isNull);
      expect(h.storage.value, isNull);
    },
  );

  test(
    'D: out-of-order login responses preserve the newest identity',
    () async {
      final a = h.auth.login('A@example.invalid', 'synthetic', false);
      final requestA = await h.adapter.next('/auth/login');
      final b = h.auth.login('B@example.invalid', 'synthetic', false);
      final requestB = await h.adapter.next('/auth/login');
      requestB.reply(200, Harness.response('B'));
      await b;
      requestA.reply(200, Harness.response('A'));
      await a;
      expect(h.state.user?.id, 'B');
      expect(h.storage.value, 'synthetic-session-B');
    },
  );

  test(
    'D: stale successful protected response is discarded as well as 401',
    () async {
      await h.login('A');
      final old = h.dio.get('/profile');
      final assertion = cancelled(old);
      final profile = await h.adapter.next('/profile');
      await h.logout();
      await h.login('B');
      profile.reply(200, {'data': Harness.response('A')['data']});
      await assertion;
      expect(h.state.user?.id, 'B');
    },
  );

  test(
    'D: current 401 followed by delayed 200 cannot revive expired session',
    () async {
      await h.login('A');
      final first = h.dio.get('/vr/status');
      final firstAssertion = expectLater(first, throwsA(isA<DioException>()));
      final second = h.dio.get('/profile');
      final secondAssertion = cancelled(second);
      final one = await h.adapter.next('/vr/status');
      final two = await h.adapter.next('/profile');
      one.reply(401);
      await firstAssertion;
      two.reply(200, {
        'data': {'name': 'Old learner'},
      });
      await secondAssertion;
      expect(h.state.isAuthenticated, false);
      expect(h.state.user, isNull);
      expect(h.state.error, 'Session expired. Please login again.');
    },
  );

  test(
    'anonymous 401 cannot label an intentional closed session as expired',
    () async {
      await h.login('A');
      await h.logout();
      final request = h.dio.get('/vr/status');
      final assertion = expectLater(request, throwsA(isA<DioException>()));
      final transport = await h.adapter.next('/vr/status');
      expect(transport.options.headers['Authorization'], isNull);
      transport.reply(401);
      await assertion;
      expect(h.state.error, isNull);
    },
  );

  test(
    'F: logout HTTP failure remains locally closed and a new login recovers',
    () async {
      await h.login('A');
      await h.logout(500);
      expect(h.state.isAuthenticated, false);
      expect(h.storage.value, isNull);
      expect(h.state.error, contains('Server sign-out could not be confirmed'));
      await h.login('B');
      expect(h.state.isAuthenticated, true);
      expect(h.state.error, isNull);
    },
  );

  test(
    'F: failed secure deletion stays closed and logout retry cleans up',
    () async {
      await h.login('A');
      h.storage.failDelete = true;
      await h.logout();
      expect(h.state.isAuthenticated, false);
      expect(h.state.error, contains('Unable to clear saved session'));
      await h.auth.checkAuth();
      expect(h.state.isAuthenticated, false);
      h.storage.failDelete = false;
      await h.auth.logout();
      expect(h.storage.value, isNull);
      expect(h.state.error, isNull);
    },
  );

  test(
    'F: delayed old cleanup cannot delete B token or attach A to anonymous request',
    () async {
      await h.login('A');
      final gate = Completer<void>();
      h.storage.deleteGate = gate;
      final logout = h.auth.logout();
      final revoke = await h.adapter.next('/auth/logout');
      final publicRequest = h.dio.get('/app/settings');
      final publicTransport = await h.adapter.next('/app/settings');
      expect(publicTransport.options.headers['Authorization'], isNull);
      publicTransport.reply(200);
      await publicRequest;
      final login = h.auth.login('B@example.invalid', 'synthetic', false);
      revoke.reply(200);
      h.storage.deleteGate = null;
      gate.complete();
      (await h.adapter.next('/auth/login')).reply(200, Harness.response('B'));
      await Future.wait([logout, login]);
      expect(h.state.user?.id, 'B');
      expect(h.storage.value, 'synthetic-session-B');
    },
  );

  test(
    'J: profile, assessment, Web session cache and bookmarks clear across accounts',
    () async {
      await h.login('A');
      expect(h.container.read(profileProvider).user?.id, 'A');
      await h.container.read(savedNewsProvider.future);
      await h.container
          .read(savedNewsProvider.notifier)
          .toggle('private-reading-A');
      final webSession = h.container.read(
        studentWebCurrentSessionProvider.future,
      );
      (await h.adapter.next('/vr/webxr/sessions/current')).reply(200, {
        'data': {
          'session_id': 123,
          'scene': {'slug': 'hygiene'},
          'status': 'playing',
        },
      });
      expect((await webSession)?.id, 123);
      await h.logout();
      expect(h.container.read(profileProvider).user, isNull);
      expect(h.container.read(assessmentProvider).attemptId, isNull);
      final reloading = h.container.read(studentWebCurrentSessionProvider);
      expect(reloading.isLoading, true);
      expect(reloading.asData, isNull);
      expect(
        reloading.when(
          data: (value) => value,
          loading: () => null,
          error: (_, _) => null,
        ),
        isNull,
      );
      // Finish the new anonymous cache request; it cannot expire a closed session.
      (await h.adapter.next(
        '/vr/webxr/sessions/current',
      )).reply(200, {'data': null});
      await h.login('B');
      expect(h.container.read(profileProvider).user?.id, 'B');
      expect(await h.container.read(savedNewsProvider.future), isEmpty);
    },
  );

  test(
    'J: old profile completion cannot update a rebuilt B profile notifier',
    () async {
      await h.login('A');
      final old = h.container.read(profileProvider.notifier).fetchProfile();
      final profile = await h.adapter.next('/profile');
      await h.logout();
      await h.login('B');
      expect(h.container.read(profileProvider).user?.id, 'B');
      profile.reply(200, {
        'data': {
          'id': 'A',
          'name': 'Learner A',
          'email': 'A@example.invalid',
          'role': 'student',
        },
      });
      await old;
      expect(h.container.read(profileProvider).user?.id, 'B');
      expect(h.state.user?.id, 'B');
    },
  );

  test(
    'J: old assessment result cannot repopulate B assessment state',
    () async {
      await h.login('A');
      final old = h.container.read(assessmentProvider.notifier).loadResult(123);
      final result = await h.adapter.next('/assessment-attempts/123/result');
      await h.logout();
      await h.login('B');
      result.reply(200, {
        'data': {'id': 123, 'score': 100},
      });
      await old;
      final state = h.container.read(assessmentProvider);
      expect(state.attemptId, isNull);
      expect(state.result, isNull);
      expect(state.questions, isEmpty);
      expect(state.selectedAnswers, isEmpty);
    },
  );

  testWidgets('Android ordinary startup restores outside widget build', (
    tester,
  ) async {
    final router = h.container.read(appRouterProvider);
    await tester.pumpWidget(
      UncontrolledProviderScope(
        container: h.container,
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.pump();
    await tester.pump(const Duration(seconds: 3));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    expect(h.state.isLoading, false);
    expect(h.state.isAuthenticated, false);
    expect(router.routeInformationProvider.value.uri.path, '/auth/login');
    await tester.pumpWidget(const SizedBox.shrink());
  });

  testWidgets('E: Android protected deep link after logout routes to login', (
    tester,
  ) async {
    await tester.runAsync(() => h.login('A'));
    final router = h.container.read(appRouterProvider);
    router.go('/auth/login');
    await tester.pumpWidget(
      UncontrolledProviderScope(
        container: h.container,
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.runAsync(() => h.logout());
    router.go('/assessment/intro/hygiene/pre');
    await tester.pumpAndSettle();
    expect(router.routeInformationProvider.value.uri.path, '/auth/login');
    expect(h.state.error, isNull);
    await tester.pumpWidget(const SizedBox.shrink());
  });

  testWidgets('E: Web protected content disappears on explicit logout', (
    tester,
  ) async {
    await tester.runAsync(() => h.login('A'));
    await tester.pumpWidget(
      UncontrolledProviderScope(
        container: h.container,
        child: const MaterialApp(
          home: StudentWebGate(child: Text('Protected learner data')),
        ),
      ),
    );
    expect(find.text('Protected learner data'), findsOneWidget);
    await tester.runAsync(() => h.logout());
    await tester.pumpAndSettle();
    expect(find.text('Protected learner data'), findsNothing);
    expect(find.text('Selamat datang kembali'), findsOneWidget);
    expect(find.text('Session expired. Please login again.'), findsNothing);
    await tester.pumpWidget(const SizedBox.shrink());
  });
}
