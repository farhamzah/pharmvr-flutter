import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/theme/learner_theme.dart';
import '../../../education/domain/models/learning_module.dart';
import '../../../vr_experience/application/secure_webxr_launcher.dart';
import '../../domain/models/assessment_models.dart';
import '../providers/assessment_provider.dart';
import '../../../../core/widgets/states/pharm_error_state.dart';

class AssessmentIntroScreen extends ConsumerWidget {
  final String moduleId; // This is the module slug
  final String type; // 'pre' or 'post'

  const AssessmentIntroScreen({
    super.key,
    required this.moduleId,
    required this.type,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final backendType = type == 'post' ? 'post_test' : 'pre_test';
    final isPre = type == 'pre';

    final introAsync = ref.watch(
      assessmentIntroProvider((moduleSlug: moduleId, type: backendType)),
    );
    final launchReadinessAsync = isPre
        ? ref.watch(launchReadinessProvider(moduleId))
        : null;

    return Scaffold(
      backgroundColor: Theme.of(context).scaffoldBackgroundColor,
      body: introAsync.when(
        data: (assessment) => _buildContent(
          context,
          ref,
          assessment,
          isPre,
          launchReadinessAsync,
        ),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, stack) => PharmErrorState.fromFailure(
          err,
          onRetry: () => ref.invalidate(
            assessmentIntroProvider((moduleSlug: moduleId, type: backendType)),
          ),
          onSignIn: () => context.go('/auth/login'),
        ),
      ),
    );
  }

