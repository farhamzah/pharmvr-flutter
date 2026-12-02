import 'package:flutter/material.dart';
import 'package:pharmvrpro/core/theme/pharm_colors.dart';
import 'package:pharmvrpro/core/theme/pharm_text_styles.dart';
import 'package:pharmvrpro/features/ai_assistant/domain/models/cited_source.dart';

class CitationCard extends StatelessWidget {
  final CitedSource source;
  final VoidCallback onTap;

  const CitationCard({super.key, required this.source, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final pageLabel = source.pageNumber == null
        ? 'Halaman tidak tersedia'
        : 'Hal. ${source.pageNumber}';
    final sourceType = source.sourceType?.trim().isNotEmpty == true
        ? source.sourceType!.toUpperCase()
        : 'SOURCE';

    return Container(
      margin: const EdgeInsets.only(top: 8),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(12),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.03),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: PharmColors.primary.withOpacity(0.16)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(6),
                      decoration: BoxDecoration(
                        color: PharmColors.primary.withOpacity(0.1),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(
                        Icons.menu_book_rounded,
                        color: PharmColors.primary,
                        size: 14,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            source.title,
                            style: PharmTextStyles.label.copyWith(
                              color: Colors.white,
                              fontWeight: FontWeight.w800,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 2),
                          Text(
                            '${source.category} - $sourceType - $pageLabel - ${source.trustLevel}',
                            style: PharmTextStyles.caption.copyWith(
                              color: Colors.white.withOpacity(0.45),
                              fontSize: 10,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                    const Icon(
                      Icons.arrow_right_alt_rounded,
                      color: PharmColors.primary,
                      size: 18,
                    ),
                  ],
                ),
                if (source.excerpt.trim().isNotEmpty) ...[
                  const SizedBox(height: 8),
                  Text(
                    source.excerpt,
                    style: PharmTextStyles.caption.copyWith(
                      color: Colors.white.withOpacity(0.58),
                      height: 1.45,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}
