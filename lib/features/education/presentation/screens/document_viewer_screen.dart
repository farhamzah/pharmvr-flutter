import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_text_styles.dart';

class DocumentViewerScreen extends StatefulWidget {
  final String url;
  final String title;

  const DocumentViewerScreen({
    super.key,
    required this.url,
    required this.title,
  });

  @override
  State<DocumentViewerScreen> createState() => _DocumentViewerScreenState();
}

class _DocumentViewerScreenState extends State<DocumentViewerScreen> {
  late final WebViewController _controller;
  bool _isLoading = false;
  String? _errorMessage;
  late final String _documentUrl;

  @override
  void initState() {
    super.initState();
    _documentUrl = _normalizeDocumentUrl(widget.url);

    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(PharmColors.background)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageStarted: (String url) {
            setState(() {
              _isLoading = true;
              _errorMessage = null;
            });
          },
          onPageFinished: (String url) {
            setState(() {
              _isLoading = false;
            });
          },
          onWebResourceError: (WebResourceError error) {
            debugPrint('WebView Error: ${error.description}');
            setState(() {
              _isLoading = false;
              _errorMessage =
                  'Dokumen belum bisa ditampilkan di aplikasi. Coba buka melalui browser.';
            });
          },
        ),
      );

    _loadDocument();
  }

  String _normalizeDocumentUrl(String url) {
    var finalUrl = url.trim();

    if (finalUrl.contains('drive.google.com') && finalUrl.contains('/view')) {
      finalUrl = finalUrl.replaceFirst('/view', '/preview');
    }

    return finalUrl;
  }

  Future<void> _loadDocument() async {
    final uri = Uri.tryParse(_documentUrl);

    if (uri == null || !uri.hasScheme) {
      setState(() {
        _isLoading = false;
        _errorMessage = 'URL dokumen tidak valid atau belum tersedia.';
      });
      return;
    }

    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      await _controller.loadRequest(uri);
    } catch (error) {
      debugPrint('Document load error: $error');
      if (!mounted) return;
      setState(() {
        _isLoading = false;
        _errorMessage =
            'Dokumen gagal dimuat di aplikasi. Coba buka melalui browser.';
      });
    }
  }

  Future<void> _openExternal() async {
    final uri = Uri.tryParse(_documentUrl);

    if (uri == null || !uri.hasScheme) return;

    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.title, style: PharmTextStyles.h4),
        backgroundColor: PharmColors.background,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: PharmColors.textPrimary),
          onPressed: () => Navigator.of(context).pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(
              Icons.open_in_browser_rounded,
              color: PharmColors.textPrimary,
            ),
            tooltip: 'Buka di browser',
            onPressed: _openExternal,
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: Stack(
        children: [
          WebViewWidget(controller: _controller),
          if (_errorMessage != null)
            _DocumentErrorState(
              message: _errorMessage!,
              onRetry: _loadDocument,
              onOpenExternal: _openExternal,
            ),
          if (_isLoading)
            const Center(
              child: CircularProgressIndicator(color: PharmColors.primary),
            ),
        ],
      ),
    );
  }
}

class _DocumentErrorState extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;
  final VoidCallback onOpenExternal;

  const _DocumentErrorState({
    required this.message,
    required this.onRetry,
    required this.onOpenExternal,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      color: PharmColors.background,
      width: double.infinity,
      height: double.infinity,
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            width: 72,
            height: 72,
            decoration: BoxDecoration(
              color: PharmColors.info.withValues(alpha: 0.12),
              shape: BoxShape.circle,
              border: Border.all(
                color: PharmColors.info.withValues(alpha: 0.28),
              ),
            ),
            child: const Icon(
              Icons.description_outlined,
              color: PharmColors.info,
              size: 36,
            ),
          ),
          const SizedBox(height: 20),
          Text(
            'Dokumen Tidak Bisa Ditampilkan',
            style: PharmTextStyles.h3.copyWith(color: PharmColors.textPrimary),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 10),
          Text(
            message,
            style: PharmTextStyles.bodyMedium.copyWith(
              color: PharmColors.textSecondary,
              height: 1.5,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: onOpenExternal,
              icon: const Icon(Icons.open_in_browser_rounded),
              label: const Text('Buka di Browser'),
              style: ElevatedButton.styleFrom(
                backgroundColor: PharmColors.info,
                foregroundColor: PharmColors.textPrimary,
              ),
            ),
          ),
          const SizedBox(height: 12),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh_rounded),
              label: const Text('Coba Lagi'),
            ),
          ),
        ],
      ),
    );
  }
}
