import 'certificate_open_result.dart';
import 'production_path_certificate_utils.dart';

Future<CertificateOpenResult> saveAndOpenCertificateFileImpl(
  List<int> bytes, {
  required String filename,
  required String mimeType,
}) {
  final safeFilename = sanitizeCertificateFilename(filename);

  return Future.value(
    CertificateOpenResult(
      filename: safeFilename,
      savedPath: null,
      bytesLength: bytes.length,
      mimeType: mimeType.trim().isEmpty ? 'application/pdf' : mimeType,
      opened: false,
      openResultType: 'unsupported',
      openResultMessage: 'Native file opening is not available.',
    ),
  );
}
