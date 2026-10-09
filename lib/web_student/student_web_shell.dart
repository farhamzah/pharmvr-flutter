import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../features/auth/presentation/providers/auth_provider.dart';
import 'student_web_theme.dart';
import 'student_qa_fixture.dart';

const studentSections = <({String path, String label, IconData icon})>[
  (
    path: '/dashboard',
    label: 'Dashboard',
    icon: Icons.space_dashboard_outlined,
  ),
  (path: '/learn', label: 'Learn', icon: Icons.menu_book_outlined),
  (path: '/simulation', label: 'Simulation', icon: Icons.view_in_ar_outlined),
  (path: '/assessments', label: 'Assessments', icon: Icons.fact_check_outlined),
  (path: '/progress', label: 'Progress', icon: Icons.insights_outlined),
  (path: '/knowledge', label: 'Knowledge', icon: Icons.library_books_outlined),
  (path: '/profile', label: 'Profile', icon: Icons.person_outline),
];

class StudentWebShell extends ConsumerStatefulWidget {
  const StudentWebShell({
    required this.location,
    required this.child,
    super.key,
  });
  final String location;
  final Widget child;

  @override
  ConsumerState<StudentWebShell> createState() => _StudentWebShellState();
}

class _StudentWebShellState extends ConsumerState<StudentWebShell> {
  bool _collapsed = false;

  String get _activeSectionPath =>
      widget.location == '/journey' || widget.location.startsWith('/module/')
      ? '/learn'
      : widget.location;

