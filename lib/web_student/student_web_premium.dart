part of 'student_web_pages.dart';

class StudentDashboardPage extends ConsumerWidget {
  const StudentDashboardPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final journey = ref.watch(productionJourneyProvider);
    final home = ref.watch(dashboardProvider);
    return StudentPageLayout(
      children: [
        const StudentEyebrow('PHARMVR / RUANG BELAJAR'),
        const SizedBox(height: 8),
        const StudentSectionHeading(
          'Langkah belajar Anda',
          subtitle: 'Materi, sesi, dan hasil dalam satu ruang belajar.',
        ),
        journey.when(
          loading: () => const StudentAsyncState(
            message: 'Memeriksa aktivitas belajar Anda…',
            loading: true,
          ),
          error: (_, _) => StudentAsyncState(
            message: 'Status belajar belum dapat dimuat.',
            onRetry: () => ref.invalidate(productionJourneyProvider),
          ),
          data: (scenes) {
            final active = _currentScene(scenes);
            if (scenes.isEmpty) {
              return StudentAsyncState(
                message:
                    'Status ruang belum tersedia. Periksa kembali perjalanan belajar Anda.',
                onRetry: () => ref.invalidate(productionJourneyProvider),
              );
            }
            final reviewSession =
                active?.nextAction == 'continue_vr' &&
                active?.unlocked != false &&
                active?.contractError == false;
            final knownAction =
                active?.unlocked == true &&
                !active!.contractError &&
                const [
                  'take_pretest',
                  'take_posttest',
                  'retake_posttest',
                  'launch_vr',
                ].contains(active.nextAction);
            final unavailable =
                active != null &&
                (active.unlocked == null || active.contractError);
            return StudentColumns(
              primary: StudentTaskPanel(
                eyebrow: active == null
                    ? 'CATATAN BELAJAR'
                    : 'RUANG ${_sceneNumber(active).toString().padLeft(2, '0')} / AKTIVITAS UTAMA',
                title: active?.title ?? 'Tinjau perjalanan Anda',
                status: reviewSession
                    ? 'Ada sesi untuk ditinjau. Periksa kesesuaian sesi sebelum melanjutkan.'
                    : active == null
                    ? 'Tinjau hasil yang tercatat dan materi yang tersedia.'
                    : sceneProgressLabel(active),
                action: FilledButton.icon(
                  key: const ValueKey('student-primary-activity'),
                  onPressed: () {
                    if (unavailable && !reviewSession) {
                      ref.invalidate(productionJourneyProvider);
                    } else if (reviewSession || knownAction) {
                      _openAction(context, active!);
                    } else {
                      context.go(
                        active == null ? '/progress' : '/module/${active.slug}',
                      );
                    }
                  },
                  icon: Icon(
                    unavailable && !reviewSession
                        ? Icons.refresh
                        : Icons.arrow_forward,
                  ),
                  label: Text(
                    reviewSession
                        ? 'Tinjau sesi VR aktif'
                        : unavailable
                        ? 'Periksa status'
                        : knownAction
                        ? nextActivityLabel(active)
                        : active == null
                        ? 'Lihat progres'
                        : 'Buka ruang belajar',
                  ),
                ),
              ),
              secondary: StudentPanel(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const StudentEyebrow('FOKUS BELAJAR'),
                    const SizedBox(height: 12),
                    Text(
                      'Apa yang ingin Anda pahami hari ini?',
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                    const SizedBox(height: 10),
                    const Text(
                      'Tinjau materi yang tersedia, lalu periksa aktivitas berikutnya di ruang belajar.',
                    ),
                    const SizedBox(height: 12),
                    TextButton.icon(
                      onPressed: () => context.go(
                        active == null ? '/journey' : '/module/${active.slug}',
                      ),
                      icon: const Icon(Icons.menu_book_outlined),
                      label: const Text('Lihat ruang belajar'),
                    ),
                  ],
                ),
              ),
            );
          },
        ),
        const SizedBox(height: 24),
        const StudentLearningLens(),
        const SizedBox(height: 28),
        StudentColumns(
          primary: StudentPanel(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const StudentEyebrow('CATATAN BELAJAR ANDA'),
                const SizedBox(height: 8),
                Text(
                  'Satu tahap, satu pemahaman.',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 12),
                journey.when(
                  loading: () => const Text('Memuat status…'),
                  error: (_, _) => const Text('Status belum tersedia.'),
                  data: (scenes) {
                    final scene = _currentScene(scenes);
                    if (scene == null) {
                      return const Text(
                        'Tinjau catatan lengkap melalui Progres.',
                      );
                    }
                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          scene.title,
                          style: Theme.of(context).textTheme.bodySmall,
                        ),
                        StudentFact(
                          label: 'Pretest',
                          value: studentPretestLabel(scene.pretestCompleted),
                          icon: Icons.fact_check_outlined,
                        ),
                        const Divider(height: 1),
                        StudentFact(
                          label: 'Sesi VR',
                          value: vrStatusLabel(scene.vrStatus),
                          icon: Icons.view_in_ar_outlined,
                        ),
                        const Divider(height: 1),
                        StudentFact(
                          label: 'Posttest',
                          value: studentPosttestLabel(scene.posttestPassed),
                          icon: Icons.assignment_turned_in_outlined,
                        ),
                      ],
                    );
                  },
                ),
                TextButton.icon(
                  onPressed: () => context.go('/progress'),
                  icon: const Icon(Icons.arrow_forward),
                  label: const Text('Lihat catatan lengkap'),
                ),
              ],
            ),
          ),
          secondary: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                'Perangkat belajar',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 12),
              const _WorkspaceLink(
                title: 'Perjalanan produksi',
                description: 'Jelajahi 13 ruang pembelajaran.',
                route: '/journey',
                icon: Icons.route_outlined,
              ),
              const _WorkspaceLink(
                title: 'Asesmen & hasil',
                description: 'Tinjau ketersediaan dan hasil tersimpan.',
                route: '/assessments',
                icon: Icons.fact_check_outlined,
              ),
              const _WorkspaceLink(
                title: 'Pengetahuan farmasi',
                description: 'Temukan materi yang tersedia.',
                route: '/knowledge',
                icon: Icons.library_books_outlined,
              ),
              home.when(
                loading: () => const StudentAsyncState(
                  message: 'Memeriksa sesi…',
                  loading: true,
                ),
                error: (_, _) => StudentAsyncState(
                  message: 'Informasi sesi belum tersedia.',
                  onRetry: () => ref.invalidate(dashboardProvider),
                ),
                data: (data) => _WorkspaceLink(
                  title: 'Ruang simulasi',
                  description: data.vrStatusHeader.activeSession == null
                      ? 'Periksa kesiapan sebelum memulai.'
                      : 'Ada sesi aktif. Tinjau kesesuaian sesi Anda.',
                  route: '/simulation',
                  icon: Icons.view_in_ar_outlined,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _WorkspaceLink extends StatelessWidget {
  const _WorkspaceLink({
    required this.title,
    required this.description,
    required this.route,
    required this.icon,
  });
  final String title;
  final String description;
  final String route;
  final IconData icon;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: Card(
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 20,
          vertical: 12,
        ),
        leading: Icon(icon, color: StudentWebTheme.teal),
        title: Text(title, style: Theme.of(context).textTheme.titleMedium),
        subtitle: Text(
          description,
          style: Theme.of(context).textTheme.bodySmall,
        ),
        trailing: const Icon(Icons.arrow_forward, size: 18),
        onTap: () => context.go(route),
      ),
    ),
  );
}

