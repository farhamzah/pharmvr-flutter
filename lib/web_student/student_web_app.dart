import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../features/auth/presentation/providers/auth_provider.dart';
import 'student_web_pages.dart';
import 'student_saved_result_page.dart';
import 'student_qa_fixture.dart';
import 'student_web_shell.dart';
import 'student_web_theme.dart';

final studentWebRouter = GoRouter(
  initialLocation: '/dashboard',
  routes: [
    GoRoute(path: '/', redirect: (_, _) => '/dashboard'),
    GoRoute(
      path: '/login',
      redirect: studentQaPresentation ? (_, _) => '/dashboard' : null,
      builder: (_, _) => const StudentLoginPage(),
    ),
    ShellRoute(
      builder: (context, state, child) => StudentWebGate(
        child: StudentWebShell(location: state.uri.path, child: child),
      ),
      routes: [
        GoRoute(
          path: '/dashboard',
          builder: (_, _) => const StudentDashboardPage(),
        ),
        GoRoute(path: '/learn', builder: (_, _) => const StudentLearnPage()),
        GoRoute(
          path: '/journey',
          builder: (_, _) => const StudentJourneyPage(),
        ),
        GoRoute(
          path: '/module/:slug',
          builder: (_, state) =>
              StudentModulePage(slug: state.pathParameters['slug']!),
        ),
        GoRoute(
          path: '/simulation',
          builder: (_, _) => const StudentSimulationPage(),
        ),
        GoRoute(
          path: '/simulation/:slug',
          builder: (_, state) =>
              StudentSimulationPage(slug: state.pathParameters['slug']!),
        ),
        GoRoute(
          path: '/assessments',
          builder: (_, _) => const StudentAssessmentsPage(),
        ),
        GoRoute(
          path: '/assessments/:slug/:type',
          builder: (_, state) => state.uri.queryParameters['saved'] == 'true'
              ? StudentSavedResultPage(
                  slug: state.pathParameters['slug']!,
                  type: state.pathParameters['type']!,
                )
              : StudentAssessmentPage(
                  slug: state.pathParameters['slug']!,
                  type: state.pathParameters['type']!,
                ),
        ),
        GoRoute(
          path: '/progress',
          builder: (_, _) => const StudentProgressPage(),
        ),
        GoRoute(
          path: '/knowledge',
          builder: (_, _) => const StudentKnowledgePage(),
        ),
        GoRoute(
          path: '/profile',
          builder: (_, _) => const StudentProfilePage(),
        ),
        if (studentQaPresentation)
          GoRoute(
            path: '/qa/:kind',
            builder: (_, state) =>
                StudentQaStatePage(kind: state.pathParameters['kind']!),
          ),
      ],
    ),
  ],
  errorBuilder: (_, state) => StudentRouteErrorPage(
    message: state.error?.toString() ?? 'Halaman tidak tersedia',
  ),
);

class StudentWebApp extends ConsumerStatefulWidget {
  const StudentWebApp({super.key});

  @override
  ConsumerState<StudentWebApp> createState() => _StudentWebAppState();
}

class _StudentWebAppState extends ConsumerState<StudentWebApp> {
  bool _restoringSession = true;

  @override
  void initState() {
    super.initState();
    Future.microtask(() async {
      try {
        await ref.read(authProvider.notifier).checkAuth();
      } finally {
        if (mounted) setState(() => _restoringSession = false);
      }
    });
  }

  @override
  Widget build(BuildContext context) => MaterialApp.router(
    title: 'PharmVR Student',
    debugShowCheckedModeBanner: false,
    theme: StudentWebTheme.theme,
    routerConfig: studentWebRouter,
    builder: (context, child) => _restoringSession
        ? const Scaffold(
            body: Center(
              child: CircularProgressIndicator(
                semanticsLabel: 'Memulihkan sesi',
              ),
            ),
          )
        : child ?? const SizedBox.shrink(),
  );
}

class StudentWebGate extends ConsumerWidget {
  const StudentWebGate({required this.child, super.key});
  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authProvider);
    if (auth.isLoading) {
      return const Scaffold(
        body: Center(
          child: CircularProgressIndicator(semanticsLabel: 'Memeriksa sesi'),
        ),
      );
    }
    if (!auth.isAuthenticated) {
      return const StudentLoginPage();
    }
    return KeyedSubtree(key: ValueKey(auth.sessionGeneration), child: child);
  }
}

class StudentQaStatePage extends StatelessWidget {
  const StudentQaStatePage({required this.kind, super.key});
  final String kind;

  @override
  Widget build(BuildContext context) => StudentPageLayout(
    children: [
      StudentSectionHeading(
        kind == 'loading' ? 'Status pemuatan' : 'Status kesalahan',
        subtitle: 'Pratinjau sintetis · tanpa panggilan backend',
      ),
      StudentAsyncState(
        message: kind == 'loading'
            ? 'Memeriksa catatan belajar Anda…'
            : 'Catatan belajar Anda tidak dapat dimuat.',
        loading: kind == 'loading',
        onRetry: kind == 'loading' ? null : () {},
      ),
    ],
  );
}
