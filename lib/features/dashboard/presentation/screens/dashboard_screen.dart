import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/widgets/pharm_loading_indicator.dart';
import '../../../../core/widgets/pharm_training_journey.dart';
import '../../../../core/widgets/states/pharm_error_state.dart';
import '../../../../core/config/network_constants.dart';
import '../../../../core/network/dio_provider.dart';
import '../providers/dashboard_provider.dart';
import '../../domain/models/home_hub.dart';
import '../../../news/domain/models/news_article.dart';
import '../../../vr_experience/presentation/providers/vr_connection_provider.dart';
import '../../../vr_experience/presentation/providers/vr_readiness_provider.dart';
import '../../../vr_experience/application/secure_webxr_launcher.dart';
import '../../../production_path_report/presentation/providers/production_path_report_provider.dart';
import '../../../../core/widgets/pharm_network_image.dart';
import '../../../../core/widgets/pharm_network_avatar.dart';
import 'package:pharmvrpro/l10n/app_localizations.dart';

const _productionPathSceneConfigs = [
  ProductionPathSceneConfig(
    slug: 'hygiene',
    title: 'Hygiene',
    order: 1,
    nextSlug: 'gowning',
    routeLabel: 'Hygiene',
  ),
  ProductionPathSceneConfig(
    slug: 'gowning',
    title: 'Gowning',
    order: 2,
    nextSlug: 'airlock',
    routeLabel: 'Gowning',
  ),
  ProductionPathSceneConfig(
    slug: 'airlock',
    title: 'Airlock',
    order: 3,
    nextSlug: 'production_corridor',
    routeLabel: 'Airlock',
  ),
  ProductionPathSceneConfig(
    slug: 'production_corridor',
    title: 'Production Corridor',
    order: 4,
    nextSlug: 'raw_material_warehouse',
    routeLabel: 'Production Corridor',
  ),
  ProductionPathSceneConfig(
    slug: 'raw_material_warehouse',
    title: 'Raw Material Warehouse / Gudang Bahan Baku',
    order: 5,
    nextSlug: 'weighing',
    routeLabel: 'Raw Material Warehouse',
  ),
  ProductionPathSceneConfig(
    slug: 'weighing',
    title: 'Weighing',
    order: 6,
    nextSlug: 'granulation',
    routeLabel: 'Weighing',
  ),
  ProductionPathSceneConfig(
    slug: 'granulation',
    title: 'Granulation',
    order: 7,
    nextSlug: 'final_mixing',
    routeLabel: 'Granulation',
  ),
  ProductionPathSceneConfig(
    slug: 'final_mixing',
    title: 'Final Mixing',
    order: 8,
    nextSlug: 'tabletting',
    routeLabel: 'Final Mixing',
  ),
  ProductionPathSceneConfig(
    slug: 'tabletting',
    title: 'Tabletting',
    order: 9,
    nextSlug: 'coating',
    routeLabel: 'Tabletting',
  ),
  ProductionPathSceneConfig(
    slug: 'coating',
    title: 'Coating',
    order: 10,
    nextSlug: 'blistering',
    routeLabel: 'Coating',
  ),
  ProductionPathSceneConfig(
    slug: 'blistering',
    title: 'Blistering',
    order: 11,
    nextSlug: 'secondary_packing',
    routeLabel: 'Blistering',
  ),
  ProductionPathSceneConfig(
    slug: 'secondary_packing',
    title: 'Secondary Packing',
    order: 12,
    nextSlug: 'warehouse',
    routeLabel: 'Secondary Packing',
  ),
  ProductionPathSceneConfig(
    slug: 'warehouse',
    title: 'Finished Goods Staging',
    order: 13,
    nextSlug: null,
    routeLabel: 'Finished Goods Staging',
  ),
];

final _productionPathReadinessProvider =
    FutureProvider.autoDispose<_ProductionPathState>((ref) async {
      final dio = ref.watch(dioProvider);
      final results = <_ProductionSceneReadiness>[];

      for (final config in _productionPathSceneConfigs) {
        final response = await dio.get(
          '/vr/modules/${config.slug}/launch-readiness',
        );
        final data = response.data is Map<String, dynamic>
            ? response.data['data'] as Map<String, dynamic>?
            : null;
        final readiness = _ProductionSceneReadiness.fromJson(
          data ?? const {},
          config,
        );
        results.add(readiness);

        if (!readiness.postTestPassed) {
          return _ProductionPathState(
            activeScene: readiness,
            scenes: List.unmodifiable(results),
          );
        }
      }

      return _ProductionPathState(
        activeScene: results.last,
        scenes: List.unmodifiable(results),
        completed: true,
      );
    });

class ProductionPathSceneConfig {
  final String slug;
  final String title;
  final int order;
  final String? nextSlug;
  final String routeLabel;

  const ProductionPathSceneConfig({
    required this.slug,
    required this.title,
    required this.order,
    required this.nextSlug,
    required this.routeLabel,
  });
}