int _sceneNumber(LearnerScene scene) =>
    productionScenes.indexWhere((s) => s.slug == scene.slug) + 1;

class _AssessmentIntroPanel extends StatelessWidget {
  const _AssessmentIntroPanel({
    required this.assessment,
    required this.slug,
    required this.type,
    required this.busy,
    required this.onStart,
  });
  final Assessment assessment;
  final String slug;
  final String type;
  final bool busy;
  final VoidCallback onStart;

  @override
  Widget build(BuildContext context) => StudentColumns(
    secondaryFirstOnCompact: true,
    primary: StudentPanel(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const StudentEyebrow('PERSIAPAN ASESMEN'),
          const SizedBox(height: 12),
          if (assessment.description.isNotEmpty) Text(assessment.description),
          const SizedBox(height: 20),
          StudentFact(
            label: 'Jumlah soal tersedia',
            value: '${assessment.totalQuestions} soal',
            icon: Icons.format_list_numbered,
          ),
          const Divider(height: 1),
          StudentFact(
            label: 'Perkiraan durasi',
            value: '${assessment.durationMinutes} menit',
            icon: Icons.schedule,
          ),
          const Divider(height: 1),
          StudentFact(
            label: 'Pengerjaan terakhir',
            value: attemptStatusLabel(assessment.attemptInfo.status),
            icon: Icons.history,
          ),
          if (assessment.attemptInfo.hasPassed)
            Text(
              'Riwayat ${type == 'pre' ? 'pretest' : 'posttest'} lulus: tercatat',
            ),
          if (assessment.attemptInfo.hasPreviousAttempt)
            StudentFact(
              label: 'Skor terakhir dari server',
              value:
                  assessment.attemptInfo.latestScore?.toString() ??
                  'Belum tersedia',
            ),
        ],
      ),
    ),
    secondary: StudentPanel(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          StudentStatusPill(
            assessment.canStart && assessment.isEligible
                ? 'Asesmen tersedia'
                : 'Belum dapat dimulai',
            icon: assessment.canStart && assessment.isEligible
                ? Icons.fact_check_outlined
                : Icons.lock_outline,
          ),
          const SizedBox(height: 20),
          Text('Langkah Anda', style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: 10),
          if (assessment.eligibilityMessage?.isNotEmpty == true)
            Text(assessment.eligibilityMessage!)
          else
            Text(
              assessment.canStart && assessment.isEligible
                  ? 'Asesmen ini tersedia untuk dikerjakan.'
                  : 'Tinjau persyaratan melalui ruang belajar Anda.',
            ),
          const SizedBox(height: 20),
          if (assessment.attemptInfo.latestCompletedResult != null) ...[
            OutlinedButton.icon(
              onPressed: () =>
                  context.go('/assessments/$slug/$type?saved=true'),
              icon: const Icon(Icons.history),
              label: const Text('Lihat Hasil'),
            ),
            const SizedBox(height: 12),
          ] else ...[
            const Text('Belum ada hasil tersimpan yang tersedia.'),
            const SizedBox(height: 12),
          ],
          FilledButton(
            onPressed:
                !studentQaPresentation &&
                    assessment.canStart &&
                    assessment.isEligible &&
                    !busy
                ? onStart
                : null,
            child: Text(
              studentQaPresentation
                  ? 'Pengerjaan dinonaktifkan dalam pratinjau QA'
                  : busy
                  ? 'Menyiapkan…'
                  : 'Mulai asesmen',
            ),
          ),
          const SizedBox(height: 12),
          TextButton.icon(
            onPressed: () => context.go('/module/$slug'),
            icon: const Icon(Icons.arrow_back),
            label: const Text('Kembali ke ruang belajar'),
          ),
          const Divider(height: 24),
          const Text(
            'Hasil pretest, penyelesaian sesi VR, dan kelulusan posttest dicatat secara terpisah.',
            style: TextStyle(
              fontSize: 12,
              height: 1.6,
              color: StudentWebTheme.muted,
            ),
          ),
        ],
      ),
    ),
  );
}

