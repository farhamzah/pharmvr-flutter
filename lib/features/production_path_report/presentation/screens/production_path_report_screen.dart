import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_spacing.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/widgets/pharm_glass_card.dart';
import '../../../../core/widgets/pharm_loading_indicator.dart';
import '../../../../core/widgets/pharm_primary_button.dart';
import '../../../../core/widgets/states/pharm_error_state.dart';
import '../../data/repositories/production_path_report_service.dart';
import '../../domain/models/production_path_report.dart';
import '../providers/production_path_report_provider.dart';

class ProductionPathReportScreen extends ConsumerStatefulWidget {
  const ProductionPathReportScreen({super.key});

  @override
  ConsumerState<ProductionPathReportScreen> createState() =>
      _ProductionPathReportScreenState();
}

class _ProductionPathReportScreenState
    extends ConsumerState<ProductionPathReportScreen> {
  bool _isGenerating = false;
  bool _isOpeningCertificate = false;

  Future<void> _generateCertificate() async {
    setState(() => _isGenerating = true);
    try {
      await ref
          .read(productionPathReportProvider.notifier)
          .generateCertificate();
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Certificate generated successfully.')),
      );
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(_friendlyCertificateDownloadError(error))),
      );
    } finally {
      if (mounted) setState(() => _isGenerating = false);
    }
  }

  Future<void> _openCertificate() async {
    setState(() => _isOpeningCertificate = true);
    try {
      final message = await ref
          .read(productionPathReportServiceProvider)
          .downloadOrOpenCertificate();
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text(message.userMessage)));
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text(_friendlyErrorMessage(error))));
    } finally {
      if (mounted) setState(() => _isOpeningCertificate = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final reportState = ref.watch(productionPathReportProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Production Path Report'),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: BackButton(onPressed: () => context.pop()),
      ),
      body: SafeArea(
        child: reportState.when(
          loading: () => const Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                PharmLoadingIndicator(),
                SizedBox(height: 12),
                Text('Loading production path report...'),
              ],
            ),
          ),
          error: (error, stack) => PharmErrorState.generic(
            message: _friendlyErrorMessage(error),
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
              child: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 1040),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _HeaderCard(report: report),
                      const SizedBox(height: PharmSpacing.lg),
                      _MetricGrid(report: report),
                      const SizedBox(height: PharmSpacing.xl),
                      Text('Scene Checklist', style: PharmTextStyles.h3),
                      const SizedBox(height: PharmSpacing.md),
                      ...report.sceneResults.map(
                        (scene) => _SceneTile(scene: scene),
                      ),
                      if (report.sceneResults.isEmpty)
                        _EmptySceneList(totalScenes: report.totalScenes),
                      const SizedBox(height: PharmSpacing.xl),
                      _LearningSummary(report: report),
                      const SizedBox(height: PharmSpacing.lg),
                      _CertificateCard(
                        report: report,
                        isGenerating: _isGenerating,
                        isOpeningCertificate: _isOpeningCertificate,
                        onGenerate: _generateCertificate,
                        onOpen: _openCertificate,
                      ),
                      const SizedBox(height: PharmSpacing.xxxl),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _HeaderCard extends StatelessWidget {
  final ProductionPathReport report;

  const _HeaderCard({required this.report});

  @override
  Widget build(BuildContext context) {
    final color = report.productionPathCompleted
        ? PharmColors.success
        : PharmColors.warning;
    final statusLabel = report.productionPathCompleted
        ? 'Production Path Completed'
        : 'In Progress';
    final helperText = report.productionPathCompleted
        ? '${report.completedScenes}/${report.totalScenes} CPOB Non-Sterile Solid Dosage scenes completed. Certificate is ready when issued.'
        : 'Complete every scene and post-test to unlock your certificate.';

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
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.16),
              borderRadius: BorderRadius.circular(999),
              border: Border.all(color: color.withValues(alpha: 0.3)),
            ),
            child: Text(
              statusLabel,
              style: PharmTextStyles.caption.copyWith(
                color: Colors.white,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
          const SizedBox(height: 14),
          Text(
            report.productionPathTitle,
            style: PharmTextStyles.h2.copyWith(color: Colors.white),
          ),
          const SizedBox(height: 8),
          Text(
            'Progress ${report.completedScenes} / ${report.totalScenes} scenes',
            style: PharmTextStyles.bodyMedium.copyWith(color: Colors.white70),
          ),
          const SizedBox(height: 6),
          Text(
            helperText,
            style: PharmTextStyles.bodySmall.copyWith(
              color: Colors.white.withValues(alpha: 0.82),
              height: 1.35,
            ),
          ),
          const SizedBox(height: 16),
          ClipRRect(
            borderRadius: BorderRadius.circular(999),
            child: LinearProgressIndicator(
              value: report.totalScenes == 0
                  ? 0
                  : report.completedScenes / report.totalScenes,
              minHeight: 8,
              backgroundColor: Colors.white.withValues(alpha: 0.18),
              color: color,
            ),
          ),
        ],
      ),
    );
  }
}

