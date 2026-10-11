import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../core/network/api_exception.dart';
import '../core/network/authoritative_fields.dart';
import '../features/assessment/presentation/providers/saved_assessment_result_provider.dart';
import '../features/auth/presentation/providers/auth_provider.dart';
import '../features/learner/application/production_journey_provider.dart';
import 'student_assessment_type.dart';
import 'student_web_shell.dart';

/// A saved route carries only learner context. The shared provider rediscovers
/// and reauthorizes the result for the current session on every fresh entry.
class StudentSavedResultPage extends ConsumerWidget {
  const StudentSavedResultPage({
    required this.slug,
    required this.type,
    super.key,
  });
  final String slug;
  final String type;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authProvider);
    if (!auth.isAuthenticated) {
      return const StudentPageLayout(
        children: [
          StudentAsyncState(message: 'Sesi berakhir. Silakan masuk kembali.'),
        ],
      );
    }
    final assessmentType = StudentAssessmentType.fromRoute(type);
    if (assessmentType == null ||
        !productionScenes.any((scene) => scene.slug == slug)) {
      return const StudentPageLayout(
        children: [StudentAsyncState(message: 'Assessment not found.')],
      );
    }
    final provider = savedAssessmentResultProvider((
      moduleSlug: slug,
      type: assessmentType.backendType,
    ));
    final result = ref.watch(provider);
    return StudentPageLayout(
      children: [
        const StudentSectionHeading('Hasil asesmen tersimpan'),
        Wrap(
          spacing: 12,
          runSpacing: 8,
          children: [
            TextButton.icon(
              onPressed: () => context.go('/assessments/$slug/$type'),
              icon: const Icon(Icons.arrow_back),
              label: const Text('Kembali ke Assessment'),
            ),
            TextButton(
              onPressed: () => context.go('/module/$slug'),
              child: const Text('Kembali ke Journey'),
            ),
          ],
        ),
        const SizedBox(height: 16),
        result.when(
          skipLoadingOnRefresh: false,
          skipLoadingOnReload: false,
          loading: () => const StudentAsyncState(
            message: 'Memuat hasil tersimpan…',
            loading: true,
          ),
          error: (error, _) => StudentAsyncState(
            message: savedResultErrorMessage(error),
            onRetry: () => ref.invalidate(provider),
          ),
          data: (saved) => saved == null
              ? StudentAsyncState(
                  message: 'Belum ada hasil tersimpan yang tersedia.',
                  onRetry: () => ref.invalidate(provider),
                )
              : StudentPanel(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${saved.moduleTitle?.isNotEmpty == true ? saved.moduleTitle : saved.moduleSlug} · ${assessmentType.label}',
                        style: Theme.of(context).textTheme.headlineSmall,
                      ),
                      const SizedBox(height: 16),
                      Text('Assessment ID: ${saved.assessmentId}'),
                      Text(
                        'Status attempt: ${saved.status == 'failed' ? 'Gagal' : 'Selesai'}',
                      ),
                      Text('Attempt: ${saved.attemptNumber}'),
                      const SizedBox(height: 16),
                      Text(
                        'Skor backend: ${saved.score} / 100',
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      Text('Durasi: ${saved.timeTakenSeconds} detik'),
                      Text(
                        'Hasil: ${saved.passed ? 'Lulus' : 'Tidak lulus'}',
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const SizedBox(height: 16),
                      const Text(
                        'Hasil ini berlaku untuk attempt asesmen ini. Ketersediaan aktivitas berikutnya diperiksa melalui Journey.',
                      ),
                    ],
                  ),
                ),
        ),
      ],
    );
  }
}

String savedResultErrorMessage(Object error) {
  final status = error is DioException
      ? error.response?.statusCode
      : error is ApiException
      ? error.statusCode
      : null;
  if (status == 401) return 'Sesi berakhir. Silakan masuk kembali.';
  if (status == 404) {
    return 'Hasil tidak tersedia atau tidak lagi dapat diakses.';
  }
  if (status == 409) {
    return 'Integritas hasil belum dapat diverifikasi. Hasil tidak tersedia.';
  }
  if (error is ContractDataException) {
    return 'Referensi atau data hasil tidak valid. Muat ulang ketersediaan hasil.';
  }
  return 'Hasil belum dapat dimuat. Periksa koneksi lalu coba lagi.';
}