  @override
  Widget build(BuildContext context) {
    final width = MediaQuery.sizeOf(context).width;
    final desktop = width >= 1024;
    final tablet = width >= 600 && !desktop;
    final sectionPath = _activeSectionPath;
    final section = studentSections.firstWhere(
      (item) =>
          sectionPath == item.path || sectionPath.startsWith('${item.path}/'),
      orElse: () => studentSections.first,
    );
    final title = switch (widget.location) {
      '/journey' => 'Learning journey',
      _ when widget.location.startsWith('/module/') => 'Scene workspace',
      _ when widget.location.startsWith('/simulation/') => 'Simulation launch',
      _ when widget.location.startsWith('/assessments/') =>
        'Assessment workspace',
      _ => section.label,
    };

    return Scaffold(
      drawer: desktop ? null : Drawer(child: _navigation(context, false)),
      body: SafeArea(
        child: Row(
          children: [
            if (desktop)
              SizedBox(
                width: _collapsed ? 82 : 240,
                child: _navigation(context, _collapsed),
              ),
            if (tablet)
              NavigationRail(
                backgroundColor: StudentWebTheme.surface,
                selectedIndex: studentSections.indexOf(section),
                labelType: NavigationRailLabelType.none,
                minWidth: 72,
                onDestinationSelected: (index) =>
                    context.go(studentSections[index].path),
                destinations: [
                  for (final item in studentSections)
                    NavigationRailDestination(
                      icon: Tooltip(
                        message: item.label,
                        child: Icon(item.icon),
                      ),
                      label: Text(item.label),
                    ),
                ],
              ),
            Expanded(
              child: Column(
                children: [
                  if (studentQaPresentation)
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 24,
                        vertical: 7,
                      ),
                      color: StudentWebTheme.warningBackground,
                      child: const Text(
                        'SYNTHETIC QA PREVIEW  ·  No learner record or backend request',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: StudentWebTheme.warning,
                          letterSpacing: 0.6,
                        ),
                      ),
                    ),
                  Container(
                    constraints: const BoxConstraints(minHeight: 82),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 24,
                      vertical: 12,
                    ),
                    decoration: const BoxDecoration(
                      color: StudentWebTheme.surface,
                      border: Border(
                        bottom: BorderSide(color: StudentWebTheme.line),
                      ),
                    ),
                    child: Row(
                      children: [
                        if (!desktop)
                          Builder(
                            builder: (context) => IconButton(
                              tooltip: 'Open navigation',
                              icon: const Icon(Icons.menu),
                              onPressed: () =>
                                  Scaffold.of(context).openDrawer(),
                            ),
                          ),
                        if (desktop)
                          IconButton(
                            tooltip: _collapsed
                                ? 'Expand sidebar'
                                : 'Collapse sidebar',
                            icon: Icon(
                              _collapsed ? Icons.menu_open : Icons.menu,
                            ),
                            onPressed: () =>
                                setState(() => _collapsed = !_collapsed),
                          ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Student workspace / ${section.label}',
                                style: Theme.of(context).textTheme.bodySmall,
                              ),
                              Text(
                                title,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: Theme.of(context).textTheme.titleLarge,
                              ),
                            ],
                          ),
                        ),
                        if (width >= 700)
                          Text(
                            'PHARMVR  /  LEARNER',
                            style: Theme.of(context).textTheme.bodySmall,
                          ),
                      ],
                    ),
                  ),
                  Expanded(child: widget.child),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _navigation(BuildContext context, bool collapsed) {
    final auth = ref.watch(authProvider);
    final activeSectionPath = _activeSectionPath;
    return Container(
      color: StudentWebTheme.surface,
      child: Column(
        children: [
          Padding(
            padding: EdgeInsets.fromLTRB(collapsed ? 14 : 24, 25, 14, 24),
            child: Row(
              children: [
                Container(
                  width: 42,
                  height: 42,
                  decoration: BoxDecoration(
                    color: StudentWebTheme.deepTeal,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  alignment: Alignment.center,
                  child: const Icon(
                    Icons.science_outlined,
                    color: Colors.white,
                  ),
                ),
                if (!collapsed) ...[
                  const SizedBox(width: 12),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'PharmVR',
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.w800,
                            color: StudentWebTheme.ink,
                          ),
                        ),
                        Text(
                          'STUDENT WEB',
                          style: TextStyle(
                            fontSize: 10,
                            letterSpacing: 1.4,
                            color: StudentWebTheme.muted,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
          const Divider(height: 1),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 20),
              children: [
                if (!collapsed)
                  const Padding(
                    padding: EdgeInsets.fromLTRB(13, 0, 0, 12),
                    child: Text(
                      'WORKSPACE',
                      style: TextStyle(
                        fontSize: 11,
                        letterSpacing: 1.2,
                        color: StudentWebTheme.muted,
                      ),
                    ),
                  ),
                for (final item in studentSections)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 5),
                    child: Tooltip(
                      message: item.label,
                      child: Semantics(
                        selected:
                            activeSectionPath == item.path ||
                            activeSectionPath.startsWith('${item.path}/'),
                        child: ListTile(
                          minVerticalPadding: 12,
                          selected:
                              activeSectionPath == item.path ||
                              activeSectionPath.startsWith('${item.path}/'),
                          selectedTileColor: StudentWebTheme.paleTeal,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(11),
                          ),
                          leading: Icon(item.icon),
                          title: collapsed ? null : Text(item.label),
                          onTap: () {
                            if (Scaffold.maybeOf(context)?.isDrawerOpen ==
                                true) {
                              Navigator.of(context).pop();
                            }
                            context.go(item.path);
                          },
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
          const Divider(height: 1),
          Padding(
            padding: const EdgeInsets.all(12),
            child: Column(
              children: [
                if (!collapsed)
                  ListTile(
                    leading: const CircleAvatar(
                      child: Icon(Icons.person_outline),
                    ),
                    title: Text(
                      auth.user?.name ?? 'Learner',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    subtitle: const Text('Student account'),
                    onTap: () => context.go('/profile'),
                  ),
                ListTile(
                  leading: const Icon(Icons.logout),
                  title: collapsed ? null : const Text('Log out'),
                  onTap: () async {
                    await ref.read(authProvider.notifier).logout();
                    if (context.mounted) context.go('/login');
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class StudentPageLayout extends StatelessWidget {
  const StudentPageLayout({
    required this.children,
    this.maxWidth = 1180,
    super.key,
  });
  final List<Widget> children;
  final double maxWidth;

  @override
  Widget build(BuildContext context) => Align(
    alignment: Alignment.topCenter,
    child: ConstrainedBox(
      constraints: BoxConstraints(maxWidth: maxWidth),
      child: ListView(
        padding: EdgeInsets.symmetric(
          horizontal: MediaQuery.sizeOf(context).width < 700 ? 18 : 32,
          vertical: 30,
        ),
        children: children,
      ),
    ),
  );
}

class StudentPanel extends StatelessWidget {
  const StudentPanel({
    required this.child,
    this.padding = const EdgeInsets.all(24),
    super.key,
  });
  final Widget child;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) => Card(
    child: Padding(padding: padding, child: child),
  );
}

class StudentSectionHeading extends StatelessWidget {
  const StudentSectionHeading(this.title, {this.subtitle, super.key});
  final String title;
  final String? subtitle;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 16),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: Theme.of(context).textTheme.headlineMedium),
        if (subtitle != null) ...[
          const SizedBox(height: 6),
          Text(
            subtitle!,
            style: Theme.of(
              context,
            ).textTheme.bodyMedium?.copyWith(color: StudentWebTheme.muted),
          ),
        ],
      ],
    ),
  );
}

class StudentAsyncState extends StatelessWidget {
  const StudentAsyncState({
    required this.message,
    this.onRetry,
    this.loading = false,
    super.key,
  });
  final String message;
  final VoidCallback? onRetry;
  final bool loading;

  @override
  Widget build(BuildContext context) => StudentPanel(
    child: Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (loading)
          const CircularProgressIndicator()
        else
          const Icon(Icons.info_outline, color: StudentWebTheme.blue),
        const SizedBox(height: 14),
        Text(message, textAlign: TextAlign.center),
        if (onRetry != null) ...[
          const SizedBox(height: 14),
          OutlinedButton.icon(
            onPressed: onRetry,
            icon: const Icon(Icons.refresh),
            label: const Text('Try again'),
          ),
        ],
      ],
    ),
  );
}
