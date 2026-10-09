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

  test('missing authorization remains locked', () {
    final scene = LearnerScene.fromReadiness(hygiene, const {});
    expect(scene.status, LearnerSceneStatus.locked);
    expect(scene.activityRoute, isNull);
  });

  test('pre-test completion never becomes post-test pass', () {
    final scene = LearnerScene.fromReadiness(hygiene, const {
      'scene_unlocked': true,
      'pre_test_completed': true,
      'vr_status': 'completed',
      'post_test_passed': false,
    });
    expect(scene.status, LearnerSceneStatus.inProgress);
    expect(scene.assessmentLabel, 'Post-test not passed');
    expect(scene.activityRoute, '/assessment/intro/hygiene/post');
  });

  test('VR activity carries the backend scene slug to the launch gate', () {
    final scene = LearnerScene.fromReadiness(hygiene, const {
      'scene_unlocked': true,
      'pre_test_completed': true,
      'vr_status': 'available',
      'post_test_passed': false,
    });
    expect(scene.activityRoute, '/vr/launch?scene=hygiene');
  });

  test('only backend post-test pass marks scene completed', () {
    final scene = LearnerScene.fromReadiness(hygiene, const {
      'scene_unlocked': true,
      'pre_test_completed': true,
      'vr_status': 'completed',
      'post_test_passed': true,
    });
    expect(scene.statusLabel, 'Completed');
    expect(scene.activityRoute, isNull);
  });
}
