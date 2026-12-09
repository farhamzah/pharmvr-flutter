import 'dart:ui' show SemanticsRole;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../features/auth/presentation/providers/auth_provider.dart';
import 'student_web_theme.dart';
import 'student_qa_fixture.dart';

const studentSections = <({String path, String label, IconData icon})>[
  (path: '/dashboard', label: 'Beranda', icon: Icons.space_dashboard_outlined),
  (path: '/learn', label: 'Belajar', icon: Icons.menu_book_outlined),
  (path: '/simulation', label: 'Simulasi', icon: Icons.view_in_ar_outlined),
  (path: '/assessments', label: 'Asesmen', icon: Icons.fact_check_outlined),
  (path: '/progress', label: 'Progres', icon: Icons.insights_outlined),
  (
    path: '/knowledge',
    label: 'Pengetahuan',
    icon: Icons.library_books_outlined,
  ),
  (path: '/profile', label: 'Profil', icon: Icons.person_outline),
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
  bool _drawerOpen = false;
  bool _keyboardEntryPending = true;
  final _scaffoldKey = GlobalKey<ScaffoldState>();
  final _menuFocus = FocusNode(debugLabel: 'Student navigation menu');
  final _skipFocus = FocusNode(debugLabel: 'Skip student navigation');
  final _mainFocus = FocusNode(
    debugLabel: 'Student main content',
    skipTraversal: true,
  );

  @override
  void initState() {
    super.initState();
    _skipFocus.addListener(_focusChanged);
    _mainFocus.addListener(_focusChanged);
  }

  void _focusChanged() {
    if (_skipFocus.hasFocus) _keyboardEntryPending = false;
    setState(() {});
  }

  KeyEventResult _enterWithKeyboard(FocusNode node, KeyEvent event) {
    if (!_keyboardEntryPending || event is! KeyDownEvent) {
      return KeyEventResult.ignored;
    }
    // A nested route can initially own the focus scope. Honor the first Tab
    // explicitly, rather than requesting focus during route construction.
    _keyboardEntryPending = false;
    if (event.logicalKey == LogicalKeyboardKey.tab &&
        !HardwareKeyboard.instance.isShiftPressed) {
      _skipFocus.requestFocus();
      return KeyEventResult.handled;
    }
    return KeyEventResult.ignored;
  }

  @override
  void dispose() {
    _menuFocus.dispose();
    _skipFocus.dispose();
    _mainFocus.dispose();
    super.dispose();
  }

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
      '/journey' => 'Perjalanan belajar',
      _ when widget.location.startsWith('/module/') => 'Ruang belajar',
      _ when widget.location.startsWith('/simulation/') => 'Persiapan simulasi',
      _ when widget.location.startsWith('/assessments/') => 'Ruang asesmen',
      _ => section.label,
    };

    return Scaffold(
      key: _scaffoldKey,
      onDrawerChanged: (open) {
        setState(() => _drawerOpen = open);
        if (!open) _menuFocus.requestFocus();
      },
      drawer: desktop
          ? null
          : Drawer(
              semanticLabel: 'Navigasi ruang belajar',
              child: _navigation(context, false, drawer: true),
            ),
      body: SafeArea(
        child: _keyboardNavigation(
          Row(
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
                          excludeFromSemantics: true,
                          child: Icon(item.icon),
                        ),
                        label: Semantics(
                          label: _destinationLabel(item.path, item.label),
                          excludeSemantics: true,
                          child: Text(item.label),
                        ),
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
                      child: LayoutBuilder(
                        builder: (context, constraints) {
                          final navigationButton = !desktop
                              ? MergeSemantics(
                                  key: const ValueKey('student-menu-toggle'),
                                  child: Semantics(
                                    expanded: _drawerOpen,
                                    child: IconButton(
                                      focusNode: _menuFocus,
                                      tooltip: 'Buka navigasi',
                                      icon: const Icon(Icons.menu),
                                      onPressed: () => _scaffoldKey.currentState
                                          ?.openDrawer(),
                                    ),
                                  ),
                                )
                              : IconButton(
                                  tooltip: _collapsed
                                      ? 'Perluas sidebar'
                                      : 'Ringkas sidebar',
                                  icon: Icon(
                                    _collapsed ? Icons.menu_open : Icons.menu,
                                  ),
                                  onPressed: () =>
                                      setState(() => _collapsed = !_collapsed),
                                );
                          final contextTitle = Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Ruang belajar / ${section.label}',
                                style: Theme.of(context).textTheme.bodySmall,
                              ),
                              Semantics(
                                header: true,
                                child: Text(
                                  title,
                                  style: Theme.of(context).textTheme.titleLarge,
                                ),
                              ),
                            ],
                          );
                          // Give enlarged headings the full content width instead
                          // of squeezing words beside the navigation control.
                          if (constraints.maxWidth < 360 &&
                              MediaQuery.textScalerOf(context).scale(1) >=
                                  1.5) {
                            return Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [navigationButton, contextTitle],
                            );
                          }
                          return Row(
                            children: [
                              navigationButton,
                              const SizedBox(width: 10),
                              Expanded(child: contextTitle),
                              if (width >= 1100 &&
                                  MediaQuery.textScalerOf(context).scale(1) <
                                      1.6)
                                Text(
                                  'PENDIDIKAN FARMASI',
                                  style: Theme.of(context).textTheme.bodySmall,
                                ),
                            ],
                          );
                        },
                      ),
                    ),
                    // The nested route's modal semantics must not suppress the
                    // shell header/navigation that precede it in paint order.
                    Expanded(
                      child: FocusTraversalGroup(
                        child: Focus(
                          focusNode: _mainFocus,
                          includeSemantics: false,
                          child: Semantics(
                            key: const ValueKey('student-main-content'),
                            container: true,
                            explicitChildNodes: true,
                            role: SemanticsRole.main,
                            label: 'Konten utama',
                            focusable: true,
                            focused: _mainFocus.hasPrimaryFocus,
                            onFocus: _mainFocus.requestFocus,
                            child: DecoratedBox(
                              position: DecorationPosition.foreground,
                              decoration: BoxDecoration(
                                border: _mainFocus.hasPrimaryFocus
                                    ? Border.all(
                                        color: StudentWebTheme.blue,
                                        width: 3,
                                      )
                                    : null,
                              ),
                              child: widget.child,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _keyboardNavigation(Widget child) => Listener(
    onPointerDown: (_) => _keyboardEntryPending = false,
    child: Focus(
      canRequestFocus: false,
      onKeyEvent: _enterWithKeyboard,
      child: FocusTraversalGroup(
        policy: OrderedTraversalPolicy(),
        child: Column(
          children: [
            FocusTraversalOrder(
              order: const NumericFocusOrder(0),
              // Offstage retains keyboard traversal. When focused this row
              // takes its own space, so it never covers a page action.
              child: Offstage(
                offstage: !_skipFocus.hasFocus,
                child: Padding(
                  padding: const EdgeInsets.all(8),
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: OutlinedButton(
                      key: const ValueKey('student-skip-to-content'),
                      focusNode: _skipFocus,
                      style: OutlinedButton.styleFrom(
                        minimumSize: const Size(48, 48),
                      ),
                      onPressed: _mainFocus.requestFocus,
                      child: const Text('Lewati ke konten utama'),
                    ),
                  ),
                ),
              ),
            ),
            Expanded(
              child: FocusTraversalOrder(
                order: const NumericFocusOrder(1),
                child: FocusTraversalGroup(child: child),
              ),
            ),
          ],
        ),
      ),
    ),
  );

  Widget _compactSemantics(bool collapsed, Widget child) =>
      collapsed ? MergeSemantics(child: child) : child;

  Widget _navigation(
    BuildContext context,
    bool collapsed, {
    bool drawer = false,
  }) {
    final auth = ref.watch(authProvider);
    final activeSectionPath = _activeSectionPath;
    return Theme(
      data: Theme.of(context).copyWith(
        iconButtonTheme: IconButtonThemeData(
          style: Theme.of(context).iconButtonTheme.style?.copyWith(
            side: WidgetStateProperty.resolveWith(
              (states) => states.contains(WidgetState.focused)
                  ? const BorderSide(color: StudentWebTheme.cyan, width: 3)
                  : BorderSide.none,
            ),
          ),
        ),
        dividerColor: Colors.white24,
        listTileTheme: const ListTileThemeData(
          textColor: Colors.white,
          iconColor: Color(0xFFCAE0E0),
          selectedColor: StudentWebTheme.navy,
        ),
      ),
      child: Material(
        color: StudentWebTheme.navy,
        child: Column(
          children: [
            if (drawer)
              Align(
                alignment: Alignment.centerRight,
                child: MergeSemantics(
                  key: const ValueKey('student-menu-close'),
                  child: Semantics(
                    expanded: true,
                    child: IconButton(
                      autofocus: true,
                      tooltip: 'Tutup navigasi',
                      color: Colors.white,
                      icon: const Icon(Icons.close),
                      onPressed: () => _scaffoldKey.currentState?.closeDrawer(),
                    ),
                  ),
                ),
              ),
            Padding(
              padding: EdgeInsets.fromLTRB(collapsed ? 12 : 20, 24, 12, 24),
              child: Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(6),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Image.asset(
                      'assets/images/Pharmvrlogo2.png',
                      width: collapsed ? 34 : 50,
                      height: collapsed ? 38 : 56,
                      fit: BoxFit.contain,
                      semanticLabel: 'PharmVR',
                    ),
                  ),
                  if (!collapsed) ...[
                    const SizedBox(width: 14),
                    const Expanded(
                      child: Text(
                        'Dari konsep\nke pengalaman.',
                        style: TextStyle(
                          color: Colors.white,
                          height: 1.6,
                          fontSize: 12,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
            const Divider(height: 1),
            Expanded(
              child: ListView(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 20,
                ),
                children: [
                  if (!collapsed)
                    const Padding(
                      padding: EdgeInsets.fromLTRB(13, 0, 0, 12),
                      child: Text(
                        'RUANG BELAJAR',
                        style: TextStyle(
                          fontSize: 11,
                          letterSpacing: 1.2,
                          color: Color(0xFFCAE0E0),
                        ),
                      ),
                    ),
                  for (final item in studentSections)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 5),
                      child: Tooltip(
                        message: _destinationLabel(item.path, item.label),
                        excludeFromSemantics: true,
                        child: _compactSemantics(
                          collapsed,
                          Semantics(
                            label: collapsed
                                ? _destinationLabel(item.path, item.label)
                                : null,
                            selected:
                                activeSectionPath == item.path ||
                                activeSectionPath.startsWith('${item.path}/'),
                            child: collapsed
                                ? IconButton(
                                    style:
                                        IconButton.styleFrom(
                                          backgroundColor:
                                              activeSectionPath == item.path ||
                                                  activeSectionPath.startsWith(
                                                    '${item.path}/',
                                                  )
                                              ? StudentWebTheme.cyan
                                              : Colors.transparent,
                                          foregroundColor:
                                              activeSectionPath == item.path ||
                                                  activeSectionPath.startsWith(
                                                    '${item.path}/',
                                                  )
                                              ? StudentWebTheme.navy
                                              : Colors.white,
                                        ).copyWith(
                                          side: WidgetStateProperty.resolveWith(
                                            (states) =>
                                                states.contains(
                                                  WidgetState.focused,
                                                )
                                                ? BorderSide(
                                                    width: 3,
                                                    color:
                                                        activeSectionPath ==
                                                                item.path ||
                                                            activeSectionPath
                                                                .startsWith(
                                                                  '${item.path}/',
                                                                )
                                                        ? StudentWebTheme.navy
                                                        : StudentWebTheme.cyan,
                                                  )
                                                : BorderSide.none,
                                          ),
                                        ),
                                    onPressed: () => context.go(item.path),
                                    // The surrounding Semantics supplies the single name.
                                    icon: ExcludeSemantics(
                                      child: Icon(item.icon),
                                    ),
                                  )
                                : ListTile(
                                    minLeadingWidth: drawer ? 24 : null,
                                    horizontalTitleGap: drawer ? 12 : null,
                                    contentPadding: drawer
                                        ? const EdgeInsets.symmetric(
                                            horizontal: 12,
                                          )
                                        : null,
                                    minVerticalPadding: 12,
                                    selected:
                                        activeSectionPath == item.path ||
                                        activeSectionPath.startsWith(
                                          '${item.path}/',
                                        ),
                                    selectedTileColor: StudentWebTheme.cyan,
                                    focusColor: const Color(0xFF36727A),
                                    shape: RoundedRectangleBorder(
                                      borderRadius: BorderRadius.circular(11),
                                    ),
                                    leading: Icon(
                                      item.icon,
                                      semanticLabel: collapsed
                                          ? _destinationLabel(
                                              item.path,
                                              item.label,
                                            )
                                          : null,
                                    ),
                                    title: collapsed
                                        ? null
                                        : Semantics(
                                            label: _destinationLabel(
                                              item.path,
                                              item.label,
                                            ),
                                            excludeSemantics: true,
                                            child: Text(item.label),
                                          ),
                                    onTap: () {
                                      _scaffoldKey.currentState?.closeDrawer();
                                      context.go(item.path);
                                    },
                                  ),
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
                        auth.user?.name ?? 'Mahasiswa',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      subtitle: const Text('Akun mahasiswa'),
                      onTap: () => context.go('/profile'),
                    ),
                  if (collapsed)
                    IconButton(
                      tooltip: 'Keluar',
                      color: Colors.white,
                      icon: const Icon(Icons.logout),
                      onPressed: () async {
                        await ref.read(authProvider.notifier).logout();
                        if (context.mounted) context.go('/login');
                      },
                    )
                  else
                    ListTile(
                      leading: const Icon(Icons.logout),
                      title: collapsed ? null : const Text('Keluar'),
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
      ),
    );
  }

  String _destinationLabel(String path, String label) =>
      _activeSectionPath == path || _activeSectionPath.startsWith('$path/')
      ? '$label, halaman aktif'
      : label;
}

class StudentPageLayout extends StatelessWidget {
  const StudentPageLayout({
    required this.children,
    this.maxWidth = 1280,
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
    child: Padding(
      padding: MediaQuery.sizeOf(context).width < 500
          ? const EdgeInsets.all(18)
          : padding,
      child: child,
    ),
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
        Text(
          title,
          style: MediaQuery.sizeOf(context).width < 360
              ? Theme.of(
                  context,
                ).textTheme.headlineMedium?.copyWith(fontSize: 24)
              : Theme.of(context).textTheme.headlineMedium,
        ),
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
    child: Semantics(
      liveRegion: true,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (loading)
            MediaQuery.disableAnimationsOf(context)
                ? const Icon(
                    Icons.hourglass_empty,
                    semanticLabel: 'Sedang memuat',
                  )
                : const CircularProgressIndicator(
                    semanticsLabel: 'Sedang memuat',
                  )
          else
            const Icon(Icons.info_outline, color: StudentWebTheme.blue),
          const SizedBox(height: 14),
          Text(message, textAlign: TextAlign.center),
          if (onRetry != null) ...[
            const SizedBox(height: 14),
            OutlinedButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh),
              label: const Text('Coba lagi'),
            ),
          ],
        ],
      ),
    ),
  );
}
