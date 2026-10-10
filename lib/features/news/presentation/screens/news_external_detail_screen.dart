import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_spacing.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/widgets/pharm_loading_indicator.dart';
import '../../../../core/widgets/states/pharm_error_state.dart';
import '../../domain/models/news_article.dart';
import '../providers/news_provider.dart';
import '../widgets/news_article_hero.dart';
import '../widgets/news_related_content.dart';

class NewsExternalDetailScreen extends ConsumerStatefulWidget {
  final String articleId;

  const NewsExternalDetailScreen({super.key, required this.articleId});

  @override
  ConsumerState<NewsExternalDetailScreen> createState() =>
      _NewsExternalDetailScreenState();
}

class _NewsExternalDetailScreenState
    extends ConsumerState<NewsExternalDetailScreen> {
  final ScrollController _scrollController = ScrollController();
  double _readProgress = 0;

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_updateProgress);
  }

  @override
  void dispose() {
    _scrollController
      ..removeListener(_updateProgress)
      ..dispose();
    super.dispose();
  }

  void _updateProgress() {
    if (!_scrollController.hasClients) return;
    final max = _scrollController.position.maxScrollExtent;
    final next = max <= 0
        ? 0.0
        : (_scrollController.offset / max).clamp(0.0, 1.0);
    if ((next - _readProgress).abs() > 0.01 || next == 0 || next == 1) {
      setState(() => _readProgress = next);
    }
  }

  Future<void> _launchUrl(String? urlStr) async {
    if (urlStr == null || urlStr.isEmpty) return;
    final url = Uri.tryParse(urlStr);
    if (url == null) return;
    if (!await launchUrl(url, mode: LaunchMode.externalApplication)) {
      debugPrint('Could not launch $urlStr');
    }
  }

  Future<void> _shareArticle(NewsArticle article) async {
    await Clipboard.setData(
      ClipboardData(
        text:
            '${article.title}\n${article.originalUrl ?? 'pharmvr://news/external/${widget.articleId}'}',
      ),
    );
    if (!mounted) return;
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(const SnackBar(content: Text('Link berita disalin.')));
  }

  @override
  Widget build(BuildContext context) {
    final articleState = ref.watch(articleDetailProvider(widget.articleId));
    final article = articleState.maybeWhen(
      data: (detail) => detail.article,
      orElse: () => null,
    );
    final savedState = ref.watch(savedNewsProvider);
    final isSaved =
        article != null &&
        (savedState.asData?.value ?? {}).contains(article.slug);

    return Scaffold(
      backgroundColor: Theme.of(context).scaffoldBackgroundColor,
      extendBodyBehindAppBar: true,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        iconTheme: IconThemeData(
          color: Theme.of(context).brightness == Brightness.dark
              ? Colors.white
              : PharmColors.primary,
        ),
        actions: [
          IconButton(
            icon: Icon(
              isSaved ? Icons.bookmark_rounded : Icons.bookmark_border_rounded,
            ),
            color: isSaved ? PharmColors.primary : null,
            onPressed: article == null
                ? null
                : () async {
                    await ref
                        .read(savedNewsProvider.notifier)
                        .toggle(article.slug);
                    if (!context.mounted) return;
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text(
                          isSaved ? 'Bookmark dihapus.' : 'Artikel disimpan.',
                        ),
                      ),
                    );
                  },
            tooltip: 'Bookmark Article',
          ),
          IconButton(
            icon: const Icon(Icons.share_rounded),
            onPressed: article == null ? null : () => _shareArticle(article),
            tooltip: 'Share',
          ),
          const SizedBox(width: 8),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(3),
          child: LinearProgressIndicator(
            minHeight: 3,
            value: _readProgress,
            backgroundColor: Colors.transparent,
            valueColor: const AlwaysStoppedAnimation<Color>(
              PharmColors.primary,
            ),
          ),
        ),
      ),
      body: articleState.when(
        loading: () => const Center(child: PharmLoadingIndicator()),
        error: (error, stack) => PharmErrorState.generic(
          message: error.toString(),
          onRetry: () => ref.refresh(articleDetailProvider(widget.articleId)),
        ),
        data: (detail) {
          final article = detail.article;
          return SingleChildScrollView(
            controller: _scrollController,
            physics: const BouncingScrollPhysics(),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                NewsArticleHero(article: article),
                Center(
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 820),
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(
                        PharmSpacing.lg,
                        0,
                        PharmSpacing.lg,
                        PharmSpacing.xl,
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          _SourcePulse(article: article),
                          const SizedBox(height: PharmSpacing.lg),
                          _CuratedReadCard(article: article),
                          const SizedBox(height: PharmSpacing.lg),
                          _SourceContextCard(article: article),
                          const SizedBox(height: PharmSpacing.xl),
                          _OriginalArticleButton(
                            article: article,
                            onPressed: () => _launchUrl(article.originalUrl),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                NewsRelatedContent(relatedArticles: detail.relatedNews),
                const SizedBox(height: 100),
              ],
            ),
          );
        },
      ),
    );
  }
}

class _SourcePulse extends StatelessWidget {
  final NewsArticle article;

  const _SourcePulse({required this.article});

