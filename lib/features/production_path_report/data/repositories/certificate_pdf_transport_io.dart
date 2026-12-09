import 'dart:io';

class RawCertificateDownload {
  final List<int> bytes;
  final String contentType;
  final String contentDisposition;
  final String contentLength;
  final int statusCode;

  const RawCertificateDownload({
    required this.bytes,
    required this.contentType,
    required this.contentDisposition,
    required this.contentLength,
    required this.statusCode,
  });
}

Future<RawCertificateDownload> downloadCertificatePdfRaw({
  required Uri uri,
  required String token,
}) async {
  final client = HttpClient()..connectionTimeout = const Duration(seconds: 30);
  try {
    final request = await client.getUrl(uri);
    request.headers.set(HttpHeaders.acceptHeader, 'application/pdf');
    request.headers.set(HttpHeaders.authorizationHeader, 'Bearer $token');

    final response = await request.close().timeout(const Duration(seconds: 90));
    final bytes = await response.fold<List<int>>(
      <int>[],
      (buffer, chunk) => buffer..addAll(chunk),
    );

    return RawCertificateDownload(
      bytes: bytes,
      contentType: response.headers.contentType?.mimeType ?? '',
      contentDisposition: response.headers.value('content-disposition') ?? '',
      contentLength: response.headers.contentLength.toString(),
      statusCode: response.statusCode,
    );
  } finally {
    client.close(force: true);
  }
}
