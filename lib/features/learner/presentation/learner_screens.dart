import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/learner_theme.dart';
import '../../../core/widgets/states/pharm_error_state.dart';
import '../../dashboard/domain/models/home_hub.dart';
import '../../dashboard/presentation/providers/dashboard_provider.dart';
import '../../education/presentation/providers/education_provider.dart';
import '../../production_path_report/presentation/providers/production_path_report_provider.dart';
import '../../vr_experience/presentation/providers/vr_connection_provider.dart';
import '../application/production_journey_provider.dart';

class LearnerHomeScreen extends ConsumerWidget {
  const LearnerHomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final home = ref.watch(dashboardProvider);
    final journey = ref.watch(productionJourneyProvider);
    return Scaffold(
      appBar: AppBar(
        title: const Text('Home'),
        actions: [
          IconButton(
            tooltip: 'Ask VIRA',
            onPressed: () => context.push('/ai-assistant'),
            icon: const Icon(Icons.auto_awesome_outlined),
          ),
        ],
      ),
      body: home.when(
        loading: () => const _LearnerLoading(),
        error: (error, __) => PharmErrorState.fromFailure(
          error,
          onRetry: () => ref.invalidate(dashboardProvider),
          onSignIn: () => context.go('/auth/login'),
        ),
        data: (data) => RefreshIndicator(
          onRefresh: () async {
            ref.invalidate(productionJourneyProvider);
            await ref.read(dashboardProvider.notifier).refresh();
          },
          child: ListView(
            padding: const EdgeInsets.all(LearnerTheme.pagePadding),
            children: [
              Text(
                'Welcome, ${data.userGreeting['full_name'] ?? 'learner'}',
                style: Theme.of(context).textTheme.headlineMedium,
              ),
              const SizedBox(height: 4),
              const Text(
                'Your next step in pharmaceutical production training',
              ),
              const SizedBox(height: 24),
              journey.when(
                loading: () => const _LearnerLoading(compact: true),
                error: (_, __) => _InfoCard(
                  title: 'Learning position unavailable',
                  body: 'Connect to check your authorized next activity.',
                  action: 'Retry',
                  onTap: () => ref.invalidate(productionJourneyProvider),
                ),
                data: (scenes) {
                  final active = _activeScene(scenes);
                  return _InfoCard(
                    title: active == null
                        ? 'All scene post-tests passed'
                        : active.title,
                    eyebrow: 'CONTINUE LEARNING',
                    body: active == null
                        ? 'Review the training report for recorded module completion. Mastery is not yet established.'
                        : '${active.statusLabel} · ${active.assessmentLabel}\n${active.vrLabel} · ${active.activityLabel}',
                    action: active == null
                        ? 'View progress'
                        : active.activityLabel,
                    onTap: () => context.push(
                      active?.activityRoute ??
                          (active == null ? '/progress' : '/education'),
                    ),
                  );
                },
              ),
              const SizedBox(height: 16),
              _HomeSummary(data: data),
              const SizedBox(height: 16),
              _InfoCard(
                title: 'VR session',
                body: data.vrStatusHeader.activeSession != null
                    ? 'A session is in progress.'
                    : data.vrStatusHeader.readyToEnter
                    ? 'Device connected. Check launch readiness for your scene.'
                    : 'Connect a supported headset and check scene readiness.',
                action: 'Open VR',
                onTap: () => context.go('/vr'),
              ),
              const SizedBox(height: 16),
              _InfoCard(
                title: 'Important notice',
                body:
                    'Assessment results and scene access come from your training record. Sync before starting a new activity.',
                action: 'See learning journey',
                onTap: () => context.go('/education'),
              ),
              const SizedBox(height: 100),
            ],
          ),
        ),
      ),
    );
  }
}

