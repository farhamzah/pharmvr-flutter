import 'package:flutter/material.dart';

/// Android student tokens mapped from the proposed PHVR-ARCH-002 contract.
/// This is the only source for new Android presentation values.
abstract final class LearnerTheme {
  // DES-002A pilot: scoped to native Home/Journey, not the global app theme.
  static const atlasCanvas = Color(0xFFF4F6F3);
  static const atlasInk = Color(0xFF12333E);
  static const atlasMuted = Color(0xFF4B626A);
  static const atlasTeal = Color(0xFF006A70);
  static const atlasNavy = Color(0xFF082B36);
  static const atlasCyan = Color(0xFF88E1DC);
  static const pharmHeroDepth = Color(0xFF124850);
  static const pharmArtLine = Color(0xFF36727A);
  static const atlasLine = Color(0xFFD3DEDA);
  static const atlasUnknown = Color(0xFF36505B);
  static const atlasUnknownSurface = Color(0xFFE7EEEE);
  static const atlasComplete = Color(0xFF1B527F);
  static const atlasCompleteSurface = Color(0xFFE8F0FB);
  static const atlasPending = Color(0xFF784C19);
  static const atlasPendingSurface = Color(0xFFF5EDDF);
  static const atlasError = Color(0xFFAC2A23);
  static const atlasGroups = [
    Color(0xFFE3EEEA), Color(0xFFECF0E4),
    Color(0xFFE6EEF4), Color(0xFFEEECE5),
  ];

  static ThemeData atlasTheme(ThemeData inherited) {
    // Dark appearance retains the existing Android mapping; DES-002A is light-only.
    if (inherited.brightness == Brightness.dark) return inherited;
    final body = inherited.textTheme.apply(fontFamily: 'AtlasManrope',
      bodyColor: atlasInk, displayColor: atlasInk);
    final text = body.copyWith(
      headlineLarge: const TextStyle(fontFamily: 'AtlasSora', fontSize: 28,
        height: 1.22, fontWeight: FontWeight.w600, letterSpacing: -0.8, color: atlasInk),
      headlineMedium: const TextStyle(fontFamily: 'AtlasSora', fontSize: 24,
        height: 1.25, fontWeight: FontWeight.w600, letterSpacing: -0.7, color: atlasInk),
      titleLarge: const TextStyle(fontFamily: 'AtlasSora', fontSize: 18,
        height: 1.4, fontWeight: FontWeight.w600, color: atlasInk),
      titleMedium: const TextStyle(fontFamily: 'AtlasManrope', fontSize: 15,
        height: 1.4, fontWeight: FontWeight.w700, color: atlasInk),
      bodyMedium: const TextStyle(fontFamily: 'AtlasManrope', fontSize: 14,
        height: 1.55, color: atlasMuted),
      bodySmall: const TextStyle(fontFamily: 'AtlasManrope', fontSize: 12,
        height: 1.5, color: atlasMuted),
    );
    return inherited.copyWith(
      scaffoldBackgroundColor: atlasCanvas, textTheme: text,
      colorScheme: inherited.colorScheme.copyWith(primary: atlasTeal,
        onPrimary: surface, surface: surface, onSurface: atlasInk, error: atlasError),
      dividerColor: atlasLine,
      appBarTheme: inherited.appBarTheme.copyWith(backgroundColor: surface,
        foregroundColor: atlasInk, surfaceTintColor: Colors.transparent,
        titleTextStyle: text.titleMedium),
      navigationBarTheme: inherited.navigationBarTheme.copyWith(
        indicatorColor: atlasGroups.first, backgroundColor: surface,
        labelTextStyle: WidgetStatePropertyAll(text.bodySmall)),
      filledButtonTheme: FilledButtonThemeData(style: inherited.filledButtonTheme.style?.copyWith(
        minimumSize: const WidgetStatePropertyAll(Size(minTouchTarget, minTouchTarget))) ??
        FilledButton.styleFrom(minimumSize: const Size(minTouchTarget, minTouchTarget))),
      outlinedButtonTheme: OutlinedButtonThemeData(style: inherited.outlinedButtonTheme.style?.copyWith(
        minimumSize: const WidgetStatePropertyAll(Size(minTouchTarget, minTouchTarget))) ??
        OutlinedButton.styleFrom(minimumSize: const Size(minTouchTarget, minTouchTarget))),
      textButtonTheme: TextButtonThemeData(style: TextButton.styleFrom(
        minimumSize: const Size(minTouchTarget, minTouchTarget))),
    );
  }

  static const canvas = Color(0xFFF6F8FA);
  static const surface = Color(0xFFFFFFFF);
  static const surfaceSubtle = Color(0xFFEEF2F6);
  static const ink = Color(0xFF172B3A);
  static const muted = Color(0xFF465A69);
  static const teal = Color(0xFF006B73);
  static const tealPressed = Color(0xFF004B52);
  static const tealSubtle = Color(0xFFE5F3F2);
  static const blue = Color(0xFF175CD3);
  static const green = Color(0xFF176544);
  static const greenSubtle = Color(0xFFECFDF3);
  static const warning = Color(0xFF854A0E);
  static const warningSubtle = Color(0xFFFFF6DF);
  static const danger = Color(0xFFB42318);
  static const dangerSubtle = Color(0xFFFEF3F2);
  static const line = Color(0xFFD7E0E7);
  static const disabled = Color(0xFFE6EBEF);
  static const disabledInk = Color(0xFF536573);
  // Dark appearance is a provisional Android mapping until ARCH-002 defines it.
  static const darkCanvas = Color(0xFF101D24);
  static const darkSurface = Color(0xFF172B34);
  static const darkInk = Color(0xFFF4F7F9);
  static const darkMuted = Color(0xFFB5C5CE);
  static const darkLine = Color(0xFF344A56);
  static const darkTeal = Color(0xFF78D7D5);
  static const darkTealSubtle = Color(0xFF21464B);
  static const radius = 12.0;
  static const controlRadius = 8.0;
  static const pagePadding = 16.0;
  static const tabletPadding = 24.0;
  static const maxContentWidth = 960.0;
  static const maxReadingWidth = 720.0;
  static const minTouchTarget = 48.0;

