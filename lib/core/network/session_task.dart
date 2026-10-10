import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../features/auth/presentation/providers/auth_provider.dart';

/// Captures the provider lifetime and account generation before an await.
/// A disposed provider or a previous account may never publish its result.
class SessionTask {
  SessionTask(Ref ref)
    : _ref = ref,
      _generation = ref.read(authProvider).sessionGeneration;

  final Ref _ref;
  final int _generation;

  bool get isCurrent =>
      _ref.mounted && _ref.read(authProvider).sessionGeneration == _generation;
}
