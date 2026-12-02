import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart' show MethodChannel;
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_sign_in/google_sign_in.dart';
// ignore: depend_on_referenced_packages
import 'package:google_sign_in_platform_interface/google_sign_in_platform_interface.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/theme/learner_theme.dart';
import '../../../../core/utils/validators.dart';
import '../../../../core/utils/error_handler.dart';
import '../../../../core/widgets/pharm_responsive_wrapper.dart';
import '../providers/auth_provider.dart';
import '../../../../core/widgets/pharm_text_field.dart';
import '../../../../core/services/local_storage_service.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen>
    with SingleTickerProviderStateMixin {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _emailFocus = FocusNode();
  final _passwordFocus = FocusNode();

  bool _rememberMe = true;
  AutovalidateMode _autovalidateMode = AutovalidateMode.disabled;

  @override
  void initState() {
    super.initState();
    _loadSavedEmail();
    if (kIsWeb) {
      _listenGoogleWebStream();
    }
  }

  /// On Web, GoogleSignIn fires onCurrentUserChanged after renderButton is clicked.
  /// We listen here and forward the account to the auth notifier.
  void _listenGoogleWebStream() {
    final googleSignIn = ref.read(googleSignInProvider);
    googleSignIn.onCurrentUserChanged.listen((GoogleSignInAccount? account) {
      if (account != null && mounted) {
        ref.read(authProvider.notifier).handleGoogleWebCallback(account);
      }
    });
  }

  Future<void> _loadSavedEmail() async {
    final localStorage = ref.read(localStorageProvider);
    final savedEmail = await localStorage.getRememberMeEmail();

    if (savedEmail != null && mounted) {
      _emailController.text = savedEmail;
      setState(() => _rememberMe = true);
    } else {
      ref.read(authProvider.notifier).resetState();
    }
  }

  void _resetForm() {
    if (!mounted) return;
    FocusScope.of(context).unfocus();
    _emailController.text = '';
    _passwordController.text = '';
    _formKey.currentState?.reset();
    setState(() {
      _autovalidateMode = AutovalidateMode.disabled;
    });
    ref.read(authProvider.notifier).resetState();
  }

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    _emailFocus.dispose();
    _passwordFocus.dispose();
    super.dispose();
  }

  void _handleLogin() async {
    FocusScope.of(context).unfocus();
    setState(() => _autovalidateMode = AutovalidateMode.onUserInteraction);

    if (_formKey.currentState?.validate() ?? false) {
      debugPrint('Attempting login with populated credentials.');
      ref.read(authProvider.notifier).clearError();
      await ref
          .read(authProvider.notifier)
          .login(
            _emailController.text.trim(),
            _passwordController.text,
            _rememberMe,
          );
    }
  }

  @override
  Widget build(BuildContext context) {
    ref.listen<AuthState>(authProvider, (previous, next) {
      if (next.error != null && (previous?.error != next.error)) {
        PharmErrorHandler.showError(
          context,
          PharmErrorHandler.sanitizeError(next.error!),
        );
      } else if (next.isAuthenticated) {
        context.go('/dashboard');
      }
    });

    final authState = ref.watch(authProvider);
    if (!kIsWeb) return _buildAndroidLogin(authState);
    final screenHeight = MediaQuery.of(context).size.height;

    return PharmResponsiveWrapper(
      showSidePanelDecoration: true,
      child: Scaffold(
        backgroundColor: Theme.of(context).scaffoldBackgroundColor,
        body: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 24),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  SizedBox(height: screenHeight * 0.02),

                  // ── BRANDING ──
                  _buildBranding(),
                  const SizedBox(height: 40),

                  // ── LOGIN CARD ──
                  _buildLoginCard(authState),
                  const SizedBox(height: 28),

                  // ── BOTTOM HELPER ──
                  _buildBottomHelper(),

                  const SizedBox(height: 16),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildAndroidLogin(AuthState authState) {
    final id = Localizations.localeOf(context).languageCode == 'id';
    final width = MediaQuery.sizeOf(context).width;
    return Scaffold(
      backgroundColor: Theme.of(context).scaffoldBackgroundColor,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: EdgeInsets.symmetric(
              horizontal: LearnerTheme.gutterFor(width),
              vertical: 24,
            ),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 480),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Center(
                    child: Image.asset(
                      'assets/images/Pharmvrlogo.png',
                      width: 72,
                      height: 72,
                    ),
                  ),
                  const SizedBox(height: 20),
                  Text(
                    'PharmVR',
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                      color: Theme.of(context).colorScheme.primary,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    id
                        ? 'Pembelajaran farmasi yang terarah'
                        : 'Structured pharmaceutical learning',
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.bodyLarge,
                  ),
                  const SizedBox(height: 32),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(24),
                      child: Form(
                        key: _formKey,
                        autovalidateMode: _autovalidateMode,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Text(
                              id ? 'Masuk' : 'Sign in',
                              style: Theme.of(context).textTheme.headlineMedium,
                            ),
                            const SizedBox(height: 8),
                            Text(
                              id
                                  ? 'Lanjutkan perjalanan belajar Anda.'
                                  : 'Continue your learning journey.',
                              style: Theme.of(context).textTheme.bodyMedium,
                            ),
                            const SizedBox(height: 24),
                            TextFormField(
                              controller: _emailController,
                              focusNode: _emailFocus,
                              keyboardType: TextInputType.emailAddress,
                              textInputAction: TextInputAction.next,
                              autofillHints: const [AutofillHints.email],
                              decoration: InputDecoration(
                                labelText: id ? 'Email' : 'Email',
                                prefixIcon: const Icon(Icons.email_outlined),
                              ),
                              validator: ValidatorBuilder.validateEmail,
                              onFieldSubmitted: (_) =>
                                  _passwordFocus.requestFocus(),
                            ),
                            const SizedBox(height: 16),
                            TextFormField(
                              controller: _passwordController,
                              focusNode: _passwordFocus,
                              obscureText: true,
                              textInputAction: TextInputAction.done,
                              autofillHints: const [AutofillHints.password],
                              decoration: InputDecoration(
                                labelText: id ? 'Kata sandi' : 'Password',
                                prefixIcon: const Icon(Icons.lock_outline),
                              ),
                              validator: ValidatorBuilder.validateLoginPassword,
                              onFieldSubmitted: (_) => _handleLogin(),
                            ),
                            Align(
                              alignment: Alignment.centerRight,
                              child: TextButton(
                                onPressed: () =>
                                    context.push('/auth/forgot-password'),
                                child: Text(
                                  id ? 'Lupa kata sandi?' : 'Forgot password?',
                                ),
                              ),
                            ),
                            CheckboxListTile(
                              value: _rememberMe,
                              onChanged: (value) =>
                                  setState(() => _rememberMe = value ?? false),
                              title: Text(
                                id ? 'Ingat email saya' : 'Remember my email',
                              ),
                              contentPadding: EdgeInsets.zero,
                              controlAffinity: ListTileControlAffinity.leading,
                              dense: true,
                            ),
                            const SizedBox(height: 12),
                            ElevatedButton(
                              onPressed: authState.isLoading
                                  ? null
                                  : _handleLogin,
                              child: authState.isLoading
                                  ? const SizedBox(
                                      width: 20,
                                      height: 20,
                                      child: CircularProgressIndicator(
                                        strokeWidth: 2,
                                      ),
                                    )
                                  : Text(id ? 'Masuk' : 'Sign in'),
                            ),
                            const SizedBox(height: 12),
                            _buildGoogleMobileButton(authState),
                          ],
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  TextButton(
                    onPressed: () {
                      _resetForm();
                      context.go('/auth/register');
                    },
                    child: Text(
                      id
                          ? 'Belum punya akun? Daftar'
                          : 'Need an account? Sign up',
                    ),
                  ),
                  if (kDebugMode && !kIsWeb &&
                      const bool.fromEnvironment('PHVR_BUNDLED_RND_REVIEW'))
                    TextButton.icon(
                      icon: const Icon(Icons.science_outlined),
                      label: const Text('Buka R&D luring · R03-F-R02'),
                      onPressed: () async {
                        try {
                          await const MethodChannel('pharmvr/local_review').invokeMethod<void>('open');
                        } on Exception {
                          if (context.mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(content: Text('Pratinjau R&D lokal belum tersedia pada paket ini.')),
                            );
                          }
                        }
                      },
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  // ═══════════════════════════════════════════════════════
  // BRANDING SECTION
  // ═══════════════════════════════════════════════════════
  Widget _buildBranding() {
    return Column(
      children: [
        // Logo with subtle glow ring
        Hero(
          tag: 'splash_logo',
          child: Container(
            width: 88,
            height: 88,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              boxShadow: [
                BoxShadow(
                  color: PharmColors.primary.withValues(alpha: 0.1),
                  blurRadius: 40,
                  spreadRadius: 2,
                ),
              ],
            ),
            child: ClipOval(
              child: Image.asset(
                'assets/images/Pharmvrlogo.png',
                fit: BoxFit.contain,
                errorBuilder: (context, error, stackTrace) => Container(
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: Theme.of(context).colorScheme.surface,
                    border: Border.all(
                      color: PharmColors.primary.withValues(alpha: 0.3),
                    ),
                  ),
                  child: const Icon(
                    Icons.vaccines,
                    size: 42,
                    color: PharmColors.primary,
                  ),
                ),
              ),
            ),
          ),
        ),
        const SizedBox(height: 12),
        // App name
        Text(
          'PharmVR',
          style: PharmTextStyles.h1.copyWith(
            color: PharmColors.primary,
            fontSize: 30,
          ),
        ),
        const SizedBox(height: 4),

        Text(
          'Access your immersive CPOB learning modules',
          style: PharmTextStyles.bodyMedium.copyWith(
            color: Theme.of(context).brightness == Brightness.dark
                ? Theme.of(
                    context,
                  ).textTheme.labelSmall?.color?.withValues(alpha: 0.6)
                : Theme.of(
                    context,
                  ).textTheme.labelSmall?.color?.withValues(alpha: 0.85),
            letterSpacing: 0.2,
            fontWeight: FontWeight.w500,
          ),
          textAlign: TextAlign.center,
        ),
      ],
    );
  }

  // ═══════════════════════════════════════════════════════
  // LOGIN CARD
  // ═══════════════════════════════════════════════════════
  Widget _buildLoginCard(AuthState authState) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: Theme.of(context).brightness == Brightness.dark
              ? PharmColors.cardBorder
              : PharmColors.dividerLight,
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.25),
            blurRadius: 24,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Form(
        key: _formKey,
        autovalidateMode: _autovalidateMode,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Card header
            Text(
              'Welcome Back',
              style: PharmTextStyles.h2.copyWith(
                color: Theme.of(context).textTheme.displaySmall?.color,
                fontSize: 24,
                letterSpacing: -0.5,
              ),
            ),
            const SizedBox(height: 10),
            Text(
              'Login to continue your VR pharmaceutical training.',
              style: PharmTextStyles.bodyMedium.copyWith(
                color: Theme.of(context).brightness == Brightness.dark
                    ? Theme.of(
                        context,
                      ).textTheme.bodySmall?.color?.withValues(alpha: 0.6)
                    : Theme.of(
                        context,
                      ).textTheme.bodySmall?.color?.withValues(alpha: 0.85),
              ),
            ),
            const SizedBox(height: 32),

            // ── Fields ──
            _buildEmailField(),
            const SizedBox(height: 20),
            _buildPasswordField(),

            // Forgot password
            const SizedBox(height: 12),
            Align(
              alignment: Alignment.centerRight,
              child: GestureDetector(
                onTap: () => context.push('/auth/forgot-password'),
                child: Text(
                  'Forgot Password?',
                  style: PharmTextStyles.label.copyWith(
                    color: PharmColors.primary,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ),
            const SizedBox(height: 12),

            // ── Remember Me ──
            Row(
              children: [
                SizedBox(
                  width: 24,
                  height: 24,
                  child: Checkbox(
                    value: _rememberMe,
                    onChanged: (v) => setState(() => _rememberMe = v ?? false),
                    activeColor: PharmColors.primary,
                    checkColor: Theme.of(context).scaffoldBackgroundColor,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(4),
                    ),
                    side: BorderSide(
                      color:
                          Theme.of(context).textTheme.labelSmall?.color
                              ?.withValues(alpha: 0.5) ??
                          PharmColors.textTertiary.withValues(alpha: 0.5),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                GestureDetector(
                  onTap: () => setState(() => _rememberMe = !_rememberMe),
                  child: Text(
                    'Remember Me',
                    style: PharmTextStyles.bodySmall.copyWith(
                      color: Theme.of(context).textTheme.bodySmall?.color,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),

            // ── Primary CTA ──
            _buildLoginButton(authState),
            const SizedBox(height: 24),

            // ── Divider ──
            Row(
              children: [
                Expanded(
                  child: Divider(
                    color: Theme.of(
                      context,
                    ).dividerColor.withValues(alpha: 0.1),
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Text(
                    'OR CONTINUE WITH',
                    style: PharmTextStyles.overline.copyWith(
                      color: Theme.of(
                        context,
                      ).textTheme.labelSmall?.color?.withValues(alpha: 0.5),
                      fontSize: 10,
                    ),
                  ),
                ),
                Expanded(
                  child: Divider(
                    color: Theme.of(
                      context,
                    ).dividerColor.withValues(alpha: 0.1),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // ── Google SSO Button ──
            _buildGoogleButton(authState),
            const SizedBox(height: 12),
          ],
        ),
      ),
    );
  }

  // ── Google SSO Button ──
  Widget _buildGoogleButton(AuthState authState) {
    // On Web: use the native Google Identity Services renderButton.
    // This avoids the deprecated signIn() popup and COOP issues.
    if (kIsWeb) {
      return _buildGoogleWebButton(authState);
    }
    return _buildGoogleMobileButton(authState);
  }

  /// Web: renders the official Google Sign-In button via GIS SDK.
  Widget _buildGoogleWebButton(AuthState authState) {
    if (authState.isLoading) return _buildGoogleLoadingButton();

    // Access the web platform plugin via GoogleSignInPlatform.instance
    // and call renderButton dynamically (web-only, guarded by kIsWeb).
    try {
      // ignore: avoid_dynamic_calls
      final widget =
          (GoogleSignInPlatform.instance as dynamic).renderButton() as Widget;
      return SizedBox(width: double.infinity, height: 52, child: widget);
    } catch (_) {
      return _buildGoogleLoadingButton();
    }
  }

  /// Mobile: renders a custom Flutter button that calls signIn().
  Widget _buildGoogleMobileButton(AuthState authState) {
    return ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 52),
      child: OutlinedButton(
        onPressed: authState.isLoading
            ? null
            : () async {
                try {
                  await ref.read(authProvider.notifier).signInWithGoogle();
                } catch (e) {
                  debugPrint('Google Sign In Error: $e');
                }
              },
        style: OutlinedButton.styleFrom(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(LearnerTheme.controlRadius),
          ),
          side: BorderSide(
            color: Theme.of(context).brightness == Brightness.dark
                ? Colors.white.withValues(alpha: 0.1)
                : Colors.black.withValues(alpha: 0.1),
          ),
          backgroundColor: Theme.of(context).brightness == Brightness.dark
              ? Colors.white.withValues(alpha: 0.03)
              : Colors.black.withValues(alpha: 0.02),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.g_mobiledata,
              color: Theme.of(context).colorScheme.primary,
              size: 24,
            ),
            const SizedBox(width: 12),
            Flexible(
              child: Text(
                Localizations.localeOf(context).languageCode == 'id'
                    ? 'Masuk dengan Google'
                    : 'Sign in with Google',
                textAlign: TextAlign.center,
                softWrap: true,
                style: Theme.of(context).textTheme.labelLarge?.copyWith(
                  color: Theme.of(context).colorScheme.onSurface,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildGoogleLoadingButton() {
    return OutlinedButton(
      onPressed: null,
      style: OutlinedButton.styleFrom(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        side: BorderSide(
          color: Theme.of(context).brightness == Brightness.dark
              ? Colors.white.withValues(alpha: 0.1)
              : Colors.black.withValues(alpha: 0.1),
        ),
      ),
      child: const SizedBox(
        width: 20,
        height: 20,
        child: CircularProgressIndicator(strokeWidth: 2),
      ),
    );
  }

  // ── Label ──
  // ── Email Field ──
  Widget _buildEmailField() {
    return PharmTextField(
      controller: _emailController,
      focusNode: _emailFocus,
      labelText: 'EMAIL',
      hintText: 'name@unpad.ac.id',
      prefixIcon: const Icon(Icons.email_outlined),
      keyboardType: TextInputType.emailAddress,
      textInputAction: TextInputAction.next,
      autofillHints: const [AutofillHints.email],
      onFieldSubmitted: (_) => _passwordFocus.requestFocus(),
      validator: ValidatorBuilder.validateEmail,
    );
  }

  Widget _buildPasswordField() {
    return PharmTextField(
      controller: _passwordController,
      focusNode: _passwordFocus,
      labelText: 'PASSWORD',
      hintText: '••••••••',
      prefixIcon: const Icon(Icons.lock_outline),
      isPasswordField: true,
      textInputAction: TextInputAction.done,
      autofillHints: const [AutofillHints.password],
      onFieldSubmitted: (_) => _handleLogin(),
      validator:
          ValidatorBuilder.validateLoginPassword, // Use lenient login validator
    );
  }

  // ── Primary Login Button ──
  Widget _buildLoginButton(AuthState authState) {
    return SizedBox(
      width: double.infinity,
      height: 52,
      child: DecoratedBox(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(14),
          gradient: authState.isLoading
              ? null
              : const LinearGradient(
                  colors: [PharmColors.primary, PharmColors.primaryDark],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
          color: authState.isLoading
              ? PharmColors.primaryDark.withValues(alpha: 0.4)
              : null,
          boxShadow: authState.isLoading
              ? []
              : [
                  BoxShadow(
                    color: PharmColors.primary.withValues(alpha: 0.25),
                    blurRadius: 16,
                    offset: const Offset(0, 4),
                  ),
                ],
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            borderRadius: BorderRadius.circular(14),
            onTap: authState.isLoading ? null : _handleLogin,
            child: Center(
              child: authState.isLoading
                  ? const SizedBox(
                      width: 22,
                      height: 22,
                      child: CircularProgressIndicator(
                        color: Colors.white,
                        strokeWidth: 2.5,
                      ),
                    )
                  : Text(
                      'LOGIN',
                      style: PharmTextStyles.button.copyWith(
                        color: Colors.white,
                        letterSpacing: 1.4,
                      ),
                    ),
            ),
          ),
        ),
      ),
    );
  }

  // ═══════════════════════════════════════════════════════
  // BOTTOM HELPER
  // ═══════════════════════════════════════════════════════
  Widget _buildBottomHelper() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Text(
          "Don't have an account?",
          style: PharmTextStyles.bodyMedium.copyWith(
            color: Theme.of(context).textTheme.labelSmall?.color,
          ),
        ),
        TextButton(
          onPressed: () {
            _resetForm();
            context.go('/auth/register');
          },
          style: TextButton.styleFrom(
            padding: const EdgeInsets.only(left: 4),
            minimumSize: Size.zero,
            tapTargetSize: MaterialTapTargetSize.shrinkWrap,
          ),
          child: Text(
            'Sign up',
            style: PharmTextStyles.bodyBold.copyWith(
              color: PharmColors.primary,
            ),
          ),
        ),
      ],
    );
  }
}
