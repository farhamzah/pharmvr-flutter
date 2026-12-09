part of 'student_web_pages.dart';

class StudentSimulationPage extends ConsumerWidget {
  const StudentSimulationPage({this.slug, super.key});
  final String? slug;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (slug != null) return _SimulationDetail(slug: slug!);
    return StudentPageLayout(
      children: [
        const StudentSectionHeading(
          'Simulasi',
          subtitle:
              'Pilih ruang untuk memeriksa perangkat dan kesiapan sesi Anda.',
        ),
        ref
            .watch(productionJourneyProvider)
            .when(
              loading: () => const StudentAsyncState(
                message: 'Memeriksa ketersediaan ruang…',
                loading: true,
              ),
              error: (_, _) => StudentAsyncState(
                message: 'Ketersediaan simulasi belum dapat diperiksa.',
                onRetry: () => ref.invalidate(productionJourneyProvider),
              ),
              data: (scenes) => scenes.isEmpty
                  ? StudentAsyncState(
                      message: 'Status ruang belum tersedia.',
                      onRetry: () => ref.invalidate(productionJourneyProvider),
                    )
                  : Column(
                      children: [
                        for (final (index, scene) in scenes.indexed) ...[
                          _SceneTile(scene: scene, index: index + 1),
                          if (!scene.contractError &&
                              ((scene.unlocked != false &&
                                      scene.nextAction == 'continue_vr') ||
                                  (scene.unlocked == true &&
                                      scene.nextAction == 'launch_vr')))
                            Align(
                              alignment: Alignment.centerRight,
                              child: TextButton.icon(
                                onPressed: () =>
                                    context.go('/simulation/${scene.slug}'),
                                icon: const Icon(Icons.open_in_new),
                                label: const Text('Periksa sesi'),
                              ),
                            ),
                          const SizedBox(height: 8),
                        ],
                      ],
                    ),
            ),
      ],
    );
  }
}

