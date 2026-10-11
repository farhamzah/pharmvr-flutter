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
          'Simulation',
          subtitle:
              'Choose a scene to check mode, device support, and live backend launch readiness.',
        ),
        ref
            .watch(productionJourneyProvider)
            .when(
              loading: () => const StudentAsyncState(
                message: 'Checking scene availability…',
                loading: true,
              ),
              error: (_, _) => StudentAsyncState(
                message: 'Simulation availability could not be checked.',
                onRetry: () => ref.invalidate(productionJourneyProvider),
              ),
              data: (scenes) => Column(
                children: [
                  for (final (index, scene) in scenes.indexed) ...[
                    _SceneTile(scene: scene, index: index + 1),
                    if (scene.unlocked == true &&
                        (scene.nextAction == 'launch_vr' ||
                            scene.nextAction == 'continue_vr'))
                      Align(
                        alignment: Alignment.centerRight,
                        child: TextButton.icon(
                          onPressed: () =>
                              context.go('/simulation/${scene.slug}'),
                          icon: const Icon(Icons.open_in_new),
                          label: const Text('Check launch'),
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
        children: [StudentAsyncState(message: 'Unknown scene.')],
      );
    }
    final readiness = ref.watch(launchReadinessProvider(slug));
    final session = ref.watch(studentWebSessionSnapshotProvider);
    return StudentPageLayout(
      children: [
        TextButton.icon(
          onPressed: () => context.go('/simulation'),
          icon: const Icon(Icons.arrow_back),
          label: const Text('All simulations'),
        ),
        StudentSectionHeading(
          productionScenes.firstWhere((item) => item.slug == slug).title,
          subtitle: 'WebXR launch workspace · immersive scene',
        ),
        readiness.when(
          loading: () => const StudentAsyncState(
            message: 'Checking live launch readiness…',
            loading: true,
          ),
          error: (_, _) => StudentAsyncState(
            message:
                'Launch readiness is unavailable. No launch can be offered.',
            onRetry: () => ref.invalidate(launchReadinessProvider(slug)),
          ),
          data: (state) => session.when(
            loading: () => const StudentAsyncState(
              message: 'Checking the current WebXR session…',
              loading: true,
            ),
            error: (_, _) => StudentAsyncState(
              message:
                  'Session status unavailable. Refresh before opening WebXR.',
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
                        const _Eyebrow('SESSION'),
                        const SizedBox(height: 12),
                        Text(
                          isResume
                              ? 'Resume immersive session'
                              : intent == StudentWebSessionIntent.start
                              ? 'Start new immersive session'
                              : 'Session status needs review',
                          style: Theme.of(context).textTheme.headlineMedium,
                        ),
                        const SizedBox(height: 10),
                        Text(
                          'Mode: Desktop WebXR · Quest 3: ${state.quest3Connected
                              ? 'connected'
                              : state.quest3Paired
                              ? 'paired, disconnected'
                              : 'not paired'}',
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Pre-test: ${state.preTestCompleted ? 'Complete' : 'not complete'} · ${vrStatusLabel(state.vrStatus)}',
                        ),
                        const SizedBox(height: 8),
                        Text(switch (intent) {
                          StudentWebSessionIntent.resume =>
                            'The current WebXR session matches this scene. WebXR will validate it again after handoff.',
                          StudentWebSessionIntent.start =>
                            'The backend permits a new WebXR session for this scene.',
                          StudentWebSessionIntent.refresh =>
                            'The active session could not be verified. Refresh session status before continuing.',
                          StudentWebSessionIntent.unavailable =>
                            'A new session or matching active session is unavailable for this scene.',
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
                            label: const Text('Refresh session status'),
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
                                  ? 'Session unavailable'
                                  : studentQaPresentation
                                  ? isResume
                                        ? 'Resume disabled in QA preview'
                                        : 'Start disabled in QA preview'
                                  : isResume
                                  ? 'Resume in WebXR'
                                  : 'Start in WebXR',
                            ),
                          ),
                        const SizedBox(height: 8),
                        const Text(
                          'A secure backend handoff opens the existing WebXR application.',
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
                    'Readiness checklist',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  const SizedBox(height: 10),
                  StudentPanel(
                    child: Column(
                      children: [
                        if (state.checklist.isEmpty)
                          const Text(
                            'No checklist was supplied by the backend.',
                          ),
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
        'Assessments',
        subtitle:
            'Pre-tests and post-tests are opened only through their backend availability.',
      ),
      ref
          .watch(productionJourneyProvider)
          .when(
            loading: () => const StudentAsyncState(
              message: 'Checking assessment availability…',
              loading: true,
            ),
            error: (_, _) => StudentAsyncState(
              message: 'Assessment availability could not be checked.',
              onRetry: () => ref.invalidate(productionJourneyProvider),
            ),
            data: (scenes) => Column(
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
                          '${scene.pretestLabel}  •  ${scene.posttestLabel}',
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
                              child: const Text('Pre-test details'),
                            ),
                            OutlinedButton(
                              onPressed: scene.unlocked == true
                                  ? () => context.go(
                                      '/assessments/${scene.slug}/post',
                                    )
                                  : null,
                              child: const Text('Post-test details'),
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
        children: [StudentAsyncState(message: 'Assessment not found.')],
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
          label: const Text('All assessments'),
        ),
        metadata.when(
          loading: () => const StudentAsyncState(
            message: 'Checking assessment details…',
            loading: true,
          ),
          error: (_, _) => StudentAsyncState(
            message: 'Assessment details are unavailable.',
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
                        'Score: ${_result!.totalQuestions > 0 && _result!.percentage.isNotEmpty ? _result!.percentage : 'Status unavailable'} · Attempt ${_result!.attemptNumber}',
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Return to your learning journey to review the next available action.',
                      ),
                      const SizedBox(height: 16),
                      OutlinedButton(
                        onPressed: () => context.go('/module/${widget.slug}'),
                        child: const Text('Return to scene'),
                      ),
                    ],
                  ),
                )
              else if (_attemptId == null)
                StudentPanel(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(assessment.description),
                      const SizedBox(height: 12),
                      Text(
                        '${assessment.totalQuestions} ${assessment.totalQuestions == 1 ? 'question' : 'questions'} · ${assessment.estimatedDuration}',
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Latest attempt: ${attemptStatusLabel(assessment.attemptInfo.status)}',
                      ),
                      if (assessment.attemptInfo.hasPassed)
                        Text(
                          'Historical ${widget.type == 'pre' ? 'pre-test' : 'post-test'} pass: recorded',
                        ),
                      if (assessment.attemptInfo.hasPreviousAttempt)
                        Text(
                          'Latest backend score: ${assessment.attemptInfo.latestScore?.toString() ?? 'unavailable'}',
                        ),
                      const SizedBox(height: 8),
                      Text(
                        assessment.eligibilityMessage ??
                            assessment.recommendedAction,
                      ),
                      const SizedBox(height: 18),
                      if (assessment.attemptInfo.latestCompletedResult !=
                          null) ...[
                        OutlinedButton.icon(
                          onPressed: () => context.go(
                            '/assessments/${widget.slug}/${widget.type}?saved=true',
                          ),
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
                                !_busy
                            ? () => _start(assessment)
                            : null,
                        child: Text(
                          studentQaPresentation
                              ? 'Attempt disabled in QA preview'
                              : _busy
                              ? 'Starting…'
                              : 'Start assessment',
                        ),
                      ),
                    ],
                  ),
                )
              else if (_questions.isEmpty)
                const StudentAsyncState(
                  message:
                      'No questions were returned. Your attempt is not submitted.',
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
          const _Eyebrow('ASSESSMENT IN PROGRESS'),
          const SizedBox(height: 10),
          Text(
            'Question ${_index + 1} of ${_questions.length}',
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
                child: const Text('Previous'),
              ),
              if (_index < _questions.length - 1)
                FilledButton(
                  onPressed: !_busy ? () => setState(() => _index++) : null,
                  child: const Text('Next'),
                )
              else
                FilledButton(
                  onPressed: !_busy && _answers.length == _questions.length
                      ? _submit
                      : null,
                  child: Text(_busy ? 'Submitting…' : 'Submit answers'),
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
        'Progress',
        subtitle:
            'Recorded training activity and results. VR telemetry is activity, not a mastery score.',
      ),
      ref
          .watch(productionPathReportProvider)
          .when(
            loading: () => const StudentAsyncState(
              message: 'Loading your verified report…',
              loading: true,
            ),
            error: (_, _) => StudentAsyncState(
              message: 'Your report could not be loaded.',
              onRetry: () => ref.invalidate(productionPathReportProvider),
            ),
            data: (report) => Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                StudentPanel(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const _Eyebrow('PRODUCTION PATH'),
                      const SizedBox(height: 10),
                      Text(
                        report.totalScenes > 0
                            ? 'Module Completion: ${report.completedScenes} of ${report.totalScenes} scenes'
                            : 'Module Completion: Status unavailable',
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
                            'Assessment results',
                            style: Theme.of(context).textTheme.titleLarge,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            report.averageScorePercent == null
                                ? 'No average score reported.'
                                : 'Backend reported average: ${report.averageScorePercent!.round()}%',
                          ),
                        ],
                      ),
                    ),
                    StudentPanel(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'VR activity',
                            style: Theme.of(context).textTheme.titleLarge,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            '${report.totalHotspotsVisited} hotspots visited · '
                            '${report.totalReflectionsCompleted} reflections recorded',
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 22),
                Text(
                  'Scene timeline',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 10),
                if (report.sceneResults.isEmpty)
                  const StudentAsyncState(
                    message: 'No scene results have been recorded yet.',
                  ),
                for (final result in report.sceneResults) ...[
                  StudentPanel(
                    child: ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: Icon(
                        result.completed
                            ? Icons.check_circle_outline
                            : Icons.pending_outlined,
                        color: result.completed
                            ? StudentWebTheme.green
                            : StudentWebTheme.muted,
                      ),
                      title: Text(result.title),
                      subtitle: Text(
                        result.completedAt == null
                            ? 'No completion date reported'
                            : 'Recorded ${result.completedAt!.toLocal().toString().split('.').first}',
                      ),
                      trailing: Text(
                        result.scorePercent == null
                            ? '—'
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
                        message: 'Retake status unavailable.',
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
                                'Retake options',
                                style: Theme.of(context).textTheme.titleLarge,
                              ),
                              const SizedBox(height: 8),
                              Text(
                                remediation == null
                                    ? 'No retake action is currently reported.'
                                    : '${remediation.title}: post-test retake options are available.',
                              ),
                              if (remediation != null)
                                TextButton(
                                  onPressed: () => context.go(
                                    '/assessments/${remediation.slug}/post',
                                  ),
                                  child: const Text('Review retake options'),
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
        'Knowledge',
        subtitle: 'Student-accessible course materials and documents.',
      ),
      ref
          .watch(edukasiProvider)
          .when(
            loading: () => const StudentAsyncState(
              message: 'Loading available resources…',
              loading: true,
            ),
            error: (_, _) => StudentAsyncState(
              message: 'Resources could not be loaded.',
              onRetry: () => ref.invalidate(edukasiProvider),
            ),
            data: (items) {
              if (items.any((item) => item.sourceType == 'local_fallback')) {
                return const StudentAsyncState(
                  message:
                      'The education service is unavailable. Resources cannot be verified right now.',
                );
              }
              final visible = items.where(_visibleMaterial).toList();
              if (visible.isEmpty) {
                return const StudentAsyncState(
                  message: 'No resources are available yet.',
                );
              }
              return Column(
                children: [
                  for (final item in visible) ...[
                    StudentPanel(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Icon(
                                item.type == 'video'
                                    ? Icons.play_circle_outline
                                    : Icons.description_outlined,
                                color: StudentWebTheme.teal,
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Text(
                                  item.title,
                                  style: Theme.of(
                                    context,
                                  ).textTheme.titleMedium,
                                ),
                              ),
                              Text(
                                resourceTypeLabel(item.type),
                                style: Theme.of(context).textTheme.bodySmall,
                              ),
                            ],
                          ),
                          const SizedBox(height: 9),
                          Text(
                            item.shortSummary ?? item.description,
                            maxLines: 3,
                            overflow: TextOverflow.ellipsis,
                          ),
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
                              label: const Text('Open resource'),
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
          'Profile',
          subtitle: 'Your PharmVR student account.',
        ),
        StudentPanel(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const CircleAvatar(radius: 28, child: Icon(Icons.person_outline)),
              const SizedBox(height: 16),
              Text(
                user?.name ?? 'Learner',
                style: Theme.of(context).textTheme.headlineMedium,
              ),
              const SizedBox(height: 8),
              Text(user?.email ?? 'Email unavailable'),
              const Divider(height: 30),
              _ProfileField('Role', user?.role ?? 'Unavailable'),
              _ProfileField(
                'Institution',
                user?.organization ?? 'Not provided',
              ),
              _ProfileField('Student number', user?.nim ?? 'Not provided'),
              const SizedBox(height: 18),
              OutlinedButton.icon(
                onPressed: () async {
                  await ref.read(authProvider.notifier).logout();
                  if (context.mounted) context.go('/login');
                },
                icon: const Icon(Icons.logout),
                label: const Text('Log out'),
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
    padding: const EdgeInsets.only(bottom: 12),
    child: Row(
      children: [
        SizedBox(
          width: 130,
          child: Text(label, style: Theme.of(context).textTheme.bodySmall),
        ),
        Expanded(child: Text(value)),
      ],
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
