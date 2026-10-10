import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/authoritative_fields.dart';
import '../../../../core/network/session_task.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../data/repositories/assessment_repository.dart';
import '../../domain/models/assessment_models.dart';

/// A route contains only module/type, never an inferred or persisted attempt ID.
/// Each entry (including after process death) rediscovers the owned result.
final savedAssessmentResultProvider = FutureProvider.autoDispose
    .family<AssessmentResult?, ({String moduleSlug, String type})>((
      ref,
      context,
    ) async {
      final auth = ref.watch(
        authProvider.select(
          (state) => (state.sessionGeneration, state.isAuthenticated),
        ),
      );
      if (!auth.$2) return null;
      final task = SessionTask(ref);
      final repo = ref.watch(assessmentRepositoryProvider);
      final intro = await repo.getAssessmentIntro(
        context.moduleSlug,
        context.type,
      );
      if (!task.isCurrent) return null;
      if (intro.id <= 0 ||
          intro.moduleSlug != context.moduleSlug ||
          intro.type.replaceAll('_', '') != context.type.replaceAll('_', '')) {
        throw const ContractDataException('saved_result_intro_context');
      }
      if (intro.attemptInfo.latestCompletedResult == null) return null;
      final result = await repo.getSavedResult(intro);
      return task.isCurrent ? result : null;
    }, retry: (retryCount, error) => null);
