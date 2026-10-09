import 'package:flutter/material.dart';

/// Flutter Web adapter for PHVR-ARCH-002 tokens v1.0.0.
/// Source: PHVR-DESIGN-TOKENS-v1.json at the accepted ARCH-002 checkpoint.
abstract final class StudentWebTheme {
  static const canvas = Color(0xFFF6F8FA);
  static const surface = Colors.white;
  static const ink = Color(0xFF172B3A);
  static const muted = Color(0xFF465A69);
  static const line = Color(0xFFD7E0E7);
  static const teal = Color(0xFF006B73);
  static const deepTeal = Color(0xFF005B63);
  static const blue = Color(0xFF175CD3);
  static const green = Color(0xFF176544);
  static const paleTeal = Color(0xFFE5F3F2);
  static const warning = Color(0xFF854A0E);
  static const danger = Color(0xFFB42318);
  static const infoBackground = Color(0xFFEFF4FF);
  static const successBackground = Color(0xFFECFDF3);
  static const warningBackground = Color(0xFFFFF6DF);

  static final _filledFocusBorder = WidgetStateProperty.resolveWith<BorderSide>(
    (states) => states.contains(WidgetState.focused)
        ? const BorderSide(color: blue, width: 3)
        : BorderSide.none,
  );
  static final _outlinedFocusBorder =
      WidgetStateProperty.resolveWith<BorderSide>(
        (states) => states.contains(WidgetState.focused)
            ? const BorderSide(color: blue, width: 3)
            : const BorderSide(color: line),
      );

  static ThemeData get theme => ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: teal,
      brightness: Brightness.light,
      surface: surface,
    ),
    scaffoldBackgroundColor: canvas,
    dividerColor: line,
    focusColor: paleTeal,
    visualDensity: VisualDensity.standard,
    materialTapTargetSize: MaterialTapTargetSize.padded,
    pageTransitionsTheme: const PageTransitionsTheme(
      builders: {
        TargetPlatform.android: _StudentPageTransitionsBuilder(),
        TargetPlatform.iOS: _StudentPageTransitionsBuilder(),
        TargetPlatform.windows: _StudentPageTransitionsBuilder(),
        TargetPlatform.macOS: _StudentPageTransitionsBuilder(),
        TargetPlatform.linux: _StudentPageTransitionsBuilder(),
      },
    ),
    textTheme: const TextTheme(
      headlineLarge: TextStyle(
        fontSize: 36,
        height: 44 / 36,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      headlineMedium: TextStyle(
        fontSize: 28,
        height: 36 / 28,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      titleLarge: TextStyle(
        fontSize: 22,
        height: 30 / 22,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      titleMedium: TextStyle(
        fontSize: 18,
        height: 26 / 18,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      bodyLarge: TextStyle(fontSize: 16, height: 1.5, color: ink),
      bodyMedium: TextStyle(fontSize: 16, height: 1.5, color: ink),
      bodySmall: TextStyle(fontSize: 12, height: 1.5, color: muted),
    ),
    cardTheme: CardThemeData(
      color: surface,
      elevation: 0,
      shape: RoundedRectangleBorder(
        side: const BorderSide(color: line),
        borderRadius: BorderRadius.circular(12),
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: teal,
        foregroundColor: Colors.white,
        minimumSize: const Size(48, 48),
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ).copyWith(side: _filledFocusBorder),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: deepTeal,
        side: const BorderSide(color: line),
        minimumSize: const Size(48, 48),
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ).copyWith(side: _outlinedFocusBorder),
    ),
    textButtonTheme: TextButtonThemeData(
      style: TextButton.styleFrom(
        foregroundColor: deepTeal,
        minimumSize: const Size(48, 48),
      ).copyWith(side: _filledFocusBorder),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: surface,
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: const BorderSide(color: line),
      ),
    ),
  );
}

class _StudentPageTransitionsBuilder extends PageTransitionsBuilder {
  const _StudentPageTransitionsBuilder();

  @override
  Widget buildTransitions<T>(
    PageRoute<T> route,
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
    Widget child,
  ) {
    if (MediaQuery.maybeOf(context)?.disableAnimations == true) return child;
    return const FadeUpwardsPageTransitionsBuilder().buildTransitions(
      route,
      context,
      animation,
      secondaryAnimation,
      child,
    );
  }
}
