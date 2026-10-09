import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';

void main() {
  const hygiene = (slug: 'hygiene', title: 'Hygiene');

  test('production journey follows the accepted 13 scene order', () {
    expect(productionScenes.length, 13);
    expect(productionScenes.first.slug, 'hygiene');
    expect(productionScenes[4].slug, 'raw_material_warehouse');
    expect(productionScenes.last.slug, 'warehouse');
  });

  test('missing authorization remains unknown', () {
    final scene = LearnerScene.fromReadiness(hygiene, const {});
    expect(scene.status, LearnerSceneStatus.unknown);
    expect(scene.activityRoute, isNull);
  });

  test('pre-test completion never becomes post-test pass', () {
    final scene = LearnerScene.fromReadiness(hygiene, const {
      'scene_unlocked': true,
      'pre_test_completed': true,
      'vr_status': 'completed',
      'post_test_passed': false,
      'next_action': 'take_posttest',
    });
    expect(scene.status, LearnerSceneStatus.inProgress);
    expect(scene.assessmentLabel, 'Post-test not passed');
    expect(scene.vrLabel, 'VR completion verified');
    expect(scene.activityRoute, '/assessment/intro/hygiene/post');
  });

  test('VR activity carries the backend scene slug to the launch gate', () {
    final scene = LearnerScene.fromReadiness(hygiene, const {
      'scene_unlocked': true,
      'pre_test_completed': true,
      'vr_status': 'available',
      'post_test_passed': false,
      'next_action': 'launch_vr',
    });
    expect(scene.activityRoute, '/vr/launch?scene=hygiene');
  });

  test('unknown backend action offers no direct activity route', () {
    final scene = LearnerScene.fromReadiness(hygiene, const {
      'scene_unlocked': true,
      'pre_test_completed': true,
      'vr_status': 'available',
      'next_action': 'pending_review',
    });
    expect(scene.activityRoute, isNull);
    expect(scene.activityLabel, 'Check learning status');
  });

  test('backend retake and resume remain distinct actions', () {
    final resume = LearnerScene.fromReadiness(hygiene, const {
      'scene_unlocked': true,
      'pre_test_completed': true,
      'next_action': 'continue_vr',
    });
    final retake = LearnerScene.fromReadiness(hygiene, const {
      'scene_unlocked': true,
      'pre_test_completed': true,
      'vr_status': 'completed',
      'next_action': 'retake_posttest',
    });
    expect(resume.activityLabel, 'Resume VR session');
    expect(resume.activityRoute, '/vr/launch?scene=hygiene');
    expect(retake.activityLabel, 'Retake post-test');
    expect(retake.activityRoute, '/assessment/intro/hygiene/post');
  });

  test('post-test pass is distinct from module completion and mastery', () {
    final scene = LearnerScene.fromReadiness(hygiene, const {
      'scene_unlocked': true,
      'pre_test_completed': true,
      'vr_status': 'completed',
      'post_test_passed': true,
    });
    expect(scene.statusLabel, 'Post-test passed');
    expect(scene.vrLabel, 'VR completion verified');
    expect(scene.activityRoute, isNull);
  });
}