class _SimulationDetail extends ConsumerWidget {
  const _SimulationDetail({required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (!productionScenes.any((item) => item.slug == slug)) {
      return const StudentPageLayout(
        children: [StudentAsyncState(message: 'Ruang tidak ditemukan.')],
      );
    }
    final readiness = ref.watch(launchReadinessProvider(slug));
    final session = ref.watch(studentWebSessionSnapshotProvider);
    return StudentPageLayout(
      children: [
        TextButton.icon(
          onPressed: () => context.go('/simulation'),
          icon: const Icon(Icons.arrow_back),
          label: const Text('Semua simulasi'),
        ),
        StudentSectionHeading(
          productionScenes.firstWhere((item) => item.slug == slug).title,
          subtitle: 'Persiapan sesi WebXR',
        ),
        readiness.when(
          loading: () => const StudentAsyncState(
            message: 'Memeriksa kesiapan simulasi…',
            loading: true,
          ),
          error: (_, _) => StudentAsyncState(
            message: 'Kesiapan belum tersedia. Simulasi belum dapat dibuka.',
            onRetry: () => ref.invalidate(launchReadinessProvider(slug)),
          ),
          data: (state) => session.when(
            loading: () => const StudentAsyncState(
              message: 'Memeriksa sesi WebXR saat ini…',
              loading: true,
            ),
            error: (_, _) => StudentAsyncState(
              message:
                  'Status sesi belum tersedia. Muat ulang sebelum membuka WebXR.',
              onRetry: () {
                ref.invalidate(studentWebCurrentSessionProvider);
                ref.invalidate(studentWebSessionSnapshotProvider);
              },
            ),
            data: (snapshot) {
              final intent = sessionIntent(
                requestedSlug: slug,
                readiness: state,
                current: snapshot.webXrSession,
                activeSessionId: snapshot.activeSessionId,
              );
              final canOpen =
                  intent == StudentWebSessionIntent.start ||
                  intent == StudentWebSessionIntent.resume;
              final isResume = intent == StudentWebSessionIntent.resume;
              return Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  StudentPanel(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const _Eyebrow('SESI SIMULASI'),
                        const SizedBox(height: 12),
                        Text(
                          isResume
                              ? 'Lanjutkan sesi yang aktif'
                              : intent == StudentWebSessionIntent.start
                              ? 'Mulai sesi baru'
                              : 'Periksa status sesi',
                          style: Theme.of(context).textTheme.headlineMedium,
                        ),
                        const SizedBox(height: 10),
                        Text(
                          'Mode: Desktop WebXR · Quest 3: ${state.quest3Connected
                              ? 'terhubung'
                              : state.quest3Paired
                              ? 'dipasangkan, belum terhubung'
                              : 'belum dipasangkan'}',
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Pre-test: ${state.preTestCompleted ? 'Selesai' : 'Belum selesai'} · ${vrStatusLabel(state.vrStatus)}',
                        ),
                        const SizedBox(height: 8),
                        Text(switch (intent) {
                          StudentWebSessionIntent.resume =>
                            'Sesi aktif sesuai dengan ruang ini. WebXR akan memvalidasi sesi kembali saat dibuka.',
                          StudentWebSessionIntent.start =>
                            'Sesi WebXR baru diizinkan untuk ruang ini.',
                          StudentWebSessionIntent.refresh =>
                            'Sesi aktif belum dapat diverifikasi. Muat ulang status sebelum melanjutkan.',
                          StudentWebSessionIntent.unavailable =>
                            'Sesi baru atau sesi aktif yang sesuai belum tersedia untuk ruang ini.',
                        }),
                        const SizedBox(height: 20),
                        if (intent == StudentWebSessionIntent.refresh)
                          OutlinedButton.icon(
                            onPressed: () {
                              ref.invalidate(studentWebCurrentSessionProvider);
                              ref.invalidate(studentWebSessionSnapshotProvider);
                              ref.invalidate(launchReadinessProvider(slug));
                            },
                            icon: const Icon(Icons.refresh),
                            label: const Text('Muat ulang status sesi'),
                          )
                        else
                          FilledButton.icon(
                            onPressed: canOpen && !studentQaPresentation
                                ? () => SecureWebXrLauncher.open(
                                    context,
                                    ref,
                                    routePath: '/scene/$slug',
                                  )
                                : null,
                            icon: const Icon(Icons.open_in_new),
                            label: Text(
                              !canOpen
                                  ? 'Sesi belum tersedia'
                                  : studentQaPresentation
                                  ? isResume
                                        ? 'Lanjutkan sesi — nonaktif di QA'
                                        : 'Mulai sesi — nonaktif di QA'
                                  : isResume
                                  ? 'Lanjutkan di WebXR'
                                  : 'Mulai di WebXR',
                            ),
                          ),
                        const SizedBox(height: 8),
                        const Text(
                          'Aplikasi WebXR dibuka melalui serah terima sesi yang aman.',
                          style: TextStyle(
                            color: StudentWebTheme.muted,
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 20),
                  Text(
                    'Pemeriksaan kesiapan',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  const SizedBox(height: 10),
                  StudentPanel(
                    child: Column(
                      children: [
                        if (state.checklist.isEmpty)
                          const Text('Rincian pemeriksaan belum tersedia.'),
                        for (final item in state.checklist)
                          ListTile(
                            contentPadding: EdgeInsets.zero,
                            leading: Icon(
                              item.status
                                  ? Icons.check_circle_outline
                                  : Icons.radio_button_unchecked,
                              color: item.status
                                  ? StudentWebTheme.green
                                  : StudentWebTheme.warning,
                            ),
                            title: Text(item.label),
                          ),
                        for (final reason in state.blockingReasons)
                          ListTile(
                            contentPadding: EdgeInsets.zero,
                            leading: const Icon(
                              Icons.warning_amber,
                              color: StudentWebTheme.warning,
                            ),
                            title: Text(readinessReasonLabel(reason)),
                          ),
                      ],
                    ),
                  ),
                ],
              );
            },
          ),
        ),
      ],
    );
  }
}

class StudentAssessmentsPage extends ConsumerWidget {
  const StudentAssessmentsPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => StudentPageLayout(
    children: [
      const StudentSectionHeading(
        'Asesmen',
        subtitle: 'Tinjau pretest, posttest, dan hasil belajar yang tersimpan.',
      ),
      ref
          .watch(productionJourneyProvider)
          .when(
            loading: () => const StudentAsyncState(
              message: 'Memeriksa ketersediaan asesmen…',
              loading: true,
            ),
            error: (_, _) => StudentAsyncState(
              message: 'Ketersediaan asesmen belum dapat diperiksa.',
              onRetry: () => ref.invalidate(productionJourneyProvider),
            ),
            data: (scenes) => scenes.isEmpty
                ? StudentAsyncState(
                    message: 'Status ruang belum tersedia.',
                    onRetry: () => ref.invalidate(productionJourneyProvider),
                  )
                : Column(
                    children: [
                      for (final scene in scenes) ...[
                        StudentPanel(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                scene.title,
                                style: Theme.of(context).textTheme.titleMedium,
                              ),
                              const SizedBox(height: 9),
                              Text(
                                '${studentPretestLabel(scene.pretestCompleted)}  •  ${studentPosttestLabel(scene.posttestPassed)}',
                              ),
                              const SizedBox(height: 12),
                              Wrap(
                                spacing: 10,
                                runSpacing: 10,
                                children: [
                                  OutlinedButton(
                                    onPressed: scene.unlocked == true
                                        ? () => context.go(
                                            '/assessments/${scene.slug}/pre',
                                          )
                                        : null,
                                    child: const Text('Detail pretest'),
                                  ),
                                  OutlinedButton(
                                    onPressed: scene.unlocked == true
                                        ? () => context.go(
                                            '/assessments/${scene.slug}/post',
                                          )
                                        : null,
                                    child: const Text('Detail posttest'),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 10),
                      ],
                    ],
                  ),
          ),
    ],
  );
}

class StudentAssessmentPage extends ConsumerStatefulWidget {
  const StudentAssessmentPage({
    required this.slug,
    required this.type,
    super.key,
  });
  final String slug;
  final String type;

  @override
  ConsumerState<StudentAssessmentPage> createState() =>
      _StudentAssessmentPageState();
}

class _StudentAssessmentPageState extends ConsumerState<StudentAssessmentPage> {
  int? _attemptId;
  List<Question> _questions = const [];
  final Map<int, int> _answers = {};
  AssessmentResult? _result;
  bool _busy = false;
  String? _error;
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final assessmentType = StudentAssessmentType.fromRoute(widget.type);
    if (!productionScenes.any((item) => item.slug == widget.slug) ||
        assessmentType == null) {
      return const StudentPageLayout(
        children: [StudentAsyncState(message: 'Asesmen tidak ditemukan.')],
      );
    }
    final introRequest = (
      moduleSlug: widget.slug,
      type: assessmentType.backendType,
    );
    final metadata = ref.watch(assessmentIntroProvider(introRequest));
    return StudentPageLayout(
      children: [
        TextButton.icon(
          onPressed: () => context.go('/assessments'),
          icon: const Icon(Icons.arrow_back),
          label: const Text('Semua asesmen'),
        ),
        metadata.when(
          loading: () => const StudentAsyncState(
            message: 'Memeriksa detail asesmen…',
            loading: true,
          ),
          error: (_, _) => StudentAsyncState(
            message: 'Detail asesmen belum tersedia.',
            onRetry: () =>
                ref.invalidate(assessmentIntroProvider(introRequest)),
          ),
          data: (assessment) => Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              StudentSectionHeading(
                assessment.title,
                subtitle: '${assessment.moduleTitle} · ${assessmentType.label}',
              ),
              if (_error != null) ...[
                StudentAsyncState(
                  message: _error!,
                  onRetry: () => setState(() => _error = null),
                ),
                const SizedBox(height: 12),
              ],
              if (_result != null)
                StudentPanel(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const _Eyebrow('BACKEND RESULT'),
                      const SizedBox(height: 10),
                      Text(
                        _result!.passed ? 'Passed' : 'Not passed',
                        style: Theme.of(context).textTheme.headlineMedium,
                      ),
                      Text(
                        'Skor: ${_result!.totalQuestions > 0 && _result!.percentage.isNotEmpty ? _result!.percentage : 'Belum tersedia'} · Pengerjaan ${_result!.attemptNumber}',
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Kembali ke ruang belajar untuk memeriksa aktivitas berikutnya.',
                      ),
                      const SizedBox(height: 16),
                      OutlinedButton(
                        onPressed: () => context.go('/module/${widget.slug}'),
                        child: const Text('Kembali ke ruang belajar'),
                      ),
                    ],
                  ),
                )
              else if (_attemptId == null)
                _AssessmentIntroPanel(
                  assessment: assessment,
                  slug: widget.slug,
                  type: widget.type,
                  busy: _busy,
                  onStart: () => _start(assessment),
                )
              else if (_questions.isEmpty)
                const StudentAsyncState(
                  message:
                      'Soal belum tersedia. Pengerjaan Anda belum dikirim.',
                )
              else
                _questionWorkspace(),
            ],
          ),
        ),
      ],
    );
  }

  Widget _questionWorkspace() {
    final question = _questions[_index];
    return StudentPanel(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const _Eyebrow('ASESMEN BERLANGSUNG'),
          const SizedBox(height: 10),
          Text(
            'Soal ${_index + 1} dari ${_questions.length}',
            style: Theme.of(context).textTheme.titleMedium,
          ),
          const SizedBox(height: 15),
          Text(
            question.questionText,
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 14),
          RadioGroup<int>(
            groupValue: _answers[question.id],
            onChanged: (value) {
              if (!_busy && value != null) {
                setState(() => _answers[question.id] = value);
              }
            },
            child: Column(
              children: [
                for (final option in question.options)
                  RadioListTile<int>(
                    value: option.id,
                    title: Text('${option.label}. ${option.text}'),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          Wrap(
            spacing: 10,
            runSpacing: 10,
            children: [
              OutlinedButton(
                onPressed: _index > 0 && !_busy
                    ? () => setState(() => _index--)
                    : null,
                child: const Text('Sebelumnya'),
              ),
              if (_index < _questions.length - 1)
                FilledButton(
                  onPressed: !_busy ? () => setState(() => _index++) : null,
                  child: const Text('Berikutnya'),
                )
              else
                FilledButton(
                  onPressed: !_busy && _answers.length == _questions.length
                      ? _submit
                      : null,
                  child: Text(_busy ? 'Mengirim…' : 'Submit answers'),
                ),
            ],
          ),
        ],
      ),
    );
  }

  Future<void> _start(Assessment assessment) async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final repo = ref.read(assessmentRepositoryProvider);
      final attempt = await repo.startAttempt(assessment.id);
      final id = attempt['id'] as int;
      final questions = await repo.getQuestions(id);
      if (mounted) {
        setState(() {
          _attemptId = id;
          _questions = questions;
          _index = 0;
          _answers.clear();
        });
      }
    } catch (_) {
      if (mounted) {
        setState(
          () =>
              _error = 'The assessment could not be started. Try again later.',
        );
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _submit() async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final result = await ref
          .read(assessmentRepositoryProvider)
          .submitAttempt(_attemptId!, _answers);
      if (mounted) {
        setState(() => _result = result);
        ref.invalidate(productionJourneyProvider);
        ref.invalidate(productionPathReportProvider);
      }
    } catch (_) {
      if (mounted) {
        setState(
          () => _error =
              'Submission failed. Your answers remain here; retry when connected.',
        );
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }
}

class StudentProgressPage extends ConsumerWidget {
  const StudentProgressPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => StudentPageLayout(
    children: [
      const StudentSectionHeading(
        'Progres',
        subtitle:
            'Tinjau catatan aktivitas dan hasil asesmen. Aktivitas VR dicatat terpisah dari kelulusan asesmen.',
      ),
      ref
          .watch(productionPathReportProvider)
          .when(
            loading: () => const StudentAsyncState(
              message: 'Memuat catatan belajar…',
              loading: true,
            ),
            error: (_, _) => StudentAsyncState(
              message: 'Catatan belajar belum dapat dimuat.',
              onRetry: () => ref.invalidate(productionPathReportProvider),
            ),
            data: (report) => Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                StudentPanel(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const _Eyebrow('PERJALANAN PRODUKSI'),
                      const SizedBox(height: 10),
                      Text(
                        report.totalScenes > 0
                            ? 'Modul selesai: ${report.completedScenes} dari ${report.totalScenes} ruang'
                            : 'Penyelesaian modul: status belum tersedia',
                        style: Theme.of(context).textTheme.headlineMedium,
                      ),
                      const SizedBox(height: 14),
                      if (report.totalScenes > 0)
                        LinearProgressIndicator(
                          value: (report.completedScenes / report.totalScenes)
                              .clamp(0.0, 1.0),
                        ),
                      const SizedBox(height: 10),
                      Text(certificateStatusLabel(report.certificate.status)),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                _ResponsivePanels(
                  width: MediaQuery.sizeOf(context).width,
                  children: [
                    StudentPanel(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Hasil asesmen',
                            style: Theme.of(context).textTheme.titleLarge,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            report.averageScorePercent == null
                                ? 'Rata-rata skor belum tersedia.'
                                : 'Rata-rata skor tercatat: ${report.averageScorePercent!.round()}%',
                          ),
                        ],
                      ),
                    ),
                    StudentPanel(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Aktivitas VR',
                            style: Theme.of(context).textTheme.titleLarge,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            '${report.totalHotspotsVisited} hotspot dikunjungi · '
                            '${report.totalReflectionsCompleted} refleksi tercatat',
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 22),
                Text(
                  'Riwayat ruang',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 10),
                if (report.sceneResults.isEmpty)
                  const StudentAsyncState(
                    message: 'Belum ada hasil ruang yang tercatat.',
                  ),
                for (final result in report.sceneResults) ...[
                  StudentPanel(
                    child: StudentItemLayout(
                      leading: Icon(
                        result.completed
                            ? Icons.check_circle_outline
                            : Icons.pending_outlined,
                        color: result.completed
                            ? StudentWebTheme.green
                            : StudentWebTheme.muted,
                      ),
                      body: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            result.title,
                            style: Theme.of(context).textTheme.titleMedium,
                          ),
                          Text(
                            result.completedAt == null
                                ? 'Tanggal penyelesaian belum tersedia'
                                : 'Tercatat ${result.completedAt!.toLocal().toString().split('.').first}',
                          ),
                        ],
                      ),
                      trailing: Text(
                        result.scorePercent == null
                            ? 'Skor belum tersedia'
                            : '${result.scorePercent!.round()}%',
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                ],
                const SizedBox(height: 12),
                ref
                    .watch(productionJourneyProvider)
                    .when(
                      loading: () => const SizedBox.shrink(),
                      error: (_, _) => const StudentAsyncState(
                        message: 'Status pengulangan belum tersedia.',
                      ),
                      data: (scenes) {
                        final remediation = scenes
                            .where(
                              (item) => item.nextAction == 'retake_posttest',
                            )
                            .firstOrNull;
                        return StudentPanel(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Opsi pengulangan',
                                style: Theme.of(context).textTheme.titleLarge,
                              ),
                              const SizedBox(height: 8),
                              Text(
                                remediation == null
                                    ? 'Belum ada opsi pengulangan yang tersedia.'
                                    : '${remediation.title}: opsi pengulangan posttest tersedia.',
                              ),
                              if (remediation != null)
                                TextButton(
                                  onPressed: () => context.go(
                                    '/assessments/${remediation.slug}/post',
                                  ),
                                  child: const Text('Tinjau opsi pengulangan'),
                                ),
                            ],
                          ),
                        );
                      },
                    ),
              ],
            ),
          ),
    ],
  );
}

