import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';
import 'package:pharmvrpro/features/education/domain/models/learning_module.dart';
import 'package:pharmvrpro/features/education/presentation/utils/youtube_video_utils.dart';
import 'package:pharmvrpro/features/education/presentation/widgets/education_cta_section.dart';

void main() {
  group('Education detail secure WebXR CTA', () {
    LearningModule module({
      String slug = 'gmp_standard_room',
      String? sceneSlug = 'gmp_standard_room',
    }) {
      return LearningModule(
        id: 1,
        code: 'PH-CPOB-00',
        title: 'GMP Standard Room',
        slug: slug,
        type: 'module',
        category: 'Foundation / Dasar CPOB',
        level: 'Beginner',
        description: 'Ruang Standar CPOB',
        sceneSlug: sceneSlug,
      );
    }

    LaunchReadiness readiness(Map<String, dynamic> overrides) {
      return LaunchReadiness.fromJson({
        'module': {'slug': 'gmp_standard_room', 'title': 'GMP Standard Room'},
        'pretest_completed': true,
        'pretest_passed': true,
        'vr_status': 'not_started',
        'can_launch_vr': false,
        'eligible_to_launch': false,
        'next_action': 'take_pretest',
        'quest3_paired': false,
        'quest3_connected': false,
        'checklist': const [],
        'blocking_reasons': const [],
        ...overrides,
      });
    }

    test('uses secure WebXR launch for GMP Standard Room scene modules', () {
      expect(shouldUseSecureWebXrDetailLaunch(module()), isTrue);
      expect(module().webXrRoute, '/scene/gmp_standard_room');
    });

    test(
      'does not use secure WebXR launch for modules without scene routes',
      () {
        expect(
          shouldUseSecureWebXrDetailLaunch(module(sceneSlug: null)),
          isFalse,
        );
      },
    );

    test('enables secure launch when backend readiness is eligible', () {
      expect(
        canLaunchSecureWebXrFromDetail(
          readiness({'eligible_to_launch': true, 'can_launch_vr': true}),
        ),
        isTrue,
      );
      expect(
        secureWebXrDetailCtaLabel(
          readiness({'eligible_to_launch': true, 'can_launch_vr': true}),
          isLoading: false,
        ),
        'Lanjut ke Simulasi',
      );
    });

    test('enables secure resume when backend readiness is in progress', () {
      final value = readiness({
        'next_action': 'continue_vr',
        'vr_status': 'in_progress',
      });

      expect(canLaunchSecureWebXrFromDetail(value), isTrue);
      expect(
        secureWebXrDetailCtaLabel(value, isLoading: false),
        'Lanjutkan Sesi VR',
      );
    });

    test('keeps secure launch disabled when pretest is still required', () {
      final value = readiness({
        'pretest_completed': false,
        'pretest_passed': false,
        'next_action': 'take_pretest',
        'locked_reason': 'pretest_required',
      });

      expect(canLaunchSecureWebXrFromDetail(value), isFalse);
      expect(
        secureWebXrDetailCtaLabel(value, isLoading: false),
        'Selesaikan Pre-Test Terlebih Dahulu',
      );
    });
  });

  group('Education video CTA', () {
    LearningModule videoModule({String? videoId = 'PWEPBGADqtU'}) {
      return LearningModule(
        id: 10,
        code: 'EDU-VID-001',
        title: 'CPOB Part 1',
        slug: 'cpob-part-1',
        type: 'video',
        category: 'CPOB',
        level: 'Beginner',
        description: 'Video pengenalan CPOB.',
        videoId: videoId,
      );
    }

    test('accepts valid YouTube video IDs only', () {
      expect(isValidYouTubeVideoId('PWEPBGADqtU'), isTrue);
      expect(isValidYouTubeVideoId('PSNc2GGRbqo'), isTrue);
      expect(isValidYouTubeVideoId(''), isFalse);
      expect(isValidYouTubeVideoId('invalid'), isFalse);
      expect(isValidYouTubeVideoId('PWEPBGADqtU?x=1'), isFalse);
    });

    test('only enables video CTA when YouTube ID is valid', () {
      expect(canPlayEducationVideo(videoModule()), isTrue);
      expect(canPlayEducationVideo(videoModule(videoId: 'invalid')), isFalse);
      expect(canPlayEducationVideo(videoModule(videoId: null)), isFalse);
    });

    test('builds canonical YouTube watch URL', () {
      expect(
        youtubeWatchUri('PWEPBGADqtU').toString(),
        'https://www.youtube.com/watch?v=PWEPBGADqtU',
      );
    });
  });
}
