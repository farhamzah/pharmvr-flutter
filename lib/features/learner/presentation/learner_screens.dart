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
        title: Text(_t(context, 'Home', 'Beranda')),
        actions: [
          IconButton(
            tooltip: _t(context, 'Ask VIRA', 'Tanya VIRA'),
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
            padding: _pagePadding(context),
            children: [
              Text(
                '${_t(context, 'Welcome', 'Selamat datang')}, ${data.userGreeting['full_name'] ?? _t(context, 'learner', 'peserta')}',
                style: Theme.of(context).textTheme.headlineMedium,
              ),
              const SizedBox(height: 4),
              Text(
                _t(
                  context,
                  'Your next step in pharmaceutical production training',
                  'Langkah berikutnya dalam pelatihan produksi farmasi',
                ),
              ),
              const SizedBox(height: 24),
              journey.when(
                loading: () => const _LearnerLoading(compact: true),
                error: (_, __) => _InfoCard(
                  title: _t(
                    context,
                    'Learning position unavailable',
                    'Posisi belajar belum tersedia',
                  ),
                  body: _t(
                    context,
                    'Connect to check your authorized next activity.',
                    'Hubungkan perangkat untuk memeriksa aktivitas berikutnya dari server.',
                  ),
                  action: _t(context, 'Retry', 'Coba lagi'),
                  onTap: () => ref.invalidate(productionJourneyProvider),
                ),
                data: (scenes) {
                  final active = _activeScene(scenes);
                  return _InfoCard(
                    title: active == null
                        ? _t(
                            context,
                            'All scene post-tests passed',
                            'Semua posttest scene lulus',
                          )
                        : active.title,
                    eyebrow: _t(
                      context,
                      'CONTINUE LEARNING',
                      'LANJUTKAN BELAJAR',
                    ),
                    body: active == null
                        ? _t(
                            context,
                            'Review the training report for recorded module completion. Mastery is not yet established.',
                            'Tinjau laporan pelatihan untuk penyelesaian modul. Penguasaan belum ditetapkan.',
                          )
                        : '${_sceneStatus(context, active)} · ${_assessmentStatus(context, active)}\n${_vrStatus(context, active)} · ${_activity(context, active)}',
                    action: active == null
                        ? _t(context, 'View progress', 'Lihat progres')
                        : _activity(context, active),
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
                title: _t(context, 'VR session', 'Sesi VR'),
                body: data.vrStatusHeader.activeSession != null
                    ? _t(
                        context,
                        'A session is in progress.',
                        'Sesi sedang berlangsung.',
                      )
                    : data.vrStatusHeader.readyToEnter
                    ? _t(
                        context,
                        'Device connected. Check launch readiness for your scene.',
                        'Perangkat terhubung. Periksa kesiapan scene Anda.',
                      )
                    : _t(
                        context,
                        'Connect a supported headset and check scene readiness.',
                        'Hubungkan headset yang didukung dan periksa kesiapan scene.',
                      ),
                action: _t(context, 'Open VR', 'Buka VR'),
                onTap: () => context.go('/vr'),
              ),
              const SizedBox(height: 16),
              _InfoCard(
                title: _t(context, 'Important notice', 'Pemberitahuan penting'),
                body: _t(
                  context,
                  'Assessment results and scene access come from your training record. Sync before starting a new activity.',
                  'Hasil asesmen dan akses scene berasal dari catatan pelatihan Anda. Sinkronkan sebelum memulai aktivitas baru.',
                ),
                action: _t(
                  context,
                  'See learning journey',
                  'Lihat perjalanan belajar',
                ),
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
      appBar: AppBar(title: Text(_t(context, 'Learn', 'Belajar'))),
      body: RefreshIndicator(
        onRefresh: () async {
          ref.invalidate(productionJourneyProvider);
          await ref.read(edukasiProvider.notifier).refresh();
        },
        child: ListView(
          padding: _pagePadding(context),
          children: [
            Text(
              _t(context, 'Production Path', 'Alur Produksi'),
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 4),
            Text(
              _t(
                context,
                'Follow the 13 scenes in order. Access is checked by the training service.',
                'Ikuti 13 scene secara berurutan. Akses diperiksa oleh server pelatihan.',
              ),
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
              _t(context, 'Learning materials', 'Materi belajar'),
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 12),
            materials.when(
              loading: () => const _LearnerLoading(compact: true),
              error: (_, __) => _InfoCard(
                title: _t(
                  context,
                  'Materials unavailable',
                  'Materi belum tersedia',
                ),
                body: _t(
                  context,
                  'Check your connection and try again.',
                  'Periksa koneksi lalu coba lagi.',
                ),
                action: _t(context, 'Retry', 'Coba lagi'),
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
                  return _InfoCard(
                    title: _t(context, 'No materials yet', 'Belum ada materi'),
                    body: _t(
                      context,
                      'Your course materials will appear here.',
                      'Materi kursus akan muncul di sini.',
                    ),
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
                              ? _t(context, 'Locked', 'Terkunci')
                              : '${item.type} · ${_t(context, 'Available', 'Tersedia')}',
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
        padding: _pagePadding(context),
        children: [
          Text(
            _t(context, 'Training in VR', 'Pelatihan VR'),
            style: Theme.of(context).textTheme.headlineMedium,
          ),
          const SizedBox(height: 8),
          Text(
            _t(
              context,
              'Use a supported headset. The launch screen checks backend readiness before opening WebXR.',
              'Gunakan headset yang didukung. Kesiapan dari server diperiksa sebelum membuka WebXR.',
            ),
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
              title:
                  connection.headsetName ??
                  _t(context, 'Supported headset', 'Headset yang didukung'),
              eyebrow: _t(context, 'DEVICE', 'PERANGKAT'),
              body: connection.isPaired
                  ? '${_t(context, 'Paired', 'Terhubung')} · ${connection.status.name}'
                  : _t(
                      context,
                      'No headset paired',
                      'Belum ada headset terhubung',
                    ),
              action: _t(context, 'Connect device', 'Hubungkan perangkat'),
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
                  active.unlocked == true &&
                  (active.nextAction == 'launch_vr' ||
                      active.nextAction == 'continue_vr');
              final needsPosttest =
                  active != null &&
                  active.unlocked == true &&
                  (active.nextAction == 'take_posttest' ||
                      active.nextAction == 'retake_posttest');
              return _InfoCard(
                title:
                    active?.title ??
                    _t(
                      context,
                      'All scene post-tests passed',
                      'Semua posttest scene lulus',
                    ),
                eyebrow: _t(context, 'SCENE READINESS', 'KESIAPAN SCENE'),
                body: active == null
                    ? _t(
                        context,
                        'All scene post-tests are passed.',
                        'Semua posttest scene telah lulus.',
                      )
                    : '${_assessmentStatus(context, active)}. ${needsPosttest
                          ? _t(context, 'Continue to the post-test.', 'Lanjutkan ke posttest.')
                          : canCheck
                          ? _t(context, 'Open readiness for the current scene.', 'Buka kesiapan untuk scene saat ini.')
                          : _t(context, 'Complete the required learning activity first.', 'Selesaikan aktivitas belajar yang diperlukan terlebih dahulu.')}',
                action: needsPosttest
                    ? _t(context, 'Continue post-test', 'Lanjutkan posttest')
                    : canCheck
                    ? _t(context, 'Check readiness', 'Periksa kesiapan')
                    : _t(
                        context,
                        'Open learning journey',
                        'Buka perjalanan belajar',
                      ),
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
            title: _t(context, 'After your session', 'Setelah sesi'),
            body: _t(
              context,
              'Return here to sync session status, then continue the post-test when it becomes available.',
              'Kembali ke sini untuk menyinkronkan status sesi, lalu lanjutkan posttest saat tersedia.',
            ),
            action: _t(context, 'View progress', 'Lihat progres'),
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
      appBar: AppBar(title: Text(_t(context, 'Progress', 'Progres'))),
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
            padding: _pagePadding(context),
            children: [
              Text(
                _t(context, 'Your training record', 'Catatan pelatihan Anda'),
                style: Theme.of(context).textTheme.headlineMedium,
              ),
              const SizedBox(height: 20),
              _InfoCard(
                title: _t(
                  context,
                  'Learning completion',
                  'Penyelesaian belajar',
                ),
                body: data.totalScenes > 0
                    ? _t(
                        context,
                        '${data.completedScenes} of ${data.totalScenes} recorded scenes completed',
                        '${data.completedScenes} dari ${data.totalScenes} scene tercatat selesai',
                      )
                    : _t(
                        context,
                        'No scene completion summary is available yet.',
                        'Ringkasan penyelesaian scene belum tersedia.',
                      ),
              ),
              const SizedBox(height: 12),
              _InfoCard(
                title: _t(context, 'Mastery', 'Penguasaan'),
                body: _t(
                  context,
                  'Mastery not yet established. Scene completion and assessment results are shown separately.',
                  'Penguasaan belum ditetapkan. Penyelesaian scene dan hasil asesmen ditampilkan terpisah.',
                ),
              ),
              const SizedBox(height: 12),
              _InfoCard(
                title: _t(context, 'Assessment performance', 'Hasil asesmen'),
                body: data.averageScorePercent == null
                    ? _t(
                        context,
                        'No score reported yet',
                        'Belum ada skor dari server',
                      )
                    : _t(
                        context,
                        'Reported average score: ${data.averageScorePercent!.round()}%',
                        'Rata-rata skor tercatat: ${data.averageScorePercent!.round()}%',
                      ),
              ),
              const SizedBox(height: 12),
              _InfoCard(
                title: _t(context, 'VR activity', 'Aktivitas VR'),
                body: _t(
                  context,
                  '${data.totalHotspotsVisited} hotspots visited · ${data.totalReflectionsCompleted} reflections recorded',
                  '${data.totalHotspotsVisited} hotspot dikunjungi · ${data.totalReflectionsCompleted} refleksi tercatat',
                ),
              ),
              const SizedBox(height: 12),
              _InfoCard(
                title: _t(context, 'Remediation', 'Perbaikan belajar'),
                body: remediation == null
                    ? _t(
                        context,
                        'Check your learning journey for actions that need attention.',
                        'Periksa perjalanan belajar untuk tindakan berikutnya.',
                      )
                    : _t(
                        context,
                        '${remediation.title}: the backend recommends a post-test retake.',
                        '${remediation.title}: server menyarankan pengulangan posttest.',
                      ),
                action: remediation == null
                    ? _t(
                        context,
                        'Open learning journey',
                        'Buka perjalanan belajar',
                      )
                    : _t(context, 'Retake post-test', 'Ulangi posttest'),
                onTap: () =>
                    context.push(remediation?.activityRoute ?? '/education'),
              ),
              const SizedBox(height: 12),
              _InfoCard(
                title: _t(context, 'Detailed report', 'Laporan rinci'),
                body: _t(
                  context,
                  'See your recorded scene results and certificate eligibility.',
                  'Lihat hasil scene tercatat dan kelayakan sertifikat.',
                ),
                action: _t(context, 'View report', 'Lihat laporan'),
                onTap: () => context.push('/vr/production-path-report'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

String _t(BuildContext context, String english, String indonesian) =>
    Localizations.localeOf(context).languageCode == 'id' ? indonesian : english;

EdgeInsets _pagePadding(BuildContext context) {
  final width = MediaQuery.sizeOf(context).width;
  final gutter = LearnerTheme.gutterFor(width);
  final centered = (width - LearnerTheme.maxContentWidth) / 2;
  final horizontal = centered > gutter ? centered : gutter;
  return EdgeInsets.symmetric(horizontal: horizontal, vertical: gutter);
}

String _sceneStatus(BuildContext context, LearnerScene scene) =>
    _t(context, scene.statusLabel, switch (scene.status) {
      LearnerSceneStatus.unknown => 'Status belum diketahui',
      LearnerSceneStatus.locked => 'Terkunci',
      LearnerSceneStatus.available => 'Tersedia',
      LearnerSceneStatus.notStarted => 'Belum dimulai · Tersedia',
      LearnerSceneStatus.inProgress =>
        scene.posttestPassed == true ? 'Posttest lulus' : 'Sedang berlangsung',
      LearnerSceneStatus.completed => 'Modul selesai',
    });

String _assessmentStatus(BuildContext context, LearnerScene scene) => _t(
  context,
  scene.assessmentLabel,
  scene.posttestPassed == true
      ? 'Posttest lulus'
      : scene.vrStatus == 'completed'
      ? (scene.posttestPassed == null
            ? 'Status posttest belum diketahui'
            : 'Posttest belum lulus')
      : scene.pretestCompleted == true
      ? 'Pretest selesai'
      : scene.pretestCompleted == false
      ? 'Pretest belum selesai'
      : 'Status pretest belum diketahui',
);

String _vrStatus(BuildContext context, LearnerScene scene) => _t(
  context,
  scene.vrLabel,
  switch (scene.vrStatus) {
    'completed' => 'Penyelesaian VR terverifikasi',
    'in_progress' => 'VR sedang berlangsung',
    'not_started' || 'available' || 'locked' || 'failed' => 'VR belum selesai',
    _ => 'Status VR belum diketahui',
  },
);

String _activity(BuildContext context, LearnerScene scene) => _t(
  context,
  scene.activityLabel,
  scene.unlocked == null
      ? 'Periksa status belajar'
      : scene.unlocked == false
      ? 'Scene terkunci sesuai persyaratan pelatihan'
      : scene.posttestPassed == true
      ? 'Posttest lulus'
      : switch (scene.nextAction) {
          'take_pretest' => 'Mulai pretest',
          'launch_vr' => 'Periksa kesiapan VR',
          'continue_vr' => 'Lanjutkan sesi VR',
          'take_posttest' => 'Lanjutkan posttest',
          'retake_posttest' => 'Ulangi posttest',
          _ => 'Periksa status belajar',
        },
);

LearnerScene? _activeScene(List<LearnerScene> scenes) {
  for (final scene in scenes) {
    if (scene.posttestPassed != true) return scene;
  }
  return null;
}

LearnerScene? _retakeScene(List<LearnerScene> scenes) {
  for (final scene in scenes) {
    if (scene.unlocked == true && scene.nextAction == 'retake_posttest') {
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
      title: _t(context, 'Module completion', 'Penyelesaian modul'),
      body: completed is int && total is int && total > 0
          ? _t(
              context,
              '$completed of $total learning modules completed',
              '$completed dari $total modul belajar selesai',
            )
          : _t(
              context,
              'No module completion summary is available yet.',
              'Ringkasan penyelesaian modul belum tersedia.',
            ),
      action: _t(context, 'View progress', 'Lihat progres'),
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
    eyebrow:
        '${_t(context, 'SCENE', 'SCENE')} $number · ${_sceneStatus(context, scene).toUpperCase()}',
    title: scene.title,
    body: scene.unlocked == true
        ? '${_vrStatus(context, scene)} · ${_assessmentStatus(context, scene)}'
        : _t(
            context,
            scene.unlocked == null
                ? 'Readiness is unavailable. Refresh to check this scene.'
                : 'This scene is locked by training requirements.',
            scene.unlocked == null
                ? 'Kesiapan belum tersedia. Muat ulang status scene ini.'
                : 'Scene terkunci sesuai persyaratan pelatihan.',
          ),
    action: scene.activityRoute == null ? null : _activity(context, scene),
    onTap: scene.activityRoute == null
        ? null
        : () => context.push(scene.activityRoute!),
    secondary: scene.pretestCompleted == true
        ? TextButton(
            onPressed: () => context.push('/assessment/intro/${scene.slug}/pre'),
            child: Text(_t(context, 'Completed pretest', 'Pretest selesai')),
          )
        : null,
  );
}

class _InfoCard extends StatelessWidget {
  const _InfoCard({
    required this.title,
    required this.body,
    this.eyebrow,
    this.action,
    this.onTap,
    this.secondary,
  });
  final Widget? secondary;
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
              color: Theme.of(context).colorScheme.primary,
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
          OutlinedButton(onPressed: onTap, child: Text(action!)),
        ],
        if (secondary != null) secondary!,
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
      color: Theme.of(context).dividerColor,
      borderRadius: BorderRadius.circular(8),
    ),
  );
}
