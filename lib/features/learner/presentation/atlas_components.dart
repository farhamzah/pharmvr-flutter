part of 'learner_screens.dart';

class _AtlasPage extends StatelessWidget {
  const _AtlasPage({required this.title, required this.builder});
  final String title;
  final WidgetBuilder builder;
  @override
  Widget build(BuildContext context) => Theme(
    data: LearnerTheme.atlasTheme(Theme.of(context)),
    child: Builder(
      builder: (context) => Scaffold(
        appBar: AppBar(
          automaticallyImplyLeading: false,
          toolbarHeight: 72,
          title: Row(
            children: [
              Image.asset(
                'assets/images/Pharmvrlogo2.png',
                width: 48,
                height: 52,
                fit: BoxFit.contain,
                semanticLabel: 'PharmVR',
              ),
              const SizedBox(width: 20),
              Expanded(child: Text(title)),
            ],
          ),
          actions: [
            IconButton(
              tooltip: _t(context, 'Profile', 'Profil'),
              onPressed: () => context.go('/profile'),
              icon: const Icon(Icons.person_outline),
            ),
            const SizedBox(width: 8),
          ],
        ),
        body: SafeArea(top: false, child: builder(context)),
      ),
    ),
  );
}

class _AtlasEyebrow extends StatelessWidget {
  const _AtlasEyebrow(this.text);
  final String text;
  @override
  Widget build(BuildContext context) => Text(
    text,
    style: TextStyle(
      color: Theme.of(context).colorScheme.primary,
      fontSize: 11,
      height: 1.5,
      letterSpacing: 1.5,
      fontWeight: FontWeight.w700,
    ),
  );
}

class _AtlasSectionTitle extends StatelessWidget {
  const _AtlasSectionTitle(this.title, this.icon);
  final String title;
  final IconData icon;
  @override
  Widget build(BuildContext context) => Row(
    children: [
      Expanded(
        child: Text(title, style: Theme.of(context).textTheme.titleLarge),
      ),
      const SizedBox(width: 16),
      ExcludeSemantics(child: Icon(icon, size: 22)),
    ],
  );
}

class _AtlasStages extends StatefulWidget {
  const _AtlasStages();
  @override
  State<_AtlasStages> createState() => _AtlasStagesState();
}

