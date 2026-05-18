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
}) {
  throw UnsupportedError('Raw certificate download is not available here.');
}
