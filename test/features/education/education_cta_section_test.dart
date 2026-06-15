import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/assessment/domain/models/assessment_models.dart';
import 'package:pharmvrpro/features/education/domain/models/learning_module.dart';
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
        canLaunchSecureWebXrFromDetail(readiness({'eligible_to_launch': true})),
        isTrue,
      );
      expect(
        secureWebXrDetailCtaLabel(
          readiness({'eligible_to_launch': true}),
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
}
