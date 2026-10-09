import 'package:flutter/material.dart';

/// Provisional Android learner tokens. Keep the design decisions in one place.
abstract final class LearnerTheme {
  static const canvas = Color(0xFFF5F8F8);
  static const ink = Color(0xFF17323B);
  static const muted = Color(0xFF577079);
  static const teal = Color(0xFF087E83);
  static const blue = Color(0xFF315F85);
  static const green = Color(0xFF2E755C);
  static const line = Color(0xFFDCE7E6);
  static const radius = 20.0;
  static const pagePadding = 20.0;

  static BoxDecoration card(BuildContext context) => BoxDecoration(
    color: Theme.of(context).colorScheme.surface,
    borderRadius: BorderRadius.circular(radius),
    border: Border.all(color: line),
  );
}
