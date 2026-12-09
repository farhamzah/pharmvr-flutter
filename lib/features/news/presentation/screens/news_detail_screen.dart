import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_spacing.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/widgets/pharm_loading_indicator.dart';
import '../../../../core/widgets/states/pharm_error_state.dart';
import '../../domain/models/news_article.dart';
import '../providers/news_provider.dart';
import '../widgets/news_article_hero.dart';
import '../widgets/news_article_body.dart';
import '../widgets/news_related_content.dart';

class NewsDetailScreen extends ConsumerStatefulWidget {
  final String articleId;

  const NewsDetailScreen({super.key, required this.articleId});

  @override
  ConsumerState<NewsDetailScreen> createState() => _NewsDetailScreenState();
}

class _NewsDetailScreenState extends ConsumerState<NewsDetailScreen> {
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

  Future<void> _shareArticle(NewsArticle article) async {
    final link = 'pharmvr://news/detail/${article.slug}';
    await Clipboard.setData(ClipboardData(text: '${article.title}\n$link'));
    if (!mounted) return;
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(const SnackBar(content: Text('Link berita disalin.')));
  }

  @override
  Widget build(BuildContext context) {
    final articleState = ref.watch(articleDetailProvider(widget.articleId));
    final savedState = ref.watch(savedNewsProvider);
    final article = articleState.maybeWhen(
      data: (detail) => detail.article,
      orElse: () => null,
    );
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
        data: (detail) => SingleChildScrollView(
          controller: _scrollController,
          physics: const BouncingScrollPhysics(),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              NewsArticleHero(article: detail.article),
              _NewsTldrPanel(article: detail.article),
              NewsArticleBody(article: detail.article),
              NewsRelatedContent(relatedArticles: detail.relatedNews),
            ],
          ),
        ),
      ),
    );
  }
}

class _NewsTldrPanel extends StatelessWidget {
  final NewsArticle article;

  const _NewsTldrPanel({required this.article});

  @override
  Widget build(BuildContext context) {
    final points = _buildPoints(article);
    if (points.isEmpty) return const SizedBox.shrink();

    return Padding(
      padding: const EdgeInsets.fromLTRB(
        PharmSpacing.lg,
        0,
        PharmSpacing.lg,
        PharmSpacing.xl,
      ),
      child: Container(
        padding: const EdgeInsets.all(PharmSpacing.lg),
        decoration: BoxDecoration(
          color: PharmColors.surfaceLight.withOpacity(0.75),
          border: Border.all(color: PharmColors.primary.withOpacity(0.22)),
          borderRadius: BorderRadius.circular(18),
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
                  'TL;DR',
                  style: PharmTextStyles.label.copyWith(
                    color: PharmColors.primary,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 1.2,
                  ),
                ),
                const Spacer(),
                Text(
                  '${article.readingTime} min read',
                  style: PharmTextStyles.caption.copyWith(
                    color: PharmColors.textSecondary,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
            const SizedBox(height: PharmSpacing.md),
            ...points.map(
              (point) => Padding(
                padding: const EdgeInsets.only(bottom: PharmSpacing.sm),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 6,
                      height: 6,
                      margin: const EdgeInsets.only(top: 8),
                      decoration: const BoxDecoration(
                        color: PharmColors.primary,
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        point,
                        style: PharmTextStyles.bodyMedium.copyWith(
                          color: Colors.white.withOpacity(0.9),
                          height: 1.55,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<String> _buildPoints(NewsArticle article) {
    final source = article.excerpt.trim().isNotEmpty
        ? article.excerpt.trim()
        : (article.content ?? '')
              .replaceAll(RegExp(r'[#>*_\-\[\]()]'), ' ')
              .trim();
    if (source.isEmpty) return [];

    final sentences = source
        .split(RegExp(r'(?<=[.!?])\s+'))
        .map((sentence) => sentence.trim())
        .where((sentence) => sentence.length > 24)
        .take(3)
        .toList();

    if (sentences.isNotEmpty) return sentences;

    return [
      source.length > 180 ? '${source.substring(0, 180).trim()}...' : source,
    ];
  }
}