class _ProductionPathState {
  final _ProductionSceneReadiness activeScene;
  final List<_ProductionSceneReadiness> scenes;
  final bool completed;

  const _ProductionPathState({
    required this.activeScene,
    required this.scenes,
    this.completed = false,
  });
}

class _ProductionSceneReadiness {
  final ProductionPathSceneConfig config;
  final bool sceneUnlocked;
  final bool preTestCompleted;
  final bool postTestPassed;
  final String vrStatus;
  final String nextAction;
  final String recommendedAction;

  const _ProductionSceneReadiness({
    required this.config,
    required this.sceneUnlocked,
    required this.preTestCompleted,
    required this.postTestPassed,
    required this.vrStatus,
    required this.nextAction,
    required this.recommendedAction,
  });

  factory _ProductionSceneReadiness.fromJson(
    Map<String, dynamic> json,
    ProductionPathSceneConfig config,
  ) {
    return _ProductionSceneReadiness(
      config: config,
      sceneUnlocked: json['scene_unlocked'] as bool? ?? true,
      preTestCompleted: json['pre_test_completed'] as bool? ?? false,
      postTestPassed:
          json['post_test_passed'] as bool? ??
          json['posttest_passed'] as bool? ??
          false,
      vrStatus: json['vr_status'] as String? ?? 'locked',
      nextAction: json['next_action'] as String? ?? 'pretest_required',
      recommendedAction: json['recommended_next_action'] as String? ?? '',
    );
  }

  bool get vrCompleted => vrStatus == 'completed';

  String get actionLabel {
    if (!sceneUnlocked) return 'Selesaikan Tahap Sebelumnya';
    if (!preTestCompleted) return 'Mulai Pre-Test ${config.routeLabel}';
    if (!vrCompleted) return 'Lanjut Simulasi VR';
    if (!postTestPassed) return 'Lanjut Post-Test ${config.routeLabel}';
    if (config.nextSlug == null) return 'Production Path selesai';
    return '${_titleForSlug(config.nextSlug!)} terbuka';
  }

  String get statusText {
    if (!sceneUnlocked) return '${config.title} masih terkunci.';
    if (!preTestCompleted) return 'Pre-Test ${config.routeLabel} diperlukan.';
    if (!vrCompleted) return '${config.title} siap untuk simulasi VR.';
    if (!postTestPassed) {
      return '${config.title} VR selesai - Post-Test diperlukan.';
    }
    if (config.nextSlug == null) return 'Production Path selesai.';
    return '${config.title} lulus. Scene ${_titleForSlug(config.nextSlug!)} sudah terbuka.';
  }
}

