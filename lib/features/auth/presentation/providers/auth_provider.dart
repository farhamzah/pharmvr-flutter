import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/models/user.dart';
import '../../../../core/network/dio_provider.dart';
import '../../../../core/network/api_exception.dart';
import '../../data/data_sources/auth_data_source.dart';
import '../../data/repositories/auth_repository_impl.dart';
import 'session_data_reset.dart';
import '../../../../core/services/local_storage_service.dart';

final authDataSourceProvider = Provider<AuthDataSource>((ref) {
  final dio = ref.watch(dioProvider);
  return AuthDataSource(dio);
});

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  final dataSource = ref.watch(authDataSourceProvider);
  return AuthRepository(dataSource);
});

// Singleton GoogleSignIn instance shared across the app
final googleSignInProvider = Provider<GoogleSignIn>((ref) {
  return GoogleSignIn(
    // serverClientId: required on Android to get idToken.
    // On Web, client ID is read from the <meta> tag in index.html.
    serverClientId: kIsWeb
        ? null
        : '6401373574-kgt4mkn38t8803knq2f3kd8l1k0hjcdr.apps.googleusercontent.com',
    clientId: kIsWeb
        ? '6401373574-kgt4mkn38t8803knq2f3kd8l1k0hjcdr.apps.googleusercontent.com'
        : null,
    scopes: ['email', 'profile', 'openid'],
  );
});

class AuthState {
  final int sessionGeneration;
  final bool isAuthenticated;
  final bool isLoading;
  final bool registrationSuccess;
  final String? error;
  final User? user;
  final String? token;

  const AuthState({
    this.sessionGeneration = 0,
    this.isAuthenticated = false,
    this.isLoading = false,
    this.registrationSuccess = false,
    this.error,
    this.user,
    this.token,
  });

  AuthState copyWith({
    bool? isAuthenticated,
    bool? isLoading,
    bool? registrationSuccess,
    String? error,
    User? user,
    String? token,
    bool clearError = false,
  }) {
    return AuthState(
      sessionGeneration: sessionGeneration,
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
      isLoading: isLoading ?? this.isLoading,
      registrationSuccess:
          registrationSuccess ??
          (clearError ? false : this.registrationSuccess),
      error: clearError ? null : (error ?? this.error),
      user: user ?? this.user,
      token: token ?? this.token,
    );
  }
}

class AuthNotifier extends Notifier<AuthState> {
  int _generation = 0;
  Future<void> _sessionEffects = Future.value();
  bool _restorationStarted = false;

  @override
  AuthState build() => const AuthState();

  bool _current(int generation) =>
      ref.mounted && state.sessionGeneration == generation;

  int _transition({bool loading = false, String? error}) {
    final generation = ++_generation;
    state = AuthState(
      sessionGeneration: generation,
      isLoading: loading,
      error: error,
    );
    ref.read(sessionDataResetProvider)();
    return generation;
  }

  // Serialize persistent writes and Google sign-out. An old cleanup must finish
  // before a newer login can save its token or start Google authentication.
  Future<void> _serialize(Future<void> Function() action) {
    final operation = _sessionEffects.then((_) => action());
    _sessionEffects = operation.catchError((Object _) {});
    return operation;
  }

  Future<void> _clearSessionStorage({bool google = false}) {
    final storage = ref.read(secureStorageProvider);
    final googleSignIn = google ? ref.read(googleSignInProvider) : null;
    return _serialize(() async {
      await storage.deleteToken();
      if (googleSignIn != null) {
        try {
          await googleSignIn.signOut();
        } catch (_) {
          // Google SDK cleanup does not restore the closed Laravel session.
        }
      }
    });
  }

  Future<void> _accept(int generation, AuthResponse response) async {
    if (!_current(generation)) return;
    final storage = ref.read(secureStorageProvider);
    await _serialize(() async {
      if (_current(generation)) await storage.saveToken(response.token);
    });
    if (!_current(generation)) return;
    state = AuthState(
      sessionGeneration: ++_generation,
      isAuthenticated: true,
      user: response.user,
      token: response.token,
    );
    ref.read(sessionDataResetProvider)();
  }

  Future<void> login(String email, String password, bool rememberMe) async {
    final generation = _transition(loading: true);
    try {
      await _clearSessionStorage();
      if (!_current(generation)) return;
      final response = await ref
          .read(authRepositoryProvider)
          .login(email, password);
      if (!_current(generation)) return;
      final local = ref.read(localStorageProvider);
      await _serialize(() async {
        if (!_current(generation)) return;
        if (rememberMe) {
          await local.saveRememberMeEmail(email);
        } else {
          await local.clearRememberMeEmail();
        }
      });
      await _accept(generation, response);
    } catch (e) {
      if (_current(generation)) {
        state = state.copyWith(isLoading: false, error: _mapError(e));
      }
    }
  }

  Future<void> signInWithGoogle() async {
    final generation = _transition(loading: true);
    try {
      await _clearSessionStorage();
      if (!_current(generation)) return;
      final google = ref.read(googleSignInProvider);
      GoogleSignInAccount? account;
      if (kIsWeb) account = await google.signInSilently();
      if (!_current(generation)) return;
      account ??= await google.signIn();
      if (!_current(generation)) return;
      if (account == null) {
        state = state.copyWith(isLoading: false);
        return;
      }
      await _googleAccount(generation, account);
    } catch (e) {
      if (_current(generation)) {
        state = state.copyWith(isLoading: false, error: _mapError(e));
      }
    }
  }

