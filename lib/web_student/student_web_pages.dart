import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';

import '../features/assessment/data/repositories/assessment_repository.dart';
import '../features/assessment/domain/models/assessment_models.dart';
import '../features/assessment/presentation/providers/assessment_provider.dart';
import '../features/auth/presentation/providers/auth_provider.dart';
import '../features/dashboard/presentation/providers/dashboard_provider.dart';
import '../features/education/domain/models/learning_module.dart';
import '../features/education/presentation/providers/education_provider.dart';
import '../features/learner/application/production_journey_provider.dart';
import '../features/production_path_report/presentation/providers/production_path_report_provider.dart';
import '../features/vr_experience/application/secure_webxr_launcher.dart';
import 'student_assessment_type.dart';
import 'student_web_shell.dart';
import 'student_web_theme.dart';
import 'student_qa_fixture.dart';
import 'student_web_resume.dart';
import 'student_web_status.dart';
import 'student_web_components.dart';

part 'student_web_workspaces.dart';
part 'student_web_premium.dart';

class StudentLoginPage extends ConsumerStatefulWidget {
  const StudentLoginPage({super.key});

  @override
  ConsumerState<StudentLoginPage> createState() => _StudentLoginPageState();
}

class _StudentLoginPageState extends ConsumerState<StudentLoginPage> {
  final _form = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _password = TextEditingController();

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(authProvider);
    final wide = MediaQuery.sizeOf(context).width >= 850;
    return Scaffold(
      body: Row(
        children: [
          if (wide)
            Expanded(
              child: Container(
                height: double.infinity,
                padding: const EdgeInsets.all(64),
                decoration: const BoxDecoration(
                  gradient: LinearGradient(
                    colors: [StudentWebTheme.deepTeal, StudentWebTheme.blue],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'PHARMVR  /  STUDENT',
                      style: TextStyle(color: Colors.white70, letterSpacing: 2),
                    ),
                    const Spacer(),
                    const Text(
                      'Practice pharmaceutical production with purpose.',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 42,
                        fontWeight: FontWeight.w700,
                        height: 1.17,
                      ),
                    ),
                    const SizedBox(height: 22),
                    Text(
                      'A clear path from learning materials to assessment and immersive simulation.',
                      style: Theme.of(
                        context,
                      ).textTheme.bodyLarge?.copyWith(color: Colors.white70),
                    ),
                    const Spacer(),
                    const Text(
                      'Your learning record is verified by PharmVR.',
                      style: TextStyle(color: Colors.white70),
                    ),
                  ],
                ),
              ),
            ),
          Expanded(
            child: Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(28),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 410),
                  child: Form(
                    key: _form,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(
                          Icons.science_outlined,
                          size: 42,
                          color: StudentWebTheme.teal,
                        ),
                        const SizedBox(height: 26),
                        Text(
                          'Welcome back',
                          style: Theme.of(context).textTheme.headlineLarge,
                        ),
                        const SizedBox(height: 8),
                        const Text('Sign in to your learner workspace.'),
                        const SizedBox(height: 32),
                        TextFormField(
                          controller: _email,
                          keyboardType: TextInputType.emailAddress,
                          autofillHints: const [AutofillHints.email],
                          decoration: const InputDecoration(
                            labelText: 'Email address',
                          ),
                          validator: (value) =>
                              value == null || !value.contains('@')
                              ? 'Enter a valid email'
                              : null,
                        ),
                        const SizedBox(height: 16),
                        TextFormField(
                          controller: _password,
                          obscureText: true,
                          autofillHints: const [AutofillHints.password],
                          decoration: const InputDecoration(
                            labelText: 'Password',
                          ),
                          validator: (value) => value == null || value.isEmpty
                              ? 'Enter your password'
                              : null,
                          onFieldSubmitted: (_) => _submit(),
                        ),
                        if (auth.error != null) ...[
                          const SizedBox(height: 15),
                          Text(
                            auth.error!,
                            style: const TextStyle(color: Colors.red),
                          ),
                        ],
                        const SizedBox(height: 24),
                        SizedBox(
                          width: double.infinity,
                          child: FilledButton(
                            onPressed: auth.isLoading ? null : _submit,
                            child: Text(
                              auth.isLoading ? 'Signing in…' : 'Sign in',
                            ),
                          ),
                        ),
                        const SizedBox(height: 14),
                        const Text(
                          'Use your existing PharmVR account. Access and progress come from your training record.',
                          style: TextStyle(
                            color: StudentWebTheme.muted,
                            fontSize: 12,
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
  }

  Future<void> _submit() async {
    if (!(_form.currentState?.validate() ?? false)) return;
    await ref
        .read(authProvider.notifier)
        .login(_email.text.trim(), _password.text, true);
    if (mounted &&
        ref.read(authProvider).isAuthenticated &&
        GoRouterState.of(context).uri.path == '/login') {
      context.go('/dashboard');
    }
  }
}

class StudentLearnPage extends ConsumerWidget {
  const StudentLearnPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => StudentPageLayout(
    children: [
      const StudentSectionHeading(
        'Belajar',
        subtitle: 'Jelajahi alur produksi dan materi belajar yang tersedia.',
      ),
      const _LinkPanel(
        icon: Icons.route_outlined,
        title: 'Perjalanan produksi · 13 ruang',
        body:
            'Dari Hygiene hingga Finished Goods Warehouse. Periksa kesiapan setiap ruang melalui perjalanan belajar.',
        button: 'Jelajahi perjalanan',
        route: '/journey',
      ),
      const SizedBox(height: 22),
      Text('Ruang belajar Anda', style: Theme.of(context).textTheme.titleLarge),
      const SizedBox(height: 12),
      ref
          .watch(productionJourneyProvider)
          .when(
            loading: () => const StudentAsyncState(
              message: 'Memeriksa kesiapan ruang…',
              loading: true,
            ),
            error: (_, _) => StudentAsyncState(
              message: 'Kesiapan ruang belum tersedia.',
              onRetry: () => ref.invalidate(productionJourneyProvider),
            ),
            data: (scenes) {
              final scene = _currentScene(scenes);
              if (scene == null) {
                return StudentAsyncState(
                  message: scenes.isEmpty
                      ? 'Status ruang belum tersedia.'
                      : 'Semua posttest ruang tercatat lulus.',
                );
              }
              return _SceneTile(
                scene: scene,
                index:
                    productionScenes.indexWhere(
                      (item) => item.slug == scene.slug,
                    ) +
                    1,
              );
            },
          ),
      const SizedBox(height: 22),
      const _LinkPanel(
        icon: Icons.library_books_outlined,
        title: 'Materi belajar',
        body: 'Temukan bahan belajar yang tersedia untuk mahasiswa.',
        button: 'Buka pengetahuan',
        route: '/knowledge',
      ),
    ],
  );
}

class StudentModulePage extends ConsumerWidget {
  const StudentModulePage({required this.slug, super.key});
  final String slug;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final journey = ref.watch(productionJourneyProvider);
    final materials = ref.watch(edukasiProvider);
    return StudentPageLayout(
      children: [
        TextButton.icon(
          onPressed: () => context.go('/journey'),
          icon: const Icon(Icons.arrow_back),
          label: const Text('Perjalanan belajar'),
        ),
        journey.when(
          loading: () => const StudentAsyncState(
            message: 'Memeriksa ruang belajar…',
            loading: true,
          ),
          error: (_, _) => StudentAsyncState(
            message: 'Ruang ini belum dapat diperiksa.',
            onRetry: () => ref.invalidate(productionJourneyProvider),
          ),
          data: (scenes) {
            final scene = scenes.where((item) => item.slug == slug).firstOrNull;
            if (scene == null) {
              return const StudentAsyncState(message: 'Ruang tidak ditemukan.');
            }
            final sceneMaterials =
                materials.asData?.value
                    .where(
                      (item) =>
                          item.sourceType != 'local_fallback' &&
                          item.sceneSlug == slug &&
                          _visibleMaterial(item),
                    )
                    .toList() ??
                [];
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                StudentSectionHeading(
                  scene.title,
                  subtitle:
                      'Ruang ${productionScenes.indexWhere((item) => item.slug == slug) + 1} dari 13 · ${sceneProgressLabel(scene)}',
                ),
                const StudentEyebrow('DARI KONSEP KE PENGALAMAN'),
                const SizedBox(height: 12),
                StudentColumns(
                  primary: StudentPanel(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const _Eyebrow('KESIAPAN BELAJAR'),
                        const SizedBox(height: 9),
                        Text(
                          sceneAssessmentLabel(scene),
                          style: Theme.of(context).textTheme.titleLarge,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          scene.unlocked == true
                              ? 'Aktivitas berikutnya: ${nextActivityLabel(scene)}'
                              : scene.unlocked == false
                              ? 'Ruang ini terkunci sesuai persyaratan belajar.'
                              : 'Kesiapan belum tersedia. Muat ulang untuk memeriksa ruang ini.',
                        ),
                        if (!scene.contractError &&
                            ((scene.unlocked != false &&
                                    scene.nextAction == 'continue_vr') ||
                                (scene.unlocked == true &&
                                    const [
                                      'take_pretest',
                                      'take_posttest',
                                      'retake_posttest',
                                      'launch_vr',
                                      'continue_vr',
                                    ].contains(scene.nextAction)))) ...[
                          const SizedBox(height: 16),
                          FilledButton(
                            onPressed: () => _openAction(context, scene),
                            child: Text(nextActivityLabel(scene)),
                          ),
                        ],
                        if (scene.unlocked == null || scene.contractError) ...[
                          const SizedBox(height: 12),
                          OutlinedButton.icon(
                            onPressed: () =>
                                ref.invalidate(productionJourneyProvider),
                            icon: const Icon(Icons.refresh),
                            label: const Text('Periksa status'),
                          ),
                        ],
                        if (scene.pretestCompleted == true) ...[
                          const SizedBox(height: 12),
                          OutlinedButton(
                            onPressed: () =>
                                context.go('/assessments/${scene.slug}/pre'),
                            child: const Text('Detail pretest'),
                          ),
                        ],
                      ],
                    ),
                  ),
                  secondary: StudentPanel(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const StudentEyebrow('CATATAN RUANG'),
                        const SizedBox(height: 8),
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
                    ),
                  ),
                ),
                const SizedBox(height: 22),
                Text(
                  'Tahap belajar Anda',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 10),
                _StageStrip(
                  scene: scene,
                  hasMaterial: sceneMaterials.isNotEmpty,
                ),
                const SizedBox(height: 22),
                Text(
                  'Materi yang tersedia untuk ruang ini',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 10),
                materials.when(
                  loading: () => const StudentAsyncState(
                    message: 'Memuat materi ruang…',
                    loading: true,
                  ),
                  error: (_, _) => StudentAsyncState(
                    message: 'Materi ruang belum tersedia.',
                    onRetry: () => ref.invalidate(edukasiProvider),
                  ),
                  data: (items) => sceneMaterials.isEmpty
                      ? const StudentAsyncState(
                          message:
                              'Belum ada materi yang tersedia untuk ruang ini.',
                        )
                      : Column(
                          children: [
                            for (final item in sceneMaterials)
                              _MaterialTile(item: item),
                          ],
                        ),
                ),
              ],
            );
          },
        ),
      ],
    );
  }
}

