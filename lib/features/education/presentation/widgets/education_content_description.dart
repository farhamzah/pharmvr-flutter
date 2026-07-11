import 'package:flutter/material.dart';
import '../../domain/models/learning_module.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/theme/pharm_spacing.dart';

class EducationContentDescription extends StatelessWidget {
  final LearningModule module;

  const EducationContentDescription({super.key, required this.module});

  @override
  Widget build(BuildContext context) {
    final isDocument = module.type == 'document';
    final summary = _clean(module.shortSummary) ?? module.description;

    return Padding(
      padding: PharmSpacing.allLg,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 4,
                height: 18,
                decoration: BoxDecoration(
                  color: PharmColors.primary,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              const SizedBox(width: 10),
              Text(
                isDocument ? 'Ringkasan Dokumen' : 'Ikhtisar Materi',
                style: PharmTextStyles.h3.copyWith(
                  color: PharmColors.textPrimary,
                  letterSpacing: 0.5,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: PharmColors.surface.withValues(alpha: 0.3),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: PharmColors.cardBorder.withValues(alpha: 0.5),
              ),
            ),
            child: Text(
              summary,
              style: PharmTextStyles.bodyMedium.copyWith(
                color: PharmColors.textSecondary.withValues(alpha: 0.9),
                height: 1.8,
                letterSpacing: 0.2,
              ),
            ),
          ),

          if (isDocument) ...[
            const SizedBox(height: PharmSpacing.md),
            _DocumentQuickFacts(module: module),
            const SizedBox(height: PharmSpacing.xl),
            _DocumentLearningBrief(module: module),
          ],
          const SizedBox(height: PharmSpacing.xl),

          if (module.description.trim().isNotEmpty &&
              summary != module.description &&
              isDocument) ...[
            Text(
              'Deskripsi Lengkap',
              style: PharmTextStyles.h3.copyWith(
                color: PharmColors.textPrimary,
              ),
            ),
            const SizedBox(height: PharmSpacing.md),
            Text(
              module.description,
              style: PharmTextStyles.bodyMedium.copyWith(
                color: PharmColors.textSecondary,
                height: 1.7,
              ),
            ),
            const SizedBox(height: PharmSpacing.xl),
          ],

          if (module.learningPath != null &&
              module.learningPath!['objectives'] != null) ...[
            Text(
              'Tujuan Pembelajaran',
              style: PharmTextStyles.h3.copyWith(
                color: PharmColors.textPrimary,
              ),
            ),
            const SizedBox(height: PharmSpacing.md),
            ...List<String>.from(module.learningPath!['objectives'] ?? []).map((
              objective,
            ) {
              return Padding(
                padding: const EdgeInsets.only(bottom: PharmSpacing.md),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Padding(
                      padding: const EdgeInsets.only(top: 4.0),
                      child: Icon(
                        Icons.check_circle,
                        size: 16,
                        color: PharmColors.success,
                      ),
                    ),
                    const SizedBox(width: PharmSpacing.sm),
                    Expanded(
                      child: Text(
                        objective,
                        style: PharmTextStyles.bodyMedium.copyWith(
                          color: PharmColors.textPrimary,
                          height: 1.5,
                        ),
                      ),
                    ),
                  ],
                ),
              );
            }),
            const SizedBox(height: PharmSpacing.xl),
          ],
        ],
      ),
    );
  }

  String? _clean(String? value) {
    final text = value?.trim();
    return text == null || text.isEmpty ? null : text;
  }
}

class _DocumentQuickFacts extends StatelessWidget {
  final LearningModule module;

  const _DocumentQuickFacts({required this.module});

  @override
  Widget build(BuildContext context) {
    final facts = [
      _FactItem(
        icon: Icons.layers_outlined,
        label: 'Level',
        value: module.level,
        color: PharmColors.primary,
      ),
      _FactItem(
        icon: Icons.sell_outlined,
        label: 'Kategori',
        value: module.category,
        color: PharmColors.info,
      ),
      if (module.pagesCount != null)
        _FactItem(
          icon: Icons.menu_book_rounded,
          label: 'Halaman',
          value: '${module.pagesCount}',
          color: PharmColors.warning,
        ),
      _FactItem(
        icon: module.sourceType == 'upload'
            ? Icons.cloud_done_outlined
            : Icons.public_outlined,
        label: 'Sumber',
        value: module.sourceType == 'upload' ? 'Internal' : 'External',
        color: PharmColors.success,
      ),
    ];

    return Wrap(
      spacing: 10,
      runSpacing: 10,
      children: facts.map((fact) => _QuickFactChip(fact: fact)).toList(),
    );
  }
}

class _DocumentLearningBrief extends StatelessWidget {
  final LearningModule module;

  const _DocumentLearningBrief({required this.module});

  @override
  Widget build(BuildContext context) {
    final prerequisite = _clean(module.prerequisites);
    final relatedMaterials = _clean(module.relatedMaterials);
    final aiContext = _clean(module.aiContext);

    if (prerequisite == null && relatedMaterials == null && aiContext == null) {
      return const SizedBox.shrink();
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Panduan Membaca',
          style: PharmTextStyles.h3.copyWith(color: PharmColors.textPrimary),
        ),
        const SizedBox(height: PharmSpacing.md),
        if (prerequisite != null)
          _BriefTile(
            icon: Icons.psychology_outlined,
            title: 'Sebelum Membaca',
            body: prerequisite,
            color: PharmColors.warning,
          ),
        if (relatedMaterials != null)
          _BriefTile(
            icon: Icons.library_books_outlined,
            title: 'Materi Terkait',
            body: relatedMaterials,
            color: PharmColors.info,
          ),
        if (aiContext != null)
          _BriefTile(
            icon: Icons.auto_awesome,
            title: 'Konteks PharmAI',
            body: aiContext,
            color: PharmColors.primary,
          ),
      ],
    );
  }

  String? _clean(String? value) {
    final text = value?.trim();
    return text == null || text.isEmpty ? null : text;
  }
}

class _FactItem {
  final IconData icon;
  final String label;
  final String value;
  final Color color;

  const _FactItem({
    required this.icon,
    required this.label,
    required this.value,
    required this.color,
  });
}

class _QuickFactChip extends StatelessWidget {
  final _FactItem fact;

  const _QuickFactChip({required this.fact});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: fact.color.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: fact.color.withValues(alpha: 0.22)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(fact.icon, color: fact.color, size: 16),
          const SizedBox(width: 8),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                fact.label.toUpperCase(),
                style: PharmTextStyles.overline.copyWith(
                  color: PharmColors.textTertiary,
                  fontSize: 8,
                ),
              ),
              Text(
                fact.value,
                style: PharmTextStyles.caption.copyWith(
                  color: PharmColors.textPrimary,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _BriefTile extends StatelessWidget {
  final IconData icon;
  final String title;
  final String body;
  final Color color;

  const _BriefTile({
    required this.icon,
    required this.title,
    required this.body,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: PharmColors.surface.withValues(alpha: 0.38),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: color.withValues(alpha: 0.2)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: color, size: 18),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: PharmTextStyles.bodyMedium.copyWith(
                    color: PharmColors.textPrimary,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 5),
                Text(
                  body,
                  style: PharmTextStyles.bodySmall.copyWith(
                    color: PharmColors.textSecondary,
                    height: 1.5,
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
