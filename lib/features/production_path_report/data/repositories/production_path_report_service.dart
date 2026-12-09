import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../../core/network/dio_provider.dart';
import '../../../../core/network/session_task.dart';
import '../../../../core/services/secure_storage_service.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../domain/models/production_path_report.dart';
import 'certificate_open_result.dart';
import 'certificate_file_opener.dart';
import 'certificate_pdf_transport.dart';
import 'production_path_certificate_utils.dart';

class ProductionPathReportService {
  final Dio _dio;
  final bool Function() _isSessionCurrent;
  final void Function()? _onUnauthorized;
  final String? Function() _tokenResolver;

  ProductionPathReportService(
    this._dio,
    SecureStorageService storage,
    this._tokenResolver, {
    bool Function()? isSessionCurrent,
    void Function()? onUnauthorized,
  }) : _isSessionCurrent = isSessionCurrent ?? (() => true),
       _onUnauthorized = onUnauthorized;

  Future<ProductionPathReport> getProductionPathReport() async {
    try {
      final response = await _dio.get('/vr/reports/production-path');
      return ProductionPathReport.fromJson(
        Map<String, dynamic>.from(response.data['data'] as Map),
      );
    } on DioException catch (e) {
      throw _mapDioError(e);
    }
  }

  Future<ProductionPathCertificate> generateProductionPathCertificate() async {
    try {
      final response = await _dio.post(
        '/vr/certificates/production-path/generate',
      );
      return ProductionPathCertificate.fromJson(
        Map<String, dynamic>.from(response.data['data'] as Map),
      );
    } on DioException catch (e) {
      throw _mapDioError(e);
    }
  }

  Future<CertificateOpenResult> downloadOrOpenCertificate() async {
    try {
      final download = await fetchProductionPathCertificate();
      _ensureSessionCurrent();
      final contentType = download.contentType.trim().isEmpty
          ? 'application/pdf'
          : download.contentType;
      final filename = download.filename;
      final bytes = download.bytes;

      debugPrint(
        'PharmVR certificate download: filename=$filename '
        'bytes=${bytes.length} mime=$contentType',
      );

      if (bytes.isEmpty) {
        throw Exception(
          'Certificate file is empty. Please generate the certificate again.',
        );
      }

      if (!kIsWeb) {
        final localPath = await saveAndOpenCertificateFile(
          bytes,
          filename: filename,
          mimeType: contentType,
        );
        return localPath;
      }

      if (contentType.contains('application/pdf')) {
        final encoded = base64Encode(bytes);
        final uri = Uri.parse('data:application/pdf;base64,$encoded');
        final opened = await launchUrl(uri, mode: LaunchMode.platformDefault);
        if (!opened) {
          throw Exception(
            'Certificate PDF is ready but could not be opened automatically. '
            'Please use the Download Certificate button in the WebXR report.',
          );
        }
        return CertificateOpenResult(
          filename: filename,
          savedPath: null,
          bytesLength: bytes.length,
          mimeType: contentType,
          opened: true,
          openResultType: 'done',
          openResultMessage: 'opened in browser',
        );
      }

      final encoded = base64Encode(bytes);
      final uri = Uri.parse('data:text/html;base64,$encoded');
      final opened = await launchUrl(uri, mode: LaunchMode.platformDefault);
      if (!opened) {
        throw Exception(
          'Certificate preview is ready but could not be opened automatically.',
        );
      }
      return CertificateOpenResult(
        filename: filename,
        savedPath: null,
        bytesLength: bytes.length,
        mimeType: contentType,
        opened: true,
        openResultType: 'done',
        openResultMessage: 'opened in browser',
      );
    } on DioException catch (e) {
      throw _mapDioError(e);
    }
  }

