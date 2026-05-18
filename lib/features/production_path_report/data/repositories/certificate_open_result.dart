class CertificateOpenResult {
  final String filename;
  final String? savedPath;
  final int bytesLength;
  final String mimeType;
  final bool opened;
  final String openResultType;
  final String openResultMessage;

  const CertificateOpenResult({
    required this.filename,
    required this.savedPath,
    required this.bytesLength,
    required this.mimeType,
    required this.opened,
    required this.openResultType,
    required this.openResultMessage,
  });

  String get userMessage {
    if (opened) {
      return 'Certificate downloaded: $filename. Opening certificate...';
    }

    if (savedPath == null || savedPath!.isEmpty) {
      return 'Unable to download certificate. Please try again.';
    }

    return 'Certificate saved, but no PDF viewer was found. Saved to: $savedPath';
  }
}
