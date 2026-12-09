import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmvrpro/features/auth/presentation/screens/login_screen.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  Widget buildLoginScreen() {
    return const ProviderScope(
      child: MaterialApp(home: LoginScreen()),
    );
  }

  Future<void> pumpLoginScreen(WidgetTester tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(1000, 1000);
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(buildLoginScreen());
  }

  testWidgets('email input is not cleared by initial async form setup', (
    tester,
  ) async {
    await pumpLoginScreen(tester);
    await tester.pump();

    final fields = find.byType(TextFormField);
    expect(fields, findsNWidgets(2));

    await tester.enterText(fields.at(0), 'student@example.com');
    await tester.pump(const Duration(milliseconds: 150));
    await tester.pump();

    expect(find.text('student@example.com'), findsOneWidget);
  });

  testWidgets('filled email clears required validation after user input', (
    tester,
  ) async {
    await pumpLoginScreen(tester);
    await tester.pump(const Duration(milliseconds: 150));
    await tester.pump();

    await tester.ensureVisible(find.text('Sign in').last);
    await tester.tap(find.text('Sign in').last);
    await tester.pump();
    expect(find.text('Email address is required'), findsOneWidget);

    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'student@example.com');
    await tester.enterText(fields.at(1), 'secret-password');
    await tester.pump();

    expect(find.text('student@example.com'), findsOneWidget);
    expect(find.text('Email address is required'), findsNothing);
  });
}
