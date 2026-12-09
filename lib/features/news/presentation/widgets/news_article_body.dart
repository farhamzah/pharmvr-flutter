import 'package:flutter/material.dart';
import 'package:flutter_markdown/flutter_markdown.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../domain/models/news_article.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/theme/pharm_spacing.dart';

class NewsArticleBody extends StatelessWidget {
  final NewsArticle article;

  const NewsArticleBody({super.key, required this.article});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // 1. Premium Introduction/Excerpt Block
        if (article.excerpt.isNotEmpty)
          Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 780),
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: PharmSpacing.lg,
                ),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: PharmSpacing.lg,
                    vertical: PharmSpacing.lg,
                  ),
                  decoration: BoxDecoration(
                    color: PharmColors.surface.withValues(alpha: 0.4),
                    border: const Border(
                      left: BorderSide(color: PharmColors.primary, width: 4),
                    ),
                    borderRadius: const BorderRadius.horizontal(
                      right: Radius.circular(16),
                    ),
                  ),
                  child: Text(
                    article.excerpt,
                    style: PharmTextStyles.subtitle.copyWith(
                      color: Colors.white.withValues(alpha: 0.85),
                      height: 1.7,
                      fontStyle: FontStyle.italic,
                      fontSize: 15,
                      letterSpacing: 0.1,
                    ),
                  ),
                ),
              ),
            ),
          ),

        const SizedBox(height: PharmSpacing.xl + 4),

        // 2. Main Article Content - High Density Readability
        Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 780),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: PharmSpacing.lg),
              child: MarkdownBody(
                data: article.content ?? '',
                selectable: true,
                onTapLink: (text, href, title) async {
                  if (href == null || href.isEmpty) return;
                  final uri = Uri.tryParse(href);
                  if (uri != null) {
                    await launchUrl(uri, mode: LaunchMode.externalApplication);
                  }
                },
                styleSheet: MarkdownStyleSheet(
                  h1: PharmTextStyles.h3.copyWith(
                    color: Colors.white,
                    height: 1.25,
                    fontWeight: FontWeight.w800,
                  ),
                  h2: PharmTextStyles.h4.copyWith(
                    color: Colors.white,
                    height: 1.3,
                    fontWeight: FontWeight.w800,
                  ),
                  p: PharmTextStyles.bodyLarge.copyWith(
                    color: Colors.white,
                    height: 1.85,
                    fontSize: 16,
                  ),
                  blockquote: PharmTextStyles.bodyLarge.copyWith(
                    color: Colors.white.withValues(alpha: 0.86),
                    height: 1.7,
                    fontStyle: FontStyle.italic,
                  ),
                  blockquoteDecoration: BoxDecoration(
                    color: PharmColors.surface.withValues(alpha: 0.45),
                    border: const Border(
                      left: BorderSide(color: PharmColors.primary, width: 4),
                    ),
                    borderRadius: const BorderRadius.horizontal(
                      right: Radius.circular(14),
                    ),
                  ),
                  listBullet: PharmTextStyles.bodyLarge.copyWith(
                    color: PharmColors.primary,
                    fontWeight: FontWeight.w800,
                  ),
                  a: PharmTextStyles.bodyLarge.copyWith(
                    color: PharmColors.primary,
                    fontWeight: FontWeight.w700,
                    decoration: TextDecoration.underline,
                  ),
                  strong: const TextStyle(fontWeight: FontWeight.w800),
                ),
              ),
            ),
          ),
        ),

        if (article.tags.isNotEmpty) ...[
          const SizedBox(height: PharmSpacing.xl),
          Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 780),
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: PharmSpacing.lg,
                ),
                child: Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: article.tags.map((tag) {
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
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    );
                  }).toList(),
                ),
              ),
            ),
          ),
        ],

        const SizedBox(height: PharmSpacing.xxl),
      ],
    );
  }
}
