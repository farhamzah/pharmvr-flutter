import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/theme/pharm_spacing.dart';
import '../../../../core/widgets/pharm_glass_card.dart';
import '../../../../core/widgets/pharm_loading_indicator.dart';
import '../../../../core/widgets/pharm_primary_button.dart';
import '../../../../core/widgets/states/pharm_error_state.dart';
import '../../../production_path_report/domain/models/production_path_report.dart';
import '../../../production_path_report/presentation/providers/production_path_report_provider.dart';

class TrainingProgressScreen extends ConsumerWidget {
  const TrainingProgressScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final reportState = ref.watch(productionPathReportProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Training Progress'),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: BackButton(onPressed: () => context.pop()),
        actions: [
          IconButton(
            icon: const Icon(Icons.open_in_new),
            tooltip: 'Full Report',
            onPressed: () => context.push('/vr/production-path-report'),
          ),
        ],
      ),
      body: SafeArea(
        child: reportState.when(
          loading: () => const Center(child: PharmLoadingIndicator()),
          error: (error, stack) => PharmErrorState.generic(
            message: error.toString(),
            onRetry: () =>
                ref.read(productionPathReportProvider.notifier).refresh(),
          ),
          data: (report) => RefreshIndicator(
            color: PharmColors.primary,
            onRefresh: () =>
                ref.read(productionPathReportProvider.notifier).refresh(),
            child: SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(PharmSpacing.lg),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _ProgressSummaryCard(report: report),
                  const SizedBox(height: PharmSpacing.lg),
                  _MetricsRow(report: report),
                  const SizedBox(height: PharmSpacing.xl),
                  Text('Scene Checklist', style: PharmTextStyles.h3),
                  const SizedBox(height: PharmSpacing.md),
                  ...report.sceneResults.map(
                    (scene) => _SceneTile(scene: scene),
                  ),
                  if (report.sceneResults.isEmpty)
                    _EmptySceneList(totalScenes: report.totalScenes),
                  const SizedBox(height: PharmSpacing.xl),
                  _CertificateBanner(report: report),
                  const SizedBox(height: PharmSpacing.xxxl),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Progress Summary Card
// ─────────────────────────────────────────────────────────────
class _ProgressSummaryCard extends StatelessWidget {
  final ProductionPathReport report;
  const _ProgressSummaryCard({required this.report});

  @override
  Widget build(BuildContext context) {
    final progress = report.totalScenes == 0
        ? 0.0
        : (report.completedScenes / report.totalScenes).clamp(0.0, 1.0);
    final statusColor = report.productionPathCompleted
        ? PharmColors.success
        : PharmColors.primary;

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(22),
        gradient: LinearGradient(
          colors: [
            PharmColors.primary.withValues(alpha: 0.95),
            const Color(0xFF0F2438),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 5,
                ),
                decoration: BoxDecoration(
                  color: statusColor.withValues(alpha: 0.18),
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(
                    color: statusColor.withValues(alpha: 0.35),
                  ),
                ),
                child: Text(
                  report.productionPathCompleted
                      ? 'Completed ✓'
                      : 'In Progress',
                  style: PharmTextStyles.caption.copyWith(
                    color: Colors.white,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              const Spacer(),
              Text(
                '${(progress * 100).round()}%',
                style: PharmTextStyles.h2.copyWith(color: Colors.white),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Text(
            report.productionPathTitle,
            style: PharmTextStyles.h3.copyWith(color: Colors.white),
          ),
          const SizedBox(height: 6),
          Text(
            '${report.completedScenes} of ${report.totalScenes} scenes completed',
            style: PharmTextStyles.bodyMedium.copyWith(color: Colors.white70),
          ),
          const SizedBox(height: 16),
          ClipRRect(
            borderRadius: BorderRadius.circular(999),
            child: LinearProgressIndicator(
              value: progress,
              minHeight: 10,
              backgroundColor: Colors.white.withValues(alpha: 0.18),
              color: statusColor,
            ),
          ),
        ],
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Metrics Row
// ─────────────────────────────────────────────────────────────
class _MetricsRow extends StatelessWidget {
  final ProductionPathReport report;
  const _MetricsRow({required this.report});

  @override
  Widget build(BuildContext context) {
    final scoreText = report.averageScorePercent == null
        ? 'N/A'
        : '${report.averageScorePercent!.round()}%';

    return Row(
      children: [
        _MiniMetric(
          icon: Icons.psychology_alt_outlined,
          label: 'Reflections',
          value: '${report.totalReflectionsCompleted}',
          color: PharmColors.info,
        ),
        const SizedBox(width: 10),
        _MiniMetric(
          icon: Icons.touch_app_outlined,
          label: 'Hotspots',
          value: '${report.totalHotspotsVisited}',
          color: PharmColors.warning,
        ),
        const SizedBox(width: 10),
        _MiniMetric(
          icon: Icons.speed,
          label: 'Avg Score',
          value: scoreText,
          color: PharmColors.success,
        ),
      ],
    );
  }
}

class _MiniMetric extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final Color color;

  const _MiniMetric({
    required this.icon,
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: PharmGlassCard(
        padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 12),
        child: Column(
          children: [
            Icon(icon, color: color, size: 22),
            const SizedBox(height: 6),
            Text(value, style: PharmTextStyles.h3.copyWith(fontSize: 18)),
            Text(
              label,
              style: PharmTextStyles.caption,
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Scene Tile
// ─────────────────────────────────────────────────────────────
class _SceneTile extends StatelessWidget {
  final ProductionSceneResult scene;
  const _SceneTile({required this.scene});

  @override
  Widget build(BuildContext context) {
    final color = scene.completed
        ? PharmColors.success
        : Theme.of(context).disabledColor;

    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: PharmGlassCard(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        child: Row(
          children: [
            Icon(
              scene.completed
                  ? Icons.check_circle
                  : Icons.radio_button_unchecked,
              color: color,
              size: 20,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(scene.title, style: PharmTextStyles.bodyMedium),
                  Text(
                    scene.sceneSlug,
                    style: PharmTextStyles.caption.copyWith(
                      color: Theme.of(context).textTheme.labelSmall?.color,
                    ),
                  ),
                ],
              ),
            ),
            if (scene.score != null)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: PharmColors.primary.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  '${scene.scorePercent!.round()}%',
                  style: PharmTextStyles.caption.copyWith(
                    color: PharmColors.primary,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Empty Scene List (when sceneResults is empty from API)
// ─────────────────────────────────────────────────────────────
class _EmptySceneList extends StatelessWidget {
  final int totalScenes;
  const _EmptySceneList({required this.totalScenes});

  static const _sceneNames = [
    'Hygiene & Sanitation',
    'Gowning Procedure',
    'Airlock',
    'Production Corridor',
    'Weighing Room',
    'Granulation',
    'Final Mixing',
    'Tabletting',
    'Coating',
    'Blistering',
    'Secondary Packing',
  ];

  @override
  Widget build(BuildContext context) {
    final names = _sceneNames.take(totalScenes).toList();
    return Column(
      children: names.asMap().entries.map((entry) {
        return Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: PharmGlassCard(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            child: Row(
              children: [
                Icon(
                  Icons.radio_button_unchecked,
                  color: Theme.of(context).disabledColor,
                  size: 20,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(entry.value, style: PharmTextStyles.bodyMedium),
                ),
              ],
            ),
          ),
        );
      }).toList(),
    );
  }
}

// ─────────────────────────────────────────────────────────────
// Certificate Banner
// ─────────────────────────────────────────────────────────────
class _CertificateBanner extends StatelessWidget {
  final ProductionPathReport report;
  const _CertificateBanner({required this.report});

  @override
  Widget build(BuildContext context) {
    final cert = report.certificate;
    final isIssued = cert.status == 'issued';
    final isEligible = cert.eligible;
    final isCompleted = report.productionPathCompleted;

    return PharmGlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                isIssued
                    ? Icons.workspace_premium
                    : Icons.workspace_premium_outlined,
                color: isIssued
                    ? PharmColors.warning
                    : Theme.of(context).disabledColor,
                size: 26,
              ),
              const SizedBox(width: 10),
              Expanded(child: Text('Certificate', style: PharmTextStyles.h3)),
              if (isIssued)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: PharmColors.success.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    'Issued',
                    style: PharmTextStyles.caption.copyWith(
                      color: PharmColors.success,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            isCompleted
                ? (isIssued
                      ? 'Certificate ID: ${cert.certificateId ?? "—"}'
                      : isEligible
                      ? 'You are eligible. Generate your certificate below.'
                      : 'Certificate pending review.')
                : 'Complete all ${report.totalScenes} production scenes to unlock your certificate.',
            style: PharmTextStyles.bodySmall,
          ),
          if (!isCompleted) ...[
            const SizedBox(height: 8),
            Text(
              'Complete all ${report.totalScenes} production scenes to unlock your certificate.',
              style: PharmTextStyles.caption.copyWith(
                color: Theme.of(context).textTheme.labelSmall?.color,
              ),
            ),
          ],
          const SizedBox(height: 16),
          PharmPrimaryButton(
            text: 'View Full Report & Certificate',
            onPressed: () => context.push('/vr/production-path-report'),
          ),
        ],
      ),
    );
  }
}