  Future<ProductionPathCertificateDownload>
  fetchProductionPathCertificate() async {
    _ensureSessionCurrent();
    final token = _tokenResolver();

    try {
      debugPrint(
        'PharmVR certificate transport: GET /vr/certificates/production-path/download '
        'tokenSource=active-session '
        'hasToken=${token != null && token.isNotEmpty}',
      );

      final response = await _dio.get<List<int>>(
        '/vr/certificates/production-path/download',
        options: Options(
          responseType: ResponseType.bytes,
          receiveTimeout: const Duration(seconds: 90),
          validateStatus: (status) => status != null && status < 500,
          headers: const {'Accept': 'application/pdf'},
        ),
      );

      _ensureSessionCurrent();
      final statusCode = response.statusCode ?? 0;
      final contentType = response.headers.value('content-type') ?? '';
      final contentLength = response.headers.value('content-length') ?? '';
      final data = response.data ?? const <int>[];
      final bytes = List<int>.from(data);
      final firstBytes = _firstBytesPreview(bytes);

      debugPrint(
        'PharmVR certificate transport response: status=$statusCode '
        'contentType=$contentType contentLength=$contentLength '
        'dataType=${response.data.runtimeType} bytes=${bytes.length} '
        'firstBytes=$firstBytes',
      );

      if (statusCode == 401) {
        throw Exception('Session expired. Please login again.');
      }

      if (statusCode == 422) {
        throw Exception('Certificate is not ready yet.');
      }

      if (statusCode >= 500) {
        throw Exception('Certificate download failed on server.');
      }

      if (statusCode != 200) {
        throw Exception('Certificate download failed with status $statusCode.');
      }

      if (!_looksLikePdf(bytes)) {
        debugPrint(
          'PharmVR certificate transport non-pdf preview: '
          '${_safeBodyPreview(bytes)}',
        );
        throw Exception('Downloaded response was not a PDF.');
      }

      return ProductionPathCertificateDownload(
        bytes: bytes,
        contentType: contentType,
        filename: resolveCertificateFilename(
          contentDisposition: response.headers.value('content-disposition'),
        ),
      );
    } on DioException catch (e) {
      if (e.type == DioExceptionType.cancel) rethrow;
      _ensureSessionCurrent();
      final statusCode = e.response?.statusCode;
      final contentType = e.response?.headers.value('content-type') ?? '';
      final data = e.response?.data;
      final preview = data is List<int> ? _safeBodyPreview(data) : '';

      debugPrint(
        'PharmVR certificate transport error: type=${e.type.name} '
        'status=$statusCode contentType=$contentType '
        'dataType=${data.runtimeType} message=${e.message} '
        'error=${e.error.runtimeType} preview=$preview',
      );

      if (statusCode == 401) {
        throw Exception('Session expired. Please login again.');
      }
      if (statusCode == 422) {
        throw Exception('Certificate is not ready yet.');
      }
      if (statusCode != null && statusCode >= 500) {
        throw Exception('Certificate download failed on server.');
      }

      if (token != null && token.isNotEmpty) {
        debugPrint(
          'PharmVR certificate transport: retrying with raw HttpClient',
        );
        try {
          return await _fetchProductionPathCertificateRaw(token);
        } catch (rawError) {
          debugPrint(
            'PharmVR certificate raw error: '
            '${rawError.runtimeType} $rawError',
          );
          rethrow;
        }
      }

      throw Exception('Unable to download certificate. Please try again.');
    }
  }

  Future<ProductionPathCertificateDownload> _fetchProductionPathCertificateRaw(
    String token,
  ) async {
    final baseUrl = _dio.options.baseUrl.replaceFirst(RegExp(r'/$'), '');
    final uri = Uri.parse('$baseUrl/vr/certificates/production-path/download');
    _ensureSessionCurrent();
    final response = await downloadCertificatePdfRaw(uri: uri, token: token);
    _ensureSessionCurrent();
    final bytes = response.bytes;
    final firstBytes = _firstBytesPreview(bytes);

    debugPrint(
      'PharmVR certificate raw response: status=${response.statusCode} '
      'contentType=${response.contentType} contentLength=${response.contentLength} '
      'bytes=${bytes.length} firstBytes=$firstBytes',
    );

    if (response.statusCode == 401) {
      _onUnauthorized?.call();
      throw Exception('Session expired. Please login again.');
    }

    if (response.statusCode == 422) {
      throw Exception('Certificate is not ready yet.');
    }

    if (response.statusCode >= 500) {
      throw Exception('Certificate download failed on server.');
    }

    if (response.statusCode != 200) {
      throw Exception(
        'Certificate download failed with status ${response.statusCode}.',
      );
    }

    if (!_looksLikePdf(bytes)) {
      debugPrint(
        'PharmVR certificate raw non-pdf preview: ${_safeBodyPreview(bytes)}',
      );
      throw Exception('Downloaded response was not a PDF.');
    }

    return ProductionPathCertificateDownload(
      bytes: bytes,
      contentType: response.contentType,
      filename: resolveCertificateFilename(
        contentDisposition: response.contentDisposition,
      ),
    );
  }

  void _ensureSessionCurrent() {
    if (!_isSessionCurrent()) {
      throw DioException(
        requestOptions: RequestOptions(
          path: '/vr/certificates/production-path/download',
        ),
        type: DioExceptionType.cancel,
        message: 'Request belongs to a closed session.',
      );
    }
  }

  /// Maps DioException to user-friendly messages.
  Exception _mapDioError(DioException e) {
    return mapProductionPathDioError(e);
  }
}

final productionPathReportServiceProvider =
    Provider<ProductionPathReportService>((ref) {
      final task = SessionTask(ref);
      final auth = ref.read(authProvider.notifier);
      final generation = ref.read(authProvider).sessionGeneration;
      return ProductionPathReportService(
        ref.watch(dioProvider),
        ref.watch(secureStorageProvider),
        () => task.isCurrent ? ref.read(authProvider).token : null,
        isSessionCurrent: () => task.isCurrent,
        onUnauthorized: () {
          auth.expireSession(generation: generation);
        },
      );
    });

class ProductionPathCertificateDownload {
  final List<int> bytes;
  final String contentType;
  final String filename;

  const ProductionPathCertificateDownload({
    required this.bytes,
    required this.contentType,
    required this.filename,
  });
}

bool _looksLikePdf(List<int> bytes) {
  if (bytes.length < 5) return false;
  return bytes[0] == 0x25 &&
      bytes[1] == 0x50 &&
      bytes[2] == 0x44 &&
      bytes[3] == 0x46 &&
      bytes[4] == 0x2D;
}

String _firstBytesPreview(List<int> bytes) {
  return bytes
      .take(5)
      .map((byte) => byte.toRadixString(16).padLeft(2, '0'))
      .join(' ');
}

String _safeBodyPreview(List<int> bytes) {
  if (bytes.isEmpty) return '';
  return utf8
      .decode(bytes.take(300).toList(), allowMalformed: true)
      .replaceAll(RegExp(r'\s+'), ' ')
      .trim();
}
