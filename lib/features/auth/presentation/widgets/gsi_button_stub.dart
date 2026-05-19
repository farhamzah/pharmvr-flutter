// Stub for non-web platforms.
// On mobile, GSIButton* types are never used at runtime.
// This file exists only to satisfy the conditional import.

class GSIButtonConfiguration {
  final GSIButtonType? type;
  final GSIButtonTheme? theme;
  final GSIButtonSize? size;
  final GSIButtonText? text;
  final GSIButtonShape? shape;
  final GSIButtonLogoAlignment? logoAlignment;

  const GSIButtonConfiguration({
    this.type,
    this.theme,
    this.size,
    this.text,
    this.shape,
    this.logoAlignment,
  });
}

enum GSIButtonType { standard, icon }

enum GSIButtonTheme { outline, filledBlue, filledBlack }

enum GSIButtonSize { large, medium, small }

enum GSIButtonText { signinWith, signupWith, continueWith, signin }

enum GSIButtonShape { rectangular, pill, circle, square }

enum GSIButtonLogoAlignment { left, center }
