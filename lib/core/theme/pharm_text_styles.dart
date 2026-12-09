import 'package:flutter/material.dart';

class PharmTextStyles {
  static const List<String> _displayFont = [
    'Orbitron',
    'Inter',
    'Segoe UI',
    'Roboto',
    'Arial',
    'sans-serif',
  ];

  static const List<String> _bodyFont = [
    'Inter',
    'Segoe UI',
    'Roboto',
    'Arial',
    'sans-serif',
  ];

  static const TextStyle h1 = TextStyle(
    fontFamilyFallback: _displayFont,
    fontSize: 32,
    fontWeight: FontWeight.bold,
    letterSpacing: 0,
  );

  static const TextStyle h2 = TextStyle(
    fontFamilyFallback: _displayFont,
    fontSize: 24,
    fontWeight: FontWeight.bold,
    letterSpacing: 0,
  );

  static const TextStyle h3 = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 20,
    fontWeight: FontWeight.w700,
    letterSpacing: 0,
  );

  static const TextStyle h4 = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 16,
    fontWeight: FontWeight.w600,
  );

  static const TextStyle bodyLarge = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 16,
    fontWeight: FontWeight.normal,
    height: 1.5,
  );

  static const TextStyle bodyMedium = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 14,
    fontWeight: FontWeight.normal,
    height: 1.5,
  );

  static const TextStyle bodySmall = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 12,
    fontWeight: FontWeight.normal,
    height: 1.4,
  );

  static const TextStyle bodyBold = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 14,
    fontWeight: FontWeight.w600,
    height: 1.5,
  );

  static const TextStyle subtitle = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 16,
    fontWeight: FontWeight.w500,
    height: 1.4,
  );

  static const TextStyle button = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 14,
    fontWeight: FontWeight.w700,
    letterSpacing: 1.0,
  );

  static const TextStyle label = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 12,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.4,
  );

  static const TextStyle caption = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 11,
    fontWeight: FontWeight.normal,
    letterSpacing: 0.3,
  );

  static const TextStyle overline = TextStyle(
    fontFamilyFallback: _bodyFont,
    fontSize: 10,
    fontWeight: FontWeight.w600,
    letterSpacing: 1.2,
  );
}