String _titleForSlug(String slug) {
  return _productionPathSceneConfigs
      .firstWhere((config) => config.slug == slug)
      .title;
}

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen>
    with WidgetsBindingObserver {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      _refreshDashboardState();
    }
  }

  Future<void> _refreshDashboardState() async {
    ref.invalidate(_productionPathReadinessProvider);
    await Future.wait([
      ref.read(dashboardProvider.notifier).refresh(),
      ref.read(productionPathReportProvider.notifier).refresh(),
      ref.read(vrReadinessProvider.notifier).fetchReadiness('hygiene'),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    final dashboardState = ref.watch(dashboardProvider);
    final vrState = ref.watch(vrConnectionProvider);

    return Scaffold(
      backgroundColor: Theme.of(context).scaffoldBackgroundColor,
      body: SafeArea(
        child: dashboardState.when(
          loading: () => const Center(child: PharmLoadingIndicator()),
          error: (error, stack) => PharmErrorState.generic(
            message: error.toString(),
            onRetry: () => ref.read(dashboardProvider.notifier).refresh(),
          ),
          data: (data) => RefreshIndicator(
            color: Theme.of(context).primaryColor,
            backgroundColor: Theme.of(context).colorScheme.surface,
            onRefresh: _refreshDashboardState,
            child: SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _HeroSection(data: data, vrState: vrState),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _SectionHeader(
                          title: AppLocalizations.of(context)!.yourProgress,
                        ),
                        _ProgressGrid(data: data),
                        const SizedBox(height: 12),
                        const _WebXrLobbyCard(),
                        const SizedBox(height: 12),
                        const _ProductionPathEntryCard(),
                        const SizedBox(height: 12),
                        const _ProductionPathReportCard(),
                        const SizedBox(height: 28),
                        _SectionHeader(
                          title: AppLocalizations.of(context)!.trainingJourney,
                        ),
                        Consumer(
                          builder: (context, ref, _) {
                            final slug = data.heroModuleCard?.code ?? "";
                            final readiness = ref.watch(vrReadinessProvider);

                            // Auto-fetch if not loaded
                            if (readiness.checklist.isEmpty &&
                                !readiness.isLoading &&
                                slug.isNotEmpty) {
                              Future.microtask(
                                () => ref
                                    .read(vrReadinessProvider.notifier)
                                    .fetchReadiness(slug),
                              );
                            }

                            return PharmTrainingJourney(
                              currentStep: data.heroModuleCard?.currentStep,
                              moduleTitle: data.heroModuleCard?.title,
                              onPreTest: () =>
                                  context.push('/assessment/intro/$slug/pre'),
                              onLaunchVr: () => context.push('/vr/launch'),
                              onPostTest: () =>
                                  context.push('/assessment/intro/$slug/post'),
                            );
                          },
                        ),
                        const SizedBox(height: 28),
                        _SectionHeader(
                          title: AppLocalizations.of(context)!.quickActions,
                        ),
                        _QuickActions(data: data),
                        const SizedBox(height: 28),

                        _SectionHeader(
                          title: AppLocalizations.of(context)!.featuredLearning,
                        ),
                        _FeaturedLearning(module: data.featuredLearningPreview),
                        const SizedBox(height: 28),

                        if (data.latestNewsPreview.isNotEmpty) ...[
                          _NewsCard(news: data.latestNewsPreview.first),
                          const SizedBox(height: 16),
                        ],
                        _AiCard(actions: data.smartActions),
                        const SizedBox(height: 100),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

// ───────────────────────────────────────────────────────────
// SHARED: SECTION HEADER
// ───────────────────────────────────────────────────────────
class _SectionHeader extends StatelessWidget {
  final String title;
  const _SectionHeader({required this.title});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16, top: 4),
      child: Text(
        title,
        style: PharmTextStyles.h4.copyWith(
          color: Theme.of(context).textTheme.displaySmall?.color,
        ),
      ),
    );
  }
}

Future<void> _openSecureWebXrRoute(
  BuildContext context,
  WidgetRef ref, {
  required String routePath,
}) async {
  await SecureWebXrLauncher.open(context, ref, routePath: routePath);
}

// ═══════════════════════════════════════════════════════════
// 1.  HERO SECTION — Banner + Greeting + Module Card
// ═══════════════════════════════════════════════════════════
class _WebXrLobbyCard extends ConsumerWidget {
  const _WebXrLobbyCard();

  Future<void> _openLobby(BuildContext context, WidgetRef ref) async {
    await SecureWebXrLauncher.openLobby(context, ref);
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final isCompact = constraints.maxWidth < 420;
        final content = Row(
          children: [
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: PharmColors.primary.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(14),
              ),
              child: const Icon(
                Icons.hub_outlined,
                color: PharmColors.primary,
                size: 26,
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'PharmVR Lobby',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: PharmTextStyles.bodyLarge.copyWith(
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Lobby VR, Production Path, dan progress.',
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: PharmTextStyles.bodySmall.copyWith(height: 1.35),
                  ),
                ],
              ),
            ),
          ],
        );

        return Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: PharmColors.primary.withValues(alpha: 0.06),
            borderRadius: BorderRadius.circular(18),
            border: Border.all(
              color: PharmColors.primary.withValues(alpha: 0.18),
            ),
          ),
          child: isCompact
              ? Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    content,
                    const SizedBox(height: 12),
                    FilledButton.icon(
                      onPressed: () => _openLobby(context, ref),
                      icon: const Icon(Icons.open_in_new, size: 18),
                      label: const Text('Masuk Lobby'),
                    ),
                  ],
                )
              : Row(
                  children: [
                    Expanded(child: content),
                    const SizedBox(width: 12),
                    FilledButton.icon(
                      onPressed: () => _openLobby(context, ref),
                      icon: const Icon(Icons.open_in_new, size: 18),
                      label: const Text('Masuk Lobby VR'),
                    ),
                  ],
                ),
        );
      },
    );
  }
}

class _ProductionPathEntryCard extends ConsumerWidget {
  const _ProductionPathEntryCard();

