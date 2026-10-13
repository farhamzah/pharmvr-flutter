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
import 'student_web_components.dart';
import 'student_web_theme.dart';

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
        children: [StudentAsyncState(message: 'Asesmen tidak ditemukan.')],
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
              label: const Text('Kembali ke Asesmen'),
            ),
            TextButton(
              onPressed: () => context.go('/module/$slug'),
              child: const Text('Kembali ke ruang belajar'),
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
                  padding: const EdgeInsets.all(32),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const StudentEyebrow('PHARMVR / CATATAN ASESMEN'),
                      const SizedBox(height: 16),
                      Text(
                        '${saved.moduleTitle?.isNotEmpty == true ? saved.moduleTitle : saved.moduleSlug} · ${assessmentType.label}',
                        style: Theme.of(context).textTheme.headlineMedium,
                      ),
                      const SizedBox(height: 20),
                      StudentStatusPill(
                        'Status pengerjaan: ${saved.status == 'failed' ? 'Gagal' : 'Selesai'}',
                        complete: saved.status == 'completed',
                        icon: Icons.description_outlined,
                      ),
                      const Divider(height: 40),
                      StudentColumns(
                        primary: Container(
                          width: double.infinity,
                          padding: EdgeInsets.all(
                            MediaQuery.sizeOf(context).width < 500 ? 16 : 24,
                          ),
                          decoration: BoxDecoration(
                            color: StudentWebTheme.canvas,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const StudentEyebrow('SKOR DARI SERVER'),
                              const SizedBox(height: 12),
                              Text(
                                '${saved.score} / 100',
                                style: TextStyle(
                                  fontFamily: 'AtlasSora',
                                  fontSize:
                                      MediaQuery.sizeOf(context).width < 500
                                      ? 30
                                      : 40,
                                  height: 1.2,
                                  fontWeight: FontWeight.w600,
                                  color: StudentWebTheme.ink,
                                ),
                              ),
                              const SizedBox(height: 16),
                              Text(
                                'Hasil: ${saved.passed ? 'Lulus' : 'Tidak lulus'}',
                                style: Theme.of(context).textTheme.titleLarge,
                              ),
                              const SizedBox(height: 12),
                              Text(
                                assessmentType == StudentAssessmentType.pre
                                    ? 'Hasil pretest ini tidak menyatakan penyelesaian VR atau kelulusan posttest.'
                                    : 'Hasil ini berlaku untuk pengerjaan posttest yang ditampilkan.',
                              ),
                            ],
                          ),
                        ),
                        secondary: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            StudentFact(
                              label: 'Identitas asesmen',
                              value: 'ID asesmen: ${saved.assessmentId}',
                              icon: Icons.article_outlined,
                            ),
                            const Divider(height: 1),
                            StudentFact(
                              label: 'Urutan pengerjaan',
                              value: 'Percobaan: ${saved.attemptNumber}',
                              icon: Icons.history,
                            ),
                            const Divider(height: 1),
                            StudentFact(
                              label: 'Waktu pengerjaan',
                              value: 'Durasi: ${saved.timeTakenSeconds} detik',
                              icon: Icons.schedule,
                            ),
                          ],
                        ),
                      ),
                      const Divider(height: 40),
                      const Text(
                        'Ketersediaan aktivitas berikutnya diperiksa melalui ruang belajar. Hasil ini tidak mengubah catatan belajar Anda.',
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
