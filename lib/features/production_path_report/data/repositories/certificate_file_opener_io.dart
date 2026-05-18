import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:open_filex/open_filex.dart';
import 'package:path_provider/path_provider.dart';

import 'certificate_open_result.dart';
import 'production_path_certificate_utils.dart';

Future<CertificateOpenResult> saveAndOpenCertificateFileImpl(
  List<int> bytes, {
  required String filename,
  required String mimeType,
}) async {
  final tempDir = await getTemporaryDirectory();
  final safeFilename = sanitizeCertificateFilename(filename);
  final file = File('${tempDir.path}${Platform.pathSeparator}$safeFilename');
  final resolvedMimeType = mimeType.trim().isEmpty
      ? 'application/pdf'
      : mimeType;

  debugPrint(
    'PharmVR certificate save: filename=$safeFilename '
    'path=${file.path} bytes=${bytes.length} mime=$resolvedMimeType',
  );

  try {
    await file.writeAsBytes(bytes, flush: true);
  } on FileSystemException catch (error) {
    throw Exception(
      'Unable to save certificate file. Please try again. ${error.message}',
    );
  }

  final result = await OpenFilex.open(file.path, type: resolvedMimeType);
  debugPrint(
    'PharmVR certificate open: type=${result.type.name} '
    'message=${result.message}',
  );

  return CertificateOpenResult(
    filename: safeFilename,
    savedPath: file.path,
    bytesLength: bytes.length,
    mimeType: resolvedMimeType,
    opened: result.type == ResultType.done,
    openResultType: result.type.name,
    openResultMessage: result.message,
  );
}
