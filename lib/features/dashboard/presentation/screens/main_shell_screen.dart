import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/theme/learner_theme.dart';
import '../../../../core/widgets/pharm_responsive_wrapper.dart';
import '../../../ai_assistant/presentation/widgets/ai_quick_chat_modal.dart';
import 'package:pharmvrpro/l10n/app_localizations.dart';
import '../../../../features/auth/presentation/providers/auth_provider.dart';
import '../../../../core/models/user.dart';
import '../../../../core/models/user_profile.dart';
import '../providers/dashboard_provider.dart';
import 'package:flutter/foundation.dart' show kIsWeb;

class MainShellScreen extends ConsumerStatefulWidget {
  final StatefulNavigationShell navigationShell;

  const MainShellScreen({super.key, required this.navigationShell});

  @override
  ConsumerState<MainShellScreen> createState() => _MainShellScreenState();
}

class _MainShellScreenState extends ConsumerState<MainShellScreen> {
  @override
  void initState() {
    super.initState();
    // On Web, the splash screen is often bypassed.
    // We ensure the auth session is restored/checked here.
    if (kIsWeb) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        _restoreSession();
      });
    }
  }

  Future<void> _restoreSession() async {
    final auth = ref.read(authProvider);
    if (!auth.isAuthenticated) {
      debugPrint('MainShellScreen: Restoring session for Web...');
      await ref.read(authProvider.notifier).checkAuth();
    }
  }

  void _onTap(BuildContext context, int index) {
    widget.navigationShell.goBranch(index, initialLocation: true);
  }

  @override
  Widget build(BuildContext context) {
    ref.listen<AuthState>(authProvider, (previous, next) {
      final expired = next.error == 'Session expired. Please login again.';
      final wasAuthenticated = previous?.isAuthenticated ?? false;
      if ((expired || wasAuthenticated) && !next.isAuthenticated) {
        if (expired) {
          ScaffoldMessenger.of(context).removeCurrentSnackBar();
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Session expired. Please login again.'),
            ),
          );
        }
        context.go('/auth/login');
      }
    });

    // 1. Sync User State Listening
    // This is the most reliable way to sync global user state from the Dashboard data
    ref.listen(dashboardProvider, (previous, next) {
      next.whenData((data) {
        final greeting = data.userGreeting;
        if (greeting.isNotEmpty) {
          final auth = ref.read(authProvider.notifier);
          final currentUser = ref.read(authProvider).user;

          final updatedProfile = (currentUser?.profile ?? const UserProfile())
              .copyWith(
                avatarUrl: greeting['avatar_url'] as String?,
                university:
                    (greeting['institution'] as String?) ??
                    (greeting['university'] as String?),
                firstName: greeting['full_name'] as String?,
              );

          final updatedUser =
              currentUser?.copyWith(
                name: greeting['full_name'] as String?,
                email: greeting['email'] as String?,
                role: greeting['role'] as String?,
                profile: updatedProfile,
              ) ??
              User(
                id: 0,
                name: greeting['full_name'] as String? ?? 'User',
                email: greeting['email'] as String? ?? '',
                role: greeting['role'] as String? ?? 'Mahasiswa',
                profile: updatedProfile,
              );

          debugPrint('MainShellScreen Syncing User: ${updatedUser.name}');
          auth.updateUser(updatedUser);
        }
      });
    });

    final navigationShell = widget.navigationShell;
    final isAiRoute = GoRouterState.of(
      context,
    ).uri.path.startsWith('/ai-assistant');
    final size = MediaQuery.of(context).size;
    final isDesktop =
        size.width >=
        768; // Lowered from 900 to ensure side rail on tablets/laptops

    if (!kIsWeb && navigationShell.currentIndex < 2) {
      return Theme(data: LearnerTheme.atlasTheme(Theme.of(context)),
        child: Builder(builder: (context) {
          final id = Localizations.localeOf(context).languageCode == 'id';
          final labels = [id ? 'Beranda' : 'Home', id ? 'Belajar' : 'Learn', 'VR',
            id ? 'Progres' : 'Progress', id ? 'Profil' : 'Profile'];
          const icons = [Icons.home_outlined, Icons.menu_book_outlined,
            Icons.view_in_ar_outlined, Icons.insights_outlined, Icons.person_outline];
          final rail = size.width >= 600;
          return Scaffold(
            body: Row(children: [
              if (rail) SafeArea(child: NavigationRail(
                backgroundColor: LearnerTheme.atlasNavy,
                indicatorColor: LearnerTheme.atlasTeal,
                selectedIconTheme: const IconThemeData(color: Colors.white),
                unselectedIconTheme: const IconThemeData(color: LearnerTheme.atlasCyan),
                selectedLabelTextStyle: const TextStyle(color: Colors.white, fontFamily: 'AtlasManrope'),
                unselectedLabelTextStyle: const TextStyle(color: LearnerTheme.atlasCyan, fontFamily: 'AtlasManrope'),
                extended: size.width >= 840 && MediaQuery.textScalerOf(context).scale(1) < 1.5,
                labelType: size.width >= 840 && MediaQuery.textScalerOf(context).scale(1) < 1.5
                  ? NavigationRailLabelType.none : NavigationRailLabelType.all,
                selectedIndex: navigationShell.currentIndex,
                onDestinationSelected: (index) => _onTap(context, index),
                destinations: [for (var i = 0; i < 5; i++) NavigationRailDestination(
                  icon: Icon(icons[i]), label: Text(labels[i]))],
              )),
              Expanded(child: navigationShell),
            ]),
            bottomNavigationBar: rail ? null : NavigationBar(
              selectedIndex: navigationShell.currentIndex,
              onDestinationSelected: (index) => _onTap(context, index),
              destinations: [for (var i = 0; i < 5; i++) NavigationDestination(
                icon: Icon(icons[i]), label: labels[i])],
            ),
          );
        }),
      );
    }

    if (!kIsWeb && !isDesktop) {
      final l10n = AppLocalizations.of(context)!;
      return Scaffold(
        body: navigationShell,
        bottomNavigationBar: NavigationBar(
          selectedIndex: navigationShell.currentIndex,
          onDestinationSelected: (index) => _onTap(context, index),
          destinations: [
            NavigationDestination(
              icon: const Icon(Icons.home_outlined),
              selectedIcon: const Icon(Icons.home),
              label: l10n.home,
            ),
            NavigationDestination(
              icon: const Icon(Icons.menu_book_outlined),
              selectedIcon: const Icon(Icons.menu_book),
              label: l10n.education,
            ),
            const NavigationDestination(
              icon: Icon(Icons.view_in_ar_outlined),
              selectedIcon: Icon(Icons.view_in_ar),
              label: 'VR',
            ),
            NavigationDestination(
              icon: const Icon(Icons.insights_outlined),
              selectedIcon: const Icon(Icons.insights),
              label: Localizations.localeOf(context).languageCode == 'id'
                  ? 'Progres'
                  : 'Progress',
            ),
            NavigationDestination(
              icon: const Icon(Icons.person_outline),
              selectedIcon: const Icon(Icons.person),
              label: l10n.profile,
            ),
          ],
        ),
      );
    }

    if (isDesktop) {
      return Scaffold(
        body: Row(
          children: [
            _buildNavigationRail(context),
            const VerticalDivider(thickness: 1, width: 1),
            Expanded(child: navigationShell),
          ],
        ),
      );
    }

    return PharmResponsiveWrapper(
      showSidePanelDecoration: true,
      child: Scaffold(
        extendBody: true,
        body: navigationShell,
        floatingActionButton: isAiRoute
            ? null
            : Container(
                margin: const EdgeInsets.only(bottom: 70),
                child: FloatingActionButton.small(
                  heroTag: 'ai_fab',
                  onPressed: () => AiQuickChatModal.show(context),
                  backgroundColor: Theme.of(
                    context,
                  ).primaryColor.withValues(alpha: 0.85),
                  elevation: 2,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                    side: BorderSide(
                      color: Theme.of(
                        context,
                      ).primaryColor.withValues(alpha: 0.2),
                      width: 1,
                    ),
                  ),
                  child: Icon(
                    Icons.auto_awesome,
                    color: Theme.of(context).scaffoldBackgroundColor,
                    size: 20,
                  ),
                ),
              ),
        bottomNavigationBar: _buildPremiumBottomNav(context),
      ),
    );
  }

  Widget _buildNavigationRail(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return NavigationRail(
      selectedIndex: widget.navigationShell.currentIndex,
      onDestinationSelected: (index) => _onTap(context, index),
      labelType: NavigationRailLabelType.all,
      backgroundColor: isDark ? const Color(0xFF0D1219) : Colors.white,
      indicatorColor: Theme.of(context).primaryColor.withValues(alpha: 0.1),
      selectedIconTheme: IconThemeData(
        color: Theme.of(context).primaryColor,
        size: 28,
      ),
      unselectedIconTheme: IconThemeData(
        color: Theme.of(context).textTheme.bodySmall?.color,
        size: 24,
      ),
      selectedLabelTextStyle: PharmTextStyles.label.copyWith(
        color: Theme.of(context).primaryColor,
        fontWeight: FontWeight.bold,
      ),
      unselectedLabelTextStyle: PharmTextStyles.label.copyWith(
        color: Theme.of(context).textTheme.bodySmall?.color,
      ),
      leading: Padding(
        padding: const EdgeInsets.symmetric(vertical: 40),
        child: Image.asset('assets/images/Pharmvrlogo.png', height: 48),
      ),
      destinations: [
        NavigationRailDestination(
          icon: const Icon(Icons.home_outlined),
          selectedIcon: const Icon(Icons.home),
          label: Text(l10n.home),
        ),
        NavigationRailDestination(
          icon: const Icon(Icons.menu_book_outlined),
          selectedIcon: const Icon(Icons.menu_book),
          label: Text(l10n.education),
        ),
        NavigationRailDestination(
          icon: const Icon(Icons.view_in_ar_outlined),
          selectedIcon: const Icon(Icons.view_in_ar),
          label: const Text('VR'),
        ),
        NavigationRailDestination(
          icon: const Icon(Icons.insights_outlined),
          selectedIcon: const Icon(Icons.insights),
          label: const Text('Progress'),
        ),
        NavigationRailDestination(
          icon: const Icon(Icons.person_outline),
          selectedIcon: const Icon(Icons.person),
          label: Text(l10n.profile),
        ),
      ],
    );
  }

  Widget _buildPremiumBottomNav(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;

    return ClipRRect(
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 24, sigmaY: 24), // Increased Blur
        child: Container(
          padding: EdgeInsets.only(
            bottom: MediaQuery.of(context).padding.bottom + 12,
            top: 12,
            left: 4,
            right: 4,
          ),
          decoration: BoxDecoration(
            color: Theme.of(
              context,
            ).colorScheme.surface.withValues(alpha: 0.85),
            border: Border(
              top: BorderSide(
                color: Theme.of(context).primaryColor.withValues(alpha: 0.15),
                width: 0.5,
              ), // Sharper top edge
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _buildNavItem(
                context,
                0,
                Icons.home_outlined,
                Icons.home,
                l10n.home,
              ),
              _buildNavItem(
                context,
                1,
                Icons.menu_book_outlined,
                Icons.menu_book,
                l10n.education,
              ),
              _buildNavItem(
                context,
                2,
                Icons.view_in_ar_outlined,
                Icons.view_in_ar,
                'VR',
              ),
              _buildNavItem(
                context,
                3,
                Icons.insights_outlined,
                Icons.insights,
                'Progress',
              ),
              _buildNavItem(
                context,
                4,
                Icons.person_outline,
                Icons.person,
                l10n.profile,
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildNavItem(
    BuildContext context,
    int index,
    IconData unselectedIcon,
    IconData selectedIcon,
    String label,
  ) {
    final bool isSelected = widget.navigationShell.currentIndex == index;

    return GestureDetector(
      onTap: () => _onTap(context, index),
      behavior: HitTestBehavior.opaque,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeOutQuint,
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected
              ? Theme.of(context).primaryColor.withValues(alpha: 0.12)
              : Colors.transparent,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSelected
                ? Theme.of(context).primaryColor.withValues(alpha: 0.25)
                : Colors.transparent,
            width: 1,
          ),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              isSelected ? selectedIcon : unselectedIcon,
              color: isSelected
                  ? Theme.of(context).primaryColor
                  : Theme.of(context).textTheme.bodySmall?.color,
              size: isSelected ? 26 : 24,
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: PharmTextStyles.label.copyWith(
                color: isSelected
                    ? Theme.of(context).primaryColor
                    : Theme.of(context).textTheme.labelSmall?.color,
                fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                fontSize: 10,
              ),
            ),
            // Subtle glowing dot indicator
            if (isSelected) ...[
              const SizedBox(height: 4),
              Container(
                width: 4,
                height: 4,
                decoration: BoxDecoration(
                  color: Theme.of(context).primaryColor,
                  shape: BoxShape.circle,
                  boxShadow: [
                    BoxShadow(
                      color: Theme.of(
                        context,
                      ).primaryColor.withValues(alpha: 0.4),
                      blurRadius: 4,
                      spreadRadius: 1,
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
