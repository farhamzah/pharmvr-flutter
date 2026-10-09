import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/theme/learner_theme.dart';
import 'package:pharmvrpro/features/auth/presentation/screens/login_screen.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  for (final mode in [ThemeMode.light, ThemeMode.dark]) {
    testWidgets('Android login fits a narrow viewport at 200% text in $mode', (
      tester,
    ) async {
      SharedPreferences.setMockInitialValues({});
      tester.view.physicalSize = const Size(320, 640);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: LearnerTheme.androidTheme,
            darkTheme: LearnerTheme.androidDarkTheme,
            themeMode: mode,
            home: const MediaQuery(
              data: MediaQueryData(
                size: Size(320, 640),
                textScaler: TextScaler.linear(2),
              ),
              child: LoginScreen(),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(tester.takeException(), isNull);
      final primary = find.byType(ElevatedButton).first;
      await tester.ensureVisible(primary);
      expect(
        tester.getSize(primary).height,
        greaterThanOrEqualTo(LearnerTheme.minTouchTarget),
      );
      expect(tester.takeException(), isNull);
    });
  }
}