  @override
  Widget build(BuildContext context) {
    final label = article.topicCategory ?? article.category;

    return Container(
      padding: const EdgeInsets.all(PharmSpacing.md),
      decoration: BoxDecoration(
        color: PharmColors.surfaceLight.withValues(alpha: 0.62),
        border: Border.all(color: PharmColors.cardBorder),
        borderRadius: BorderRadius.circular(18),
      ),
      child: Row(
        children: [
          Container(
            width: 42,
            height: 42,
            decoration: BoxDecoration(
              color: const Color(0xFFA855F7).withValues(alpha: 0.16),
              borderRadius: BorderRadius.circular(14),
            ),
            child: const Icon(
              Icons.auto_awesome_rounded,
              color: Color(0xFFA855F7),
              size: 21,
            ),
          ),
          const SizedBox(width: PharmSpacing.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Curated from ${article.sourceName ?? 'external source'}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: PharmTextStyles.label.copyWith(
                    color: Colors.white,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 0.4,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  '$label • ${article.readingTime} min quick read',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: PharmTextStyles.caption.copyWith(
                    color: PharmColors.textSecondary.withValues(alpha: 0.75),
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _CuratedReadCard extends StatelessWidget {
  final NewsArticle article;

  const _CuratedReadCard({required this.article});

  @override
  Widget build(BuildContext context) {
    final summary = (article.aiSummary?.trim().isNotEmpty ?? false)
        ? article.aiSummary!.trim()
        : article.excerpt.trim();
    final points = _takeaways(summary);

    return Container(
      padding: const EdgeInsets.all(PharmSpacing.lg),
      decoration: BoxDecoration(
        color: PharmColors.surface.withValues(alpha: 0.62),
        border: Border.all(color: PharmColors.primary.withValues(alpha: 0.18)),
        borderRadius: BorderRadius.circular(22),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(
                Icons.bolt_rounded,
                color: PharmColors.primary,
                size: 20,
              ),
              const SizedBox(width: 8),
              Text(
                'Quick Take',
                style: PharmTextStyles.label.copyWith(
                  color: PharmColors.primary,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 1,
                ),
              ),
            ],
          ),
          const SizedBox(height: PharmSpacing.md),
          Text(
            summary.isEmpty ? 'Ringkasan belum tersedia.' : summary,
            style: PharmTextStyles.bodyLarge.copyWith(
              color: Colors.white.withValues(alpha: 0.92),
              height: 1.68,
              fontSize: 16,
            ),
          ),
          if (points.length > 1) ...[
            const SizedBox(height: PharmSpacing.lg),
            ...points.take(3).map((point) => _TakeawayLine(text: point)),
          ],
          if ((article.aiTags ?? article.tags).isNotEmpty) ...[
            const SizedBox(height: PharmSpacing.lg),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: (article.aiTags ?? article.tags).take(5).map((tag) {
                return Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 7,
                  ),
                  decoration: BoxDecoration(
                    color: PharmColors.surfaceLight,
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: Text(
                    '#$tag',
                    style: PharmTextStyles.caption.copyWith(
                      color: PharmColors.textSecondary,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                );
              }).toList(),
            ),
          ],
        ],
      ),
    );
  }

  List<String> _takeaways(String text) {
    return text
        .split(RegExp(r'(?<=[.!?])\s+'))
        .map((sentence) => sentence.trim())
        .where((sentence) => sentence.length > 32)
        .take(3)
        .toList();
  }
}

class _TakeawayLine extends StatelessWidget {
  final String text;

  const _TakeawayLine({required this.text});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: PharmSpacing.sm),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 22,
            height: 22,
            margin: const EdgeInsets.only(top: 2),
            decoration: BoxDecoration(
              color: PharmColors.primary.withValues(alpha: 0.12),
              shape: BoxShape.circle,
            ),
            child: const Icon(
              Icons.check_rounded,
              size: 15,
              color: PharmColors.primary,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              text,
              style: PharmTextStyles.bodyMedium.copyWith(
                color: PharmColors.textSecondary,
                height: 1.55,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _SourceContextCard extends StatelessWidget {
  final NewsArticle article;

  const _SourceContextCard({required this.article});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(PharmSpacing.md),
      decoration: BoxDecoration(
        color: PharmColors.warning.withValues(alpha: 0.09),
        border: Border.all(color: PharmColors.warning.withValues(alpha: 0.2)),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(
            Icons.info_outline_rounded,
            color: PharmColors.warning,
            size: 20,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              'Ringkasan ini dibuat untuk membantu screening cepat. Untuk detail penuh, konteks kutipan, dan pembaruan terbaru, tetap baca artikel asli dari ${article.sourceName ?? "situs sumber"}.',
              style: PharmTextStyles.bodySmall.copyWith(
                color: Colors.amber.shade200,
                height: 1.48,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _OriginalArticleButton extends StatelessWidget {
  final NewsArticle article;
  final VoidCallback onPressed;

  const _OriginalArticleButton({
    required this.article,
    required this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      onPressed: article.originalUrl == null ? null : onPressed,
      style: ElevatedButton.styleFrom(
        backgroundColor: PharmColors.primary,
        disabledBackgroundColor: PharmColors.surfaceLight,
        foregroundColor: PharmColors.background,
        disabledForegroundColor: PharmColors.textTertiary,
        padding: const EdgeInsets.symmetric(
          horizontal: PharmSpacing.md,
          vertical: PharmSpacing.md,
        ),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        elevation: 0,
        minimumSize: const Size(double.infinity, 56),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.open_in_new_rounded, size: 20),
          const SizedBox(width: 8),
          Flexible(
            child: Text(
              'Baca artikel asli${article.sourceName == null ? '' : ' di ${article.sourceName}'}',
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: PharmTextStyles.button.copyWith(
                fontWeight: FontWeight.w900,
                letterSpacing: 0.7,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
