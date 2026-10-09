import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';

void main() {
  test('buttons meet 48px targets and focused actions have visible border', () {
    final theme = StudentWebTheme.theme;
    for (final style in [
      theme.filledButtonTheme.style!,
      theme.outlinedButtonTheme.style!,
      theme.textButtonTheme.style!,
    ]) {
      expect(style.minimumSize!.resolve({})!.height, greaterThanOrEqualTo(48));
      final focus = style.side!.resolve({WidgetState.focused})!;
      expect(focus.width, greaterThanOrEqualTo(3));
      expect(focus.color, StudentWebTheme.blue);
    }
  });

  testWidgets('reduced motion skips page transition animation', (tester) async {
    const child = Text('Destination');
    Widget? rendered;
    await tester.pumpWidget(
      MaterialApp(
        home: MediaQuery(
          data: const MediaQueryData(disableAnimations: true),
          child: Builder(
            builder: (context) {
              final builder = StudentWebTheme
                  .theme
                  .pageTransitionsTheme
                  .builders[TargetPlatform.windows]!;
              rendered = builder.buildTransitions(
                MaterialPageRoute<void>(builder: (_) => child),
                context,
                const AlwaysStoppedAnimation<double>(0.5),
                const AlwaysStoppedAnimation<double>(0),
                child,
              );
              return rendered!;
            },
          ),
        ),
      ),
    );
    expect(identical(rendered, child), isTrue);
  });
}
