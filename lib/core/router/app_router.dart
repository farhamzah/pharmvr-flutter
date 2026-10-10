import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../features/auth/presentation/providers/auth_provider.dart';

// Shell & Screens
import '../../features/landing/presentation/screens/landing_screen.dart';
import '../../features/dashboard/presentation/screens/main_shell_screen.dart'
    deferred as main_shell;
import '../../features/learner/presentation/learner_screens.dart'
    deferred as learner;
import '../../features/auth/presentation/screens/splash_screen.dart'
    deferred as splash;
import '../../features/auth/presentation/screens/login_screen.dart'
    deferred as login;
import '../../features/auth/presentation/screens/register_screen.dart'
    deferred as register;
import '../../features/auth/presentation/screens/forgot_password_screen.dart'
    deferred as forgot_password;
import '../../features/news/presentation/screens/news_screen.dart'
    deferred as news;
import '../../features/news/presentation/screens/news_detail_screen.dart'
    deferred as news_detail;
import '../../features/news/presentation/screens/news_external_detail_screen.dart'
    deferred as news_external_detail;
import '../../features/education/presentation/screens/education_detail_screen.dart'
    deferred as education_detail;
import '../../features/education/presentation/screens/document_viewer_screen.dart'
    deferred as document_viewer;
import '../../features/education/presentation/screens/video_player_screen.dart'
    deferred as video_player;
import '../../features/ai_assistant/presentation/screens/ai_assistant_screen.dart'
    deferred as ai_assistant;
import '../../features/ai_assistant/presentation/screens/ai_chat_session_screen.dart'
    deferred as ai_chat_session;
import '../../features/ai_assistant/presentation/screens/chat_history_screen.dart'
    deferred as chat_history;
import '../../features/profile/presentation/screens/profile_screen.dart'
    deferred as profile;
import '../../features/profile/presentation/screens/edit_profile_screen.dart'
    deferred as edit_profile;
import '../../features/profile/presentation/screens/change_password_screen.dart'
    deferred as change_password;
import '../../features/profile/presentation/screens/notifications_screen.dart'
    deferred as notifications;
import '../../features/profile/presentation/screens/language_screen.dart'
    deferred as language;
import '../../features/profile/presentation/screens/appearance_screen.dart'
    deferred as appearance;
import '../../features/profile/presentation/screens/about_screen.dart'
    deferred as about;
import '../../features/profile/presentation/screens/help_center_screen.dart'
    deferred as help_center;
import '../../features/profile/presentation/screens/legal_content_screen.dart'
    deferred as legal_content;
import '../../features/vr_experience/presentation/screens/vr_launch_screen.dart'
    deferred as vr_launch;
import '../../features/vr_experience/presentation/screens/vr_connect_screen.dart'
    deferred as vr_connect;
import '../../features/vr_experience/presentation/screens/vr_summary_screen.dart'
    deferred as vr_summary;
import '../../features/vr_experience/presentation/screens/training_progress_screen.dart'
    deferred as training_progress;
import '../../features/production_path_report/presentation/screens/production_path_report_screen.dart'
    deferred as production_report;
import '../../features/assessment/presentation/screens/assessment_intro_screen.dart'
    deferred as assessment_intro;
import '../../features/assessment/presentation/screens/assessment_question_screen.dart'
    deferred as assessment_question;
import '../../features/assessment/presentation/screens/assessment_review_screen.dart'
    deferred as assessment_review;
import '../../features/assessment/presentation/screens/assessment_result_screen.dart'
    deferred as assessment_result;

final GlobalKey<NavigatorState> rootNavigatorKey = GlobalKey<NavigatorState>();
final GlobalKey<NavigatorState> shellNavigatorNewsKey =
    GlobalKey<NavigatorState>(debugLabel: 'news');
final GlobalKey<NavigatorState> shellNavigatorEduKey =
    GlobalKey<NavigatorState>(debugLabel: 'edu');
final GlobalKey<NavigatorState> shellNavigatorHubKey =
    GlobalKey<NavigatorState>(debugLabel: 'hub');
final GlobalKey<NavigatorState> shellNavigatorAiKey = GlobalKey<NavigatorState>(
  debugLabel: 'ai',
);
final GlobalKey<NavigatorState> shellNavigatorProfileKey =
    GlobalKey<NavigatorState>(debugLabel: 'profile');

final appRouterProvider = Provider<GoRouter>((ref) {
  final router = AppRouter.create(ref);
  ref.listen(
    authProvider.select((s) => (s.isAuthenticated, s.sessionGeneration)),
    (_, _) => router.refresh(),
  );
  ref.onDispose(router.dispose);
  return router;
});

