import 'dart:convert';
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:dio/io.dart';

/// All current live suites can mutate data, including their login/setup.
const liveBackendSuites = {
  'auth_profile': {
    'registration',
    'login',
    'password_reset',
    'profile_update',
    'password_change',
    'token_issue',
    'token_revoke',
  },
  'assessment': {
    'registration',
    'login',
    'token_issue',
    'assessment_start',
    'assessment_submit',
  },
  'home_edukasi_news': {'registration', 'login', 'token_issue'},
};

const liveBackendDisabledReason =
    'Live backend disabled: requires explicit opt-in, isolated identity, '
    'and separate disposable-data approval. BE-001/BE-006 are forbidden.';

/// Deliberately contains no user input, response body, file contents or secrets.
class LiveBackendBlocked implements Exception {
  const LiveBackendBlocked(this.reason);
  final String reason;
  @override
  String toString() => 'LIVE_BACKEND_BLOCKED: $reason';
}

/// Injectable boundaries allow regression tests to prove that denied execution
/// never reads files, probes HTTP, reads credentials, or registers live fixtures.
class LiveBackendGuard {
  LiveBackendGuard({
    String? optIn,
    String? approvalPath,
    DateTime Function()? now,
    Future<String> Function(String)? readFile,
    Future<String> Function(String)? canonicalFile,
    Future<String> Function(Uri)? probeIdentity,
  }) : _optIn = optIn ?? const String.fromEnvironment('PHVR_LIVE_TESTS'),
       _approvalPath =
           approvalPath ?? Platform.environment['PHVR_LIVE_APPROVAL'],
       _now = now ?? DateTime.now,
       _readFile = readFile ?? ((path) => File(path).readAsString()),
       _canonicalFile =
           canonicalFile ?? ((path) => File(path).resolveSymbolicLinks()),
       _probeIdentity = probeIdentity ?? _probe;

  // Per-invocation --dart-define, not an inherited shell opt-in. A later plain
  // `flutter test` must remain offline even if a shell retains live variables.
  final String? _optIn;
  final String? _approvalPath;
  final DateTime Function() _now;
  final Future<String> Function(String) _readFile;
  final Future<String> Function(String) _canonicalFile;
  final Future<String> Function(Uri) _probeIdentity;

  Future<LiveBackendPermit?> authorize(String suite) async {
    if (_optIn == null || _optIn.isEmpty) return null;
    _require(_optIn == 'approved-disposable', 'Invalid opt-in');
    _require(liveBackendSuites.containsKey(suite), 'Unknown suite');
    _require(
      _approvalPath != null && _approvalPath.isNotEmpty,
      'Separate approval file required',
    );
    try {
      final approval = _object(await _readFile(_approvalPath!));
      _require(approval['schema'] == 1, 'Unsupported approval schema');
      _require(
        approval['disposable'] == true && approval['exclusive'] == true,
        'Exclusive disposable environment required',
      );
      for (final key in ['task', 'approved_by', 'data_approval']) {
        _require(
          approval[key] is String &&
              (approval[key] as String).trim().isNotEmpty,
          'Explicit task and data approval required',
        );
      }
      final expires = DateTime.tryParse(
        approval['expires_at'] as String? ?? '',
      );
      _require(
        expires != null &&
            expires.isAfter(_now()) &&
            expires.difference(_now()) <= const Duration(hours: 8),
        'Approval must expire within eight hours',
      );
      final environment = approval['environment_id'];
      _require(
        environment is String &&
            RegExp(r'^PHVR-FLUTTER-LIVE-[a-f0-9]{32}$').hasMatch(environment),
        'Shared or unrecognized environment',
      );
      final api = Uri.parse(approval['api_url'] as String);
      _require(
        api.scheme == 'http' &&
            api.host == '127.0.0.1' &&
            api.port >= 49152 &&
            api.port <= 65535 &&
            api.path == '/api/v1' &&
            !api.hasQuery &&
            !api.hasFragment &&
            api.userInfo.isEmpty,
        'Only a dedicated high-port loopback API is allowed',
      );
      final suites = approval['suites'];
      _require(
        suites is Map && suites[suite] is Map,
        'Suite approval required',
      );
      final fixture = Map<String, dynamic>.from((suites as Map)[suite] as Map);
      final operations = fixture['operations'];
      _require(
        operations is List &&
            liveBackendSuites[suite]!.every(operations.contains),
        'Every possible mutation needs explicit approval',
      );

      // Resolve links before trusting containment. The provisioner owns this
      // marker; the test runner never creates/repairs it or a QA database.
      final root = await _canonicalFile(approval['root'] as String);
      _require(
        _normalized(
              root,
            ).endsWith('/${(environment as String).toLowerCase()}') &&
            !_sharedPath(root),
        'Dedicated environment directory required',
      );
      final markerPath = await _canonicalFile('$root/live-test-identity.json');
      _require(
        _within(markerPath, root),
        'Identity marker escapes environment',
      );
      final marker = _object(await _readFile(markerPath));
      _require(
        marker['environment_id'] == environment &&
            marker['api_url'] == api.toString() &&
            marker['disposable'] == true &&
            marker['exclusive'] == true,
        'Provisioned identity does not match approval',
      );
      final database = await _canonicalFile(marker['database_path'] as String);
      _require(
        _within(database, root) && !_sharedPath(database),
        'Database must belong to the dedicated environment',
      );
      final fixturePath = await _canonicalFile(
        fixture['credentials_file'] as String,
      );
      _require(
        _within(fixturePath, root) && !_sharedPath(fixturePath),
        'Credentials must belong to the approved disposable data',
      );

      // First allowed network operation: unauthenticated, no redirects/proxy.
      // No fixture contents, credentials or live suite setup has run yet.
      final identity = await _probeIdentity(api.replace(path: '/up'));
      _require(identity == environment, 'Runtime identity mismatch');
      return LiveBackendPermit._(
        api,
        environment,
        expires!,
        fixturePath,
        _readFile,
        _now,
      );
    } on LiveBackendBlocked {
      rethrow;
    } catch (_) {
      throw const LiveBackendBlocked(
        'Approval or identity verification failed',
      );
    }
  }

