import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../assessment/domain/models/assessment_models.dart';
import '../../../assessment/presentation/providers/assessment_provider.dart';
import '../../../vr_experience/application/secure_webxr_launcher.dart';
import '../../domain/models/learning_module.dart';
import '../utils/youtube_video_utils.dart';
import '../../../../core/theme/pharm_colors.dart';
import '../../../../core/theme/pharm_text_styles.dart';
import '../../../../core/theme/pharm_spacing.dart';

@visibleForTesting
bool shouldUseSecureWebXrDetailLaunch(LearningModule module) {
  return module.type == 'module' && module.webXrRoute != null;
}

@visibleForTesting
bool canLaunchSecureWebXrFromDetail(LaunchReadiness? readiness) {
  return readiness?.canEnterWebXr == true;
}

@visibleForTesting
bool canPlayEducationVideo(LearningModule module) {
  return module.type == 'video' && isValidYouTubeVideoId(module.videoId);
}

@visibleForTesting
String secureWebXrDetailCtaLabel(
  LaunchReadiness? readiness, {
  required bool isLoading,
}) {
  if (isLoading) return 'Memeriksa Kesiapan VR';
  if (readiness == null || !readiness.canEnterWebXr) {
    return 'Selesaikan Pre-Test Terlebih Dahulu';
  }
  return readiness.shouldResumeWebXr
      ? 'Lanjutkan Sesi VR'
      : 'Lanjut ke Simulasi';
}

class EducationCTASection extends ConsumerWidget {
  final LearningModule module;

  const EducationCTASection({super.key, required this.module});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final isVideo = module.type == 'video';
    final isModule = module.type == 'module';
    final canPlayVideo = canPlayEducationVideo(module);
    final moduleSlug = module.sceneSlug ?? module.slug;
    final webXrRoute = module.webXrRoute;
    final usesSecureWebXr = shouldUseSecureWebXrDetailLaunch(module);
    final launchReadinessAsync = usesSecureWebXr
        ? ref.watch(launchReadinessProvider(moduleSlug))
        : null;
    final launchReadiness = launchReadinessAsync?.asData?.value;
    final isCheckingLaunchReadiness =
        usesSecureWebXr && (launchReadinessAsync?.isLoading ?? false);
    final canLaunchWebXr =
        usesSecureWebXr && canLaunchSecureWebXrFromDetail(launchReadiness);