class LearnerLearnScreen extends ConsumerWidget {
  const LearnerLearnScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final journey = ref.watch(productionJourneyProvider);
    final materials = ref.watch(edukasiProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Learn')),
      body: RefreshIndicator(
        onRefresh: () async {
          ref.invalidate(productionJourneyProvider);
          await ref.read(edukasiProvider.notifier).refresh();
        },
        child: ListView(
          padding: const EdgeInsets.all(LearnerTheme.pagePadding),
          children: [
            Text(
              'Production Path',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 4),
            const Text(
              'Follow the 13 scenes in order. Access is checked by the training service.',
            ),
            const SizedBox(height: 20),
            journey.when(
              loading: () => const _LearnerLoading(compact: true),
              error: (error, __) => PharmErrorState.fromFailure(
                error,
                onRetry: () => ref.invalidate(productionJourneyProvider),
                onSignIn: () => context.go('/auth/login'),
              ),
              data: (scenes) => Column(
                children: [
                  for (var i = 0; i < scenes.length; i++) ...[
                    _SceneCard(number: i + 1, scene: scenes[i]),
                    const SizedBox(height: 10),
                  ],
                ],
              ),
            ),
            const SizedBox(height: 22),
            Text(
              'Learning materials',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 12),
            materials.when(
              loading: () => const _LearnerLoading(compact: true),
              error: (_, __) => _InfoCard(
                title: 'Materials unavailable',
                body: 'Check your connection and try again.',
                action: 'Retry',
                onTap: () => ref.invalidate(edukasiProvider),
              ),
              data: (items) {
                final visible = items
                    .where(
                      (item) =>
                          !'${item.status} ${item.title} ${item.description} ${item.shortSummary ?? ''}'
                              .contains('CONTENT_VALIDATION_REQUIRED'),
                    )
                    .toList();
                if (visible.isEmpty) {
                  return const _InfoCard(
                    title: 'No materials yet',
                    body: 'Your course materials will appear here.',
                  );
                }
                return Column(
                  children: [
                    for (final item in visible)
                      ListTile(
                        leading: Icon(
                          item.type == 'video'
                              ? Icons.play_circle_outline
                              : Icons.menu_book_outlined,
                        ),
                        title: Text(item.title),
                        subtitle: Text(
                          item.status.toLowerCase() == 'locked'
                              ? 'Locked'
                              : '${item.type} · Available',
                        ),
                        trailing: item.status.toLowerCase() == 'locked'
                            ? const Icon(Icons.lock_outline)
                            : const Icon(Icons.chevron_right),
                        onTap: item.status.toLowerCase() == 'locked'
                            ? null
                            : () => context.push(
                                '/education/detail/${item.slug}',
                              ),
                      ),
                  ],
                );
              },
            ),
            const SizedBox(height: 100),
          ],
        ),
      ),
    );
  }
}