class StudentJourneyPage extends ConsumerStatefulWidget {
  const StudentJourneyPage({super.key});
  @override
  ConsumerState<StudentJourneyPage> createState() => _StudentJourneyPageState();
}

class _StudentJourneyPageState extends ConsumerState<StudentJourneyPage> {
  String query = '';
  static const groups = [
    (title: 'Persiapan & orientasi', range: (1, 4), icon: Icons.person_outline),
    (title: 'Bahan & penimbangan', range: (5, 6), icon: Icons.layers_outlined),
    (title: 'Proses produksi', range: (7, 10), icon: Icons.settings_outlined),
    (
      title: 'Pengemasan & produk jadi',
      range: (11, 13),
      icon: Icons.inventory_2_outlined,
    ),
  ];
  @override
  Widget build(BuildContext context) => StudentPageLayout(
    children: [
      const StudentEyebrow('PETA BELAJAR / 13 RUANG'),
      const SizedBox(height: 8),
      const StudentSectionHeading(
        'Perjalanan belajar',
        subtitle: 'Kenali alur produksi farmasi, satu ruang pada satu waktu.',
      ),
      const StudentPanel(
        child: Text(
          'Urutan ruang membantu orientasi belajar. Ketersediaan setiap aktivitas diperiksa secara terpisah dari catatan Anda.',
        ),
      ),
      const SizedBox(height: 20),
      TextField(
        onChanged: (value) =>
            setState(() => query = value.trim().toLowerCase()),
        decoration: const InputDecoration(
          labelText: 'Cari ruang belajar',
          prefixIcon: Icon(Icons.search),
        ),
      ),
      const SizedBox(height: 24),
      ref
          .watch(productionJourneyProvider)
          .when(
            loading: () => const StudentAsyncState(
              message: 'Memeriksa status setiap ruang…',
              loading: true,
            ),
            error: (_, _) => StudentAsyncState(
              message: 'Status ruang belum dapat dimuat.',
              onRetry: () => ref.invalidate(productionJourneyProvider),
            ),
            data: (scenes) {
              final visible = scenes
                  .where((s) => s.title.toLowerCase().contains(query))
                  .toList();
              if (visible.isEmpty) {
                return const StudentAsyncState(
                  message:
                      'Tidak ada ruang yang sesuai. Coba kata pencarian lain.',
                );
              }
              return Column(
                children: [
                  for (final (i, group) in groups.indexed)
                    if (visible.any(
                      (s) =>
                          _sceneNumber(s) >= group.range.$1 &&
                          _sceneNumber(s) <= group.range.$2,
                    ))
                      Padding(
                        padding: const EdgeInsets.only(bottom: 20),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(10),
                          child: DecoratedBox(
                            decoration: BoxDecoration(
                              color: Colors.white,
                              border: Border.all(color: StudentWebTheme.line),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Column(
                              children: [
                                Container(
                                  color: StudentWebTheme.groups[i],
                                  padding: const EdgeInsets.all(20),
                                  child: Row(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Icon(
                                        group.icon,
                                        color: StudentWebTheme.ink,
                                      ),
                                      const SizedBox(width: 14),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              'BAGIAN 0${i + 1}',
                                              style: Theme.of(
                                                context,
                                              ).textTheme.bodySmall,
                                            ),
                                            const SizedBox(height: 4),
                                            Text(
                                              group.title,
                                              style: Theme.of(
                                                context,
                                              ).textTheme.titleLarge,
                                            ),
                                          ],
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                for (final scene in visible.where(
                                  (s) =>
                                      _sceneNumber(s) >= group.range.$1 &&
                                      _sceneNumber(s) <= group.range.$2,
                                ))
                                  _JourneyRow(scene: scene),
                              ],
                            ),
                          ),
                        ),
                      ),
                ],
              );
            },
          ),
    ],
  );
}

