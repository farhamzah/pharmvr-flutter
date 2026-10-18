import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:pharmvrpro/features/auth/presentation/providers/auth_provider.dart';
import 'package:pharmvrpro/web_student/student_web_app.dart';
import 'package:pharmvrpro/web_student/student_web_pages.dart';
import 'package:pharmvrpro/web_student/student_qa_fixture.dart';
import 'package:pharmvrpro/web_student/student_web_shell.dart';

class _SignedInAuth extends AuthNotifier {
  @override
  AuthState build() => const AuthState(isAuthenticated: true);

  void expire() => state = const AuthState();

  @override
  Future<void> logout() async => expire();
}

void main() {
  Future<void> pumpShell(WidgetTester tester, double width) async {
    tester.view.physicalSize = Size(width, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(
      ProviderScope(
        overrides: [authProvider.overrideWith(_SignedInAuth.new)],
        child: const MaterialApp(
          home: StudentWebShell(
            location: '/dashboard',
            child: Center(child: Text('Dashboard content')),
          ),
        ),
      ),
    );
  }

  testWidgets('desktop shell keeps its persistent navigation', (tester) async {
    await pumpShell(tester, 1440);
    expect(find.text('Dashboard content'), findsOneWidget);
    expect(find.text('RUANG BELAJAR'), findsOneWidget);
    expect(find.text('Asesmen'), findsOneWidget);
    expect(find.byTooltip('Ringkas sidebar'), findsOneWidget);
  });

  for (final width in [1280.0, 1024.0]) {
    testWidgets('desktop navigation at ${width.toInt()}px', (tester) async {
      await pumpShell(tester, width);
      expect(find.byTooltip('Ringkas sidebar'), findsOneWidget);
      expect(find.text('Dashboard content'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });
  }

  for (final width in [768.0, 390.0]) {
    testWidgets('responsive drawer at ${width.toInt()}px', (tester) async {
      await pumpShell(tester, width);
      expect(find.text('Dashboard content'), findsOneWidget);
      expect(find.byTooltip('Buka navigasi'), findsOneWidget);
      await tester.tap(find.byTooltip('Buka navigasi'));
      await tester.pumpAndSettle();
      expect(find.text('Pengetahuan'), findsWidgets);
      expect(tester.takeException(), isNull);
    });
  }

  testWidgets('mobile shell remains usable with 200% text', (tester) async {
    tester.view.physicalSize = const Size(390, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(
      ProviderScope(
        overrides: [authProvider.overrideWith(_SignedInAuth.new)],
        child: const MaterialApp(
          home: MediaQuery(
            data: MediaQueryData(textScaler: TextScaler.linear(2)),
            child: StudentWebShell(
              location: '/journey',
              child: Center(child: Text('Journey content')),
            ),
          ),
        ),
      ),
    );
    expect(find.text('Journey content'), findsOneWidget);
    expect(find.byTooltip('Buka navigasi'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('journey cards fit 390px at 200% text', (tester) async {
    tester.view.physicalSize = const Size(390, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(
      ProviderScope(
        overrides: studentQaOverrides,
        child: const MaterialApp(
          home: MediaQuery(
            data: MediaQueryData(textScaler: TextScaler.linear(2)),
            child: Scaffold(body: StudentJourneyPage()),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Perjalanan belajar'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('session expiry protects the current deep link', (tester) async {
    final container = ProviderContainer(
      overrides: [authProvider.overrideWith(_SignedInAuth.new)],
    );
    addTearDown(container.dispose);
    await tester.pumpWidget(
      UncontrolledProviderScope(
        container: container,
        child: const MaterialApp(
          home: StudentWebGate(child: Text('Protected workspace')),
        ),
      ),
    );
    expect(find.text('Protected workspace'), findsOneWidget);
    (container.read(authProvider.notifier) as _SignedInAuth).expire();
    await tester.pumpAndSettle();
    expect(find.text('Selamat datang kembali'), findsOneWidget);
    expect(find.text('Protected workspace'), findsNothing);
  });

  testWidgets('logout sends the learner to sign in', (tester) async {
    tester.view.physicalSize = const Size(1440, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    final router = GoRouter(
      initialLocation: '/dashboard',
      routes: [
        GoRoute(path: '/login', builder: (_, _) => const StudentLoginPage()),
        GoRoute(
          path: '/dashboard',
          builder: (_, _) => const StudentWebGate(
            child: StudentWebShell(
              location: '/dashboard',
              child: Text('Protected workspace'),
            ),
          ),
        ),
      ],
    );
    addTearDown(router.dispose);
    await tester.pumpWidget(
      ProviderScope(
        overrides: [authProvider.overrideWith(_SignedInAuth.new)],
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Keluar'));
    await tester.pumpAndSettle();
    expect(router.routeInformationProvider.value.uri.path, '/login');
    expect(find.text('Selamat datang kembali'), findsOneWidget);
  });
}