class StudentKnowledgePage extends ConsumerWidget {
  const StudentKnowledgePage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => StudentPageLayout(
    children: [
      const StudentSectionHeading(
        'Pengetahuan',
        subtitle: 'Materi dan dokumen yang tersedia untuk pembelajaran Anda.',
      ),
      ref
          .watch(edukasiProvider)
          .when(
            loading: () => const StudentAsyncState(
              message: 'Memuat materi yang tersedia…',
              loading: true,
            ),
            error: (_, _) => StudentAsyncState(
              message: 'Materi belum dapat dimuat.',
              onRetry: () => ref.invalidate(edukasiProvider),
            ),
            data: (items) {
              if (items.any((item) => item.sourceType == 'local_fallback')) {
                return StudentAsyncState(
                  message:
                      'Layanan materi belum tersedia. Coba muat ulang beberapa saat lagi.',
                  onRetry: () => ref.invalidate(edukasiProvider),
                );
              }
              final visible = items.where(_visibleMaterial).toList();
              if (visible.isEmpty) {
                return const StudentAsyncState(
                  message: 'Belum ada materi yang tersedia.',
                );
              }
              return Column(
                children: [
                  for (final item in visible) ...[
                    StudentPanel(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          StudentItemLayout(
                            leading: Icon(
                              item.type == 'video'
                                  ? Icons.play_circle_outline
                                  : Icons.description_outlined,
                              color: StudentWebTheme.teal,
                            ),
                            body: Text(
                              item.title,
                              style: Theme.of(context).textTheme.titleMedium,
                            ),
                            trailing: Text(
                              resourceTypeLabel(item.type),
                              style: Theme.of(context).textTheme.bodySmall,
                            ),
                          ),
                          const SizedBox(height: 9),
                          Text(item.shortSummary ?? item.description),
                          const SizedBox(height: 12),
                          Text(
                            '${item.category} · ${item.level}',
                            style: Theme.of(context).textTheme.bodySmall,
                          ),
                          if (_safeResourceUri(item) != null) ...[
                            const SizedBox(height: 10),
                            TextButton.icon(
                              onPressed: () => launchUrl(
                                _safeResourceUri(item)!,
                                mode: LaunchMode.externalApplication,
                              ),
                              icon: const Icon(Icons.open_in_new),
                              label: const Text('Buka materi'),
                            ),
                          ],
                        ],
                      ),
                    ),
                    const SizedBox(height: 10),
                  ],
                ],
              );
            },
          ),
    ],
  );
}

