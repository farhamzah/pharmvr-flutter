import 'package:flutter/material.dart';
import '../core/theme/learner_theme.dart';

/// Student Web adapter of the accepted Android UI-003B / DES-002A Atlas tokens.
/// Shared token definitions are read-only; Web typography and layout are scoped here.
abstract final class StudentWebTheme {
  static const navy = LearnerTheme.atlasNavy;
  static const cyan = LearnerTheme.atlasCyan;
  static const unknownSurface = LearnerTheme.atlasUnknownSurface;
  static const groups = LearnerTheme.atlasGroups;
  static const canvas = LearnerTheme.atlasCanvas;
  static const surface = Colors.white;
  static const ink = LearnerTheme.atlasInk;
  static const muted = LearnerTheme.atlasMuted;
  static const line = LearnerTheme.atlasLine;
  static const teal = LearnerTheme.atlasTeal;
  static const deepTeal = LearnerTheme.atlasTeal;
  static const blue = Color(0xFF175CD3);
  static const green = Color(0xFF176544);
  static const paleTeal = Color(0xFFE3EEEA);
  static const warning = LearnerTheme.atlasPending;
  static const danger = LearnerTheme.atlasError;
  static const infoBackground = LearnerTheme.atlasCompleteSurface;
  static const successBackground = Color(0xFFECFDF3);
  static const warningBackground = LearnerTheme.atlasPendingSurface;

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
    fontFamily: 'AtlasManrope',
    iconButtonTheme: IconButtonThemeData(
      style: IconButton.styleFrom(
        minimumSize: const Size(48, 48),
      ).copyWith(side: _filledFocusBorder),
    ),
    colorScheme: ColorScheme.fromSeed(
      seedColor: teal,
      brightness: Brightness.light,
      surface: surface,
    ).copyWith(primary: teal, onSurface: ink, error: danger),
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
        fontFamily: 'AtlasSora',
        fontSize: 32,
        height: 1.25,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      headlineMedium: TextStyle(
        fontFamily: 'AtlasSora',
        fontSize: 28,
        height: 36 / 28,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      titleLarge: TextStyle(
        fontFamily: 'AtlasSora',
        fontSize: 20,
        height: 30 / 22,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      titleMedium: TextStyle(
        fontSize: 16,
        height: 26 / 18,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      bodyLarge: TextStyle(fontSize: 16, height: 1.5, color: ink),
      bodyMedium: TextStyle(fontSize: 14, height: 1.5, color: ink),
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
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: const BorderSide(color: blue, width: 3),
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
