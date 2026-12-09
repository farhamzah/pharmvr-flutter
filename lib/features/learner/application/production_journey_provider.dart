import '../../../core/network/session_task.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';
import '../../../core/network/authoritative_fields.dart';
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

enum LearnerSceneStatus {
  unknown,
  locked,
  available,
  notStarted,
  inProgress,
  completed,
}

class LearnerScene {
  const LearnerScene({
    required this.slug,
    required this.title,
    required this.unlocked,
    required this.pretestCompleted,
    required this.vrStatus,
    required this.posttestPassed,
    required this.nextAction,
    this.moduleCompleted,
    this.contractError = false,
  });

  final String slug;
  final String title;
  final bool? unlocked;
  final bool? pretestCompleted;
  final String vrStatus;
  final bool? posttestPassed;
  final String nextAction;
  final bool? moduleCompleted;
  final bool contractError;

  // The readiness contract does not establish mastery.
  bool? get mastery => null;

  factory LearnerScene.fromReadiness(
    ({String slug, String title}) config,
    Map<String, dynamic> json,
  ) => LearnerScene(
    slug: config.slug,
    title: config.title,
    unlocked: optionalBoolFact(json, 'is_unlocked', ['scene_unlocked']),
    pretestCompleted: optionalBoolFact(json, 'pretest_completed', [
      'pre_test_completed',
    ]),
    vrStatus: json['vr_status']?.toString() ?? 'unknown',
    posttestPassed: optionalBoolFact(json, 'posttest_passed', [
      'post_test_passed',
    ]),
    moduleCompleted: optionalBoolFact(json, 'is_completed'),
    nextAction: json['next_action']?.toString() ?? '',
  );

  LearnerSceneStatus get status {
    if (contractError || unlocked == null) return LearnerSceneStatus.unknown;
    if (unlocked == false) return LearnerSceneStatus.locked;
    if (moduleCompleted == true) return LearnerSceneStatus.completed;
    if (posttestPassed == true ||
        vrStatus == 'completed' ||
        pretestCompleted == true ||
        vrStatus == 'in_progress') {
      return LearnerSceneStatus.inProgress;
    }
    return LearnerSceneStatus.available;
  }

  String get statusLabel => switch (status) {
    LearnerSceneStatus.unknown => 'Status unknown',
    LearnerSceneStatus.locked => 'Locked',
    LearnerSceneStatus.available => 'Available',
    LearnerSceneStatus.notStarted => 'Not Started',
    LearnerSceneStatus.inProgress =>
      posttestPassed == true ? 'Post-test passed' : 'In Progress',
    LearnerSceneStatus.completed => 'Module completed',
  };

  String get vrLabel => switch (vrStatus) {
    'completed' => 'VR completion verified',
    'in_progress' => 'VR in progress',
    'not_started' ||
    'available' ||
    'locked' ||
    'failed' => 'VR not yet completed',
    _ => 'VR status unknown',
  };

  String get pretestLabel => pretestCompleted == null
      ? 'Pre-test status unknown'
      : pretestCompleted == true
      ? 'Pre-test complete'
      : 'Pre-test not completed';

  String get posttestLabel => posttestPassed == null
      ? 'Post-test status unknown'
      : posttestPassed == true
      ? 'Post-test passed'
      : 'Post-test not passed';

  String get assessmentLabel {
    if (posttestPassed == true) return posttestLabel;
    if (vrStatus == 'completed') return posttestLabel;
    return pretestLabel;
  }

  String? get activityRoute {
    if (unlocked != true || contractError || posttestPassed == true) {
      return null;
    }
    return switch (nextAction) {
      'take_pretest' => '/assessment/intro/$slug/pre',
      'launch_vr' || 'continue_vr' => '/vr/launch?scene=$slug',
      'take_posttest' || 'retake_posttest' => '/assessment/intro/$slug/post',
      _ => null,
    };
  }

  String get activityLabel {
    if (unlocked == null || contractError) return 'Check learning status';
    if (unlocked == false) return 'Scene locked by training requirements';
    if (posttestPassed == true) return 'Post-test passed';
    return switch (nextAction) {
      'take_pretest' => 'Start pre-test',
      'launch_vr' => 'Check VR readiness',
      'continue_vr' => 'Resume VR session',
      'take_posttest' => 'Continue post-test',
      'retake_posttest' => 'Retake post-test',
      _ => 'Check learning status',
    };
  }
}

final productionJourneyProvider = FutureProvider<List<LearnerScene>>((
  ref,
) async {
  final task = SessionTask(ref);
  final dio = ref.watch(dioProvider);
  final scenes = <LearnerScene>[];
  for (final config in productionScenes) {
    if (!task.isCurrent) return const [];
    try {
      final response = await dio.get(
        '/vr/modules/${config.slug}/launch-readiness',
      );
      if (!task.isCurrent) return const [];
      final envelope = response.data;
      if (envelope is! Map || envelope['data'] is! Map) {
        throw const ContractDataException('readiness');
      }
      scenes.add(
        LearnerScene.fromReadiness(
          config,
          Map<String, dynamic>.from(envelope['data'] as Map),
        ),
      );
    } on DioException catch (error) {
      // Authentication failures retain the existing global session/error path.
      // A transport/HTTP failure is never an explicit scene denial.
      if (error.response?.statusCode == 401) rethrow;
      scenes.add(LearnerScene.fromReadiness(config, const {}));
    } on ContractDataException {
      scenes.add(
        LearnerScene(
          slug: config.slug,
          title: config.title,
          unlocked: null,
          pretestCompleted: null,
          vrStatus: 'unknown',
          posttestPassed: null,
          nextAction: '',
          contractError: true,
        ),
      );
    }
  }
  return List.unmodifiable(scenes);
});
