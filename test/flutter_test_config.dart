import 'dart:async';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

/// Defense in depth for ordinary direct `flutter test`, including new tests.
/// Live suites obtain a scoped transport only through live_backend_guard.dart.
Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  HttpOverrides.global = _OfflineHttpOverrides();
  // Test callbacks run outside the configuration callback's zone. Reinstall
  // after binding initialization too, so ordinary unit tests stay protected.
  setUp(() => HttpOverrides.global = _OfflineHttpOverrides());
  await testMain();
}

class _OfflineHttpOverrides extends HttpOverrides {
  @override
  HttpClient createHttpClient(SecurityContext? context) => throw StateError(
    'OFFLINE_TEST_NETWORK_BLOCKED: use an in-memory adapter. '
    'Live transport requires an approved disposable environment.',
  );
}