    return Padding(
      padding: PharmSpacing.allLg,
      child: Column(
        children: [
          if (isModule) ...[
            // ── MODULE CTAs ──
            // Primary: Start Pre-Test
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton(
                onPressed: () {
                  if (module.route != null && module.route!.isNotEmpty) {
                    context.push(module.route!);
                    return;
                  }
                  context.push(
                    '/assessment/intro/${module.sceneSlug ?? module.slug}/pre',
                  );
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: PharmColors.primary,
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  elevation: 4,
                  shadowColor: PharmColors.accentGlow,
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      module.route == null
                          ? Icons.quiz_outlined
                          : Icons.workspace_premium_outlined,
                      size: 22,
                    ),
                    const SizedBox(width: 8),
                    Text(
                      module.route == null
                          ? 'Mulai Pre-Test'
                          : 'Lihat Report & Sertifikat',
                      style: PharmTextStyles.button,
                    ),
                  ],
                ),
              ),
            ),
            if (module.route == null) ...[
              const SizedBox(height: PharmSpacing.sm),
              // Secondary: secure WebXR launch for scene modules; legacy pairing remains for non-WebXR flows.
              SizedBox(
                width: double.infinity,
                height: 50,
                child: OutlinedButton(
                  onPressed: usesSecureWebXr
                      ? canLaunchWebXr
                            ? () => SecureWebXrLauncher.open(
                                context,
                                ref,
                                routePath: webXrRoute!,
                              )
                            : null
                      : () {
                          context.push('/vr/connect');
                        },
                  style: OutlinedButton.styleFrom(
                    side: BorderSide(
                      color: PharmColors.success.withValues(alpha: 0.5),
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.headset, size: 18, color: PharmColors.success),
                      const SizedBox(width: 8),
                      Text(
                        usesSecureWebXr
                            ? secureWebXrDetailCtaLabel(
                                launchReadiness,
                                isLoading: isCheckingLaunchReadiness,
                              )
                            : 'Hubungkan VR Headset',
                        style: PharmTextStyles.button.copyWith(
                          color: PharmColors.success,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ] else ...[
            // ── VIDEO / DOCUMENT CTAs ──
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton(
                onPressed: isVideo && !canPlayVideo
                    ? null
                    : () async {
                        if (isVideo && canPlayVideo) {
                          context.push(
                            '/education/detail/${module.id}/player/${module.videoId!.trim()}?title=${Uri.encodeComponent(module.title)}',
                          );
                        } else if (!isVideo && module.fileUrl != null) {
                          context.push(
                            '/education/detail/${module.slug}/viewer?url=${Uri.encodeComponent(module.fileUrl!)}&title=${Uri.encodeComponent(module.title)}',
                          );
                        }
                      },
                style: ElevatedButton.styleFrom(
                  backgroundColor: isVideo
                      ? PharmColors.primaryDark
                      : PharmColors.info,
                  foregroundColor: PharmColors.textPrimary,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  elevation: 4,
                  shadowColor: isVideo
                      ? PharmColors.accentGlow
                      : Colors.transparent,
                ),
                child: Ink(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [
                        (isVideo ? PharmColors.primaryLight : PharmColors.info)
                            .withValues(alpha: 0.9),
                        isVideo
                            ? PharmColors.primaryDark
                            : PharmColors.info.withValues(alpha: 0.8),
                      ],
                    ),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Center(
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          isVideo
                              ? Icons.play_arrow_rounded
                              : Icons.article_rounded,
                          size: 20,
                        ),
                        const SizedBox(width: 10),
                        Text(
                          isVideo
                              ? 'MULAI VIDEO SEKARANG'
                              : 'BUKA DOKUMEN MATERI',
                          style: PharmTextStyles.button.copyWith(
                            fontWeight: FontWeight.w900,
                            letterSpacing: 1.2,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ],

          const SizedBox(height: 16),

          // AI Assistant Integration Hook (shared)
          SizedBox(
            width: double.infinity,
            height: 54,
            child: OutlinedButton(
              onPressed: () {
                final moduleId =
                    module.trainingModuleId ??
                    (module.type == 'module' &&
                            module.sourceType != 'local_fallback'
                        ? module.id
                        : null);
                final uri = Uri(
                  path: '/ai-assistant/chat/new',
                  queryParameters: {
                    'prompt': _buildAiPrompt(module),
                    'mode': 'training_support',
                    if (moduleId != null) 'module_id': moduleId.toString(),
                  },
                );
                context.push(uri.toString());
              },
              style: OutlinedButton.styleFrom(
                side: BorderSide(
                  color: PharmColors.primary.withValues(alpha: 0.35),
                  width: 1.5,
                ),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
                backgroundColor: PharmColors.primary.withValues(alpha: 0.05),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(
                    Icons.auto_awesome,
                    size: 18,
                    color: PharmColors.primary,
                  ),
                  const SizedBox(width: 10),
                  Text(
                    'TANYA AI TENTANG TOPIK INI',
                    style: PharmTextStyles.button.copyWith(
                      color: PharmColors.primary,
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 0.5,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  String _buildAiPrompt(LearningModule module) {
    final buffer = StringBuffer()
      ..write('Halo PharmAI, saya sedang mempelajari "${module.title}". ');

    if (module.type == 'document') {
      buffer.write(
        'Tolong bantu jelaskan dokumen ini dengan bahasa sederhana. ',
      );

      final context = module.aiContext?.trim();
      if (context != null && context.isNotEmpty) {
        buffer.write('Konteks utama: $context. ');
      }

      final prerequisites = module.prerequisites?.trim();
      if (prerequisites != null && prerequisites.isNotEmpty) {
        buffer.write('Prasyarat/rekomendasi: $prerequisites. ');
      }

      buffer.write('Buatkan ringkasan, poin penting, dan checklist belajar.');
      return buffer.toString();
    }

    buffer.write('Bisakah kamu jelaskan lebih detail tentang topik ini?');
    return buffer.toString();
  }
}
