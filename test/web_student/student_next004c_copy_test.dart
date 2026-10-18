import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/auth/presentation/providers/auth_provider.dart';
import 'package:pharmvrpro/web_student/student_web_app.dart';
import 'package:pharmvrpro/web_student/student_web_pages.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';

class CopyAuth extends AuthNotifier {
  CopyAuth(this.initial);
  final AuthState initial;
  int loginCalls = 0;
  final restored = Completer<void>();
  @override
  AuthState build() => initial;
  @override
  Future<void> checkAuth() => restored.future;
  @override
  Future<void> login(String email, String password, bool rememberMe) async {
    loginCalls++;
    throw StateError('No login permitted in copy QA');
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    for (final font in [('AtlasSora', 'Sora'), ('AtlasManrope', 'Manrope')]) {
      await (FontLoader(
        font.$1,
      )..addFont(rootBundle.load('assets/fonts/${font.$2}.ttf'))).load();
    }
  });
  Future<CopyAuth> mount(
    WidgetTester tester, {
    double width = 390,
    double scale = 1,
    AuthState state = const AuthState(),
    Widget child = const StudentLoginPage(),
  }) async {
    tester.view.physicalSize = Size(width, 1000);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    final auth = CopyAuth(state);
    await tester.pumpWidget(
      ProviderScope(
        overrides: [authProvider.overrideWith(() => auth)],
        child: MaterialApp(
          theme: StudentWebTheme.theme,
          builder: (context, child) => MediaQuery(
            data: MediaQuery.of(context).copyWith(
              textScaler: TextScaler.linear(scale),
              disableAnimations: true,
            ),
            child: child!,
          ),
          home: child,
        ),
      ),
    );
    await tester.pump();
    return auth;
  }

  for (final width in [320.0, 390.0, 768.0, 1440.0]) {
    for (final scale in [1.0, 2.0]) {
      testWidgets('Indonesian login reflows $width text $scale', (
        tester,
      ) async {
        final auth = await mount(tester, width: width, scale: scale);
        expect(find.text('Selamat datang kembali'), findsOneWidget);
        expect(find.text('Alamat email'), findsOneWidget);
        expect(find.text('Kata sandi'), findsOneWidget);
        await tester.ensureVisible(find.text('Masuk'));
        expect(tester.takeException(), isNull);
        expect(auth.loginCalls, 0);
      });
    }
  }

  testWidgets('invalid form explains errors without invoking login', (
    tester,
  ) async {
    final auth = await mount(tester);
    await tester.ensureVisible(find.text('Masuk'));
    await tester.tap(find.text('Masuk'));
    await tester.pump();
    expect(find.text('Masukkan alamat email yang valid'), findsOneWidget);
    expect(find.text('Masukkan kata sandi Anda'), findsOneWidget);
    expect(auth.loginCalls, 0);
  });

  testWidgets(
    'pending sign-in remains disabled and distinct from shared error',
    (tester) async {
      const message =
          'Signed out on this device. Server sign-out could not be confirmed.';
      final auth = await mount(
        tester,
        state: const AuthState(isLoading: true, error: message),
      );
      expect(find.text('Sedang masuk…'), findsOneWidget);
      expect(
        tester.widget<FilledButton>(find.byType(FilledButton)).onPressed,
        isNull,
      );
      expect(find.text(message), findsOneWidget);
      expect(auth.loginCalls, 0);
    },
  );

  testWidgets(
    'gate checking session has Indonesian semantics and hides protected content',
    (tester) async {
      await mount(
        tester,
        state: const AuthState(isLoading: true),
        child: const StudentWebGate(child: Text('Protected record')),
      );
      expect(
        tester
            .widget<CircularProgressIndicator>(
              find.byType(CircularProgressIndicator),
            )
            .semanticsLabel,
        'Memeriksa sesi',
      );
      expect(find.text('Protected record'), findsNothing);
    },
  );

  testWidgets('restoration semantics remain separate from gate check', (
    tester,
  ) async {
    final auth = CopyAuth(const AuthState());
    studentWebRouter.go('/login');
    await tester.pumpWidget(
      ProviderScope(
        overrides: [authProvider.overrideWith(() => auth)],
        child: const StudentWebApp(),
      ),
    );
    await tester.pump();
    expect(
      tester
          .widget<CircularProgressIndicator>(
            find.byType(CircularProgressIndicator),
          )
          .semanticsLabel,
      'Memulihkan sesi',
    );
    auth.restored.complete();
    await tester.pumpAndSettle();
    expect(find.text('Selamat datang kembali'), findsOneWidget);
    expect(auth.loginCalls, 0);
  });

  for (final kind in ['loading', 'error']) {
    testWidgets('synthetic $kind copy keeps retry distinction', (tester) async {
      await mount(
        tester,
        child: Scaffold(body: StudentQaStatePage(kind: kind)),
      );
      expect(
        find.text('Pratinjau sintetis · tanpa panggilan backend'),
        findsOneWidget,
      );
      expect(
        find.text(
          kind == 'loading'
              ? 'Memeriksa catatan belajar Anda…'
              : 'Catatan belajar Anda tidak dapat dimuat.',
        ),
        findsOneWidget,
      );
      expect(
        find.text('Coba lagi'),
        kind == 'loading' ? findsNothing : findsOneWidget,
      );
    });
  }
}