  Future<void> _startProductionPath(BuildContext context, WidgetRef ref) async {
    try {
      final state = await ref.refresh(_productionPathReadinessProvider.future);
      final readiness = state.activeScene;
      final slug = readiness.config.slug;

      if (!context.mounted) return;

      if (state.completed) {
        context.push('/vr/production-path-report');
        return;
      }

      switch (_resolveProductionSceneAction(readiness).kind) {
        case _ProductionSceneActionKind.pretest:
          context.push('/assessment/intro/$slug/pre');
          return;
        case _ProductionSceneActionKind.launchVr:
          await _openSecureWebXrRoute(context, ref, routePath: '/scene/$slug');
          return;
        case _ProductionSceneActionKind.posttest:
          context.push('/assessment/intro/$slug/post');
          return;
        case _ProductionSceneActionKind.completed:
          context.push('/vr/production-path-report');
          return;
        case _ProductionSceneActionKind.locked:
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Selesaikan tahap Production Path sebelumnya.'),
            ),
          );
          return;
      }
    } catch (_) {
      if (!context.mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'Unable to check Production Path readiness. Please try again.',
          ),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final readinessState = ref.watch(_productionPathReadinessProvider);
    final (statusText, buttonLabel, buttonEnabled) = readinessState.when(
      data: (state) => (
        state.completed
            ? 'Selamat! Anda telah menyelesaikan 12/12 scene CPOB Non-Sterile Solid Dosage.'
            : state.activeScene.statusText,
        state.completed
            ? 'Lihat Report & Sertifikat'
            : state.activeScene.actionLabel,
        true,
      ),
      loading: () => ('Memeriksa Production Path...', 'Memuat', false),
      error: (_, __) =>
          ('Status Production Path belum bisa dimuat.', 'Coba Lagi', true),
    );

    return LayoutBuilder(
      builder: (context, constraints) {
        final isCompact = constraints.maxWidth < 420;
        final content = Row(
          children: [
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: PharmColors.success.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(14),
              ),
              child: const Icon(
                Icons.route_outlined,
                color: PharmColors.success,
                size: 26,
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Production Path',
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: PharmTextStyles.bodyLarge.copyWith(
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    statusText,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: PharmTextStyles.bodySmall.copyWith(height: 1.35),
                  ),
                ],
              ),
            ),
          ],
        );

        return Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: PharmColors.success.withValues(alpha: 0.06),
            borderRadius: BorderRadius.circular(18),
            border: Border.all(
              color: PharmColors.success.withValues(alpha: 0.18),
            ),
          ),
          child: isCompact
              ? Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    content,
                    const SizedBox(height: 12),
                    FilledButton.icon(
                      onPressed: buttonEnabled
                          ? () => _startProductionPath(context, ref)
                          : null,
                      icon: Icon(
                        readinessState.maybeWhen(
                          data: (state) => state.completed
                              ? Icons.workspace_premium_outlined
                              : Icons.play_arrow_rounded,
                          orElse: () => Icons.play_arrow_rounded,
                        ),
                        size: 18,
                      ),
                      label: Text(buttonLabel),
                    ),
                  ],
                )
              : Row(
                  children: [
                    Expanded(child: content),
                    const SizedBox(width: 12),
                    FilledButton.icon(
                      onPressed: buttonEnabled
                          ? () => _startProductionPath(context, ref)
                          : null,
                      icon: Icon(
                        readinessState.maybeWhen(
                          data: (state) => state.completed
                              ? Icons.workspace_premium_outlined
                              : Icons.play_arrow_rounded,
                          orElse: () => Icons.play_arrow_rounded,
                        ),
                        size: 18,
                      ),
                      label: Text(buttonLabel),
                    ),
                  ],
                ),
        );
      },
    );
  }
}

enum _ProductionSceneActionKind {
  pretest,
  launchVr,
  posttest,
  completed,
  locked,
}

class _ProductionSceneAction {
  final _ProductionSceneActionKind kind;

  const _ProductionSceneAction(this.kind);
}

_ProductionSceneAction _resolveProductionSceneAction(
  _ProductionSceneReadiness readiness,
) {
  if (!readiness.sceneUnlocked) {
    return const _ProductionSceneAction(_ProductionSceneActionKind.locked);
  }

  if (!readiness.preTestCompleted) {
    return const _ProductionSceneAction(_ProductionSceneActionKind.pretest);
  }

  if (!readiness.vrCompleted) {
    return const _ProductionSceneAction(_ProductionSceneActionKind.launchVr);
  }

  if (!readiness.postTestPassed) {
    return const _ProductionSceneAction(_ProductionSceneActionKind.posttest);
  }

  return const _ProductionSceneAction(_ProductionSceneActionKind.completed);
}

