import 'package:dio/dio.dart';

import '../../../../core/network/api_exception.dart';

String resolveCertificateFilename({
  String? contentDisposition,
  String? certificateId,
  DateTime? now,
}) {
  final resolvedNow = now ?? DateTime.now();
  final fallbackId = certificateId?.trim().isNotEmpty == true
      ? certificateId!.trim()
      : resolvedNow.millisecondsSinceEpoch.toString();
  final fallback = 'PharmVR_Production_Path_Certificate_$fallbackId.pdf';

  if (contentDisposition == null || contentDisposition.trim().isEmpty) {
    return sanitizeCertificateFilename(fallback);
  }

  final encodedMatch = RegExp(
    r'''filename\*=UTF-8''([^;]+)''',
    caseSensitive: false,
  ).firstMatch(contentDisposition);
  if (encodedMatch != null) {
    final filename = Uri.decodeComponent(encodedMatch.group(1) ?? fallback);
    return sanitizeCertificateFilename(filename);
  }

  final quotedMatch = RegExp(
    r'''filename="?([^";]+)"?''',
    caseSensitive: false,
  ).firstMatch(contentDisposition);

  return sanitizeCertificateFilename(quotedMatch?.group(1) ?? fallback);
}

String sanitizeCertificateFilename(String filename) {
  final sanitized = filename
      .replaceAll(RegExp(r'[\\/:*?"<>|]'), '_')
      .replaceAll(RegExp(r'\s+'), '_')
      .trim();

  final base = sanitized.isEmpty
      ? 'PharmVR_Production_Path_Certificate.pdf'
      : sanitized;

  return base.toLowerCase().endsWith('.pdf') ? base : '$base.pdf';
}

Exception mapProductionPathDioError(DioException e) {
  final original = e.error;
  if (original is ApiException) {
    if (original.statusCode == 422) {
      return ValidationException(
        message: 'Production path is not completed yet.',
        errors: original is ValidationException ? original.errors : {},
        originalError: e,
      );
    }
    return original;
  }

  final status = e.response?.statusCode;
  final data = e.response?.data;

  if (status == 401) {
    return UnauthorizedException();
  }

  if (status == 422) {
    final message =
        (data is Map ? data['message'] : null)?.toString() ??
        'Production path is not completed yet.';
    return ValidationException(message: message, errors: {});
  }

  if (e.type == DioExceptionType.connectionTimeout ||
      e.type == DioExceptionType.receiveTimeout ||
      e.type == DioExceptionType.sendTimeout ||
      e.type == DioExceptionType.connectionError) {
    return NetworkException(message: 'Connection problem. Please try again.');
  }

  final fallback =
      (data is Map ? data['message'] : null)?.toString() ??
      'An unexpected error occurred. Please try again.';
  return ApiException(message: fallback);
}