void _openAction(BuildContext context, LearnerScene scene) {
  switch (scene.nextAction) {
    case 'take_pretest':
      context.go('/assessments/${scene.slug}/pre');
    case 'take_posttest':
    case 'retake_posttest':
      context.go('/assessments/${scene.slug}/post');
    case 'launch_vr':
    case 'continue_vr':
      context.go('/simulation/${scene.slug}');
  }
}

LearnerScene? _currentScene(List<LearnerScene> scenes) {
  // Navigation priority only. Review the existing session in the launch
  // workspace; sessionIntent still validates identity/context before Resume.
  for (final scene in scenes) {
    if (!scene.contractError &&
        scene.unlocked != false &&
        scene.nextAction == 'continue_vr') {
      return scene;
    }
  }
  for (final scene in scenes) {
    if (!scene.contractError &&
        scene.unlocked == true &&
        const [
          'take_pretest',
          'launch_vr',
          'take_posttest',
          'retake_posttest',
        ].contains(scene.nextAction)) {
      return scene;
    }
  }
  for (final scene in scenes) {
    if (scene.posttestPassed != true) return scene;
  }
  return null;
}

bool _visibleMaterial(LearningModule item) {
  final raw =
      '${item.status} ${item.title} ${item.description} ${item.shortSummary ?? ''}';
  return !raw.contains('CONTENT_VALIDATION_REQUIRED') &&
      item.status.toLowerCase() != 'locked';
}

