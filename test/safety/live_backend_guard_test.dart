import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';

import '../assessment_e2e_test.dart' as assessment;
import '../auth_profile_e2e_test.dart' as auth;
import '../home_edukasi_news_e2e_test.dart' as content;
import '../support/live_backend_guard.dart';

const _identity = 'PHVR-FLUTTER-LIVE-0123456789abcdef0123456789abcdef';
const _root = 'E:/disposable/$_identity';

class _Harness {
  DateTime now = DateTime.utc(2026, 10, 12);
  final reads = <String>[];
  final probes = <Uri>[];
  int fixtureReads = 0;
  int canonicalCalls = 0;
  String runtimeIdentity = _identity;
  String? databaseAlias;
  final approval = <String, dynamic>{
    'schema': 1,
    'task': 'UNIT-TEST-ONLY',
    'approved_by': 'Synthetic regression fixture (not a real approval)',
    'data_approval': 'Fixture scope only',
    'disposable': true,
    'exclusive': true,
    'expires_at': '2026-10-12T01:00:00Z',
    'environment_id': _identity,
    'api_url': 'http://127.0.0.1:54321/api/v1',
    'root': _root,
    'suites': {
      for (final entry in liveBackendSuites.entries)
        entry.key: {
          'operations': entry.value.toList(),
          'credentials_file': '$_root/${entry.key}.json',
        },
    },
  };
  final marker = <String, dynamic>{
    'environment_id': _identity,
    'api_url': 'http://127.0.0.1:54321/api/v1',
    'disposable': true,
    'exclusive': true,
    'database_path': '$_root/database.sqlite',
  };

  LiveBackendGuard guard({String optIn = 'approved-disposable'}) =>
      LiveBackendGuard(
        optIn: optIn,
        approvalPath: 'approval.json',
        now: () => now,
        readFile: (path) async {
          reads.add(path);
          if (path == 'approval.json') return jsonEncode(approval);
          if (path.endsWith('/live-test-identity.json')) {
            return jsonEncode(marker);
          }
          fixtureReads++;
          // These are inert memory fixtures, never real credentials or files.
          return jsonEncode({
            'email': 'unit@example.invalid',
            'password': 'in-memory-fixture',
            'replacement_password': 'another-in-memory-fixture',
          });
        },
        canonicalFile: (path) async {
          canonicalCalls++;
          return path.endsWith('/database.sqlite') && databaseAlias != null
              ? databaseAlias!
              : path;
        },
        probeIdentity: (uri) async {
          probes.add(uri);
          return runtimeIdentity;
        },
      );
}

class _RecordingAdapter implements HttpClientAdapter {
  final calls = <RequestOptions>[];
  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? stream,
    Future<void>? cancelFuture,
  ) async {
    calls.add(options);
    return ResponseBody.fromString('{}', 200);
  }

  @override
  void close({bool force = false}) {}
}

