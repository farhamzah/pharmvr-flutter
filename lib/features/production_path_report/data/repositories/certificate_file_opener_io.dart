import 'dart:io';

import 'package:open_filex/open_filex.dart';
import 'package:path_provider/path_provider.dart';

import 'production_path_certificate_utils.dart';

Future<String> saveAndOpenCertificateFileImpl(
  List<int> bytes, {
  required String filename,
}) async {
  final tempDir = await getTemporaryDirectory();
  final safeFilename = sanitizeCertificateFilename(filename);
  final file = File('${tempDir.path}${Platform.pathSeparator}$safeFilename');

  try {
    await file.writeAsBytes(bytes, flush: true);
  } on FileSystemException catch (error) {
    throw Exception(
      'Unable to save certificate file. Please try again. ${error.message}',
    );
  }

  final result = await OpenFilex.open(file.path);
  if (result.type != ResultType.done) {
    throw Exception(
      'Certificate downloaded, but could not be opened automatically. '
      'Saved to: ${file.path}',
    );
  }

  return file.path;
}