  static ThemeData get androidTheme => ThemeData(
    useMaterial3: true,
    brightness: Brightness.light,
    scaffoldBackgroundColor: canvas,
    colorScheme: const ColorScheme.light(
      primary: teal,
      onPrimary: surface,
      secondary: blue,
      onSecondary: surface,
      secondaryContainer: tealSubtle,
      onSecondaryContainer: tealPressed,
      surface: surface,
      onSurface: ink,
      error: danger,
      onError: surface,
      outline: line,
    ),
    textTheme: const TextTheme(
      displayLarge: TextStyle(
        fontSize: 36,
        height: 44 / 36,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      headlineLarge: TextStyle(
        fontSize: 28,
        height: 36 / 28,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      headlineMedium: TextStyle(
        fontSize: 22,
        height: 30 / 22,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      titleLarge: TextStyle(
        fontSize: 18,
        height: 26 / 18,
        fontWeight: FontWeight.w600,
        color: ink,
      ),
      bodyLarge: TextStyle(fontSize: 16, height: 1.5, color: ink),
      bodyMedium: TextStyle(fontSize: 14, height: 20 / 14, color: muted),
      labelLarge: TextStyle(
        fontSize: 14,
        height: 20 / 14,
        fontWeight: FontWeight.w600,
      ),
      bodySmall: TextStyle(fontSize: 12, height: 1.5, color: muted),
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: surface,
      foregroundColor: ink,
      elevation: 0,
    ),
    cardTheme: CardThemeData(
      color: surface,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(radius),
        side: const BorderSide(color: line),
      ),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        minimumSize: const Size(minTouchTarget, minTouchTarget),
        backgroundColor: teal,
        foregroundColor: surface,
        disabledBackgroundColor: disabled,
        disabledForegroundColor: disabledInk,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(controlRadius),
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(minTouchTarget, minTouchTarget),
        foregroundColor: teal,
        side: const BorderSide(color: line),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(controlRadius),
        ),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(controlRadius),
        borderSide: const BorderSide(color: line),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(controlRadius),
        borderSide: const BorderSide(color: line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(controlRadius),
        borderSide: const BorderSide(color: blue, width: 2),
      ),
    ),
    navigationBarTheme: const NavigationBarThemeData(
      backgroundColor: surface,
      indicatorColor: tealSubtle,
      height: 72,
    ),
    navigationRailTheme: const NavigationRailThemeData(
      backgroundColor: surface,
      indicatorColor: tealSubtle,
    ),
    dividerColor: line,
    dividerTheme: const DividerThemeData(color: line, thickness: 1),
  );

  static ThemeData get androidDarkTheme => androidTheme.copyWith(
    brightness: Brightness.dark,
    scaffoldBackgroundColor: darkCanvas,
    colorScheme: const ColorScheme.dark(
      primary: darkTeal,
      onPrimary: darkCanvas,
      secondary: darkTeal,
      onSecondary: darkCanvas,
      secondaryContainer: darkTealSubtle,
      onSecondaryContainer: darkInk,
      surface: darkSurface,
      onSurface: darkInk,
      error: Color(0xFFFFB4AB),
      onError: darkCanvas,
      outline: darkLine,
    ),
    textTheme: androidTheme.textTheme
        .apply(bodyColor: darkInk, displayColor: darkInk)
        .copyWith(
          bodyMedium: androidTheme.textTheme.bodyMedium?.copyWith(
            color: darkMuted,
          ),
          bodySmall: androidTheme.textTheme.bodySmall?.copyWith(
            color: darkMuted,
          ),
        ),
    appBarTheme: const AppBarTheme(
      backgroundColor: darkSurface,
      foregroundColor: darkInk,
      elevation: 0,
    ),
    cardTheme: CardThemeData(
      color: darkSurface,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(radius),
        side: const BorderSide(color: darkLine),
      ),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        minimumSize: const Size(minTouchTarget, minTouchTarget),
        backgroundColor: darkTeal,
        foregroundColor: darkCanvas,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(controlRadius),
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(minTouchTarget, minTouchTarget),
        foregroundColor: darkTeal,
        side: const BorderSide(color: darkLine),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(controlRadius),
        ),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: darkSurface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(controlRadius),
        borderSide: const BorderSide(color: darkLine),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(controlRadius),
        borderSide: const BorderSide(color: darkLine),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(controlRadius),
        borderSide: const BorderSide(color: darkTeal, width: 2),
      ),
    ),
    navigationBarTheme: const NavigationBarThemeData(
      backgroundColor: darkSurface,
      indicatorColor: darkTealSubtle,
      height: 72,
    ),
    navigationRailTheme: const NavigationRailThemeData(
      backgroundColor: darkSurface,
      indicatorColor: darkTealSubtle,
    ),
    dividerColor: darkLine,
    dividerTheme: const DividerThemeData(color: darkLine, thickness: 1),
  );

  static double gutterFor(double width) =>
      width >= 600 ? tabletPadding : pagePadding;

  static BoxDecoration card(BuildContext context) => BoxDecoration(
    color: Theme.of(context).colorScheme.surface,
    borderRadius: BorderRadius.circular(radius),
    border: Border.all(color: Theme.of(context).dividerColor),
  );
}