Future<void> main() async {
  // Invoke the REAL suite entrypoints, not a copy of their guard logic.
  // No opt-in => no client, credential/fixture reads, setup or live tests.
  final accidental = _Harness();
  var clientConstructions = 0;
  await HttpOverrides.runZoned(
    () async {
      await auth.main(guard: accidental.guard(optIn: ''));
      await assessment.main(guard: accidental.guard(optIn: ''));
      await content.main(guard: accidental.guard(optIn: ''));
    },
    createHttpClient: (_) {
      clientConstructions++;
      throw StateError('Regression attempted a real client');
    },
  );

  test('all actual live entrypoints default to zero IO and zero mutations', () {
    expect(accidental.reads, isEmpty);
    expect(accidental.probes, isEmpty);
    expect(accidental.fixtureReads, 0);
    expect(accidental.canonicalCalls, 0);
    expect(clientConstructions, 0);
  });

  test('ordinary tests cannot construct a real HTTP client', () {
    expect(HttpClient.new, throwsStateError);
  });

  for (final entry in {
    'auth_profile': auth.main,
    'assessment': assessment.main,
    'home_edukasi_news': content.main,
  }.entries) {
    for (final shared in [false, true]) {
      test(
        '${entry.key}: actual entrypoint rejects ${shared ? 'shared target' : 'general opt-in'} before setup',
        () async {
          final h = _Harness();
          if (shared) {
            h.approval['environment_id'] = 'PHVR-QA-BE-001';
          }
          await expectLater(
            entry.value(
              guard: h.guard(optIn: shared ? 'approved-disposable' : 'true'),
            ),
            throwsA(isA<LiveBackendBlocked>()),
          );
          expect(h.probes, isEmpty);
          expect(h.fixtureReads, 0);
        },
      );
    }
  }

  for (final value in ['', 'true', '1', 'yes']) {
    test('opt-in "$value" cannot open any boundary', () async {
      final h = _Harness();
      if (value.isEmpty) {
        expect(await h.guard(optIn: value).authorize('auth_profile'), isNull);
      } else {
        await expectLater(
          h.guard(optIn: value).authorize('auth_profile'),
          throwsA(isA<LiveBackendBlocked>()),
        );
      }
      expect(h.reads, isEmpty);
      expect(h.probes, isEmpty);
    });
  }

  final denials = <String, void Function(_Harness)>{
    'shared BE-001 identity': (h) =>
        h.approval['environment_id'] = 'PHVR-QA-BE-001',
    'shared BE-006 identity': (h) =>
        h.approval['environment_id'] = 'PHVR-QA-BE-006',
    'shared BE-001 root': (h) =>
        h.approval['root'] = 'E:/PharmVR-QA/PHVR-QA-BE-001/$_identity',
    'shared database symlink': (h) =>
        h.databaseAlias = 'E:/PharmVR-QA/PHVR-QA-BE-001/data/qa.sqlite',
    'shared BE-006 database': (h) => h.marker['database_path'] =
        'E:/PharmVR-QA/PHVR-QA-BE-006/data/qa.sqlite',
    'database outside dedicated root': (h) =>
        h.marker['database_path'] = 'E:/other/database.sqlite',
    'missing data approval': (h) => h.approval.remove('data_approval'),
    'missing approver': (h) => h.approval.remove('approved_by'),
    'expired approval': (h) =>
        h.approval['expires_at'] = '2026-10-11T23:59:59Z',
    'unbounded approval': (h) =>
        h.approval['expires_at'] = '2027-10-12T00:00:00Z',
    'non-exclusive environment': (h) => h.approval['exclusive'] = false,
    'non-disposable environment': (h) => h.approval['disposable'] = false,
    'unknown schema': (h) => h.approval['schema'] = 2,
    'unapproved suite': (h) =>
        (h.approval['suites'] as Map).remove('auth_profile'),
    'missing mutation approval': (h) =>
        h.approval['suites']['auth_profile']['operations'] = ['login'],
    'foreign credentials': (h) =>
        h.approval['suites']['auth_profile']['credentials_file'] =
            'E:/other/credentials.json',
    'marker identity mismatch': (h) =>
        h.marker['environment_id'] = 'PHVR-QA-BE-001',
    'marker API mismatch': (h) =>
        h.marker['api_url'] = 'http://127.0.0.1:8000/api/v1',
    'marker not exclusive': (h) => h.marker['exclusive'] = false,
  };
  for (final api in [
    'http://127.0.0.1:8000/api/v1',
    'http://127.0.0.1:8006/api/v1',
    'http://localhost:54321/api/v1',
    'http://10.0.2.2:54321/api/v1',
    'https://example.invalid/api/v1',
    'http://127.0.0.1:54321/api/v1?target=other',
    'http://user@127.0.0.1:54321/api/v1',
  ]) {
    denials['forbidden endpoint $api'] = (h) => h.approval['api_url'] = api;
  }
  for (final entry in denials.entries) {
    test('${entry.key}: blocked before HTTP or credentials', () async {
      final h = _Harness();
      entry.value(h);
      await expectLater(
        h.guard().authorize('auth_profile'),
        throwsA(isA<LiveBackendBlocked>()),
      );
      expect(h.probes, isEmpty);
      expect(h.fixtureReads, 0);
    });
  }

  test(
    'unknown runtime blocks before credentials or authenticated operations',
    () async {
      final h = _Harness()..runtimeIdentity = 'PHVR-QA-BE-001';
      await expectLater(
        h.guard().authorize('auth_profile'),
        throwsA(isA<LiveBackendBlocked>()),
      );
      expect(h.probes.map((u) => u.path), ['/up']);
      expect(h.fixtureReads, 0);
    },
  );

  test(
    'approval parse/file failure is sanitized and makes no external calls',
    () async {
      var probes = 0;
      final guard = LiveBackendGuard(
        optIn: 'approved-disposable',
        approvalPath: 'not-a-real-file',
        readFile: (_) async => throw StateError('SECRET_SENTINEL'),
        probeIdentity: (_) async {
          probes++;
          return '';
        },
      );
      await expectLater(
        guard.authorize('auth_profile'),
        throwsA(
          isA<LiveBackendBlocked>().having(
            (e) => e.toString(),
            'safe message',
            isNot(contains('SECRET_SENTINEL')),
          ),
        ),
      );
      expect(probes, 0);
    },
  );

  for (final suite in liveBackendSuites.keys) {
    test(
      '$suite: approved fixture access follows exact runtime identity',
      () async {
        final h = _Harness();
        final permit = (await h.guard().authorize(suite))!;
        expect(h.fixtureReads, 0);
        expect(h.probes.single.toString(), 'http://127.0.0.1:54321/up');
        await permit.readCredentials();
        expect(h.fixtureReads, 1);
      },
    );
  }

  test(
    'approved transport pins target, disables redirects, enforces expiry',
    () async {
      final h = _Harness();
      final permit = (await h.guard().authorize('auth_profile'))!;
      final dio = permit.createDio();
      final adapter = _RecordingAdapter();
      dio.httpClientAdapter = adapter;
      await dio.get('/auth/me', options: Options(followRedirects: true));
      expect(adapter.calls.single.followRedirects, false);
      for (final url in [
        'http://127.0.0.1:8000/api/v1/auth/login',
        'http://example.invalid/api/v1/auth/login',
        '/../../up',
      ]) {
        await expectLater(dio.post(url), throwsA(isA<DioException>()));
      }
      h.now = h.now.add(const Duration(hours: 2));
      await expectLater(dio.post('/auth/login'), throwsA(isA<DioException>()));
      await expectLater(
        permit.readCredentials(),
        throwsA(isA<LiveBackendBlocked>()),
      );
      expect(adapter.calls, hasLength(1));
      expect(h.fixtureReads, 0);
      dio.close();
    },
  );

  test(
    'inventory keeps every legacy assertion suite guarded at its entrypoint',
    () {
      final files = Directory('test')
          .listSync(recursive: true)
          .whereType<File>()
          .where((f) => f.path.endsWith('_e2e_test.dart'))
          .toList();
      expect(files, hasLength(liveBackendSuites.length));
      for (final file in files) {
        final source = file.readAsStringSync();
        expect(source, contains("@Tags(['e2e', 'live_backend'])"));
        expect(
          source.indexOf('.authorize('),
          lessThan(source.indexOf('.readCredentials(')),
        );
        expect(source, contains('permit.createDio()'));
        expect(source, isNot(contains('HttpOverrides.global')));
        expect(source, isNot(contains('127.0.0.1:8000')));
      }
    },
  );
}