class _MetricGrid extends StatelessWidget {
  final ProductionPathReport report;

  const _MetricGrid({required this.report});

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final isWide = constraints.maxWidth > 720;
        final cards = [
          _MetricCard(
            label: 'Scenes',
            value: '${report.completedScenes}/${report.totalScenes}',
            icon: Icons.route,
          ),
          _MetricCard(
            label: 'Avg Score',
            value: report.averageScorePercent == null
                ? 'N/A'
                : '${report.averageScorePercent!.round()}%',
            icon: Icons.speed,
          ),
          _MetricCard(
            label: 'Reflections',
            value: '${report.totalReflectionsCompleted}',
            icon: Icons.psychology_alt_outlined,
          ),
          _MetricCard(
            label: 'Hotspots',
            value: '${report.totalHotspotsVisited}',
            icon: Icons.touch_app_outlined,
          ),
        ];

        if (!isWide) {
          return Column(
            children: cards
                .map(
                  (card) => Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: card,
                  ),
                )
                .toList(),
          );
        }

        return Row(
          children: cards.map((card) {
            return Expanded(
              child: Padding(
                padding: const EdgeInsets.only(right: 10),
                child: card,
              ),
            );
          }).toList(),
        );
      },
    );
  }
}

class _MetricCard extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;

  const _MetricCard({
    required this.label,
    required this.value,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return PharmGlassCard(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          Container(
            width: 42,
            height: 42,
            decoration: BoxDecoration(
              color: PharmColors.primary.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: PharmColors.primary, size: 21),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(value, style: PharmTextStyles.h3),
                Text(label, style: PharmTextStyles.caption),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _SceneTile extends StatelessWidget {
  final ProductionSceneResult scene;

  const _SceneTile({required this.scene});

  @override
  Widget build(BuildContext context) {
    final color = scene.completed
        ? PharmColors.success
        : Theme.of(context).disabledColor;

    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: PharmGlassCard(
        padding: const EdgeInsets.all(14),
        child: Row(
          children: [
            Icon(
              scene.completed
                  ? Icons.check_circle
                  : Icons.radio_button_unchecked,
              color: color,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(scene.title, style: PharmTextStyles.bodyLarge),
                  Text(scene.sceneSlug, style: PharmTextStyles.caption),
                ],
              ),
            ),
            if (scene.score != null)
              Text(
                '${scene.scorePercent!.round()}%',
                style: PharmTextStyles.label.copyWith(
                  color: PharmColors.primary,
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _LearningSummary extends StatelessWidget {
  final ProductionPathReport report;

  const _LearningSummary({required this.report});

  @override
  Widget build(BuildContext context) {
    return PharmGlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Learning Summary', style: PharmTextStyles.h3),
          const SizedBox(height: 12),
          _InfoLine(
            label: 'Reflections completed',
            value: '${report.totalReflectionsCompleted}',
          ),
          _InfoLine(
            label: 'Hotspots visited',
            value: '${report.totalHotspotsVisited}',
          ),
          _InfoLine(
            label: 'Last completed scene',
            value: report.lastCompletedScene ?? 'Not available',
          ),
          _InfoLine(
            label: 'Generated at',
            value: _formatDate(report.generatedAt),
          ),
        ],
      ),
    );
  }
}

class _CertificateCard extends StatelessWidget {
  final ProductionPathReport report;
  final bool isGenerating;
  final bool isOpeningCertificate;
  final VoidCallback onGenerate;
  final VoidCallback onOpen;

  const _CertificateCard({
    required this.report,
    required this.isGenerating,
    required this.isOpeningCertificate,
    required this.onGenerate,
    required this.onOpen,
  });

  @override
  Widget build(BuildContext context) {
    final certificate = report.certificate;
    final canGenerate =
        report.productionPathCompleted &&
        certificate.eligible &&
        certificate.status != 'issued';
    final canOpen =
        certificate.downloadUrl != null && certificate.downloadUrl!.isNotEmpty;
    final issued = certificate.status == 'issued';
    final statusColor = issued
        ? PharmColors.success
        : certificate.eligible
        ? PharmColors.warning
        : Theme.of(context).disabledColor;

    return PharmGlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 46,
                height: 46,
                decoration: BoxDecoration(
                  color: PharmColors.warning.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: const Icon(
                  Icons.workspace_premium,
                  color: PharmColors.warning,
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Certificate', style: PharmTextStyles.h3),
                    Text(
                      issued
                          ? 'Digital certificate ready to open.'
                          : 'Generate after ${report.totalScenes}/${report.totalScenes} scenes are complete.',
                      style: PharmTextStyles.caption,
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: statusColor.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(
                    color: statusColor.withValues(alpha: 0.26),
                  ),
                ),
                child: Text(
                  issued ? 'Issued' : certificate.status,
                  style: PharmTextStyles.caption.copyWith(
                    color: statusColor,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          _InfoLine(
            label: 'Certificate ID',
            value: certificate.certificateId ?? 'Pending',
          ),
          _InfoLine(
            label: 'Issued at',
            value: _formatDate(certificate.issuedAt),
          ),
          const SizedBox(height: 8),
          Text(
            report.productionPathCompleted
                ? 'Sertifikat digital ini memakai download aman dengan token dan siap dibuka di mobile maupun web.'
                : 'Complete all production scenes to unlock certificate.',
            style: PharmTextStyles.bodySmall.copyWith(
              color: Theme.of(context).textTheme.bodySmall?.color,
              height: 1.4,
            ),
          ),
          const SizedBox(height: 16),
          LayoutBuilder(
            builder: (context, constraints) {
              final compact = constraints.maxWidth < 460;
              final generateButton = PharmPrimaryButton(
                text: isGenerating ? 'GENERATING...' : 'GENERATE',
                icon: Icons.auto_awesome_outlined,
                onPressed: canGenerate && !isGenerating ? onGenerate : null,
              );
              final openButton = PharmPrimaryButton(
                text: isOpeningCertificate
                    ? 'OPENING...'
                    : compact
                    ? 'OPEN PDF'
                    : 'OPEN CERTIFICATE',
                icon: Icons.picture_as_pdf_outlined,
                onPressed: canOpen && !isOpeningCertificate ? onOpen : null,
              );

              if (compact) {
                return Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    generateButton,
                    const SizedBox(height: 10),
                    openButton,
                  ],
                );
              }

              return Row(
                children: [
                  Expanded(child: generateButton),
                  const SizedBox(width: 12),
                  Expanded(child: openButton),
                ],
              );
            },
          ),
        ],
      ),
    );
  }
}

class _EmptySceneList extends StatelessWidget {
  final int totalScenes;

  const _EmptySceneList({required this.totalScenes});

  static const _sceneNames = [
    'Hygiene',
    'Gowning',
    'Airlock',
    'Production Corridor',
    'Weighing',
    'Granulation',
    'Final Mixing',
    'Tabletting',
    'Coating',
    'Blistering',
    'Secondary Packing',
  ];

  @override
  Widget build(BuildContext context) {
    final scenes = _sceneNames.take(
      totalScenes == 0 ? _sceneNames.length : totalScenes,
    );

    return Column(
      children: scenes.map((title) {
        return Padding(
          padding: const EdgeInsets.only(bottom: 10),
          child: PharmGlassCard(
            padding: const EdgeInsets.all(14),
            child: Row(
              children: [
                Icon(
                  Icons.radio_button_unchecked,
                  color: Theme.of(context).disabledColor,
                ),
                const SizedBox(width: 12),
                Expanded(child: Text(title, style: PharmTextStyles.bodyLarge)),
              ],
            ),
          ),
        );
      }).toList(),
    );
  }
}

class _InfoLine extends StatelessWidget {
  final String label;
  final String value;

  const _InfoLine({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: LayoutBuilder(
        builder: (context, constraints) {
          if (constraints.maxWidth < 360) {
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(label, style: PharmTextStyles.caption),
                const SizedBox(height: 2),
                Text(
                  value,
                  style: PharmTextStyles.bodySmall.copyWith(
                    fontWeight: FontWeight.w700,
                    height: 1.35,
                  ),
                ),
              ],
            );
          }

          return Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                width: constraints.maxWidth < 480 ? 122 : 150,
                child: Text(label, style: PharmTextStyles.caption),
              ),
              Expanded(
                child: Text(
                  value,
                  style: PharmTextStyles.bodySmall.copyWith(
                    fontWeight: FontWeight.w700,
                    height: 1.35,
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

String _formatDate(DateTime? value) {
  if (value == null) return 'Not available';
  return '${value.day.toString().padLeft(2, '0')}/'
      '${value.month.toString().padLeft(2, '0')}/${value.year}';
}

String _friendlyErrorMessage(Object error) {
  final message = error.toString();

  if (message.contains('Session expired') || message.contains('Unauthorized')) {
    return 'Session expired. Please login again.';
  }

  if (message.contains('Production path is not completed') ||
      message.contains('422')) {
    return 'Production path is not completed yet.';
  }

  if (message.contains('Connection') ||
      message.contains('internet') ||
      message.contains('timed out') ||
      message.contains('SocketException')) {
    return 'Connection problem. Please try again.';
  }

  if (message.contains('Unable to save certificate file')) {
    return 'Unable to save certificate file. Please try again.';
  }

  if (message.contains('Certificate is not ready yet')) {
    return 'Certificate is not ready yet.';
  }

  if (message.contains('download failed on server')) {
    return 'Certificate download failed on server.';
  }

  if (message.contains('not a PDF')) {
    return 'Downloaded response was not a PDF.';
  }

  if (message.contains('no PDF viewer')) {
    return 'Certificate saved, but no PDF viewer was found.';
  }

  if (message.contains('could not be opened automatically')) {
    return 'Certificate downloaded, but could not be opened automatically.';
  }

  return 'Backend report is not available. Showing local summary if available.';
}

String _friendlyCertificateDownloadError(Object error) {
  final message = error.toString();

  if (message.contains('Session expired') || message.contains('Unauthorized')) {
    return 'Session expired. Please login again.';
  }

  if (message.contains('Unable to save certificate file')) {
    return 'Unable to save certificate file. Please try again.';
  }

  if (message.contains('no PDF viewer')) {
    return 'Certificate saved, but no PDF viewer was found.';
  }

  return 'Unable to download certificate. Please try again.';
}
