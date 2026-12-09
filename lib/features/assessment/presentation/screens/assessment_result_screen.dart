import 'dart:math';
import 'package:dio/dio.dart';
import '../../../../core/network/authoritative_fields.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../providers/saved_assessment_result_provider.dart';
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/theme/learner_theme.dart';
import '../../domain/models/assessment_models.dart';
import '../../../education/domain/models/learning_module.dart';
import '../../../vr_experience/application/secure_webxr_launcher.dart';
import '../../application/assessment_result_navigation.dart';
import '../providers/assessment_provider.dart';

class AssessmentResultScreen extends ConsumerStatefulWidget {
  final String moduleId;
  final String type;
  final bool recoverSaved;
  const AssessmentResultScreen({
    super.key,
    required this.moduleId,
    required this.type,
    this.recoverSaved = false,
  });

  @override
  ConsumerState<AssessmentResultScreen> createState() =>
      _AssessmentResultScreenState();
}

class _AssessmentResultScreenState
    extends ConsumerState<AssessmentResultScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted || widget.recoverSaved) return;
      final state = ref.read(assessmentProvider);
      if (state.result == null && state.attemptId != null) {
        ref.read(assessmentProvider.notifier).loadResult(state.attemptId!);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(assessmentProvider);
    final recovery = widget.recoverSaved
        ? ref.watch(savedAssessmentResultProvider(_recoveryContext))
        : null;
    final result = widget.recoverSaved ? recovery?.asData?.value : state.result;
    final loading = widget.recoverSaved ? recovery is AsyncLoading : state.isLoading;
    final error = widget.recoverSaved ? recovery?.asError?.error : state.error;

    if (result == null) {
      return _resultState(loading: loading, error: error);
    }

    final isPre = result.isPretest;
    final launchReadinessAsync = isPre
        ? ref.watch(launchReadinessProvider(widget.moduleId))
        : null;
    final launchReadiness = launchReadinessAsync?.asData?.value;
    final nextAction = AssessmentResultNextAction.resolve(
      result: result,
      readiness: launchReadiness,
      isLoadingReadiness: launchReadinessAsync is AsyncLoading,
      hasReadinessError: launchReadinessAsync is AsyncError,
    );
    final isFinalProductionPathPostTest =
        !isPre && widget.moduleId == 'warehouse';
    final timeTakenSeconds = max(0, result.timeTakenSeconds);
    final mins = timeTakenSeconds ~/ 60;
    final secs = timeTakenSeconds % 60;
    final color = result.passed ? PharmColors.success : PharmColors.error;
    final webXrRoute = LearningModule.webXrRouteForSceneSlug(widget.moduleId);

    if (!kIsWeb) {
      return _buildAndroidResult(
        result,
        nextAction,
        webXrRoute,
        mins,
        secs,
        isFinalProductionPathPostTest,
      );
    }

    return Scaffold(
      backgroundColor: Theme.of(context).scaffoldBackgroundColor,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
          child: Column(
            children: [
              const SizedBox(height: 20),

              // Score Ring
              SizedBox(
                width: 160,
                height: 160,
                child: CustomPaint(
                  painter: _ScoreRingPainter(
                    percentage: result.score / 100,
                    color: color,
                  ),
                  child: Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          '${result.score}%',
                          style: PharmTextStyles.h1.copyWith(
                            color: color,
                            fontSize: 38,
                          ),
                        ),
                        Text(
                          result.passed ? 'LULUS' : 'PERLU EVALUASI',
                          style: PharmTextStyles.overline.copyWith(
                            color: color,
                            letterSpacing: 2,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 20),

              // Module badge
              if (state.assessment != null)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: PharmColors.primary.withValues(alpha: 0.08),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(
                      color: PharmColors.primary.withValues(alpha: 0.2),
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(
                        Icons.view_in_ar,
                        color: PharmColors.primary,
                        size: 14,
                      ),
                      const SizedBox(width: 6),
                      Text(
                        state.assessment!.moduleTitle,
                        style: PharmTextStyles.caption.copyWith(
                          color: PharmColors.primary,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                ),
              const SizedBox(height: 6),
              Text(
                isPre ? 'Pre-Test Selesai' : 'Post-Test Selesai',
                style: PharmTextStyles.bodySmall.copyWith(
                  color: Theme.of(context).textTheme.labelSmall?.color,
                ),
              ),
              const SizedBox(height: 24),

              // Interpretation card
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.06),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: color.withValues(alpha: 0.12)),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(10),
                        color: color.withValues(alpha: 0.12),
                      ),
                      child: Icon(
                        result.passed
                            ? Icons.emoji_events_outlined
                            : Icons.school_outlined,
                        color: color,
                        size: 20,
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Text(
                        result.journeyRelevance.isNotEmpty
                            ? result.journeyRelevance
                            : (result.passed
                                  ? (isPre
                                        ? 'Pre-Test selesai. Kesiapan VR diperiksa sebelum peluncuran.'
                                        : 'Post-Test lulus. Penyelesaian modul dicatat terpisah.')
                                  : (isPre
                                        ? 'Pre-Test telah selesai. Tahap berikutnya mengikuti kesiapan modul dari backend.'
                                        : 'Pertimbangkan untuk meninjau modul atau mengulang sesi VR.')),
                        style: PharmTextStyles.bodySmall.copyWith(
                          color: color,
                          height: 1.5,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Stats card
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.surface,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: Theme.of(context).brightness == Brightness.dark
                        ? PharmColors.cardBorder
                        : PharmColors.dividerLight,
                  ),
                ),
                child: Column(
                  children: [
                    _statRow(
                      context,
                      'Jawaban Benar',
                      '${result.correctAnswers} / ${result.totalQuestions}',
                    ),
                    _divider(context),
                    _statRow(context, 'Waktu Pengerjaan', '${mins}m ${secs}s'),
                    _divider(context),
                    _statRow(
                      context,
                      'Tipe Assessment',
                      isPre ? 'Pre-Test' : 'Post-Test',
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              // Recommendations
              Text('Langkah Selanjutnya', style: PharmTextStyles.h4),
              const SizedBox(height: 14),

              if (isPre)
                _RecommendationCard(
                  icon: switch (nextAction.kind) {
                    AssessmentResultNextActionKind.launchVr ||
                    AssessmentResultNextActionKind.resumeVr =>
                      Icons.open_in_new,
                    AssessmentResultNextActionKind.waitingForReadiness =>
                      Icons.hourglass_empty,
                    AssessmentResultNextActionKind.retryReadiness =>
                      Icons.refresh,
                    _ => Icons.lock_outline,
                  },
                  color: nextAction.enabled
                      ? PharmColors.primary
                      : PharmColors.warning,
                  title: nextAction.title,
                  subtitle:
                      (nextAction.kind ==
                                  AssessmentResultNextActionKind.launchVr ||
                              nextAction.kind ==
                                  AssessmentResultNextActionKind.resumeVr) &&
                          webXrRoute == null
                      ? 'Route WebXR untuk modul ini belum tersedia'
                      : nextAction.subtitle,
                  onTap: switch (nextAction.kind) {
                    AssessmentResultNextActionKind.launchVr ||
                    AssessmentResultNextActionKind.resumeVr
                        when webXrRoute != null =>
                      () => SecureWebXrLauncher.open(
                        context,
                        ref,
                        routePath: webXrRoute,
                      ),
                    AssessmentResultNextActionKind.retryReadiness =>
                      () => ref.invalidate(
                        launchReadinessProvider(widget.moduleId),
                      ),
                    _ => null,
                  },
                  isPrimary: true,
                ),
              if (!isPre && result.passed)
                _RecommendationCard(
                  icon: Icons.analytics_outlined,
                  color: PharmColors.success,
                  title: isFinalProductionPathPostTest
                      ? 'Lihat Report Production Path'
                      : result.recommendationAction.isNotEmpty
                      ? result.recommendationAction
                      : 'Lihat Ringkasan Pelatihan',
                  subtitle: isFinalProductionPathPostTest
                      ? 'Validasi 11 dari 11 scene dan eligibility certificate'
                      : 'Lihat analisis performa lengkap Anda',
                  onTap: () => context.go(
                    isFinalProductionPathPostTest
                        ? '/vr/production-path-report'
                        : '/vr/summary',
                  ),
                  isPrimary: true,
                ),
              if (!isPre && !result.passed)
                _RecommendationCard(
                  icon: Icons.vrpano,
                  color: PharmColors.info,
                  title: result.recommendationAction.isNotEmpty
                      ? result.recommendationAction
                      : 'Ulangi Sesi VR',
                  subtitle: 'Berlatih lagi untuk meningkatkan skor Anda',
                  onTap: () => context.go('/vr/connect'),
                  isPrimary: true,
                ),
              const SizedBox(height: 10),
              _RecommendationCard(
                icon: Icons.auto_awesome,
                color: PharmColors.info,
                title: 'Tanya Asisten AI',
                subtitle: 'Dapatkan penjelasan untuk topik yang Anda lewatkan',
                onTap: () => context.go('/ai-assistant'),
              ),
              const SizedBox(height: 10),
              _RecommendationCard(
                icon: Icons.library_books_outlined,
                color: PharmColors.warning,
                title: 'Tinjau Modul',
                subtitle: 'Baca kembali materi pembelajaran',
                onTap: () => context.pop(), // Go back to detail
              ),
              const SizedBox(height: 24),

              // Back to dashboard
              TextButton(
                onPressed: () => context.go('/dashboard'),
                child: Text(
                  'Kembali ke Dashboard',
                  style: PharmTextStyles.bodyMedium.copyWith(
                    color: Theme.of(context).textTheme.labelSmall?.color,
                  ),
                ),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }

  ({String moduleSlug, String type}) get _recoveryContext => (
    moduleSlug: widget.moduleId,
    type: widget.type == 'post' ? 'post_test' : 'pre_test',
  );

  Widget _resultState({required bool loading, Object? error}) {
    final authenticated = ref.watch(authProvider).isAuthenticated;
    final status = error is DioException ? error.response?.statusCode : null;
    final expired = !authenticated || status == 401;
    final inaccessible = status == 404 || status == 409 || error is ContractDataException;
    final message = expired
        ? 'Sesi berakhir. Silakan masuk kembali.'
        : inaccessible
        ? 'Hasil tidak lagi dapat diakses. Kembali ke pretest atau posttest untuk memeriksa ketersediaannya.'
        : error != null
        ? 'Hasil belum dapat dimuat. Periksa koneksi lalu coba lagi.'
        : 'Belum ada hasil tersimpan yang tersedia.';
    return Scaffold(
      appBar: AppBar(title: const Text('Hasil asesmen')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (loading && authenticated) ...[
                const CircularProgressIndicator(),
                const SizedBox(height: 16),
                const Text('Memuat hasil tersimpan…'),
              ] else ...[
                Text(message, textAlign: TextAlign.center),
                if (expired)
                  TextButton(
                    onPressed: () => context.go('/auth/login'),
                    child: const Text('Masuk kembali'),
                  )
                else if (error != null && !inaccessible)
                  OutlinedButton(
                    onPressed: () {
                      if (widget.recoverSaved) {
                        ref.invalidate(savedAssessmentResultProvider(_recoveryContext));
                      } else if (ref.read(assessmentProvider).attemptId case final int id) {
                        ref.read(assessmentProvider.notifier).loadResult(id);
                      }
                    },
                    child: const Text('Coba lagi'),
                  ),
              ],
              const SizedBox(height: 16),
              TextButton(
                onPressed: () => context.go(authenticated ? '/education' : '/auth/login'),
                child: const Text('Kembali'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildAndroidResult(
    AssessmentResult result,
    AssessmentResultNextAction nextAction,
    String? webXrRoute,
    int mins,
    int secs,
    bool finalPosttest,
  ) {
    final id = Localizations.localeOf(context).languageCode == 'id';
    final width = MediaQuery.sizeOf(context).width;
    final isPre = result.isPretest;
    final status = isPre
        ? (id ? 'Pretest selesai' : 'Pretest completed')
        : result.passed
        ? (id ? 'Posttest lulus' : 'Posttest passed')
        : (id ? 'Posttest belum lulus' : 'Posttest not passed');
    final statusColor = isPre
        ? LearnerTheme.blue
        : result.passed
        ? LearnerTheme.green
        : LearnerTheme.warning;
    VoidCallback? next;
    if (isPre) {
      switch (nextAction.kind) {
        case AssessmentResultNextActionKind.launchVr:
        case AssessmentResultNextActionKind.resumeVr:
          if (webXrRoute != null) {
            next = () =>
                SecureWebXrLauncher.open(context, ref, routePath: webXrRoute);
          }
          break;
        case AssessmentResultNextActionKind.retryReadiness:
          next = () => ref.invalidate(launchReadinessProvider(widget.moduleId));
        default:
          break;
      }
    } else if (result.passed) {
      next = () => context.go(
        finalPosttest ? '/vr/production-path-report' : '/vr/summary',
      );
    } else if (nextAction.enabled) {
      // The result may recommend a retake. Opening its intro still requires
      // the backend canStart/isEligible decision before starting an attempt.
      next = () => context.go('/assessment/intro/${widget.moduleId}/post');
    }
    final actionLabel = switch (nextAction.kind) {
      AssessmentResultNextActionKind.launchVr =>
        id ? 'Buka simulasi VR' : 'Open VR simulation',
      AssessmentResultNextActionKind.resumeVr =>
        id ? 'Lanjutkan sesi VR' : 'Resume VR session',
      AssessmentResultNextActionKind.retryReadiness =>
        id ? 'Periksa ulang kesiapan' : 'Retry readiness check',
      AssessmentResultNextActionKind.waitingForReadiness =>
        id ? 'Memeriksa kesiapan' : 'Checking readiness',
      AssessmentResultNextActionKind.blockedByBackend =>
        id ? 'VR belum tersedia' : 'VR unavailable',
      AssessmentResultNextActionKind.posttestComplete =>
        id ? 'Lihat ringkasan' : 'View summary',
      AssessmentResultNextActionKind.posttestRemediation =>
        nextAction.enabled
            ? (id ? 'Periksa langkah berikutnya' : 'Check next activity')
            : (id
                  ? 'Rekomendasi belum tersedia'
                  : 'Recommendation unavailable'),
    };
    return Scaffold(
      appBar: AppBar(title: Text(id ? 'Hasil asesmen' : 'Assessment result')),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(
            maxWidth: LearnerTheme.maxReadingWidth,
          ),
          child: ListView(
            padding: EdgeInsets.all(LearnerTheme.gutterFor(width)),
            children: [
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: isPre
                      ? LearnerTheme.tealSubtle
                      : result.passed
                      ? LearnerTheme.greenSubtle
                      : LearnerTheme.warningSubtle,
                  borderRadius: BorderRadius.circular(LearnerTheme.radius),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      status,
                      style: Theme.of(
                        context,
                      ).textTheme.headlineMedium?.copyWith(color: statusColor),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      isPre
                          ? (id
                                ? 'Penyelesaian pretest tidak menyatakan kelulusan posttest atau penguasaan modul.'
                                : 'Completing the pretest does not establish posttest passage or module mastery.')
                          : (id
                                ? 'Hasil ini berasal dari penilaian server.'
                                : 'This result comes from server assessment.'),
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),
              if (result.moduleTitle != null)
                Text(result.moduleTitle!, style: Theme.of(context).textTheme.titleMedium),
              Text('${id ? 'Percobaan' : 'Attempt'} ${result.attemptNumber} · ${switch (result.status) {
                'completed' => id ? 'Selesai' : 'Completed',
                'failed' => id ? 'Gagal' : 'Failed',
                _ => id ? 'Status belum tersedia' : 'Status unavailable',
              }}'),
              Text(result.passed ? (id ? 'Lulus' : 'Passed') : (id ? 'Belum lulus' : 'Not passed')),
              const SizedBox(height: 12),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    children: [
                      _androidStat(
                        id ? 'Skor dari server' : 'Server score',
                        '${result.score}%',
                      ),
                      const Divider(height: 24),
                      _androidStat(
                        id ? 'Jawaban benar' : 'Correct answers',
                        '${result.correctAnswers} / ${result.totalQuestions}',
                      ),
                      const Divider(height: 24),
                      _androidStat(id ? 'Waktu' : 'Time', '${mins}m ${secs}s'),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),
              Text(
                id ? 'Langkah berikutnya' : 'Next step',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 8),
              Text(
                isPre
                    ? (id
                          ? 'Akses VR mengikuti keputusan kesiapan server.'
                          : 'VR access follows the server readiness decision.')
                    : (id
                          ? 'Penyelesaian modul dicatat terpisah dari hasil asesmen.'
                          : 'Module completion is recorded separately from assessment results.'),
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: 16),
              ElevatedButton(onPressed: next, child: Text(actionLabel)),
              const SizedBox(height: 8),
              TextButton(
                onPressed: () => context.go('/education'),
                child: Text(id ? 'Kembali ke perjalanan belajar' : 'Return to learning journey'),
              ),
              TextButton(
                onPressed: () => context.go('/dashboard'),
                child: Text(id ? 'Kembali ke beranda' : 'Back to home'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _androidStat(String label, String value) => Row(
    children: [
      Expanded(child: Text(label)),
      Text(value, style: Theme.of(context).textTheme.labelLarge),
    ],
  );

  Widget _statRow(BuildContext context, String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2),
      child: Row(
        children: [
          Text(
            label,
            style: PharmTextStyles.bodyMedium.copyWith(
              color: Theme.of(context).textTheme.bodySmall?.color,
            ),
          ),
          const Spacer(),
          Text(
            value,
            style: PharmTextStyles.bodyMedium.copyWith(
              color: Theme.of(context).textTheme.displaySmall?.color,
              fontWeight: FontWeight.bold,
            ),
          ),
        ],
      ),
    );
  }

  Widget _divider(BuildContext context) => Divider(
    height: 20,
    color: Theme.of(context).dividerColor.withValues(alpha: 0.5),
  );
}

class _RecommendationCard extends StatelessWidget {
  final IconData icon;
  final Color color;
  final String title;
  final String subtitle;
  final VoidCallback? onTap;
  final bool isPrimary;
  const _RecommendationCard({
    required this.icon,
    required this.color,
    required this.title,
    required this.subtitle,
    required this.onTap,
    this.isPrimary = false,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: isPrimary
                ? color.withValues(alpha: 0.06)
                : Theme.of(context).colorScheme.surface,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(
              color: isPrimary
                  ? color.withValues(alpha: 0.15)
                  : (Theme.of(context).brightness == Brightness.dark
                        ? PharmColors.cardBorder
                        : PharmColors.dividerLight),
            ),
          ),
          child: Row(
            children: [
              Container(
                width: 42,
                height: 42,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12),
                  color: color.withValues(alpha: 0.12),
                ),
                child: Icon(icon, color: color, size: 20),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: PharmTextStyles.bodyMedium.copyWith(
                        color: isPrimary
                            ? color
                            : Theme.of(context).textTheme.displaySmall?.color,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      subtitle,
                      style: PharmTextStyles.caption.copyWith(
                        color: Theme.of(context).textTheme.labelSmall?.color,
                      ),
                    ),
                  ],
                ),
              ),
              Icon(
                Icons.arrow_forward_ios,
                size: 12,
                color: isPrimary
                    ? color
                    : Theme.of(context).textTheme.labelSmall?.color,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ScoreRingPainter extends CustomPainter {
  final double percentage;
  final Color color;
  _ScoreRingPainter({required this.percentage, required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.width / 2 - 10;

    canvas.drawCircle(
      center,
      radius,
      Paint()
        ..color = Colors.white.withValues(alpha: 0.06)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 10
        ..strokeCap = StrokeCap.round,
    );

    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -pi / 2,
      2 * pi * percentage,
      false,
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 10
        ..strokeCap = StrokeCap.round,
    );

    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -pi / 2,
      2 * pi * percentage,
      false,
      Paint()
        ..color = color.withValues(alpha: 0.2)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 18
        ..strokeCap = StrokeCap.round
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 8),
    );
  }

  @override
  bool shouldRepaint(covariant _ScoreRingPainter old) =>
      old.percentage != percentage || old.color != color;
}
