part of 'learner_screens.dart';

/// Presentation only. All activity decisions are supplied by the existing providers.
class _AtlasHome extends ConsumerWidget {
  const _AtlasHome();
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final home = ref.watch(dashboardProvider);
    final journey = ref.watch(productionJourneyProvider);
    return _AtlasPage(
      title: _t(context, 'Home', 'Beranda'),
      builder: (context) => home.when(
        loading: () => const _AtlasLoading(),
        error: (error, _) => _AtlasFailure(
          onRetry: () {
            ref.invalidate(productionJourneyProvider);
            ref.invalidate(dashboardProvider);
          },
        ),
        data: (data) => RefreshIndicator(
          onRefresh: () async {
            ref.invalidate(productionJourneyProvider);
            await ref.read(dashboardProvider.notifier).refresh();
          },
          child: ListView(
            padding: _pagePadding(context),
            physics: const AlwaysScrollableScrollPhysics(),
            children: [
              _AtlasEyebrow(
                _t(
                  context,
                  'PHARMVR / LEARNING SPACE',
                  'PHARMVR / RUANG BELAJAR',
                ),
              ),
              const SizedBox(height: 8),
              Text(
                _t(
                  context,
                  'Explore pharmacy.\nLearn through VR.',
                  'Jelajahi dunia farmasi.\nBelajar lewat VR.',
                ),
                style: Theme.of(context).textTheme.headlineMedium,
              ),
              const SizedBox(height: 12),
              Text(
                '${_t(context, 'Welcome', 'Selamat datang')}, ${data.userGreeting['full_name'] ?? _t(context, 'learner', 'peserta')}',
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: 24),
              journey.when(
                loading: () => const _AtlasLoading(compact: true),
                error: (_, _) => _AtlasFailure(
                  onRetry: () => ref.invalidate(productionJourneyProvider),
                ),
                data: (scenes) => _AtlasLearningLens(scenes: scenes),
              ),
              const SizedBox(height: 16),
              const _AtlasStages(),
              const SizedBox(height: 28),
              _AtlasSectionTitle(
                _t(context, 'Your learning record', 'Catatan belajar Anda'),
                Icons.layers_outlined,
              ),
              const SizedBox(height: 12),
              journey.when(
                loading: () => const SizedBox.shrink(),
                error: (_, _) => Text(
                  _t(
                    context,
                    'Learning record unavailable.',
                    'Catatan belajar belum tersedia.',
                  ),
                ),
                data: (scenes) => _AtlasRecords(scene: _activeScene(scenes)),
              ),
              const SizedBox(height: 16),
              _HomeSummary(data: data),
              const SizedBox(height: 28),
              _AtlasSectionTitle(
                _t(context, 'Learning tools', 'Perangkat belajar'),
                Icons.tune,
              ),
              const SizedBox(height: 12),
              _AtlasTool(
                icon: Icons.view_in_ar_outlined,
                title: _t(context, 'VR readiness', 'Kesiapan VR'),
                subtitle: data.vrStatusHeader.activeSession != null
                    ? _t(
                        context,
                        'A session is in progress. Check its availability.',
                        'Sesi sedang berlangsung. Periksa ketersediaannya.',
                      )
                    : _t(
                        context,
                        'Device and scene access are checked by the server.',
                        'Perangkat dan akses scene diperiksa oleh server.',
                      ),
                onTap: () => context.go('/vr'),
              ),
              const SizedBox(height: 8),
              _AtlasTool(
                icon: Icons.auto_awesome_outlined,
                title: _t(context, 'Ask VIRA', 'Tanya VIRA'),
                subtitle: _t(
                  context,
                  'Help in your learning context',
                  'Bantuan sesuai konteks belajar',
                ),
                onTap: () => context.push('/ai-assistant'),
              ),
              const SizedBox(height: 24),
              Text(
                _t(
                  context,
                  'Assessment results and access follow your training record. Sync before a new activity.',
                  'Hasil asesmen dan akses mengikuti catatan pelatihan. Sinkronkan sebelum aktivitas baru.',
                ),
                style: Theme.of(context).textTheme.bodySmall,
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }
}

class _AtlasLearningLens extends StatelessWidget {
  const _AtlasLearningLens({required this.scenes});
  final List<LearnerScene> scenes;
  @override
  Widget build(BuildContext context) {
    final active = _activeScene(scenes);
    final allPassed = scenes.isNotEmpty && active == null;
    final number = active == null
        ? null
        : productionScenes.indexWhere((s) => s.slug == active.slug) + 1;
    final route = active?.activityRoute;
    return Container(
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [LearnerTheme.atlasNavy, LearnerTheme.pharmHeroDepth],
        ),
        borderRadius: BorderRadius.circular(LearnerTheme.radius),
        border: const Border(
          top: BorderSide(color: LearnerTheme.atlasCyan, width: 3),
        ),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            _t(
              context,
              route == null ? 'LEARNING POSITION' : 'CONTINUE LEARNING',
              route == null ? 'POSISI BELAJAR' : 'LANJUTKAN BELAJAR',
            ),
            style: const TextStyle(
              fontSize: 11,
              letterSpacing: 1.4,
              fontWeight: FontWeight.w700,
              color: LearnerTheme.atlasCyan,
            ),
          ),
          const SizedBox(height: 12),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Text(
                  active?.title ??
                      _t(
                        context,
                        allPassed
                            ? 'All scene post-tests passed'
                            : 'Learning position unavailable',
                        allPassed
                            ? 'Semua posttest scene lulus'
                            : 'Posisi belajar belum tersedia',
                      ),
                  style: Theme.of(
                    context,
                  ).textTheme.headlineMedium?.copyWith(color: Colors.white),
                ),
              ),
              if (number != null &&
                  number > 0 &&
                  MediaQuery.textScalerOf(context).scale(1) < 1.5)
                Padding(
                  padding: const EdgeInsets.only(left: 12),
                  child: ExcludeSemantics(
                    child: Text(
                      number.toString().padLeft(2, '0'),
                      style: const TextStyle(
                        fontFamily: 'AtlasSora',
                        fontSize: 32,
                        fontWeight: FontWeight.w300,
                        color: LearnerTheme.atlasCyan,
                      ),
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            active == null
                ? _t(
                    context,
                    allPassed
                        ? 'Review recorded module completion in Progress. Mastery is not yet established.'
                        : 'Refresh the journey to check your next authorized activity.',
                    allPassed
                        ? 'Tinjau penyelesaian modul di Progres. Penguasaan belum ditetapkan.'
                        : 'Muat ulang perjalanan untuk memeriksa aktivitas berikutnya dari server.',
                  )
                : '${_assessmentStatus(context, active)} · ${_vrStatus(context, active)}',
            style: const TextStyle(
              fontSize: 14,
              height: 1.55,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity,
            child: FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: LearnerTheme.atlasCyan,
                foregroundColor: LearnerTheme.atlasNavy,
                minimumSize: const Size(48, 48),
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 14,
                ),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(
                    LearnerTheme.controlRadius,
                  ),
                ),
              ),
              onPressed: () => context.push(
                route ?? (allPassed ? '/progress' : '/education'),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      route != null
                          ? _activity(context, active!)
                          : _t(
                              context,
                              allPassed
                                  ? 'View progress'
                                  : 'See learning journey',
                              allPassed
                                  ? 'Lihat progres'
                                  : 'Lihat perjalanan belajar',
                            ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  const Icon(Icons.arrow_forward, size: 20),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Text(
            _t(
              context,
              'Availability follows the server training record.',
              'Ketersediaan mengikuti catatan pelatihan server.',
            ),
            style: const TextStyle(
              fontSize: 12,
              height: 1.5,
              color: LearnerTheme.atlasCyan,
            ),
          ),
          const SizedBox(height: 16),
          const SizedBox(
            height: 72,
            width: double.infinity,
            child: ExcludeSemantics(
              child: CustomPaint(painter: _PharmVrIllustration()),
            ),
          ),
        ],
      ),
    );
  }
}

class _AtlasJourney extends ConsumerStatefulWidget {
  const _AtlasJourney();
  @override
  ConsumerState<_AtlasJourney> createState() => _AtlasJourneyState();
}

class _AtlasJourneyState extends ConsumerState<_AtlasJourney> {
  String query = '';
  final _searchController = TextEditingController();
  final _searchFocus = FocusNode();

  void _clearSearch() {
    _searchController.clear();
    setState(() => query = '');
    _searchFocus.requestFocus();
  }

  @override
  void dispose() {
    _searchController.dispose();
    _searchFocus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final journey = ref.watch(productionJourneyProvider);
    final materials = ref.watch(edukasiProvider);
    return _AtlasPage(
      title: _t(context, 'Learn', 'Belajar'),
      builder: (context) => RefreshIndicator(
        onRefresh: () async {
          ref.invalidate(productionJourneyProvider);
          await ref.read(edukasiProvider.notifier).refresh();
        },
        child: ListView(
          padding: _pagePadding(context),
          physics: const AlwaysScrollableScrollPhysics(),
          children: [
            _AtlasEyebrow(
              _t(context, 'LEARNING MAP / GMP', 'PETA PEMBELAJARAN / CPOB'),
            ),
            const SizedBox(height: 8),
            Text(
              _t(context, 'Your learning journey', 'Perjalanan belajar Anda'),
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 12),
            Text(
              _t(
                context,
                'Explore 13 rooms. Select a room to view its learning record and available activities.',
                'Jelajahi 13 ruang. Pilih ruang untuk melihat catatan belajar dan aktivitas yang tersedia.',
              ),
            ),
            const SizedBox(height: 24),
            TextField(
              controller: _searchController,
              focusNode: _searchFocus,
              onChanged: (value) =>
                  setState(() => query = value.trim().toLowerCase()),
              decoration: InputDecoration(
                prefixIcon: const Icon(Icons.search),
                suffixIcon: query.isEmpty
                    ? null
                    : IconButton(
                        tooltip: _t(context, 'Clear search', 'Hapus pencarian'),
                        constraints: const BoxConstraints(
                          minWidth: 48,
                          minHeight: 48,
                        ),
                        onPressed: _clearSearch,
                        icon: const Icon(Icons.close),
                      ),
                labelText: _t(
                  context,
                  'Find a learning room',
                  'Cari ruang belajar',
                ),
              ),
            ),
            const SizedBox(height: 20),
            journey.when(
              loading: () => const _AtlasLoading(compact: true),
              error: (_, _) => _AtlasFailure(
                onRetry: () => ref.invalidate(productionJourneyProvider),
              ),
              data: (scenes) {
                final filtered = scenes
                    .where((s) => s.title.toLowerCase().contains(query))
                    .toList();
                if (filtered.isEmpty) {
                  return _InfoCard(
                    title: _t(
                      context,
                      scenes.isEmpty
                          ? 'Journey unavailable'
                          : 'No matching rooms',
                      scenes.isEmpty
                          ? 'Perjalanan belum tersedia'
                          : 'Tidak ada ruang yang cocok',
                    ),
                    body: _t(
                      context,
                      scenes.isEmpty
                          ? 'Refresh to check the learning service.'
                          : 'Try another search term.',
                      scenes.isEmpty
                          ? 'Muat ulang untuk memeriksa layanan belajar.'
                          : 'Coba kata pencarian lain.',
                    ),
                  );
                }
                return Column(
                  children: [
                    for (var group = 0; group < 4; group++)
                      _AtlasProcessGroup(
                        group: group,
                        scenes: filtered,
                        onSelect: (scene) => _showScene(context, scene),
                      ),
                  ],
                );
              },
            ),
            const SizedBox(height: 12),
            Text(
              _t(
                context,
                'Numbers describe the process sequence, not progress or access requirements.',
                'Nomor menunjukkan urutan proses, bukan progres atau persyaratan akses.',
              ),
              style: Theme.of(context).textTheme.bodySmall,
            ),
            const SizedBox(height: 28),
            _AtlasSectionTitle(
              _t(context, 'Learning materials', 'Materi belajar'),
              Icons.menu_book_outlined,
            ),
            const SizedBox(height: 12),
            materials.when(
              loading: () => const _AtlasLoading(compact: true),
              error: (_, _) =>
                  _AtlasFailure(onRetry: () => ref.invalidate(edukasiProvider)),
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
                        trailing: Icon(
                          item.status.toLowerCase() == 'locked'
                              ? Icons.lock_outline
                              : Icons.chevron_right,
                        ),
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
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  void _showScene(BuildContext context, LearnerScene scene) {
    // Selecting a room inspects its current record; it never changes eligibility.
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      requestFocus: true,
      builder: (sheet) => ConstrainedBox(
        constraints: BoxConstraints(
          maxHeight: MediaQuery.sizeOf(sheet).height * .88,
        ),
        child: SingleChildScrollView(
          padding: EdgeInsets.fromLTRB(
            24,
            0,
            24,
            24 + MediaQuery.viewPaddingOf(sheet).bottom,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      scene.title,
                      style: Theme.of(context).textTheme.headlineMedium,
                    ),
                  ),
                  IconButton(
                    tooltip: _t(context, 'Close', 'Tutup'),
                    onPressed: () => Navigator.pop(sheet),
                    icon: const Icon(Icons.close),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              _AtlasStatus(scene: scene),
              const SizedBox(height: 16),
              _AtlasRecords(scene: scene),
              const SizedBox(height: 16),
              Text(
                _t(
                  context,
                  'Module completion and mastery are separate from assessment results.',
                  'Penyelesaian modul dan penguasaan terpisah dari hasil asesmen.',
                ),
              ),
              const SizedBox(height: 20),
              if (scene.activityRoute != null)
                FilledButton(
                  onPressed: () {
                    Navigator.pop(sheet);
                    context.push(scene.activityRoute!);
                  },
                  child: Text(_activity(context, scene)),
                ),
              if (scene.pretestCompleted == true)
                OutlinedButton(
                  onPressed: () {
                    Navigator.pop(sheet);
                    context.push('/assessment/intro/${scene.slug}/pre');
                  },
                  child: Text(
                    _t(context, 'View pretest result', 'Lihat hasil pretest'),
                  ),
                ),
              if (scene.unlocked == null)
                OutlinedButton(
                  onPressed: () {
                    Navigator.pop(sheet);
                    ref.invalidate(productionJourneyProvider);
                  },
                  child: Text(
                    _t(context, 'Refresh status', 'Muat ulang status'),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
