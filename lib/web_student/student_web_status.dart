import '../features/learner/application/production_journey_provider.dart';

String sceneProgressLabel(LearnerScene scene) {
  if (scene.contractError || scene.unlocked == null) {
    return 'Status unavailable';
  }
  if (scene.unlocked == false) return 'Locked';
  if (scene.moduleCompleted == true) return 'Module completed';
  if (scene.posttestPassed == true) return 'Post-test Passed';
  return switch (scene.vrStatus) {
    'completed' => 'VR Session Completed',
    'in_progress' => 'VR Session In Progress',
    'not_started' when scene.pretestCompleted == true => 'Pre-test Complete',
    'not_started' => 'Available',
    _ => 'Status unavailable',
  };
}

String sceneAssessmentLabel(LearnerScene scene) {
  if (scene.contractError || scene.unlocked == null) {
    return 'Status unavailable';
  }
  if (scene.posttestPassed == true) return 'Post-test Passed';
  if (scene.pretestCompleted == true) return 'Pre-test Complete';
  if (scene.pretestCompleted == false) return 'Pre-test not completed';
  return 'Status unavailable';
}

String nextActivityLabel(LearnerScene scene) => switch (scene.nextAction) {
  'take_pretest' => 'Start pre-test',
  'launch_vr' => 'Check VR readiness',
  'continue_vr' => 'Review active VR session',
  'take_posttest' => 'Continue post-test',
  'retake_posttest' => 'Review retake options',
  'completed' when scene.posttestPassed == true => 'Post-test Passed',
  _ => 'Status unavailable',
};

String vrStatusLabel(String? value) => switch (value) {
  'in_progress' => 'VR Session In Progress',
  'completed' => 'VR Session Completed',
  'not_started' => 'VR Session Not Started',
  'failed' => 'VR Session Ended',
  _ => 'Status unavailable',
};

String attemptStatusLabel(String? value) => switch (value) {
  'completed' => 'Attempt completed',
  'passed' => 'Post-test Passed',
  'failed' => 'Attempt not passed',
  'not_started' => 'No attempt started',
  'in_progress' => 'Attempt in progress',
  _ => 'Status unavailable',
};

String certificateStatusLabel(String? value) => switch (value) {
  'issued' => 'Certificate issued',
  'eligible' => 'Certificate eligible',
  'not_eligible' => 'Certificate unavailable',
  _ => 'Status unavailable',
};

String readinessReasonLabel(String? value) => switch (value) {
  'pretest_required' => 'Complete the pre-test before starting a new session.',
  'previous_scene_posttest_required' =>
    'Pass the previous scene post-test before starting this scene.',
  'quest3_not_connected' => 'Connect Quest 3 for a Quest handoff.',
  _ => 'Readiness details are unavailable. Refresh the status.',
};

String resourceTypeLabel(String? value) => switch (value) {
  'video' => 'Video',
  'document' || 'pdf' => 'Document',
  _ => 'Resource',
};