class _Eyebrow extends StatelessWidget {
  const _Eyebrow(this.text);
  final String text;
  @override
  Widget build(BuildContext context) => Text(
    text,
    style: const TextStyle(
      fontSize: 11,
      letterSpacing: 1.4,
      color: StudentWebTheme.teal,
      fontWeight: FontWeight.w700,
    ),
  );
}

class _ResponsivePanels extends StatelessWidget {
  const _ResponsivePanels({required this.width, required this.children});
  final double width;
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      final columns =
          constraints.maxWidth >= 740 &&
              MediaQuery.textScalerOf(context).scale(1) < 1.6
          ? 2
          : 1;
      final tileWidth = (constraints.maxWidth - (columns - 1) * 14) / columns;
      return Wrap(
        spacing: 14,
        runSpacing: 14,
        children: [
          for (final child in children)
            SizedBox(width: tileWidth, child: child),
        ],
      );
    },
  );
}

class _LinkPanel extends StatelessWidget {
  const _LinkPanel({
    required this.icon,
    required this.title,
    required this.body,
    required this.button,
    required this.route,
  });
  final IconData icon;
  final String title;
  final String body;
  final String button;
  final String route;

  @override
  Widget build(BuildContext context) => StudentPanel(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, color: StudentWebTheme.teal, size: 30),
        const SizedBox(height: 15),
        Text(title, style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 8),
        Text(body),
        const SizedBox(height: 16),
        TextButton.icon(
          onPressed: () => context.go(route),
          icon: const Icon(Icons.arrow_forward),
          label: Text(button),
        ),
      ],
    ),
  );
}

