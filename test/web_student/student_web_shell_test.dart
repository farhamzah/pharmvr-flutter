import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/auth/presentation/providers/auth_provider.dart';
import 'package:pharmvrpro/web_student/student_web_shell.dart';

class _SignedInAuth extends AuthNotifier {
  @override
  AuthState build() => const AuthState(isAuthenticated: true);
}

void main() {
  Future<void> pumpShell(WidgetTester tester, double width) async {
    tester.view.physicalSize = Size(width, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(ProviderScope(
      overrides: [authProvider.overrideWith(_SignedInAuth.new)],
      child: const MaterialApp(
        home: StudentWebShell(
          location: '/dashboard',
          child: Center(child: Text('Dashboard content')),
        ),
      ),
    ));
  }

  testWidgets('desktop shell keeps its persistent navigation', (tester) async {
    await pumpShell(tester, 1440);
    expect(find.text('Dashboard content'), findsOneWidget);
    expect(find.text('WORKSPACE'), findsOneWidget);
    expect(find.text('Assessments'), findsOneWidget);
    expect(find.byTooltip('Collapse sidebar'), findsOneWidget);
  });

  testWidgets('mobile fallback exposes keyboard accessible drawer', (tester) async {
    await pumpShell(tester, 600);
    expect(find.text('Dashboard content'), findsOneWidget);
    expect(find.byTooltip('Open navigation'), findsOneWidget);
    await tester.tap(find.byTooltip('Open navigation'));
    await tester.pumpAndSettle();
    expect(find.text('Knowledge'), findsOneWidget);
  });
}