Uri? _safeResourceUri(LearningModule item) {
  final value = item.fileUrl ?? item.videoUrl;
  if (value == null) return null;
  final uri = Uri.tryParse(value);
  return uri != null && (uri.scheme == 'https' || uri.scheme == 'http')
      ? uri
      : null;
}

class StudentProfilePage extends ConsumerWidget {
  const StudentProfilePage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authProvider);
    final user = auth.user;
    return StudentPageLayout(
      children: [
        const StudentSectionHeading(
          'Profil',
          subtitle: 'Akun mahasiswa PharmVR Anda.',
        ),
        StudentPanel(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const CircleAvatar(radius: 28, child: Icon(Icons.person_outline)),
              const SizedBox(height: 16),
              Text(
                user?.name ?? 'Mahasiswa',
                style: Theme.of(context).textTheme.headlineMedium,
              ),
              const SizedBox(height: 8),
              Text(user?.email ?? 'Email belum tersedia'),
              const Divider(height: 30),
              _ProfileField(
                'Peran',
                user?.role == 'student' ? 'Mahasiswa' : 'Peran belum tersedia',
              ),
              _ProfileField('Institusi', user?.organization ?? 'Belum diisi'),
              _ProfileField('Nomor mahasiswa', user?.nim ?? 'Belum diisi'),
              const SizedBox(height: 18),
              OutlinedButton.icon(
                onPressed: () async {
                  await ref.read(authProvider.notifier).logout();
                  if (context.mounted) context.go('/login');
                },
                icon: const Icon(Icons.logout),
                label: const Text('Keluar'),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _ProfileField extends StatelessWidget {
  const _ProfileField(this.label, this.value);
  final String label;
  final String value;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 16),
    child: LayoutBuilder(
      builder: (context, box) {
        final labelWidget = Text(
          label,
          style: Theme.of(context).textTheme.bodySmall,
        );
        if (box.maxWidth < 560 ||
            MediaQuery.textScalerOf(context).scale(1) >= 1.6) {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [labelWidget, const SizedBox(height: 4), Text(value)],
          );
        }
        return Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(width: 150, child: labelWidget),
            Expanded(child: Text(value)),
          ],
        );
      },
    ),
  );
}

class StudentRouteErrorPage extends StatelessWidget {
  const StudentRouteErrorPage({required this.message, super.key});
  final String message;
  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 460),
        child: StudentAsyncState(
          message: message,
          onRetry: () => context.go('/dashboard'),
        ),
      ),
    ),
  );
}
