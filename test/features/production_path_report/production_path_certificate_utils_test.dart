import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/network/api_exception.dart';
import 'package:pharmvrpro/features/production_path_report/data/repositories/production_path_certificate_utils.dart';

void main() {
  group('resolveCertificateFilename', () {
    test('uses quoted Content-Disposition filename', () {
      final filename = resolveCertificateFilename(
        contentDisposition:
            'attachment; filename="PharmVR_Production_Path_Certificate_ABC.pdf"',
      );

      expect(filename, 'PharmVR_Production_Path_Certificate_ABC.pdf');
    });

    test('uses unquoted Content-Disposition filename', () {
      final filename = resolveCertificateFilename(
        contentDisposition: 'attachment; filename=certificate.pdf',
      );

      expect(filename, 'certificate.pdf');
    });

    test('uses deterministic fallback when Content-Disposition is empty', () {
      final filename = resolveCertificateFilename(
        now: DateTime.fromMillisecondsSinceEpoch(1710000000000),
      );

      expect(filename, 'PharmVR_Production_Path_Certificate_1710000000000.pdf');
    });

    test('sanitizes unsafe filename characters', () {
      final filename = resolveCertificateFilename(
        contentDisposition: 'attachment; filename="bad:name?/certificate"',
      );

      expect(filename, 'bad_name__certificate.pdf');
    });
  });

  group('mapProductionPathDioError', () {
    test('maps 401 to session expired message', () {
      final error = mapProductionPathDioError(_dioError(statusCode: 401));

      expect(error, isA<UnauthorizedException>());
      expect(error.toString(), 'Session expired. Please login again.');
    });

    test('maps 422 to production path incomplete message', () {
      final error = mapProductionPathDioError(
        _dioError(
          statusCode: 422,
          data: {'message': 'Production path is not completed'},
        ),
      );

      expect(error, isA<ValidationException>());
      expect(error.toString(), 'Production path is not completed');
    });

    test('maps wrapped 422 ApiException to friendly incomplete message', () {
      final error = mapProductionPathDioError(
        _dioError(
          error: ValidationException(
            message: 'Raw backend validation message',
            errors: const {},
          ),
        ),
      );

      expect(error, isA<ValidationException>());
      expect(error.toString(), 'Production path is not completed yet.');
    });

    test('maps timeout to connection problem message', () {
      final error = mapProductionPathDioError(
        _dioError(type: DioExceptionType.connectionTimeout),
      );

      expect(error, isA<NetworkException>());
      expect(error.toString(), 'Connection problem. Please try again.');
    });

    test('maps network error to connection problem message', () {
      final error = mapProductionPathDioError(
        _dioError(type: DioExceptionType.connectionError),
      );

      expect(error, isA<NetworkException>());
      expect(error.toString(), 'Connection problem. Please try again.');
    });

    test('maps unknown error to fallback message', () {
      final error = mapProductionPathDioError(_dioError());

      expect(
        error.toString(),
        'An unexpected error occurred. Please try again.',
      );
    });
  });
}

DioException _dioError({
  int? statusCode,
  Object? data,
  Object? error,
  DioExceptionType type = DioExceptionType.unknown,
}) {
  final requestOptions = RequestOptions(path: '/vr/reports/production-path');
  return DioException(
    requestOptions: requestOptions,
    response: statusCode == null
        ? null
        : Response<dynamic>(
            requestOptions: requestOptions,
            statusCode: statusCode,
            data: data,
          ),
    error: error,
    type: type,
  );
}