class _ProductionPathReportCard extends ConsumerWidget {
  const _ProductionPathReportCard();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final reportState = ref.watch(productionPathReportProvider);

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: () => context.push('/vr/production-path-report'),
        borderRadius: BorderRadius.circular(18),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surface,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(
              color: PharmColors.primary.withValues(alpha: 0.12),
            ),
          ),
          child: reportState.when(
            loading: () => Row(
              children: [
                const SizedBox(
                  width: 22,
                  height: 22,
                  child: CircularProgressIndicator(strokeWidth: 2),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    'Loading production path report...',
                    style: PharmTextStyles.bodySmall,
                  ),
                ),
              ],
            ),
            error: (error, stack) => Row(
              children: [
                const Icon(Icons.route, color: PharmColors.warning),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    'Production Path report belum tersedia. Tap untuk coba lagi.',
                    style: PharmTextStyles.bodySmall,
                  ),
                ),
                const Icon(Icons.arrow_forward_ios, size: 14),
              ],
            ),
            data: (report) {
              final progress = report.totalScenes == 0
                  ? 0.0
                  : report.completedScenes / report.totalScenes;
              final completed = report.productionPathCompleted;
              final certificateReady =
                  report.certificate.eligible &&
                  report.certificate.status == 'issued';
              return Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 44,
                        height: 44,
                        decoration: BoxDecoration(
                          color: PharmColors.primary.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Icon(
                          Icons.workspace_premium_outlined,
                          color: PharmColors.primary,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              completed
                                  ? 'Production Path Completed'
                                  : 'Production Path',
                              style: PharmTextStyles.bodyLarge.copyWith(
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            Text(
                              completed
                                  ? '${report.completedScenes} / ${report.totalScenes} scenes completed'
                                  : '${report.completedScenes} / ${report.totalScenes} scenes completed',
                              style: PharmTextStyles.caption,
                            ),
                          ],
                        ),
                      ),
                      if (completed) ...[
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 6,
                          ),
                          decoration: BoxDecoration(
                            color:
                                (certificateReady
                                        ? PharmColors.warning
                                        : PharmColors.success)
                                    .withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(999),
                            border: Border.all(
                              color:
                                  (certificateReady
                                          ? PharmColors.warning
                                          : PharmColors.success)
                                      .withValues(alpha: 0.26),
                            ),
                          ),
                          child: Text(
                            certificateReady
                                ? 'Certificate Eligible'
                                : 'Report Ready',
                            style: PharmTextStyles.caption.copyWith(
                              color: certificateReady
                                  ? PharmColors.warning
                                  : PharmColors.success,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                        const SizedBox(width: 10),
                      ],
                      const Icon(Icons.arrow_forward_ios, size: 14),
                    ],
                  ),
                  if (completed) ...[
                    const SizedBox(height: 8),
                    Text(
                      'Final scene: Secondary Packing. Lihat report untuk membuka sertifikat digital.',
                      style: PharmTextStyles.bodySmall.copyWith(height: 1.35),
                    ),
                  ],
                  const SizedBox(height: 12),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(99),
                    child: LinearProgressIndicator(
                      value: progress.clamp(0.0, 1.0),
                      minHeight: 6,
                      backgroundColor: Theme.of(context).dividerColor,
                      color: report.productionPathCompleted
                          ? PharmColors.success
                          : PharmColors.primary,
                    ),
                  ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}

class _HeroSection extends StatelessWidget {
  final HomeHubData data;
  final VrConnectionState vrState;
  const _HeroSection({required this.data, required this.vrState});

  @override
  Widget build(BuildContext context) {
    final fullName = data.userGreeting['full_name'] as String? ?? 'User';
    final academicSummary =
        data.userGreeting['academic_summary'] as String? ?? '';
    final avatarUrl = data.userGreeting['avatar_url'] as String?;

    return Column(
      children: [
        // Banner image (Using a default or if available in greeting)
        _BannerImage(url: data.bannerUrl),

        // Greeting row
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
          child: Row(
            children: [
              // Avatar
              PharmNetworkAvatar(
                url: avatarUrl,
                displayName: fullName,
                size: 48,
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      AppLocalizations.of(context)!.welcomeBack,
                      style: PharmTextStyles.bodySmall.copyWith(
                        color: Theme.of(context).textTheme.labelSmall?.color,
                      ),
                    ),
                    Text(
                      fullName,
                      style: PharmTextStyles.h3.copyWith(
                        color: Theme.of(context).textTheme.displaySmall?.color,
                        fontSize: 18,
                      ),
                    ),
                    if (academicSummary.isNotEmpty)
                      Text(
                        academicSummary,
                        style: PharmTextStyles.caption.copyWith(
                          color: Theme.of(context).primaryColor,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                  ],
                ),
              ),
              _VrPill(status: vrState.status),
            ],
          ),
        ),

        // Current module card
        if (data.heroModuleCard != null) ...[
          const SizedBox(height: 18),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: _CurrentModuleCard(module: data.heroModuleCard!),
          ),
        ],
        const SizedBox(height: 24),
      ],
    );
  }
}

