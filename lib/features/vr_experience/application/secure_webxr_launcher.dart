import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/config/network_constants.dart';
import '../../../core/network/dio_provider.dart';
import '../../auth/presentation/providers/auth_provider.dart';

class SecureWebXrLauncher {
  const SecureWebXrLauncher._();

  static bool _launchInFlight = false;

  static Future<String?> _readAuthToken(WidgetRef ref) async {
    final auth = ref.read(authProvider);
    return auth.isAuthenticated ? auth.token : null;
  }

  static Future<Uri?> buildUrl(
    BuildContext context,
    WidgetRef ref, {
    required String routePath,
  }) async {
    final generation = ref.read(authProvider).sessionGeneration;
    final token = await _readAuthToken(ref);
    if (!context.mounted ||
        ref.read(authProvider).sessionGeneration != generation) {
      return null;
    }

    if (token == null || token.isEmpty) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Session expired. Please login again.')),
        );
      }
      return null;
    }

    try {
      final response = await ref
          .read(dioProvider)
          .post('/auth/webxr/handoff', data: {'target_path': routePath});
      if (!context.mounted ||
          ref.read(authProvider).sessionGeneration != generation) {
        return null;
      }
      final data = response.data is Map<String, dynamic>
          ? response.data['data'] as Map<String, dynamic>?
          : null;
      final handoffToken = data?['handoff_token'] as String?;
      final webxrUrl = data?['webxr_url'] as String?;
      if (kDebugMode) {
        debugPrint(
          '[SecureWebXR] Handoff created for $routePath. '
          'Has token: ${handoffToken?.isNotEmpty == true}. '
          'Backend URL: ${webxrUrl == null ? '(none)' : _redactHandoffQuery(Uri.parse(webxrUrl))}',
        );
      }

      if (routePath == '/lobby' && webxrUrl != null && webxrUrl.isNotEmpty) {
        return _normalizeBackendWebXrUrl(webxrUrl, routePath);
      }

      if (handoffToken != null && handoffToken.isNotEmpty) {
        return Uri.parse(
          '${NetworkConstants.webXrBaseUrl}$routePath',
        ).replace(queryParameters: {'handoff_token': handoffToken});
      }

      throw Exception('Invalid WebXR handoff response.');
    } catch (error) {
      if (kDebugMode) {
        debugPrint('[SecureWebXR] Failed to create handoff: $error');
      }

      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'Unable to create secure WebXR handoff. Please try again.',
            ),
          ),
        );
      }
      return null;
    }
  }

  static Uri _normalizeBackendWebXrUrl(String rawUrl, String routePath) {
    final parsed = Uri.parse(
      NetworkConstants.normalizeWebXrUrlForCurrentPlatform(rawUrl),
    );
    final expectedBase = Uri.parse(NetworkConstants.webXrBaseUrl);
    final pointsToMainApp =
        parsed.host == 'pharmvr.cloud' ||
        parsed.host == 'www.pharmvr.cloud' ||
        parsed.host == 'admin.pharmvr.cloud';
    final mismatchedPlatformBase =
        parsed.host != expectedBase.host ||
        parsed.scheme != expectedBase.scheme ||
        parsed.port != expectedBase.port;
    final normalizedPath =
        (parsed.path == '/scene/lobby' || parsed.path.isEmpty)
        ? routePath
        : parsed.path;

    if (pointsToMainApp || mismatchedPlatformBase) {
      return expectedBase.replace(
        path: normalizedPath,
        queryParameters: parsed.queryParameters,
      );
    }

    if (parsed.path == '/scene/lobby') {
      return parsed.replace(path: routePath);
    }

    return parsed;
  }

  static Future<void> open(
    BuildContext context,
    WidgetRef ref, {
    required String routePath,
  }) async {
    if (_launchInFlight) {
      if (kDebugMode) {
        debugPrint('[SecureWebXR] Ignoring duplicate launch for $routePath.');
      }
      return;
    }

    final generation = ref.read(authProvider).sessionGeneration;
    _launchInFlight = true;
    try {
      final webXrUrl = await buildUrl(context, ref, routePath: routePath);
      if (webXrUrl == null ||
          !context.mounted ||
          ref.read(authProvider).sessionGeneration != generation) {
        return;
      }
      if (kDebugMode) {
        debugPrint('[SecureWebXR] Opening ${_redactHandoffQuery(webXrUrl)}');
      }

      final launched = await launchUrl(
        webXrUrl,
        mode: LaunchMode.externalApplication,
      );

      if (!launched && context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Unable to open PharmVR WebXR. Please try again.'),
          ),
        );
      }
    } finally {
      _launchInFlight = false;
    }
  }

  static Future<void> openLobby(BuildContext context, WidgetRef ref) {
    return open(context, ref, routePath: '/lobby');
  }

  static Uri _redactHandoffQuery(Uri url) {
    if (!url.queryParameters.containsKey('handoff_token')) return url;
    return url.replace(
      queryParameters: {...url.queryParameters, 'handoff_token': 'REDACTED'},
    );
  }
}
