import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../../core/network/dio_provider.dart';
import '../../domain/models/production_path_report.dart';
import 'certificate_file_opener.dart';
import 'production_path_certificate_utils.dart';

class ProductionPathReportService {
  final Dio _dio;

  ProductionPathReportService(this._dio);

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

  Future<String> downloadOrOpenCertificate() async {
    try {
      final download = await fetchProductionPathCertificate();
      final contentType = download.contentType;
      final filename = download.filename;
      final bytes = download.bytes;

      if (bytes.isEmpty) {
        throw Exception(
          'Certificate file is empty. Please generate the certificate again.',
        );
      }

      if (!kIsWeb) {
        final localPath = await saveAndOpenCertificateFile(
          bytes,
          filename: filename,
        );
        return 'Certificate opened. Saved to: $localPath';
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
        return 'Certificate opened.';
      }

      final encoded = base64Encode(bytes);
      final uri = Uri.parse('data:text/html;base64,$encoded');
      final opened = await launchUrl(uri, mode: LaunchMode.platformDefault);
      if (!opened) {
        throw Exception(
          'Certificate preview is ready but could not be opened automatically.',
        );
      }
      return 'Certificate opened.';
    } on DioException catch (e) {
      throw _mapDioError(e);
    }
  }

  Future<ProductionPathCertificateDownload>
  fetchProductionPathCertificate() async {
    try {
      final response = await _dio.get(
        '/vr/certificates/production-path/download',
        options: Options(
          responseType: ResponseType.bytes,
          headers: const {'Accept': 'application/pdf,text/html'},
        ),
      );

      return ProductionPathCertificateDownload(
        bytes: (response.data as List<int>?) ?? const <int>[],
        contentType: response.headers.value('content-type') ?? '',
        filename: resolveCertificateFilename(
          contentDisposition: response.headers.value('content-disposition'),
        ),
      );
    } on DioException catch (e) {
      throw _mapDioError(e);
    }
  }

  /// Maps DioException to user-friendly messages.
  Exception _mapDioError(DioException e) {
    return mapProductionPathDioError(e);
  }
}

final productionPathReportServiceProvider =
    Provider<ProductionPathReportService>((ref) {
      return ProductionPathReportService(ref.watch(dioProvider));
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
