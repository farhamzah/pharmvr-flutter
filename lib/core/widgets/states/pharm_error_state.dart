import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../../theme/pharm_colors.dart';

/// A premium, reusable widget for all error and exception states.
class PharmErrorState extends StatelessWidget {
  final IconData icon;
  final Color iconColor;
  final String title;
  final String message;
  final VoidCallback? onRetry;
  final String retryText;

  const PharmErrorState({
    super.key,
    required this.icon,
    required this.iconColor,
    required this.title,
    required this.message,
    this.onRetry,
    this.retryText = 'Try Again',
  });

  /// 1. Generic Error
  factory PharmErrorState.generic({
    String message = 'An unexpected error occurred while loading this content.',
    VoidCallback? onRetry,
  }) {
    return PharmErrorState(
      icon: Icons.error_outline,
      iconColor: PharmColors.error,
      title: 'Something Went Wrong',
      message: 'We could not load this content. Please try again.',
      onRetry: onRetry,
    );
  }

  /// 2. Network / Server Error
  factory PharmErrorState.network({VoidCallback? onRetry}) {
    return PharmErrorState(
      icon: Icons.cloud_off_outlined,
      iconColor: PharmColors.warning,
      title: 'Connection Failed',
      message:
          'We couldn\'t connect to the PharmVR servers. Please verify your connection and try again.',
      onRetry: onRetry,
      retryText: 'Retry Connection',
    );
  }

  /// 3. Offline State (Explicitly no internet)
  factory PharmErrorState.offline({VoidCallback? onRetry}) {
    return PharmErrorState(
      icon: Icons.wifi_off_outlined,
      iconColor: PharmColors.textSecondary,
      title: 'You are Offline',
      message:
          'This feature requires an active internet connection to sync your training progress.',
      onRetry: onRetry,
      retryText: 'Check Connection',
    );
  }

  factory PharmErrorState.sessionExpired({VoidCallback? onSignIn}) {
    return PharmErrorState(
      icon: Icons.lock_clock_outlined,
      iconColor: PharmColors.warning,
      title: 'Session expired',
      message: 'Sign in again to continue your training.',
      onRetry: onSignIn,
      retryText: 'Sign in',
    );
  }

  factory PharmErrorState.maintenance({VoidCallback? onRetry}) {
    return PharmErrorState(
      icon: Icons.build_circle_outlined,
      iconColor: PharmColors.info,
      title: 'Service temporarily unavailable',
      message:
          'Training data is temporarily unavailable. Please try again later.',
      onRetry: onRetry,
    );
  }

  factory PharmErrorState.vrUnavailable({VoidCallback? onRetry}) {
    return PharmErrorState(
      icon: Icons.vrpano_outlined,
      iconColor: PharmColors.warning,
      title: 'VR unavailable',
      message:
          'We cannot check VR readiness right now. Retry before launching.',
      onRetry: onRetry,
    );
  }

  factory PharmErrorState.fromFailure(
    Object error, {
    VoidCallback? onRetry,
    VoidCallback? onSignIn,
  }) {
    if (error is DioException) {
      if (error.response?.statusCode == 401) {
        return PharmErrorState.sessionExpired(onSignIn: onSignIn);
      }
      if (error.response?.statusCode == 503) {
        return PharmErrorState.maintenance(onRetry: onRetry);
      }
      if (error.type == DioExceptionType.connectionError ||
          error.type == DioExceptionType.connectionTimeout) {
        return PharmErrorState.offline(onRetry: onRetry);
      }
    }
    return PharmErrorState.generic(onRetry: onRetry);
  }

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            // Error Icon inside a subtle tinted box
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: iconColor.withValues(alpha: 0.08),
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: iconColor.withValues(alpha: 0.2)),
              ),
              child: Icon(icon, size: 48, color: iconColor),
            ),
            const SizedBox(height: 32),

            // Text content
            Text(
              title,
              style: Theme.of(context).textTheme.titleLarge,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 12),
            Text(
              message,
              style: Theme.of(
                context,
              ).textTheme.bodyMedium?.copyWith(height: 1.5),
              textAlign: TextAlign.center,
            ),

            // Retry Button
            if (onRetry != null) ...[
              const SizedBox(height: 32),
              SizedBox(
                width: 200,
                child: OutlinedButton.icon(
                  onPressed: onRetry,
                  icon: Icon(
                    retryText == 'Sign in' ? Icons.login : Icons.refresh,
                  ),
                  label: Text(retryText),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