  static Future<String> _probe(Uri url) async {
    final client = _ApprovedTransport().createHttpClient(null)
      ..connectionTimeout = const Duration(seconds: 3)
      ..findProxy = (_) => 'DIRECT';
    try {
      final request = await client
          .getUrl(url)
          .timeout(const Duration(seconds: 3));
      request.followRedirects = false;
      final response = await request.close().timeout(
        const Duration(seconds: 3),
      );
      _require(response.statusCode == 200, 'Health probe denied');
      return response.headers.value('X-PhVR-QA-Environment') ?? '';
    } finally {
      client.close(force: true);
    }
  }
}

class LiveBackendPermit {
  LiveBackendPermit._(
    this.api,
    this.environment,
    this.expires,
    this._fixturePath,
    this._readFile,
    this._now,
  );
  final Uri api;
  final String environment;
  final DateTime expires;
  final String _fixturePath;
  final Future<String> Function(String) _readFile;
  final DateTime Function() _now;

  Future<Map<String, String>> readCredentials() async {
    _require(expires.isAfter(_now()), 'Approval expired');
    try {
      final fixture = _object(await _readFile(_fixturePath));
      final result = <String, String>{};
      for (final key in ['email', 'password', 'replacement_password']) {
        _require(
          fixture[key] is String && (fixture[key] as String).isNotEmpty,
          'Approved fixture is incomplete',
        );
        result[key] = fixture[key] as String;
      }
      return result;
    } catch (_) {
      throw const LiveBackendBlocked('Approved credentials unavailable');
    }
  }

  Dio createDio() {
    _require(expires.isAfter(_now()), 'Approval expired');
    final dio = Dio(
      BaseOptions(
        baseUrl: api.toString(),
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 10),
        followRedirects: false,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      ),
    );
    dio.httpClientAdapter = IOHttpClientAdapter(
      createHttpClient: () =>
          _ApprovedTransport().createHttpClient(null)
            ..findProxy = (_) => 'DIRECT',
    );
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          final uri = options.uri;
          if (!expires.isAfter(_now()) ||
              uri.scheme != api.scheme ||
              uri.host != api.host ||
              uri.port != api.port ||
              !uri.path.startsWith('/api/v1/') ||
              uri.userInfo.isNotEmpty ||
              uri.hasFragment) {
            handler.reject(
              DioException(
                requestOptions: options,
                error: const LiveBackendBlocked(
                  'Request escapes approved target or lease',
                ),
              ),
            );
            return;
          }
          options.followRedirects = false;
          handler.next(options);
        },
      ),
    );
    return dio;
  }
}

Map<String, dynamic> _object(String text) =>
    Map<String, dynamic>.from(jsonDecode(text) as Map);
String _normalized(String path) => path.replaceAll('\\', '/').toLowerCase();
bool _sharedPath(String path) =>
    RegExp(r'phvr-qa-be-00[16]', caseSensitive: false).hasMatch(path);
bool _within(String path, String root) =>
    _normalized(path).startsWith('${_normalized(root)}/') &&
    !_normalized(path).contains('/../');
void _require(bool condition, String reason) {
  if (!condition) throw LiveBackendBlocked(reason);
}

// The only real transport constructor, reachable after local approval checks.
// All other test HttpClient construction is denied by flutter_test_config.dart.
class _ApprovedTransport extends HttpOverrides {}
