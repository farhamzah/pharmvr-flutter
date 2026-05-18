import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/config/network_constants.dart';
import '../../../core/network/dio_provider.dart';
import '../../auth/presentation/providers/auth_provider.dart';

class SecureWebXrLauncher {
  const SecureWebXrLauncher._();

  static Future<String?> _readAuthToken(WidgetRef ref) async {
    final authToken = ref.read(authProvider).token;
    if (authToken?.isNotEmpty == true) return authToken;
    return ref.read(secureStorageProvider).getToken();
  }

  static Future<Uri?> buildUrl(
    BuildContext context,
    WidgetRef ref, {
    required String routePath,
  }) async {
    final token = await _readAuthToken(ref);

    if (token == null || token.isEmpty) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Session expired. Please login again.')),
        );
      }
      return null;
    }

    try {
      final response = await ref.read(dioProvider).post('/auth/webxr/handoff');
      final data = response.data is Map<String, dynamic>
          ? response.data['data'] as Map<String, dynamic>?
          : null;
      final handoffToken = data?['handoff_token'] as String?;
      final webxrUrl = data?['webxr_url'] as String?;

      if (routePath == '/lobby' && webxrUrl != null && webxrUrl.isNotEmpty) {
        return Uri.parse(webxrUrl);
      }

      if (handoffToken != null && handoffToken.isNotEmpty) {
        return Uri.parse(
          '${NetworkConstants.webXrBaseUrl}$routePath',
        ).replace(queryParameters: {'handoff_token': handoffToken});
      }

      throw Exception('Invalid WebXR handoff response.');
    } catch (_) {
      if (!kDebugMode) {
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

      // DEV fallback only: production must use one-time handoff_token, not raw access token in URL.
      return Uri.parse(
        '${NetworkConstants.webXrBaseUrl}$routePath',
      ).replace(queryParameters: {'token': token});
    }
  }

  static Future<void> open(
    BuildContext context,
    WidgetRef ref, {
    required String routePath,
  }) async {
    final webXrUrl = await buildUrl(context, ref, routePath: routePath);
    if (webXrUrl == null) return;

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
  }
}
