import 'certificate_file_opener_stub.dart'
    if (dart.library.io) 'certificate_file_opener_io.dart';

Future<String> saveAndOpenCertificateFile(
  List<int> bytes, {
  required String filename,
}) {
  return saveAndOpenCertificateFileImpl(bytes, filename: filename);
}
