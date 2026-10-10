import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/network/api_exception.dart';
import 'package:pharmvrpro/core/services/secure_storage_service.dart';
import 'package:pharmvrpro/features/production_path_report/data/repositories/production_path_report_service.dart';

void main() {
  group('ProductionPathReportService smoke tests', () {
    test('closed session cannot start a certificate download', () async {
      final service = ProductionPathReportService(
        _fakeDio((_) => throw StateError('Transport must not be reached')),
        _FakeSecureStorageService(token: 'old-synthetic-token'),
        () => null,
        isSessionCurrent: () => false,
      );
      await expectLater(
        service.fetchProductionPathCertificate(),
        throwsA(
          isA<DioException>().having(
            (e) => e.type,
            'type',
            DioExceptionType.cancel,
          ),
        ),
      );
    });

    test('stale certificate response is cancelled without raw retry', () async {
      var current = true;
      var requests = 0;
      final service = ProductionPathReportService(
        _fakeDio((options) {
          requests++;
          current = false;
          return Response<dynamic>(
            requestOptions: options,
            statusCode: 200,
            data: <int>[37, 80, 68, 70],
          );
        }),
        _FakeSecureStorageService(),
        () => 'synthetic-token',
        isSessionCurrent: () => current,
      );
      await expectLater(
        service.fetchProductionPathCertificate(),
        throwsA(
          isA<DioException>().having(
            (e) => e.type,
            'type',
            DioExceptionType.cancel,
          ),
        ),
      );
      expect(requests, 1);
    });

    test('getProductionPathReport parses successful response', () async {
      final service = _service(
        _fakeDio((options) {
          expect(options.method, 'GET');
          expect(options.path, '/vr/reports/production-path');
          return Response<dynamic>(
            requestOptions: options,
            statusCode: 200,
            data: {
              'data': {
                'production_path_slug': 'solid_dosage_non_sterile',
                'production_path_title':
                    'Non-Sterile Solid Dosage Production Path',
                'production_path_completed': true,
                'total_scenes': 11,
                'completed_scenes': 11,
                'scene_results': [],
                'total_hotspots_visited': 0,
                'total_reflections_completed': 0,
                'certificate': {'eligible': true, 'status': 'issued'},
              },
            },
          );
        }),
      );

      final report = await service.getProductionPathReport();

      expect(report.totalScenes, 11);
      expect(report.completedScenes, 11);
      expect(report.certificate.status, 'issued');
    });

    test(
      'generateProductionPathCertificate parses issued certificate',
      () async {
        final service = _service(
          _fakeDio((options) {
            expect(options.method, 'POST');
            expect(options.path, '/vr/certificates/production-path/generate');
            return Response<dynamic>(
              requestOptions: options,
              statusCode: 201,
              data: {
                'data': {
                  'eligible': true,
                  'status': 'issued',
                  'certificate_id': 'CERT-123',
                  'issued_at': '2026-05-17T08:00:00Z',
                  'download_url':
                      '/api/v1/vr/certificates/production-path/download',
                },
              },
            );
          }),
        );

        final certificate = await service.generateProductionPathCertificate();

        expect(certificate.status, 'issued');
        expect(certificate.certificateId, 'CERT-123');
        expect(certificate.downloadUrl, contains('production-path/download'));
      },
    );

    test(
      'fetchProductionPathCertificate returns bytes and resolved filename',
      () async {
        final service = _service(
          _fakeDio((options) {
            expect(options.method, 'GET');
            expect(options.path, '/vr/certificates/production-path/download');
            expect(options.responseType, ResponseType.bytes);
            expect(options.headers['Accept'], 'application/pdf');
            return Response<List<int>>(
              requestOptions: options,
              statusCode: 200,
              data: [37, 80, 68, 70, 45],
              headers: Headers.fromMap({
                'content-type': ['application/pdf'],
                'content-disposition': [
                  'attachment; filename="certificate.pdf"',
                ],
              }),
            );
          }),
        );

        final download = await service.fetchProductionPathCertificate();

        expect(download.bytes, [37, 80, 68, 70, 45]);
        expect(download.contentType, 'application/pdf');
        expect(download.filename, 'certificate.pdf');
      },
    );

    test('maps 401 service errors to UnauthorizedException', () async {
      final service = _service(
        _fakeDio((options) {
          throw DioException(
            requestOptions: options,
            response: Response<dynamic>(
              requestOptions: options,
              statusCode: 401,
            ),
            type: DioExceptionType.badResponse,
          );
        }),
      );

      expect(
        service.getProductionPathReport,
        throwsA(isA<UnauthorizedException>()),
      );
    });

    test('maps 422 service errors to ValidationException', () async {
      final service = _service(
        _fakeDio((options) {
          throw DioException(
            requestOptions: options,
            response: Response<dynamic>(
              requestOptions: options,
              statusCode: 422,
              data: {'message': 'Production path is not completed yet.'},
            ),
            type: DioExceptionType.badResponse,
          );
        }),
      );

      expect(
        service.generateProductionPathCertificate,
        throwsA(isA<ValidationException>()),
      );
    });
  });
}

ProductionPathReportService _service(Dio dio) {
  return ProductionPathReportService(
    dio,
    _FakeSecureStorageService(token: 'test-token'),
    () => 'test-token',
  );
}

Dio _fakeDio(Response<dynamic> Function(RequestOptions options) handler) {
  final dio = Dio(BaseOptions(baseUrl: 'https://example.test/api/v1'));
  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, requestHandler) {
        try {
          requestHandler.resolve(handler(options));
        } on DioException catch (error) {
          requestHandler.reject(error);
        }
      },
    ),
  );
  return dio;
}

class _FakeSecureStorageService extends SecureStorageService {
  final String? token;

  _FakeSecureStorageService({this.token});

  @override
  Future<String?> getToken() async => token;
}