class _AtlasStagesState extends State<_AtlasStages> {
  int selected = 0;
  @override
  Widget build(BuildContext context) {
    final labels = [
      _t(context, 'Learn', 'Belajar'),
      _t(context, 'Simulation', 'Simulasi'),
      _t(context, 'Reflection', 'Refleksi'),
      _t(context, 'Assessment', 'Asesmen'),
    ];
    final explanations = [
      _t(
        context,
        'Explore the objectives and available learning materials.',
        'Kenali tujuan dan materi yang tersedia untuk aktivitas Anda.',
      ),
      _t(
        context,
        'Check device and server readiness before a simulation.',
        'Periksa perangkat dan kesiapan server sebelum simulasi.',
      ),
      _t(
        context,
        'Review your experience and questions. No completion is recorded here.',
        'Tinjau pengalaman dan pertanyaan Anda. Tidak ada penyelesaian yang dicatat di sini.',
      ),
      _t(
        context,
        'Review assessment availability and your saved results.',
        'Tinjau ketersediaan asesmen dan hasil Anda yang tersimpan.',
      ),
    ];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        LayoutBuilder(
          builder: (context, box) {
            final columns =
                box.maxWidth >= 580 &&
                    MediaQuery.textScalerOf(context).scale(1) < 1.5
                ? 4
                : 2;
            return ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: Wrap(
                children: [
                  for (var i = 0; i < 4; i++)
                    SizedBox(
                      width: box.maxWidth / columns,
                      child: Semantics(
                        selected: selected == i,
                        button: true,
                        child: Material(
                          color: selected == i
                              ? LearnerTheme.atlasGroups.first
                              : Colors.white,
                          child: InkWell(
                            onTap: () => setState(() => selected = i),
                            child: Container(
                              constraints: const BoxConstraints(minHeight: 64),
                              padding: const EdgeInsets.symmetric(
                                horizontal: 12,
                                vertical: 16,
                              ),
                              decoration: BoxDecoration(
                                border: Border(
                                  bottom: BorderSide(
                                    width: selected == i ? 3 : 1,
                                    color: selected == i
                                        ? LearnerTheme.atlasTeal
                                        : LearnerTheme.atlasLine,
                                  ),
                                ),
                              ),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  ExcludeSemantics(
                                    child: Text(
                                      '0${i + 1}',
                                      style: const TextStyle(
                                        fontSize: 11,
                                        color: LearnerTheme.atlasMuted,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      labels[i],
                                      style: const TextStyle(
                                        fontSize: 13,
                                        height: 1.5,
                                        fontWeight: FontWeight.w700,
                                        color: LearnerTheme.atlasInk,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            );
          },
        ),
        Container(
          padding: const EdgeInsets.all(14),
          color: LearnerTheme.atlasUnknownSurface,
          child: Semantics(
            liveRegion: true,
            child: Text(
              '${labels[selected]}. ${explanations[selected]}',
              style: const TextStyle(
                fontSize: 12,
                height: 1.6,
                color: LearnerTheme.atlasInk,
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _AtlasRecords extends StatelessWidget {
  const _AtlasRecords({required this.scene});
  final LearnerScene? scene;
  @override
  Widget build(BuildContext context) {
    final unknown = _t(context, 'Unavailable', 'Belum tersedia');
    final s = scene;
    final values = [
      (
        label: 'Pretest',
        value: s?.pretestCompleted == null
            ? unknown
            : s!.pretestCompleted!
            ? _t(context, 'Completed', 'Selesai')
            : _t(context, 'Not completed', 'Belum selesai'),
      ),
      (
        label: _t(context, 'VR session', 'Sesi VR'),
        value: s == null ? unknown : _vrStatus(context, s),
      ),
      (
        label: 'Posttest',
        value: s?.posttestPassed == null
            ? unknown
            : s!.posttestPassed!
            ? _t(context, 'Passed', 'Lulus')
            : _t(context, 'Not passed', 'Belum lulus'),
      ),
    ];
    return Column(
      children: [
        for (final row in values)
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(vertical: 14),
            decoration: BoxDecoration(
              border: Border(
                bottom: BorderSide(color: Theme.of(context).dividerColor),
              ),
            ),
            child: LayoutBuilder(
              builder: (context, box) {
                final label = Text(
                  row.label,
                  style: Theme.of(context).textTheme.titleMedium,
                );
                final value = Text(
                  row.value,
                  style: Theme.of(context).textTheme.bodySmall,
                );
                return MediaQuery.textScalerOf(context).scale(1) >= 1.5 ||
                        box.maxWidth < 320
                    ? Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [label, const SizedBox(height: 8), value],
                      )
                    : Row(
                        children: [
                          Expanded(child: label),
                          const SizedBox(width: 16),
                          Flexible(child: value),
                        ],
                      );
              },
            ),
          ),
      ],
    );
  }
}

class _AtlasTool extends StatelessWidget {
  const _AtlasTool({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });
  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Material(
    color: Theme.of(context).colorScheme.surface,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(8),
      side: BorderSide(color: Theme.of(context).dividerColor),
    ),
    child: ListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      leading: Icon(icon),
      title: Text(title, style: Theme.of(context).textTheme.titleMedium),
      subtitle: Text(subtitle),
      trailing: const Icon(Icons.arrow_forward, size: 20),
      onTap: onTap,
    ),
  );
}

class _AtlasProcessGroup extends StatelessWidget {
  const _AtlasProcessGroup({
    required this.group,
    required this.scenes,
    required this.onSelect,
  });
  final int group;
  final List<LearnerScene> scenes;
  final ValueChanged<LearnerScene> onSelect;
  static const ranges = [(0, 4), (4, 6), (6, 10), (10, 13)];
  @override
  Widget build(BuildContext context) {
    final range = ranges[group];
    final visible = scenes.where((s) {
      final i = productionScenes.indexWhere((c) => c.slug == s.slug);
      return i >= range.$1 && i < range.$2;
    }).toList();
    if (visible.isEmpty) return const SizedBox.shrink();
    final titles = [
      _t(context, 'Preparation & orientation', 'Persiapan & orientasi'),
      _t(context, 'Materials & weighing', 'Bahan & penimbangan'),
      _t(context, 'Production process', 'Proses produksi'),
      _t(context, 'Packaging & finished goods', 'Pengemasan & produk jadi'),
    ];
    const icons = [
      Icons.person_outline,
      Icons.layers_outlined,
      Icons.settings_outlined,
      Icons.inventory_2_outlined,
    ];
    return Padding(
      padding: const EdgeInsets.only(bottom: 24),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(10),
        child: Container(
          decoration: BoxDecoration(
            color: Colors.white,
            border: Border.all(color: LearnerTheme.atlasLine),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Column(
            children: [
              Container(
                color: LearnerTheme.atlasGroups[group],
                padding: const EdgeInsets.all(16),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(icons[group], size: 22, color: LearnerTheme.atlasInk),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${_t(context, 'SECTION', 'BAGIAN')} 0${group + 1} / ${(range.$1 + 1).toString().padLeft(2, '0')}—${range.$2.toString().padLeft(2, '0')}',
                            style: const TextStyle(
                              fontSize: 10,
                              height: 1.5,
                              letterSpacing: 1,
                              color: LearnerTheme.atlasMuted,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            titles[group],
                            style: Theme.of(context).textTheme.titleMedium
                                ?.copyWith(color: LearnerTheme.atlasInk),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              for (final scene in visible)
                Material(
                  color: Colors.transparent,
                  child: InkWell(
                    onTap: () => onSelect(scene),
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 18,
                      ),
                      constraints: const BoxConstraints(minHeight: 88),
                      decoration: const BoxDecoration(
                        border: Border(
                          top: BorderSide(color: LearnerTheme.atlasLine),
                        ),
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          ExcludeSemantics(
                            child: Container(
                              width: 32,
                              height: 32,
                              alignment: Alignment.center,
                              decoration: BoxDecoration(
                                color: LearnerTheme.atlasGroups[group],
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                (productionScenes.indexWhere(
                                          (c) => c.slug == scene.slug,
                                        ) +
                                        1)
                                    .toString()
                                    .padLeft(2, '0'),
                                style: const TextStyle(
                                  fontFamily: 'AtlasManrope',
                                  fontSize: 11,
                                  color: LearnerTheme.atlasMuted,
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  scene.title,
                                  style: Theme.of(context).textTheme.titleMedium
                                      ?.copyWith(color: LearnerTheme.atlasInk),
                                ),
                                const SizedBox(height: 6),
                                _AtlasStatus(scene: scene),
                              ],
                            ),
                          ),
                          const SizedBox(width: 12),
                          const Icon(
                            Icons.chevron_right,
                            size: 20,
                            color: LearnerTheme.atlasInk,
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _AtlasStatus extends StatelessWidget {
  const _AtlasStatus({required this.scene});
  final LearnerScene scene;
  @override
  Widget build(BuildContext context) {
    final completed = scene.status == LearnerSceneStatus.completed;
    final locked = scene.status == LearnerSceneStatus.locked;
    final active = scene.status == LearnerSceneStatus.inProgress;
    final ink = completed
        ? LearnerTheme.atlasComplete
        : locked
        ? LearnerTheme.atlasPending
        : active
        ? LearnerTheme.atlasTeal
        : LearnerTheme.atlasUnknown;
    final fill = completed
        ? LearnerTheme.atlasCompleteSurface
        : locked
        ? LearnerTheme.atlasPendingSurface
        : active
        ? LearnerTheme.tealSubtle
        : LearnerTheme.atlasUnknownSurface;
    final icon = switch (scene.status) {
      LearnerSceneStatus.completed => Icons.check_circle_outline,
      LearnerSceneStatus.locked => Icons.lock_outline,
      LearnerSceneStatus.unknown => Icons.help_outline,
      LearnerSceneStatus.inProgress => Icons.timelapse,
      _ => Icons.radio_button_unchecked,
    };
    return Align(
      alignment: Alignment.centerLeft,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
        decoration: BoxDecoration(
          color: fill,
          borderRadius: BorderRadius.circular(4),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            ExcludeSemantics(child: Icon(icon, size: 14, color: ink)),
            const SizedBox(width: 5),
            Flexible(
              child: Text(
                _sceneStatus(context, scene),
                style: TextStyle(
                  fontSize: 12,
                  height: 1.4,
                  fontWeight: FontWeight.w600,
                  color: ink,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _AtlasLoading extends StatelessWidget {
  const _AtlasLoading({this.compact = false});
  final bool compact;
  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    padding: compact ? EdgeInsets.zero : _pagePadding(context),
    child: Semantics(
      key: const ValueKey('learner_loading_skeleton'),
      label: _t(context, 'Loading learner content', 'Memuat konten belajar'),
      liveRegion: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (!compact) ...[
            Text(
              _t(
                context,
                'Preparing your learning space',
                'Menyiapkan ruang belajar Anda',
              ),
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 24),
          ],
          ExcludeSemantics(
            child: Container(
              height: compact ? 140 : 210,
              decoration: BoxDecoration(
                color: LearnerTheme.atlasUnknownSurface,
                borderRadius: BorderRadius.circular(12),
              ),
              padding: const EdgeInsets.all(24),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _SkeletonLine(width: 120),
                  SizedBox(height: 20),
                  _SkeletonLine(width: 220),
                  SizedBox(height: 16),
                  _SkeletonLine(width: 160),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Text(
            _t(
              context,
              'Checking your training record…',
              'Memeriksa catatan pelatihan Anda…',
            ),
          ),
        ],
      ),
    ),
  );
}

class _AtlasFailure extends StatelessWidget {
  const _AtlasFailure({required this.onRetry});
  final VoidCallback onRetry;
  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    padding: const EdgeInsets.all(24),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Icon(
          Icons.cloud_off_outlined,
          size: 36,
          color: LearnerTheme.atlasError,
        ),
        const SizedBox(height: 16),
        Text(
          _t(
            context,
            'Learning data unavailable',
            'Data belajar belum tersedia',
          ),
          style: Theme.of(context).textTheme.titleLarge,
        ),
        const SizedBox(height: 8),
        Text(
          _t(
            context,
            'Check your connection, then try again. Your learning record has not changed.',
            'Periksa koneksi, lalu coba lagi. Catatan belajar Anda tidak berubah.',
          ),
        ),
        const SizedBox(height: 20),
        OutlinedButton.icon(
          onPressed: onRetry,
          icon: const Icon(Icons.refresh),
          label: Text(_t(context, 'Try again', 'Coba lagi')),
        ),
      ],
    ),
  );
}