class LearnerVrScreen extends ConsumerWidget {
  const LearnerVrScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final journey = ref.watch(productionJourneyProvider);
    final connection = ref.watch(vrConnectionProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('VR')),
      body: ListView(
        padding: const EdgeInsets.all(LearnerTheme.pagePadding),
        children: [
          Text(
            'Training in VR',
            style: Theme.of(context).textTheme.headlineMedium,
          ),
          const SizedBox(height: 8),
          const Text(
            'Use a supported headset. The launch screen checks backend readiness before opening WebXR.',
          ),
          const SizedBox(height: 22),
          if (connection.error != null)
            PharmErrorState.vrUnavailable(
              onRetry: () => ref
                  .read(vrConnectionProvider.notifier)
                  .syncConnectionStatus(),
            )
          else
            _InfoCard(
              title: connection.headsetName ?? 'Supported headset',
              eyebrow: 'DEVICE',
              body: connection.isPaired
                  ? 'Paired · ${connection.status.name}'
                  : 'No headset paired',
              action: 'Connect device',
              onTap: () => context.push('/vr/connect'),
            ),
          const SizedBox(height: 14),
          journey.when(
            loading: () => const _LearnerLoading(compact: true),
            error: (error, __) => PharmErrorState.fromFailure(
              error,
              onRetry: () => ref.invalidate(productionJourneyProvider),
              onSignIn: () => context.go('/auth/login'),
            ),
            data: (scenes) {
              final active = _activeScene(scenes);
              final canCheck =
                  active != null &&
                  active.unlocked &&
                  (active.nextAction == 'launch_vr' ||
                      active.nextAction == 'continue_vr');
              final needsPosttest =
                  active != null &&
                  active.unlocked &&
                  (active.nextAction == 'take_posttest' ||
                      active.nextAction == 'retake_posttest');
              return _InfoCard(
                title: active?.title ?? 'All scene post-tests passed',
                eyebrow: 'SCENE READINESS',
                body: active == null
                    ? 'All scene post-tests are passed.'
                    : '${active.assessmentLabel}. ${needsPosttest
                          ? 'Continue to the post-test.'
                          : canCheck
                          ? 'Open readiness for the current scene.'
                          : 'Complete the required learning activity first.'}',
                action: needsPosttest
                    ? 'Continue post-test'
                    : canCheck
                    ? 'Check readiness'
                    : 'Open learning journey',
                onTap: () => context.push(
                  needsPosttest
                      ? active.activityRoute!
                      : canCheck
                      ? '/vr/launch?scene=${active.slug}'
                      : '/education',
                ),
              );
            },
          ),
          const SizedBox(height: 14),
          _InfoCard(
            title: 'After your session',
            body:
                'Return here to sync session status, then continue the post-test when it becomes available.',
            action: 'View progress',
            onTap: () => context.go('/progress'),
          ),
        ],
      ),
    );
  }
}

