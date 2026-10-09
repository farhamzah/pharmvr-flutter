import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/vr_experience/data/repositories/vr_repository.dart';
import 'package:pharmvrpro/features/vr_experience/presentation/providers/vr_readiness_provider.dart';

class _ControlledVrRepository extends VrRepository {
  _ControlledVrRepository() : super(Dio());

  final responses = <String, Completer<Map<String, dynamic>>>{};

  @override
  Future<Map<String, dynamic>> getLaunchReadiness(String moduleSlug) =>
      responses
          .putIfAbsent(moduleSlug, Completer<Map<String, dynamic>>.new)
          .future;
}

void main() {
  test(
    'new scene request clears the prior server eligibility immediately',
    () async {
      final repository = _ControlledVrRepository();
      final container = ProviderContainer(
        overrides: [vrRepositoryProvider.overrideWithValue(repository)],
      );
      addTearDown(container.dispose);

      final first = container
          .read(vrReadinessProvider.notifier)
          .fetchReadiness('hygiene');
      repository.responses['hygiene']!.complete({
        'eligible_to_launch': true,
        'checklist': [
          {'label': 'Pre-test completed', 'status': true},
        ],
        'blocking_reasons': <String>[],
      });
      await first;
      expect(container.read(vrReadinessProvider).isEligible, isTrue);

      final second = container
          .read(vrReadinessProvider.notifier)
          .fetchReadiness('gowning');
      final pending = container.read(vrReadinessProvider);
      expect(pending.isLoading, isTrue);
      expect(pending.isEligible, isFalse);
      expect(pending.checklist, isEmpty);

      repository.responses['gowning']!.complete({
        'eligible_to_launch': false,
        'checklist': <Map<String, dynamic>>[],
        'blocking_reasons': ['previous_scene_posttest_required'],
      });
      await second;
      expect(container.read(vrReadinessProvider).isEligible, isFalse);
    },
  );

  test(
    'late readiness for a previous scene cannot authorize the current scene',
    () async {
      final repository = _ControlledVrRepository();
      final container = ProviderContainer(
        overrides: [vrRepositoryProvider.overrideWithValue(repository)],
      );
      addTearDown(container.dispose);

      final oldRequest = container
          .read(vrReadinessProvider.notifier)
          .fetchReadiness('hygiene');
      final currentRequest = container
          .read(vrReadinessProvider.notifier)
          .fetchReadiness('gowning');
      repository.responses['gowning']!.complete({
        'eligible_to_launch': false,
        'checklist': <Map<String, dynamic>>[],
        'blocking_reasons': ['previous_scene_posttest_required'],
      });
      await currentRequest;
      repository.responses['hygiene']!.complete({
        'eligible_to_launch': true,
        'checklist': <Map<String, dynamic>>[],
        'blocking_reasons': <String>[],
      });
      await oldRequest;
      expect(container.read(vrReadinessProvider).isEligible, isFalse);
    },
  );
}