class _SceneTile extends StatelessWidget {
  const _SceneTile({required this.scene, required this.index});
  final LearnerScene scene;
  final int index;
  @override
  Widget build(BuildContext context) => StudentPanel(
    child: StudentItemLayout(
      leading: CircleAvatar(
        backgroundColor: scene.unlocked == true
            ? StudentWebTheme.paleTeal
            : StudentWebTheme.canvas,
        child: Text(
          index.toString().padLeft(2, '0'),
          style: const TextStyle(color: StudentWebTheme.deepTeal),
        ),
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(scene.title, style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 4),
          Text(
            sceneProgressLabel(scene),
            style: Theme.of(context).textTheme.bodySmall,
          ),
          Text(
            sceneAssessmentLabel(scene),
            style: Theme.of(context).textTheme.bodySmall,
          ),
        ],
      ),
      trailing: scene.unlocked == true
          ? OutlinedButton(
              onPressed: () => context.go('/module/${scene.slug}'),
              child: const Text('Buka'),
            )
          : StudentStatusPill(
              scene.unlocked == null ? 'Status belum tersedia' : 'Terkunci',
              icon: scene.unlocked == null
                  ? Icons.help_outline
                  : Icons.lock_outline,
            ),
    ),
  );
}

class _StageStrip extends StatelessWidget {
  const _StageStrip({required this.scene, required this.hasMaterial});
  final LearnerScene scene;
  final bool hasMaterial;

  @override
  Widget build(BuildContext context) {
    final stages = <({String label, String status})>[
      if (hasMaterial) (label: 'Belajar', status: 'Materi tersedia'),
      (label: 'Pretest', status: studentPretestLabel(scene.pretestCompleted)),
      (label: 'Simulasi', status: vrStatusLabel(scene.vrStatus)),
      (label: 'Posttest', status: studentPosttestLabel(scene.posttestPassed)),
      if (scene.posttestPassed == true) (label: 'Hasil', status: 'Tercatat'),
      if (scene.nextAction == 'retake_posttest')
        (label: 'Pengulangan', status: 'Tinjau opsi'),
    ];
    return Wrap(
      spacing: 10,
      runSpacing: 10,
      children: [
        for (final stage in stages)
          Chip(
            label: Text('${stage.label} · ${stage.status}'),
            backgroundColor: StudentWebTheme.surface,
            side: const BorderSide(color: StudentWebTheme.line),
          ),
      ],
    );
  }
}

class _MaterialTile extends StatelessWidget {
  const _MaterialTile({required this.item});
  final LearningModule item;
  @override
  Widget build(BuildContext context) => StudentPanel(
    child: StudentItemLayout(
      leading: Icon(
        item.type == 'video'
            ? Icons.play_circle_outline
            : Icons.description_outlined,
        color: StudentWebTheme.blue,
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(item.title, style: Theme.of(context).textTheme.titleMedium),
          Text(
            '${resourceTypeLabel(item.type)} · ${item.category}',
            style: Theme.of(context).textTheme.bodySmall,
          ),
        ],
      ),
      trailing: OutlinedButton(
        onPressed: () => context.go('/knowledge'),
        child: const Text('Lihat'),
      ),
    ),
  );
}
