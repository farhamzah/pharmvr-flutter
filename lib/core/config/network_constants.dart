import 'package:flutter/foundation.dart';

class NetworkConstants {
  // Base URLs for different environments
  static const String emulatorBaseUrl = 'http://10.0.2.2:8000/api/v1';
  static const String localWifiBaseUrl = 'http://192.168.1.3:8000/api/v1';
  static const String productionBaseUrl = 'https://admin.pharmvr.cloud/api/v1';
  static const String emulatorWebXrBaseUrl = 'https://10.0.2.2:3001';
  static const String localWifiWebXrBaseUrl = 'https://192.168.1.3:3001';
  static const String localDesktopWebXrPort = '3001';
  static const String _webXrBaseUrlOverride = String.fromEnvironment(
    'WEBXR_BASE_URL',
  );

  static String get baseUrl {
    if (kIsWeb) {
      // Dynamic detection for Web environment
      // If we are running on the production domain, use the secured production API
      final String currentHost = Uri.base.host;
      if (currentHost == 'pharmvr.cloud' ||
          currentHost == 'www.pharmvr.cloud') {
        return 'https://pharmvr.cloud/api/v1';
      }

      if (currentHost == 'admin.pharmvr.cloud') {
        return productionBaseUrl;
      }

      // Default for local development. Use IPv4 loopback because Laravel
      // `php artisan serve --host=0.0.0.0` may not listen on IPv6 localhost.
      return 'http://127.0.0.1:8000/api/v1';
    }

    // For mobile builds, use production URL as default, with debug overrides for emulator/local testing
    if (kDebugMode) {
      // PRO-TIP: Change this to true if testing on a real device
      final usePhysicalDevice = bool.fromEnvironment(
        'USE_PHYSICAL_DEVICE',
        defaultValue: false,
      );
      return usePhysicalDevice ? localWifiBaseUrl : emulatorBaseUrl;
    }

    return productionBaseUrl;
  }

  static bool get isUsingLocalApi => isLocalApiUrl(baseUrl);

  static bool isLocalApiUrl(String url) {
    final parsed = Uri.tryParse(url);
    if (parsed == null) return false;

    return parsed.host == 'localhost' ||
        parsed.host == '127.0.0.1' ||
        parsed.host == '0.0.0.0' ||
        parsed.host == '10.0.2.2';
  }

  static String get webXrBaseUrl {
    if (_webXrBaseUrlOverride.isNotEmpty) {
      return _normalizeWebXrBaseUrlForCurrentPlatform(_webXrBaseUrlOverride);
    }

    if (kIsWeb) {
      final currentHost = Uri.base.host;
      if (currentHost == 'pharmvr.cloud' ||
          currentHost == 'www.pharmvr.cloud' ||
          currentHost == 'admin.pharmvr.cloud') {
        return 'https://xr.pharmvr.cloud';
      }

      final localWebXrHost = currentHost.isEmpty ? 'localhost' : currentHost;
      return 'https://$localWebXrHost:$localDesktopWebXrPort';
    }

    if (kDebugMode) {
      final usePhysicalDevice = bool.fromEnvironment(
        'USE_PHYSICAL_DEVICE',
        defaultValue: false,
      );
      return usePhysicalDevice ? localWifiWebXrBaseUrl : emulatorWebXrBaseUrl;
    }

    return 'https://xr.pharmvr.cloud';
  }

  static String normalizeWebXrUrlForCurrentPlatform(String url) {
    final parsed = Uri.tryParse(url);
    if (parsed == null || !parsed.hasAuthority) return url;

    final normalizedBase = _normalizeWebXrBaseUrlForCurrentPlatform(
      parsed.replace(path: '', query: '', fragment: '').toString(),
    );
    final normalizedBaseUri = Uri.parse(normalizedBase);

    return normalizedBaseUri
        .replace(
          path: parsed.path,
          queryParameters: parsed.queryParameters.isEmpty
              ? null
              : parsed.queryParameters,
          fragment: parsed.fragment.isEmpty ? null : parsed.fragment,
        )
        .toString();
  }

  static String _normalizeWebXrBaseUrlForCurrentPlatform(String rawBaseUrl) {
    final trimmed = rawBaseUrl.replaceFirst(RegExp(r'/$'), '');
    if (!kIsWeb) return trimmed;

    final currentHost = Uri.base.host;
    final isLocalDesktopHost =
        currentHost == '127.0.0.1' ||
        currentHost == 'localhost' ||
        currentHost == '0.0.0.0';
    if (!isLocalDesktopHost) return trimmed;

    final parsed = Uri.tryParse(trimmed);
    if (parsed == null || parsed.host != '10.0.2.2') return trimmed;

    return 'https://$currentHost:$localDesktopWebXrPort';
  }

  /// Sanitizes URLs from the backend that might contain 'localhost' or local IPs
  /// and converts them to be accessible from the emulator/physical device or production web.
  static String sanitizeUrl(String? url) {
    if (url == null || url.isEmpty) return '';

    String sanitized = url;

    // 1. If it's already an absolute URL (from Backend AssetUrlService):
    if (sanitized.startsWith('http')) {
      // Always replace localhost/127.0.0.1 with the correct host for the current environment.
      // The backend may return absolute URLs with 'localhost' regardless of build mode.
      if (sanitized.contains('localhost') || sanitized.contains('127.0.0.1')) {
        final correctBase = baseUrl.replaceAll('/api/v1', '');
        sanitized = sanitized
            .replaceFirst(RegExp(r'http://localhost(:\d+)?'), correctBase)
            .replaceFirst(RegExp(r'http://127\.0\.0\.1(:\d+)?'), correctBase);
      }

      // Ensure production cloud URLs use HTTPS
      if (!kDebugMode &&
          sanitized.contains('pharmvr.cloud') &&
          sanitized.startsWith('http://')) {
        sanitized = sanitized.replaceFirst('http://', 'https://');
      }

      return sanitized;
    }

    // 2. Relative Path Fallback (if any):
    // Construct absolute URL based on the current base
    final currentBase = baseUrl.replaceAll('/api/v1', '');
    sanitized =
        '$currentBase/${sanitized.startsWith('/') ? sanitized.substring(1) : sanitized}';

    return sanitized;
  }

  // Timeouts
  static const Duration connectionTimeout = Duration(seconds: 15);
  static const Duration receiveTimeout = Duration(seconds: 15);
}