  Widget _buildContent(
    BuildContext context,
    WidgetRef ref,
    Assessment a,
    bool isPre,
    AsyncValue<LaunchReadiness>? launchReadinessAsync,
  ) {
    final launchReadiness = launchReadinessAsync?.asData?.value;
    final isCheckingLaunchReadiness =
        isPre &&
        a.preTestAttemptCompleted &&
        launchReadinessAsync is AsyncLoading;
    final webXrRoute = LearningModule.webXrRouteForSceneSlug(moduleId);
    final canLaunchFromReadiness =
        isPre &&
        a.preTestAttemptCompleted &&
        launchReadiness?.canEnterWebXr == true;
    final readinessHasDecision = launchReadiness != null;
    final canLaunchFromIntro =
        isPre && a.canLaunchCompletedPretestFromIntro && !readinessHasDecision;
    final shouldLaunchWebXr =
        (canLaunchFromReadiness || canLaunchFromIntro) && webXrRoute != null;

    Future<void> startAssessment() async {
      await ref.read(assessmentProvider.notifier).startSession(a);
      if (context.mounted) {
        final currentState = ref.read(assessmentProvider);
        if (currentState.error != null) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: const Text(
                'Unable to start the assessment. Please try again.',
              ),
              backgroundColor: PharmColors.error,
            ),
          );
        } else {
          context.push('/assessment/question/$moduleId/$type');
        }
      }
    }

    Future<void> launchWebXr() async {
      if (webXrRoute == null) {
        if (context.mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Route WebXR belum tersedia.')),
          );
        }
        return;
      }

      await SecureWebXrLauncher.open(context, ref, routePath: webXrRoute);
    }

    final ctaEnabled = shouldLaunchWebXr || a.canStart;
    final ctaLabel = shouldLaunchWebXr
        ? (launchReadiness?.shouldResumeWebXr == true
              ? 'Lanjutkan Sesi VR'
              : 'Lanjut ke Simulasi')
        : isCheckingLaunchReadiness
        ? 'Memeriksa Kesiapan VR'
        : a.recommendedAction;
    final ctaIcon = shouldLaunchWebXr
        ? Icons.open_in_new
        : isCheckingLaunchReadiness
        ? Icons.hourglass_empty
        : Icons.play_arrow;
    final ctaAction = shouldLaunchWebXr ? launchWebXr : startAssessment;

    if (!kIsWeb) {
      return _buildAndroidIntro(
        context,
        a,
        isPre,
        launchReadiness,
        isCheckingLaunchReadiness,
        ctaEnabled,
        ctaLabel,
        ctaAction,
      );
    }

    return Stack(
      children: [
        // Background glow
        Positioned(
          top: -60,
          right: -40,
          child: Container(
            width: 200,
            height: 200,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: RadialGradient(
                colors: [
                  (isPre ? PharmColors.primary : PharmColors.success)
                      .withValues(alpha: 0.06),
                  Colors.transparent,
                ],
              ),
            ),
          ),
        ),

        SafeArea(
          child: Column(
            children: [
              // App bar
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                child: Row(
                  children: [
                    IconButton(
                      icon: Icon(
                        Icons.close,
                        color: Theme.of(context).textTheme.labelSmall?.color,
                        size: 22,
                      ),
                      onPressed: () => context.pop(),
                    ),
                    const Spacer(),
                  ],
                ),
              ),

              // Content
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 28,
                    vertical: 16,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Module badge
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
                              a.moduleTitle,
                              style: PharmTextStyles.caption.copyWith(
                                color: PharmColors.primary,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24),

                      // Hero icon
                      Container(
                        width: 72,
                        height: 72,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color:
                              (isPre
                                      ? PharmColors.primary
                                      : PharmColors.success)
                                  .withValues(alpha: 0.08),
                          border: Border.all(
                            color:
                                (isPre
                                        ? PharmColors.primary
                                        : PharmColors.success)
                                    .withValues(alpha: 0.15),
                          ),
                        ),
                        child: Icon(
                          isPre
                              ? Icons.fact_check_outlined
                              : Icons.emoji_events_outlined,
                          size: 32,
                          color: isPre
                              ? PharmColors.primary
                              : PharmColors.success,
                        ),
                      ),
                      const SizedBox(height: 20),

                      // Title
                      Text(
                        a.title,
                        style: PharmTextStyles.h2.copyWith(
                          color: Theme.of(
                            context,
                          ).textTheme.displaySmall?.color,
                        ),
                      ),
                      const SizedBox(height: 10),

                      // Description
                      Text(
                        a.description,
                        style: PharmTextStyles.bodyMedium.copyWith(
                          color: Theme.of(context).textTheme.bodySmall?.color,
                          height: 1.6,
                        ),
                      ),
                      const SizedBox(height: 28),

                      // Info card
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: Theme.of(context).colorScheme.surface,
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(
                            color:
                                Theme.of(context).brightness == Brightness.dark
                                ? PharmColors.cardBorder
                                : PharmColors.dividerLight,
                          ),
                        ),
                        child: Column(
                          children: [
                            _infoRow(
                              context,
                              Icons.quiz_outlined,
                              'Questions',
                              '${a.totalQuestions} multiple choice',
                            ),
                            _divider(context),
                            _infoRow(
                              context,
                              Icons.timer_outlined,
                              'Estimated Time',
                              a.estimatedDuration,
                            ),
                            _divider(context),
                            _infoRow(
                              context,
                              Icons.verified_outlined,
                              'Passing Score',
                              '${a.passingScore}%',
                            ),
                            _divider(context),
                            _infoRow(
                              context,
                              Icons.history,
                              'Attempt Status',
                              switch (a.attemptInfo.status) {
                                'not_started' => 'Not Started',
                                'in_progress' => 'In Progress',
                                'completed' => 'Attempt Completed',
                                'passed' => 'Passed',
                                'failed' => 'Not Passed',
                                _ => 'Status unavailable',
                              },
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 20),

                      // Eligibility / Warning
                      if (!a.isEligible && !shouldLaunchWebXr)
                        Container(
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: PharmColors.error.withValues(alpha: 0.08),
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: PharmColors.error.withValues(alpha: 0.2),
                            ),
                          ),
                          child: Row(
                            children: [
                              const Icon(
                                Icons.warning_amber_rounded,
                                color: PharmColors.error,
                                size: 20,
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Text(
                                  a.eligibilityMessage ??
                                      'Assessment ini belum bisa diambil.',
                                  style: PharmTextStyles.caption.copyWith(
                                    color: PharmColors.error,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        )
                      else ...[
                        Text(
                          isPre
                              ? 'This pre-test prepares you for the VR training session ahead.'
                              : 'This post-test evaluates your VR training performance.',
                          style: PharmTextStyles.caption.copyWith(
                            color: Theme.of(
                              context,
                            ).textTheme.labelSmall?.color,
                            height: 1.4,
                          ),
                        ),
                        const SizedBox(height: 20),
                      ],
                      const SizedBox(height: 32),
                    ],
                  ),
                ),
              ),

              // Bottom CTA
              Padding(
                padding: const EdgeInsets.fromLTRB(28, 0, 28, 20),
                child: SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: _buildStartButton(
                    context,
                    isPre: isPre,
                    enabled: ctaEnabled,
                    label: ctaLabel,
                    icon: ctaIcon,
                    onStart: ctaAction,
                  ),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildAndroidIntro(
    BuildContext context,
    Assessment assessment,
    bool isPre,
    LaunchReadiness? readiness,
    bool checkingReadiness,
    bool enabled,
    String actionLabel,
    Future<void> Function() action,
  ) {
    final id = Localizations.localeOf(context).languageCode == 'id';
    final width = MediaQuery.sizeOf(context).width;
    final visibleActionLabel = !id
        ? actionLabel
        : checkingReadiness
        ? 'Memeriksa kesiapan VR'
        : isPre && assessment.preTestAttemptCompleted
        ? actionLabel
        : enabled
        ? (isPre ? 'Mulai pretest' : 'Mulai posttest')
        : 'Belum tersedia';
    final status = switch (assessment.attemptInfo.status) {
      'not_started' => id ? 'Belum dimulai' : 'Not started',
      'in_progress' => id ? 'Sedang berlangsung' : 'In progress',
      'completed' => id ? 'Percobaan selesai' : 'Attempt completed',
      'passed' => id ? 'Lulus' : 'Passed',
      'failed' => id ? 'Belum lulus' : 'Not passed',
      _ => id ? 'Status belum tersedia' : 'Status unavailable',
    };
    return SafeArea(
      child: Column(
        children: [
          AppBar(
            leading: IconButton(
              icon: const Icon(Icons.arrow_back),
              tooltip: id ? 'Kembali' : 'Back',
              onPressed: () => context.pop(),
            ),
            title: Text(
              isPre
                  ? (id ? 'Pretest' : 'Pretest')
                  : (id ? 'Posttest' : 'Posttest'),
            ),
          ),
          Expanded(
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(
                  maxWidth: LearnerTheme.maxReadingWidth,
                ),
                child: SingleChildScrollView(
                  padding: EdgeInsets.all(LearnerTheme.gutterFor(width)),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(
                        assessment.moduleTitle,
                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: Theme.of(context).colorScheme.primary,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        assessment.title,
                        style: Theme.of(context).textTheme.headlineLarge,
                      ),
                      const SizedBox(height: 8),
                      Text(
                        assessment.description,
                        style: Theme.of(context).textTheme.bodyLarge,
                      ),
                      const SizedBox(height: 24),
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(20),
                          child: Column(
                            children: [
                              _androidInfoRow(
                                context,
                                id ? 'Pertanyaan' : 'Questions',
                                '${assessment.totalQuestions}',
                              ),
                              const Divider(height: 24),
                              _androidInfoRow(
                                context,
                                id ? 'Perkiraan waktu' : 'Estimated time',
                                assessment.estimatedDuration,
                              ),
                              const Divider(height: 24),
                              _androidInfoRow(
                                context,
                                id ? 'Status percobaan' : 'Attempt status',
                                status,
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 16),
                      if (assessment.attemptInfo.latestCompletedResult != null)
                        OutlinedButton.icon(
                          icon: const Icon(Icons.receipt_long_outlined),
                          onPressed: () => context.push(
                            '/assessment/result/$moduleId/$type?saved=true',
                          ),
                          label: const Text('Lihat Hasil'),
                        ),
                      if (!assessment.isEligible)
                        Card(
                          color: LearnerTheme.warningSubtle,
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Text(
                              assessment.eligibilityMessage ??
                                  (id
                                      ? 'Asesmen belum tersedia.'
                                      : 'Assessment is not available.'),
                              style: Theme.of(context).textTheme.bodyMedium
                                  ?.copyWith(color: LearnerTheme.warning),
                            ),
                          ),
                        ),
                      if (checkingReadiness)
                        Padding(
                          padding: const EdgeInsets.only(top: 16),
                          child: Text(
                            id
                                ? 'Memeriksa kesiapan VR dari server…'
                                : 'Checking VR readiness with the server…',
                          ),
                        ),
                      if (assessment.preTestAttemptCompleted &&
                          readiness != null &&
                          !readiness.canEnterWebXr)
                        Padding(
                          padding: const EdgeInsets.only(top: 16),
                          child: Text(
                            id
                                ? 'VR belum tersedia. Ikuti langkah yang diminta server.'
                                : 'VR is not available yet. Follow the server guidance.',
                            style: Theme.of(context).textTheme.bodyMedium,
                          ),
                        ),
                    ],
                  ),
                ),
              ),
            ),
          ),
          Container(
            width: double.infinity,
            padding: EdgeInsets.all(LearnerTheme.gutterFor(width)),
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.surface,
              border: Border(
                top: BorderSide(color: Theme.of(context).dividerColor),
              ),
            ),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(
                  maxWidth: LearnerTheme.maxReadingWidth,
                ),
                child: SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: enabled ? action : null,
                    child: Text(
                      !enabled && visibleActionLabel.trim().isEmpty
                          ? (id ? 'Belum tersedia' : 'Unavailable')
                          : visibleActionLabel,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _androidInfoRow(BuildContext context, String label, String value) =>
      LayoutBuilder(
        builder: (context, constraints) {
          final labelText = Text(label, style: Theme.of(context).textTheme.bodyMedium);
          final valueText = Text(value, style: Theme.of(context).textTheme.labelLarge);
          if (constraints.maxWidth < 360 || MediaQuery.textScalerOf(context).scale(1) >= 1.5) {
            return SizedBox(
              width: double.infinity,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [labelText, const SizedBox(height: 4), valueText],
              ),
            );
          }
          return Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(child: labelText),
              const SizedBox(width: 16),
              Expanded(child: Align(alignment: Alignment.centerRight, child: valueText)),
            ],
          );
        },
      );

  Widget _buildStartButton(
    BuildContext context, {
    required bool isPre,
    required bool enabled,
    required String label,
    required IconData icon,
    required Future<void> Function() onStart,
  }) {
    return SizedBox(
      width: double.infinity,
      height: 52,
      child: DecoratedBox(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(14),
          gradient: LinearGradient(
            colors: [
              !enabled
                  ? Colors.grey
                  : (isPre ? PharmColors.primary : PharmColors.success),
              !enabled
                  ? Colors.grey.shade700
                  : (isPre ? PharmColors.primaryDark : const Color(0xFF00C853)),
            ],
          ),
          boxShadow: enabled
              ? [
                  BoxShadow(
                    color: (isPre ? PharmColors.primary : PharmColors.success)
                        .withValues(alpha: 0.25),
                    blurRadius: 16,
                    offset: const Offset(0, 4),
                  ),
                ]
              : null,
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            borderRadius: BorderRadius.circular(14),
            onTap: enabled ? onStart : null,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  enabled ? icon : Icons.lock_outline,
                  color: Colors.white,
                  size: 20,
                ),
                const SizedBox(width: 8),
                Text(
                  label.toUpperCase(),
                  style: PharmTextStyles.button.copyWith(
                    color: Colors.white,
                    letterSpacing: 1.2,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _infoRow(
    BuildContext context,
    IconData icon,
    String label,
    String value,
  ) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2),
      child: Row(
        children: [
          Container(
            width: 32,
            height: 32,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(8),
              color: PharmColors.surfaceLight,
            ),
            child: Icon(icon, color: PharmColors.primary, size: 16),
          ),
          const SizedBox(width: 14),
          Text(
            label,
            style: PharmTextStyles.bodyMedium.copyWith(
              color: Theme.of(context).textTheme.displaySmall?.color,
            ),
          ),
          const Spacer(),
          Text(
            value,
            style: PharmTextStyles.caption.copyWith(
              color: Theme.of(context).textTheme.labelSmall?.color,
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