class LearnerProgressScreen extends ConsumerWidget {
  const LearnerProgressScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final report = ref.watch(productionPathReportProvider);
    final journey = ref.watch(productionJourneyProvider);
    final remediation = _retakeScene(journey.asData?.value ?? const []);
    return Scaffold(
      appBar: AppBar(title: const Text('Progress')),
      body: report.when(
        loading: () => const _LearnerLoading(),
        error: (error, __) => PharmErrorState.fromFailure(
          error,
          onRetry: () => ref.invalidate(productionPathReportProvider),
          onSignIn: () => context.go('/auth/login'),
        ),
        data: (data) => RefreshIndicator(
          onRefresh: () async {
            ref.invalidate(productionJourneyProvider);
            await ref.read(productionPathReportProvider.notifier).refresh();
          },
          child: ListView(
            padding: const EdgeInsets.all(LearnerTheme.pagePadding),
            children: [
              Text(
                'Your training record',
                style: Theme.of(context).textTheme.headlineMedium,
              ),
              const SizedBox(height: 20),
              _InfoCard(
                title: 'Learning completion',
                body: data.totalScenes > 0
                    ? '${data.completedScenes} of ${data.totalScenes} recorded scenes completed'
                    : 'No scene completion summary is available yet.',
              ),
              const SizedBox(height: 12),
              const _InfoCard(
                title: 'Mastery',
                body:
                    'Mastery not yet established. Scene completion and assessment results are shown separately.',
              ),
              const SizedBox(height: 12),
              _InfoCard(
                title: 'Assessment performance',
                body: data.averageScorePercent == null
                    ? 'No score reported yet'
                    : 'Reported average score: ${data.averageScorePercent!.round()}%',
              ),
              const SizedBox(height: 12),
              _InfoCard(
                title: 'VR activity',
                body:
                    '${data.totalHotspotsVisited} hotspots visited · ${data.totalReflectionsCompleted} reflections recorded',
              ),
              const SizedBox(height: 12),
              _InfoCard(
                title: 'Remediation',
                body: remediation == null
                    ? 'Check your learning journey for actions that need attention.'
                    : '${remediation.title}: the backend recommends a post-test retake.',
                action: remediation == null
                    ? 'Open learning journey'
                    : 'Retake post-test',
                onTap: () =>
                    context.push(remediation?.activityRoute ?? '/education'),
              ),
              const SizedBox(height: 12),
              _InfoCard(
                title: 'Detailed report',
                body:
                    'See your recorded scene results and certificate eligibility.',
                action: 'View report',
                onTap: () => context.push('/vr/production-path-report'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

LearnerScene? _activeScene(List<LearnerScene> scenes) {
  for (final scene in scenes) {
    if (!scene.posttestPassed) return scene;
  }
  return null;
}

LearnerScene? _retakeScene(List<LearnerScene> scenes) {
  for (final scene in scenes) {
    if (scene.unlocked && scene.nextAction == 'retake_posttest') {
      return scene;
    }
  }
  return null;
}

class _HomeSummary extends StatelessWidget {
  const _HomeSummary({required this.data});
  final HomeHubData data;

  @override
  Widget build(BuildContext context) {
    final completed = data.progressSummary['completed_modules'];
    final total = data.progressSummary['total_modules'];
    return _InfoCard(
      title: 'Module completion',
      body: completed is int && total is int && total > 0
          ? '$completed of $total learning modules completed'
          : 'No module completion summary is available yet.',
      action: 'View progress',
      onTap: () => context.go('/progress'),
    );
  }
}

class _SceneCard extends StatelessWidget {
  const _SceneCard({required this.number, required this.scene});
  final int number;
  final LearnerScene scene;

  @override
  Widget build(BuildContext context) => _InfoCard(
    eyebrow: 'SCENE $number · ${scene.statusLabel.toUpperCase()}',
    title: scene.title,
    body: scene.unlocked
        ? '${scene.vrLabel} · ${scene.assessmentLabel}'
        : 'Complete earlier scenes to unlock.',
    action: scene.activityRoute == null ? null : scene.activityLabel,
    onTap: scene.activityRoute == null
        ? null
        : () => context.push(scene.activityRoute!),
  );
}

class _InfoCard extends StatelessWidget {
  const _InfoCard({
    required this.title,
    required this.body,
    this.eyebrow,
    this.action,
    this.onTap,
  });
  final String title;
  final String body;
  final String? eyebrow;
  final String? action;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: const EdgeInsets.all(18),
    decoration: LearnerTheme.card(context),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (eyebrow != null) ...[
          Text(
            eyebrow!,
            style: Theme.of(context).textTheme.labelSmall?.copyWith(
              color: LearnerTheme.teal,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
        ],
        Text(title, style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 8),
        Text(body, style: Theme.of(context).textTheme.bodyMedium),
        if (action != null && onTap != null) ...[
          const SizedBox(height: 14),
          FilledButton.tonal(onPressed: onTap, child: Text(action!)),
        ],
      ],
    ),
  );
}

class _LearnerLoading extends StatelessWidget {
  const _LearnerLoading({this.compact = false});
  final bool compact;

  @override
  Widget build(BuildContext context) => Padding(
    padding: EdgeInsets.all(compact ? 8 : LearnerTheme.pagePadding),
    child: Semantics(
      key: const ValueKey('learner_loading_skeleton'),
      label: 'Loading learner content',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ExcludeSemantics(
            child: Container(
              height: compact ? 82 : 124,
              decoration: LearnerTheme.card(context),
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _SkeletonLine(width: compact ? 140 : 200),
                  const SizedBox(height: 14),
                  const _SkeletonLine(width: 240),
                  if (!compact) ...[
                    const SizedBox(height: 14),
                    const _SkeletonLine(width: 180),
                  ],
                ],
              ),
            ),
          ),
          if (!compact) ...[
            const SizedBox(height: 16),
            ExcludeSemantics(
              child: Container(
                height: 92,
                decoration: LearnerTheme.card(context),
                padding: const EdgeInsets.all(18),
                child: const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _SkeletonLine(width: 160),
                    SizedBox(height: 14),
                    _SkeletonLine(width: 220),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    ),
  );
}

class _SkeletonLine extends StatelessWidget {
  const _SkeletonLine({required this.width});
  final double width;

  @override
  Widget build(BuildContext context) => Container(
    width: width,
    height: 12,
    decoration: BoxDecoration(
      color: LearnerTheme.line,
      borderRadius: BorderRadius.circular(8),
    ),
  );
}
