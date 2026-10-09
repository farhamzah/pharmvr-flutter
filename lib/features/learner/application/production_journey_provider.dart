import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/network/dio_provider.dart';

const productionScenes = <({String slug, String title})>[
  (slug: 'hygiene', title: 'Hygiene'),
  (slug: 'gowning', title: 'Gowning'),
  (slug: 'airlock', title: 'Airlock'),
  (slug: 'production_corridor', title: 'Production Corridor'),
  (slug: 'raw_material_warehouse', title: 'Raw Material Warehouse'),
  (slug: 'weighing', title: 'Weighing'),
  (slug: 'granulation', title: 'Granulation'),
  (slug: 'final_mixing', title: 'Final Mixing'),
  (slug: 'tabletting', title: 'Tabletting'),
  (slug: 'coating', title: 'Coating'),
  (slug: 'blistering', title: 'Blistering'),
  (slug: 'secondary_packing', title: 'Secondary Packing'),
  (slug: 'warehouse', title: 'Finished Goods Warehouse'),
];

enum LearnerSceneStatus { locked, available, notStarted, inProgress, completed }

class LearnerScene {
  const LearnerScene({
    required this.slug,
    required this.title,
    required this.unlocked,
    required this.pretestCompleted,
    required this.vrStatus,
    required this.posttestPassed,
    required this.nextAction,
  });

  final String slug;
  final String title;
  final bool unlocked;
  final bool pretestCompleted;
  final String vrStatus;
  final bool posttestPassed;
  final String nextAction;

  factory LearnerScene.fromReadiness(
    ({String slug, String title}) config,
    Map<String, dynamic> json,
  ) => LearnerScene(
    slug: config.slug,
    title: config.title,
    unlocked: json['scene_unlocked'] == true,
    pretestCompleted: json['pre_test_completed'] == true,
    vrStatus: json['vr_status']?.toString() ?? 'locked',
    posttestPassed:
        json['post_test_passed'] == true || json['posttest_passed'] == true,
    nextAction: json['next_action']?.toString() ?? '',
  );

  LearnerSceneStatus get status {
    if (!unlocked) return LearnerSceneStatus.locked;
    if (posttestPassed) return LearnerSceneStatus.completed;
    if (vrStatus == 'completed' || pretestCompleted) {
      return LearnerSceneStatus.inProgress;
    }
    return LearnerSceneStatus.notStarted;
  }

  String get statusLabel => switch (status) {
    LearnerSceneStatus.locked => 'Locked',
    LearnerSceneStatus.available => 'Available',
    LearnerSceneStatus.notStarted => 'Not Started · Available',
    LearnerSceneStatus.inProgress => 'In Progress',
    LearnerSceneStatus.completed => 'Completed',
  };

  String get assessmentLabel {
    if (posttestPassed) return 'Post-test passed';
    if (vrStatus == 'completed') return 'Post-test not passed';
    if (pretestCompleted) return 'Pre-test complete';
    return 'Pre-test not started';
  }

  String? get activityRoute {
    if (!unlocked || posttestPassed) return null;
    if (!pretestCompleted) return '/assessment/intro/$slug/pre';
    if (vrStatus != 'completed') return '/vr/launch?scene=$slug';
    return '/assessment/intro/$slug/post';
  }

  String get activityLabel {
    if (!unlocked) return 'Complete the previous scene';
    if (posttestPassed) return 'Completed';
    if (!pretestCompleted) return 'Start pre-test';
    if (vrStatus != 'completed') return 'Check VR readiness';
    return 'Continue post-test';
  }
}

final productionJourneyProvider = FutureProvider<List<LearnerScene>>((
  ref,
) async {
  final dio = ref.watch(dioProvider);
  final scenes = <LearnerScene>[];
  var stopAtUnpassedScene = false;
  for (final config in productionScenes) {
    if (stopAtUnpassedScene) {
      scenes.add(LearnerScene.fromReadiness(config, const {}));
      continue;
    }
    final response = await dio.get(
      '/vr/modules/${config.slug}/launch-readiness',
    );
    final envelope = response.data;
    if (envelope is! Map || envelope['data'] is! Map) {
      throw const FormatException('Readiness response unavailable');
    }
    final scene = LearnerScene.fromReadiness(
      config,
      Map<String, dynamic>.from(envelope['data'] as Map),
    );
    scenes.add(scene);
    stopAtUnpassedScene = !scene.posttestPassed;
  }
  return List.unmodifiable(scenes);
});