  Future<void> handleGoogleWebCallback(GoogleSignInAccount account) async {
    final generation = _transition(loading: true);
    try {
      await _clearSessionStorage();
      if (_current(generation)) await _googleAccount(generation, account);
    } catch (e) {
      if (_current(generation)) {
        state = state.copyWith(isLoading: false, error: _mapError(e));
      }
    }
  }

  Future<void> _googleAccount(
    int generation,
    GoogleSignInAccount account,
  ) async {
    final googleAuth = await account.authentication;
    if (!_current(generation)) return;
    final idToken = googleAuth.idToken;
    if (idToken == null) {
      state = state.copyWith(
        isLoading: false,
        error: 'Gagal mendapatkan token Google.',
      );
      return;
    }
    final response = await ref
        .read(authRepositoryProvider)
        .googleLogin(idToken);
    await _accept(generation, response);
  }

  Future<void> checkAuth() async {
    // Restoration is a startup operation, never a fallback after explicit close.
    if (_restorationStarted || _generation != 0 || state.isAuthenticated) {
      return;
    }
    _restorationStarted = true;
    final generation = _transition(loading: true);
    try {
      await _sessionEffects;
      final token = await ref.read(secureStorageProvider).getToken();
      if (!_current(generation)) return;
      if (token == null || token.isEmpty) {
        state = state.copyWith(isLoading: false);
        return;
      }
      state = state.copyWith(token: token);
      final user = await ref.read(authRepositoryProvider).getMe();
      await _accept(generation, AuthResponse(user: user, token: token));
    } catch (e) {
      if (!_current(generation)) return;
      _transition(error: _mapError(e));
      await _clearSessionStorage();
    }
  }

  Future<void> register(String name, String email, String password) async {
    final generation = _transition(loading: true);
    try {
      await _clearSessionStorage();
      if (!_current(generation)) return;
      await ref
          .read(authRepositoryProvider)
          .register(name: name, email: email, password: password);
      if (_current(generation)) {
        state = state.copyWith(isLoading: false, registrationSuccess: true);
      }
    } catch (e) {
      if (_current(generation)) {
        state = state.copyWith(isLoading: false, error: _mapError(e));
      }
    }
  }

  Future<void> logout() async {
    final oldToken = state.token;
    final oldGeneration = state.sessionGeneration;
    final repository = ref.read(authRepositoryProvider);
    // Close locally before any await. Late readiness responses now belong to a
    // closed generation, even while the logout HTTP request is still in flight.
    final closedGeneration = _transition();
    final cleanup = _clearSessionStorage(google: true);
    // Attach handlers immediately: storage failure must not be unhandled while
    // the network request is pending.
    final localResult = cleanup.then<Object?>(
      (_) => null,
      onError: (Object e) => e,
    );
    Object? remoteError;
    if (oldToken != null) {
      try {
        await repository.logout(
          token: oldToken,
          sessionGeneration: oldGeneration,
        );
      } catch (e) {
        remoteError = e;
      }
    }
    final localError = await localResult;
    if (!_current(closedGeneration)) return;
    if (localError != null) {
      state = state.copyWith(
        error: 'Unable to clear saved session. Please retry logout.',
      );
    } else if (remoteError != null) {
      state = state.copyWith(
        error:
            'Signed out on this device. Server sign-out could not be confirmed.',
      );
    }
  }

  Future<void> expireSession({required int generation}) async {
    if (!_current(generation) || state.token == null) return;
    final closedGeneration = _transition(
      error: 'Session expired. Please login again.',
    );
    try {
      await _clearSessionStorage(google: true);
    } catch (_) {
      if (_current(closedGeneration)) {
        state = state.copyWith(
          error: 'Unable to clear saved session. Please retry logout.',
        );
      }
    }
  }

  void resetState() {
    // Form initialization must not erase an active login or reopen a closed
    // generation. Session termination is exclusively logout/expireSession.
    if (!state.isAuthenticated && !state.isLoading) {
      state = AuthState(sessionGeneration: state.sessionGeneration);
    }
  }

  Future<void> resetPassword(String email) async {
    final generation = state.sessionGeneration;
    state = state.copyWith(isLoading: true, clearError: true);
    try {
      await ref.read(authRepositoryProvider).forgotPassword(email);
      if (_current(generation)) state = state.copyWith(isLoading: false);
    } catch (e) {
      if (_current(generation)) {
        state = state.copyWith(isLoading: false, error: _mapError(e));
      }
    }
  }

  void updateUser(User user) {
    if (state.isAuthenticated && state.user?.id == user.id) {
      state = state.copyWith(user: user);
    }
  }

  void clearError() {
    if (state.error != null) state = state.copyWith(clearError: true);
  }

  String _mapError(Object e) {
    if (e is DioException) {
      if (e.error is ApiException) return (e.error as ApiException).message;
      if (e.type == DioExceptionType.connectionTimeout ||
          e.type == DioExceptionType.receiveTimeout) {
        return 'Koneksi ke server terputus/lambat.';
      }
    }
    return 'Terjadi kesalahan. Silakan coba lagi.';
  }
}

final authProvider = NotifierProvider<AuthNotifier, AuthState>(() {
  return AuthNotifier();
});