class _JourneyRow extends StatelessWidget {
  const _JourneyRow({required this.scene});
  final LearnerScene scene;
  @override
  Widget build(BuildContext context) => Container(
    decoration: const BoxDecoration(
      border: Border(top: BorderSide(color: StudentWebTheme.line)),
    ),
    padding: const EdgeInsets.all(20),
    child: LayoutBuilder(
      builder: (context, box) {
        final narrow =
            box.maxWidth < 560 ||
            MediaQuery.textScalerOf(context).scale(1) >= 1.6;
        final status = StudentStatusPill(
          sceneProgressLabel(scene),
          icon: scene.unlocked == null
              ? Icons.help_outline
              : scene.unlocked == false
              ? Icons.lock_outline
              : Icons.circle_outlined,
          complete: scene.moduleCompleted == true,
        );
        final detail = Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 40,
              height: 40,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: StudentWebTheme.canvas,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                _sceneNumber(scene).toString().padLeft(2, '0'),
                style: const TextStyle(
                  color: StudentWebTheme.teal,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    scene.title,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 6),
                  Text(
                    sceneAssessmentLabel(scene),
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                ],
              ),
            ),
          ],
        );
        final button = scene.unlocked == true
            ? OutlinedButton.icon(
                onPressed: () => context.go('/module/${scene.slug}'),
                icon: const Icon(Icons.arrow_forward, size: 18),
                label: const Text('Buka'),
              )
            : null;
        if (narrow) {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              detail,
              const SizedBox(height: 14),
              status,
              if (button != null) ...[const SizedBox(height: 12), button],
            ],
          );
        }
        return Row(
          children: [
            Expanded(child: detail),
            const SizedBox(width: 20),
            Flexible(child: status),
            if (button != null) ...[const SizedBox(width: 20), button],
          ],
        );
      },
    ),
  );
}