// ── Banner Image ──
class _BannerImage extends StatelessWidget {
  final String? url;
  const _BannerImage({this.url});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 150,
      width: double.infinity,
      child: Stack(
        fit: StackFit.expand,
        children: [
          if (url != null)
            PharmNetworkImage(
              url: NetworkConstants.sanitizeUrl(url!),
              fit: BoxFit.cover,
              errorWidget: _fallback(context),
            )
          else
            _fallback(context),
          // Bottom fade
          Positioned.fill(
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  stops: const [0.0, 0.45, 1.0],
                  colors: [
                    Colors.transparent,
                    Theme.of(
                      context,
                    ).scaffoldBackgroundColor.withValues(alpha: 0.5),
                    Theme.of(context).scaffoldBackgroundColor,
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _fallback(BuildContext context, {bool loading = false}) {
    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        image: const DecorationImage(
          image: AssetImage('assets/images/web_landing_hero.png'),
          fit: BoxFit.cover,
          opacity: 0.3, // Subtle opacity so it doesn't distract from text
        ),
      ),
      child: loading
          ? const Center(
              child: SizedBox(
                width: 20,
                height: 20,
                child: CircularProgressIndicator(
                  color: PharmColors.primary,
                  strokeWidth: 2,
                ),
              ),
            )
          : Center(
              child: Icon(
                Icons.biotech,
                size: 40,
                color: PharmColors.primary.withValues(alpha: 0.15),
              ),
            ),
    );
  }
}

// ── VR Status Pill ──
class _VrPill extends StatelessWidget {
  final VrConnectionStatus status;
  const _VrPill({required this.status});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final (Color c, IconData ic, String lbl) = switch (status) {
      VrConnectionStatus.ready => (
        PharmColors.success,
        Icons.headset,
        l10n.vrReady,
      ),
      VrConnectionStatus.inProgress => (
        PharmColors.info,
        Icons.play_circle_fill,
        l10n.vrActive,
      ),
      VrConnectionStatus.pairing => (
        PharmColors.warning,
        Icons.sync,
        l10n.vrSyncing,
      ),
      VrConnectionStatus.offline => (
        Theme.of(context).textTheme.bodySmall?.color ??
            PharmColors.textTertiary,
        Icons.headset_off,
        l10n.vrDisconnected,
      ),
      VrConnectionStatus.idle => (
        Theme.of(context).textTheme.bodySmall?.color ??
            PharmColors.textTertiary,
        Icons.headset_off,
        l10n.vrIdle,
      ),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: c.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: c.withValues(alpha: 0.25)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(ic, color: c, size: 14),
          const SizedBox(width: 6),
          Text(
            lbl,
            style: PharmTextStyles.caption.copyWith(
              color: c,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }
}

// ── Current Module Card ──
class _CurrentModuleCard extends StatelessWidget {
  final HeroModuleCard module;
  const _CurrentModuleCard({required this.module});

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: () {
          context.push('/education/detail/${module.code}');
        },
        borderRadius: BorderRadius.circular(18),
        child: Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surface,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(
              color: PharmColors.primary.withValues(alpha: 0.1),
            ),
            boxShadow: [
              BoxShadow(
                color: PharmColors.primary.withValues(alpha: 0.05),
                blurRadius: 20,
                offset: const Offset(0, 6),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: Theme.of(
                        context,
                      ).primaryColor.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          Icons.vrpano,
                          color: Theme.of(context).primaryColor,
                          size: 13,
                        ),
                        const SizedBox(width: 5),
                        Text(
                          AppLocalizations.of(context)!.currentModule,
                          style: PharmTextStyles.overline.copyWith(
                            color: Theme.of(context).primaryColor,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const Spacer(),
                  Text(
                    module.code,
                    style: PharmTextStyles.caption.copyWith(
                      color: Theme.of(context).textTheme.labelSmall?.color,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              Text(
                module.title,
                style: PharmTextStyles.h4.copyWith(
                  color: Theme.of(context).textTheme.displaySmall?.color,
                ),
              ),
              const SizedBox(height: 5),
              Text(
                module.description,
                style: PharmTextStyles.bodySmall.copyWith(
                  color: Theme.of(context).textTheme.bodySmall?.color,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  Icon(
                    Icons.timer_outlined,
                    size: 14,
                    color: Theme.of(context).textTheme.labelSmall?.color,
                  ),
                  const SizedBox(width: 4),
                  Text(
                    module.estimatedDuration,
                    style: PharmTextStyles.caption,
                  ),
                  const SizedBox(width: 16),
                  Icon(
                    Icons.bar_chart,
                    size: 14,
                    color: Theme.of(context).textTheme.labelSmall?.color,
                  ),
                  const SizedBox(width: 4),
                  Text(module.difficulty, style: PharmTextStyles.caption),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ═══════════════════════════════════════════════════════════
// 2.  PROGRESS — 2×2 grid (inspired by reference)
// ═══════════════════════════════════════════════════════════
class _ProgressGrid extends StatelessWidget {
  final HomeHubData data;
  const _ProgressGrid({required this.data});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final summary = data.progressSummary;
    final progress =
        (summary['progress_percentage'] as num?)?.toDouble() ?? 0.0;

    final isDesktop = MediaQuery.of(context).size.width >= 900;

    if (isDesktop) {
      return Row(
        children: [
          _StatCard(
            icon: Icons.library_books_outlined,
            value:
                '${summary['completed_modules']}/${summary['total_modules']}',
            label: l10n.modules,
            color: PharmColors.primary,
          ),
          const SizedBox(width: 12),
          _StatCard(
            icon: Icons.view_in_ar,
            value: '${summary['vr_sessions_count']}',
            label: l10n.vrSessions,
            color: PharmColors.info,
          ),
          const SizedBox(width: 12),
          _StatCard(
            icon: Icons.speed,
            value: '${progress.toStringAsFixed(0)}%',
            label: l10n.avgScore,
            color: progress > 80 ? PharmColors.success : PharmColors.warning,
          ),
          const SizedBox(width: 12),
          _StatCard(
            icon: Icons.diamond_outlined,
            value: '${summary['total_xp']}',
            label: l10n.xpGained,
            color: PharmColors.warning,
          ),
        ],
      );
    }

    return Column(
      children: [
        Row(
          children: [
            _StatCard(
              icon: Icons.library_books_outlined,
              value:
                  '${summary['completed_modules']}/${summary['total_modules']}',
              label: l10n.modules,
              color: PharmColors.primary,
            ),
            const SizedBox(width: 12),
            _StatCard(
              icon: Icons.view_in_ar,
              value: '${summary['vr_sessions_count']}',
              label: l10n.vrSessions,
              color: PharmColors.info,
            ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            _StatCard(
              icon: Icons.speed,
              value: '${progress.toStringAsFixed(0)}%',
              label: l10n.avgScore,
              color: progress > 80 ? PharmColors.success : PharmColors.warning,
            ),
            const SizedBox(width: 12),
            _StatCard(
              icon: Icons.diamond_outlined,
              value: '${summary['total_xp']}',
              label: l10n.xpGained,
              color: PharmColors.warning,
            ),
          ],
        ),
      ],
    );
  }
}

class _StatCard extends StatelessWidget {
  final IconData icon;
  final String value;
  final String label;
  final Color color;
  const _StatCard({
    required this.icon,
    required this.value,
    required this.label,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.fromLTRB(16, 18, 16, 18),
        decoration: BoxDecoration(
          color: Theme.of(context).colorScheme.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: Theme.of(context).brightness == Brightness.dark
                ? color.withValues(alpha: 0.15)
                : color.withValues(alpha: 0.3),
            width: Theme.of(context).brightness == Brightness.dark ? 1.0 : 0.5,
          ),
          boxShadow: [
            BoxShadow(
              color: Theme.of(context).brightness == Brightness.dark
                  ? color.withValues(alpha: 0.06)
                  : Colors.black.withValues(alpha: 0.04),
              blurRadius: 12,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(12),
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [
                    color.withValues(alpha: 0.15),
                    color.withValues(alpha: 0.05),
                  ],
                ),
                border: Border.all(color: color.withValues(alpha: 0.1)),
              ),
              child: Icon(icon, size: 22, color: color),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    value,
                    style: PharmTextStyles.h3.copyWith(
                      color: Theme.of(context).textTheme.displaySmall?.color,
                      fontSize: 18,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    label,
                    style: PharmTextStyles.caption.copyWith(
                      color: Theme.of(context).textTheme.labelSmall?.color,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ═══════════════════════════════════════════════════════════
// 4.  QUICK ACTIONS — 3 cards with large rounded-square icons
// ═══════════════════════════════════════════════════════════
class _QuickActions extends ConsumerWidget {
  final HomeHubData data;
  const _QuickActions({required this.data});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final status = data.vrStatusHeader;
    final vrState = ref.watch(vrConnectionProvider);

    final l10n = AppLocalizations.of(context)!;

    return Row(
      children: [
        _ActionTile(
          icon: Icons.play_circle_filled,
          label: l10n.continueTraining,
          color: PharmColors.success,
          onTap: () => context.push(status.recommendedNextRoute),
        ),
        const SizedBox(width: 12),
        _ActionTile(
          icon: Icons.vrpano,
          label: l10n.connectVr,
          color: PharmColors.primary,
          isHero: !vrState.isPaired,
          onTap: () => context.push('/vr/connect'),
        ),
        const SizedBox(width: 12),
        _ActionTile(
          icon: Icons.auto_awesome,
          label: l10n.askAi,
          color: Theme.of(context).primaryColor,
          onTap: () => context.go('/ai-assistant'),
        ),
      ],
    );
  }
}

class _ActionTile extends StatefulWidget {
  final IconData icon;
  final String label;
  final Color color;
  final bool isHero;
  final VoidCallback onTap;
  const _ActionTile({
    required this.icon,
    required this.label,
    required this.color,
    required this.onTap,
    this.isHero = false,
  });

  @override
  State<_ActionTile> createState() => _ActionTileState();
}

class _ActionTileState extends State<_ActionTile>
    with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    );
    if (widget.isHero) {
      _pulseController.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: widget.onTap,
          borderRadius: BorderRadius.circular(18),
          child: AnimatedBuilder(
            animation: _pulseController,
            builder: (context, child) {
              return Container(
                padding: const EdgeInsets.symmetric(vertical: 22),
                decoration: BoxDecoration(
                  color: widget.isHero
                      ? PharmColors.primary.withValues(
                          alpha: 0.08 + (0.04 * _pulseController.value),
                        )
                      : Theme.of(context).colorScheme.surface,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(
                    color: widget.isHero
                        ? PharmColors.primary.withValues(
                            alpha: 0.3 + (0.2 * _pulseController.value),
                          )
                        : (Theme.of(context).brightness == Brightness.dark
                              ? PharmColors.cardBorder.withValues(alpha: 0.5)
                              : PharmColors.dividerLight),
                    width: widget.isHero ? 1.5 : 1,
                  ),
                  boxShadow: widget.isHero
                      ? [
                          BoxShadow(
                            color: Theme.of(context).primaryColor.withValues(
                              alpha: 0.2 * _pulseController.value,
                            ),
                            blurRadius: 16 + (8 * _pulseController.value),
                            spreadRadius: 1 + (2 * _pulseController.value),
                          ),
                        ]
                      : [
                          if (Theme.of(context).brightness == Brightness.light)
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.04),
                              blurRadius: 12,
                              offset: const Offset(0, 4),
                            ),
                        ],
                ),
                child: Column(
                  children: [
                    Container(
                      width: 52,
                      height: 52,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(14),
                        color: widget.color.withValues(alpha: 0.12),
                      ),
                      child: Icon(widget.icon, color: widget.color, size: 26),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      widget.label,
                      textAlign: TextAlign.center,
                      style: PharmTextStyles.label.copyWith(
                        color: widget.isHero
                            ? PharmColors.primary
                            : Theme.of(context).textTheme.bodySmall?.color,
                        fontWeight: FontWeight.w700,
                        height: 1.3,
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}

// ═══════════════════════════════════════════════════════════
// 5.  LATEST NEWS  +  6. AI SUGGESTION
// ═══════════════════════════════════════════════════════════
class _NewsCard extends StatelessWidget {
  final NewsArticle news;
  const _NewsCard({required this.news});

  @override
  Widget build(BuildContext context) {
    return _InfoRow(
      onTap: () => context.push('/news/detail/${news.slug}'),
      icon: Icons.newspaper,
      iconColor: PharmColors.info,
      overline: AppLocalizations.of(context)!.latestNews,
      text: news.title,
    );
  }
}

class _AiCard extends StatelessWidget {
  final List<dynamic> actions;
  const _AiCard({required this.actions});

  @override
  Widget build(BuildContext context) {
    final firstAction = actions.isNotEmpty
        ? actions.first as Map<String, dynamic>
        : null;

    return _InfoRow(
      onTap: () => context.go('/ai-assistant'),
      icon: Icons.auto_awesome,
      iconColor: Theme.of(context).primaryColor,
      overline: AppLocalizations.of(context)!.pharmAiSuggests,
      text: firstAction != null
          ? firstAction['label'] ?? 'Ask AI about CPOB/GMP best practices'
          : 'Ask AI about CPOB/GMP best practices',
      tinted: true,
    );
  }
}

class _FeaturedLearning extends StatelessWidget {
  final Map<String, dynamic> module;
  const _FeaturedLearning({required this.module});

  @override
  Widget build(BuildContext context) {
    final firstMod = module['modul'] as Map<String, dynamic>?;

    return _InfoRow(
      onTap: () => firstMod != null
          ? context.push(
              '/education/detail/${firstMod['slug'] ?? firstMod['id']}',
            )
          : null,
      icon: Icons.school_outlined,
      iconColor: PharmColors.success,
      overline: AppLocalizations.of(context)!.featuredLearning,
      text: firstMod != null
          ? (firstMod['title'] ?? 'Explore more modules')
          : 'Explore more modules',
    );
  }
}

class _InfoRow extends StatelessWidget {
  final VoidCallback onTap;
  final IconData icon;
  final Color iconColor;
  final String overline;
  final String text;
  final bool tinted;
  const _InfoRow({
    required this.onTap,
    required this.icon,
    required this.iconColor,
    required this.overline,
    required this.text,
    this.tinted = false,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: tinted
                ? PharmColors.primary.withValues(alpha: 0.05)
                : Theme.of(context).colorScheme.surface,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(
              color: tinted
                  ? PharmColors.primary.withValues(alpha: 0.1)
                  : (Theme.of(context).brightness == Brightness.dark
                        ? PharmColors.cardBorder
                        : PharmColors.dividerLight),
            ),
          ),
          child: Row(
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12),
                  color: iconColor.withValues(alpha: 0.1),
                ),
                child: Icon(icon, color: iconColor, size: 22),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      overline,
                      style: PharmTextStyles.overline.copyWith(
                        color: tinted
                            ? iconColor
                            : Theme.of(context).textTheme.labelSmall?.color,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      text,
                      style: PharmTextStyles.bodySmall.copyWith(
                        color: Theme.of(context).textTheme.displaySmall?.color,
                        height: 1.4,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Icon(
                Icons.arrow_forward_ios,
                size: 12,
                color: tinted
                    ? iconColor
                    : Theme.of(context).textTheme.labelSmall?.color,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ═══════════════════════════════════════════════════════════
// 7. CONTINUE LEARNING LIST
// ═══════════════════════════════════════════════════════════
