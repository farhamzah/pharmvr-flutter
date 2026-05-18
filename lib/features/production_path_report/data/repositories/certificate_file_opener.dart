import 'certificate_file_opener_stub.dart'
    if (dart.library.io) 'certificate_file_opener_io.dart';
import 'certificate_open_result.dart';

Future<CertificateOpenResult> saveAndOpenCertificateFile(
  List<int> bytes, {
  required String filename,
  required String mimeType,
}) {
  return saveAndOpenCertificateFileImpl(
    bytes,
    filename: filename,
    mimeType: mimeType,
  );
}