class AppRouter {
  static GoRouter create(Ref ref) => GoRouter(
    navigatorKey: rootNavigatorKey,
    initialLocation: kIsWeb ? '/' : '/splash',
    redirect: (_, route) {
      const publicPaths = {
        '/',
        '/splash',
        '/auth/login',
        '/auth/register',
        '/auth/forgot-password',
      };
      if (publicPaths.contains(route.uri.path)) return null;
      return ref.read(authProvider).isAuthenticated ? null : '/auth/login';
    },
    routes: [
      GoRoute(path: '/', builder: (context, state) => const LandingScreen()),
      GoRoute(
        path: '/splash',
        builder: (context, state) =>
            _deferred(splash.loadLibrary, () => splash.SplashScreen()),
      ),
      GoRoute(
        path: '/auth/login',
        builder: (context, state) =>
            _deferred(login.loadLibrary, () => login.LoginScreen()),
      ),
      GoRoute(
        path: '/auth/register',
        builder: (context, state) =>
            _deferred(register.loadLibrary, () => register.RegisterScreen()),
      ),
      GoRoute(
        path: '/auth/forgot-password',
        builder: (context, state) => _deferred(
          forgot_password.loadLibrary,
          () => forgot_password.ForgotPasswordScreen(),
        ),
      ),

      // --- Assessment Routes ---
      GoRoute(
        path: '/assessment/intro/:moduleId/:type',
        pageBuilder: (context, state) => _fadeSlide(
          state,
          _deferred(
            assessment_intro.loadLibrary,
            () => assessment_intro.AssessmentIntroScreen(
              moduleId: state.pathParameters['moduleId']!,
              type: state.pathParameters['type']!,
            ),
          ),
        ),
      ),
      GoRoute(
        path: '/assessment/question/:moduleId/:type',
        pageBuilder: (context, state) => _fadeSlide(
          state,
          _deferred(
            assessment_question.loadLibrary,
            () => assessment_question.AssessmentQuestionScreen(
              moduleId: state.pathParameters['moduleId']!,
              type: state.pathParameters['type']!,
            ),
          ),
        ),
      ),
      GoRoute(
        path: '/assessment/review/:moduleId/:type',
        pageBuilder: (context, state) => _fadeSlide(
          state,
          _deferred(
            assessment_review.loadLibrary,
            () => assessment_review.AssessmentReviewScreen(
              moduleId: state.pathParameters['moduleId']!,
              type: state.pathParameters['type']!,
            ),
          ),
        ),
      ),
      GoRoute(
        path: '/assessment/result/:moduleId/:type',
        pageBuilder: (context, state) => _fadeSlide(
          state,
          _deferred(
            assessment_result.loadLibrary,
            () => assessment_result.AssessmentResultScreen(
              moduleId: state.pathParameters['moduleId']!,
              type: state.pathParameters['type']!,
              recoverSaved: state.uri.queryParameters['saved'] == 'true',
            ),
          ),
        ),
      ),

      // --- VR Routes ---
      GoRoute(
        path: '/vr/launch',
        pageBuilder: (context, state) => _fadeSlide(
          state,
          _deferred(
            vr_launch.loadLibrary,
            () => vr_launch.VrLaunchScreen(
              moduleSlug: state.uri.queryParameters['scene'],
            ),
          ),
        ),
      ),
      GoRoute(
        path: '/vr/progress',
        pageBuilder: (context, state) => _fadeSlide(
          state,
          _deferred(
            training_progress.loadLibrary,
            () => training_progress.TrainingProgressScreen(),
          ),
        ),
      ),
      GoRoute(
        path: '/vr/connect',
        pageBuilder: (context, state) => _fadeSlide(
          state,
          _deferred(vr_connect.loadLibrary, () => vr_connect.VrConnectScreen()),
        ),
      ),
      GoRoute(
        path: '/vr/summary',
        builder: (context, state) => _deferred(
          vr_summary.loadLibrary,
          () => vr_summary.VrSummaryScreen(),
        ),
      ),
      GoRoute(
        path: '/vr/production-path-report',
        pageBuilder: (context, state) => _fadeSlide(
          state,
          _deferred(
            production_report.loadLibrary,
            () => production_report.ProductionPathReportScreen(),
          ),
        ),
      ),

      // --- Main Shell ---
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return _deferred(
            main_shell.loadLibrary,
            () => main_shell.MainShellScreen(navigationShell: navigationShell),
          );
        },
        branches: [
          // 0: Home (Dashboard)
          StatefulShellBranch(
            navigatorKey: shellNavigatorHubKey,
            routes: [
              GoRoute(
                path: '/dashboard',
                builder: (context, state) => _deferred(
                  learner.loadLibrary,
                  () => learner.LearnerHomeScreen(),
                ),
              ),
            ],
          ),
          // 1: Edukasi
          StatefulShellBranch(
            navigatorKey: shellNavigatorEduKey,
            routes: [
              GoRoute(
                path: '/education',
                builder: (context, state) => _deferred(
                  learner.loadLibrary,
                  () => learner.LearnerLearnScreen(),
                ),
                routes: [
                  GoRoute(
                    path: 'detail/:contentId',
                    pageBuilder: (context, state) => _fadeSlide(
                      state,
                      _deferred(
                        education_detail.loadLibrary,
                        () => education_detail.EducationDetailScreen(
                          contentId: state.pathParameters['contentId']!,
                        ),
                      ),
                    ),
                    routes: [
                      GoRoute(
                        path: 'player/:videoId',
                        builder: (context, state) {
                          final videoId = state.pathParameters['videoId']!;
                          final title =
                              state.uri.queryParameters['title'] ??
                              'Video Materi';
                          return _deferred(
                            video_player.loadLibrary,
                            () => video_player.VideoPlayerScreen(
                              videoId: videoId,
                              title: title,
                            ),
                          );
                        },
                      ),
                      GoRoute(
                        path: 'viewer',
                        builder: (context, state) {
                          final url = state.uri.queryParameters['url'] ?? '';
                          final title =
                              state.uri.queryParameters['title'] ??
                              'Dokumen Materi';
                          return _deferred(
                            document_viewer.loadLibrary,
                            () => document_viewer.DocumentViewerScreen(
                              url: url,
                              title: title,
                            ),
                          );
                        },
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
          // 2: PharmAI
          StatefulShellBranch(
            navigatorKey: shellNavigatorAiKey,
            routes: [
              GoRoute(
                path: '/vr',
                builder: (context, state) => _deferred(
                  learner.loadLibrary,
                  () => learner.LearnerVrScreen(),
                ),
              ),
              GoRoute(
                path: '/ai-assistant',
                builder: (context, state) => _deferred(
                  ai_assistant.loadLibrary,
                  () => ai_assistant.AiAssistantScreen(),
                ),
                routes: [
                  GoRoute(
                    path: 'history',
                    builder: (context, state) => _deferred(
                      chat_history.loadLibrary,
                      () => chat_history.ChatHistoryScreen(),
                    ),
                  ),
                  GoRoute(
                    path: 'chat/:id',
                    builder: (context, state) {
                      final id = state.pathParameters['id'];
                      final prompt = state.uri.queryParameters['prompt'];
                      final mode = state.uri.queryParameters['mode'];
                      return _deferred(
                        ai_chat_session.loadLibrary,
                        () => ai_chat_session.AiChatSessionScreen(
                          sessionId: id == 'new' ? null : id,
                          initialPrompt: id == 'new' ? prompt : null,
                          assistantMode: mode,
                        ),
                      );
                    },
                  ),
                ],
              ),
            ],
          ),
          // 3: News
          StatefulShellBranch(
            navigatorKey: shellNavigatorNewsKey,
            routes: [
              GoRoute(
                path: '/progress',
                builder: (context, state) => _deferred(
                  learner.loadLibrary,
                  () => learner.LearnerProgressScreen(),
                ),
              ),
              GoRoute(
                path: '/news',
                builder: (context, state) =>
                    _deferred(news.loadLibrary, () => news.NewsScreen()),
                routes: [
                  GoRoute(
                    path: 'detail/:slug',
                    builder: (context, state) {
                      final slug = state.pathParameters['slug']!;
                      return _deferred(
                        news_detail.loadLibrary,
                        () => news_detail.NewsDetailScreen(articleId: slug),
                      );
                    },
                  ),
                  GoRoute(
                    path: 'external/:slug',
                    builder: (context, state) {
                      final slug = state.pathParameters['slug']!;
                      return _deferred(
                        news_external_detail.loadLibrary,
                        () => news_external_detail.NewsExternalDetailScreen(
                          articleId: slug,
                        ),
                      );
                    },
                  ),
                ],
              ),
            ],
          ),
          // 4: Profile
          StatefulShellBranch(
            navigatorKey: shellNavigatorProfileKey,
            routes: [
              GoRoute(
                path: '/profile',
                builder: (context, state) => _deferred(
                  profile.loadLibrary,
                  () => profile.ProfileScreen(),
                ),
                routes: [
                  GoRoute(
                    path: 'edit',
                    builder: (context, state) => _deferred(
                      edit_profile.loadLibrary,
                      () => edit_profile.EditProfileScreen(),
                    ),
                  ),
                  GoRoute(
                    path: 'change-password',
                    builder: (context, state) => _deferred(
                      change_password.loadLibrary,
                      () => change_password.ChangePasswordScreen(),
                    ),
                  ),
                ],
              ),
              GoRoute(
                path: '/settings',
                redirect: (context, state) {
                  if (state.uri.path == '/settings') return '/profile';
                  return null;
                },
                routes: [
                  GoRoute(
                    path: 'notifications',
                    builder: (context, state) => _deferred(
                      notifications.loadLibrary,
                      () => notifications.NotificationsScreen(),
                    ),
                  ),
                  GoRoute(
                    path: 'language',
                    builder: (context, state) => _deferred(
                      language.loadLibrary,
                      () => language.LanguageScreen(),
                    ),
                  ),
                  GoRoute(
                    path: 'appearance',
                    builder: (context, state) => _deferred(
                      appearance.loadLibrary,
                      () => appearance.AppearanceScreen(),
                    ),
                  ),
                ],
              ),
              GoRoute(
                path: '/support',
                redirect: (context, state) {
                  if (state.uri.path == '/support') return '/profile';
                  return null;
                },
                routes: [
                  GoRoute(
                    path: 'help-center',
                    builder: (context, state) => _deferred(
                      help_center.loadLibrary,
                      () => help_center.HelpCenterScreen(),
                    ),
                  ),
                  GoRoute(
                    path: 'about',
                    builder: (context, state) => _deferred(
                      about.loadLibrary,
                      () => about.AboutPharmVrScreenNew(),
                    ),
                  ),
                  GoRoute(
                    path: 'privacy-policy',
                    builder: (context, state) => _deferred(
                      legal_content.loadLibrary,
                      () => legal_content.LegalContentScreen(
                        type: legal_content.LegalContentType.privacy,
                      ),
                    ),
                  ),
                  GoRoute(
                    path: 'terms-of-service',
                    builder: (context, state) => _deferred(
                      legal_content.loadLibrary,
                      () => legal_content.LegalContentScreen(
                        type: legal_content.LegalContentType.terms,
                      ),
                    ),
                  ),
                  GoRoute(
                    path: 'website-info',
                    builder: (context, state) => _deferred(
                      legal_content.loadLibrary,
                      () => legal_content.LegalContentScreen(
                        type: legal_content.LegalContentType.website,
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    ],
  );
}

/// Premium fade + slide-up page transition for detail/overlay screens.
CustomTransitionPage<void> _fadeSlide(GoRouterState state, Widget child) {
  return CustomTransitionPage<void>(
    key: state.pageKey,
    child: child,
    transitionDuration: const Duration(milliseconds: 350),
    reverseTransitionDuration: const Duration(milliseconds: 250),
    transitionsBuilder: (context, animation, secondaryAnimation, child) {
      final fadeAnim = CurvedAnimation(
        parent: animation,
        curve: Curves.easeOut,
      );
      final slideAnim = Tween<Offset>(
        begin: const Offset(0, 0.04),
        end: Offset.zero,
      ).animate(CurvedAnimation(parent: animation, curve: Curves.easeOutCubic));

      return FadeTransition(
        opacity: fadeAnim,
        child: SlideTransition(position: slideAnim, child: child),
      );
    },
  );
}

Widget _deferred(
  Future<void> Function() loadLibrary,
  Widget Function() builder,
) {
  return _DeferredRoute(loadLibrary: loadLibrary, builder: builder);
}

class _DeferredRoute extends StatefulWidget {
  final Future<void> Function() loadLibrary;
  final Widget Function() builder;

  const _DeferredRoute({required this.loadLibrary, required this.builder});

  @override
  State<_DeferredRoute> createState() => _DeferredRouteState();
}

class _DeferredRouteState extends State<_DeferredRoute> {
  late final Future<void> _loadFuture = widget.loadLibrary();

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<void>(
      future: _loadFuture,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.done) {
          return widget.builder();
        }

        return const Scaffold(
          backgroundColor: Color(0xFF0A0F14),
          body: Center(
            child: SizedBox(
              width: 24,
              height: 24,
              child: CircularProgressIndicator(strokeWidth: 2),
            ),
          ),
        );
      },
    );
  }
}
