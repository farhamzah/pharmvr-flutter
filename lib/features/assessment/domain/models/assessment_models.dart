import '../../../../core/network/authoritative_fields.dart';

/// Assessment type: pre-test (before VR) or post-test (after VR).
enum AssessmentType {
  pre_test,
  post_test;

  static AssessmentType fromString(String value) {
    return AssessmentType.values.firstWhere(
      (e) => e.name == value,
      orElse: () => AssessmentType.pre_test,
    );
  }
}

/// Metadata for an assessment linked to a VR training module.
class Assessment {
  final int id;
  final String type;
  final String title;
  final String description;
  final int totalQuestions;
  final int durationMinutes;
  final String estimatedDuration;
  final int passingScore;
  final String moduleTitle;
  final String moduleSlug;
  final AssessmentAttemptInfo attemptInfo;
  final bool isEligible;
  final String? eligibilityMessage;
  final bool canStart;
  final String recommendedAction;

  const Assessment({
    required this.id,
    required this.type,
    required this.title,
    required this.description,
    required this.totalQuestions,
    required this.durationMinutes,
    required this.estimatedDuration,
    required this.passingScore,
    required this.moduleTitle,
    required this.moduleSlug,
    required this.attemptInfo,
    required this.isEligible,
    this.eligibilityMessage,
    required this.canStart,
    required this.recommendedAction,
  });

  int get durationSeconds => durationMinutes * 60;
  int get timeLimitSeconds => durationSeconds;
  bool get preTestAttemptCompleted {
    final normalizedType = type.toLowerCase().replaceAll('_', '');
    final status = attemptInfo.status.toLowerCase();
    return normalizedType == 'pretest' &&
        (status == 'completed' || status == 'failed' || attemptInfo.hasPassed);
  }

  bool get backendRecommendsVrLaunch {
    final action = recommendedAction.toLowerCase();
    return action.contains('simulasi') ||
        action.contains('vr') ||
        action.contains('launch') ||
        action.contains('continue');
  }

  bool get canLaunchCompletedPretestFromIntro {
    return preTestAttemptCompleted && isEligible && backendRecommendsVrLaunch;
  }

  factory Assessment.fromJson(Map<String, dynamic> json) {
    final moduleSummary = json['module_summary'] as Map<String, dynamic>? ?? {};
    final rawDuration = requiredFact<String>(json, 'estimated_duration');
    final durMin = int.tryParse(rawDuration.split(' ').first);
    if (durMin == null || durMin < 0) {
      throw const ContractDataException('estimated_duration');
    }

    return Assessment(
      id: json['id'] as int,
      type: json['type'] as String,
      title: json['title'] as String,
      description: json['description'] as String? ?? '',
      totalQuestions: requiredCount(json, 'total_questions'),
      durationMinutes: durMin,
      estimatedDuration: rawDuration,
      passingScore: requiredCount(json, 'passing_score'),
      moduleTitle: moduleSummary['title'] as String? ?? '',
      moduleSlug: moduleSummary['slug'] as String? ?? '',
      attemptInfo: AssessmentAttemptInfo.fromJson(
        json['attempt_info'] as Map<String, dynamic>? ?? {},
      ),
      isEligible: requiredFact<bool>(json, 'is_eligible'),
      eligibilityMessage: json['eligibility_message'] as String?,
      canStart: requiredFact<bool>(json, 'can_start'),
      recommendedAction: json['recommended_action'] as String? ?? '',
    );
  }
}

/// An owned, readable final attempt discovered in an authenticated Intro.
/// This reference never substitutes for authorization on the result GET.
class SavedAssessmentResultReference {
  final int attemptId;
  final String status;
  final int attemptNumber;

  const SavedAssessmentResultReference({
    required this.attemptId,
    required this.status,
    required this.attemptNumber,
  });

  static SavedAssessmentResultReference? parse(Object? value) {
    if (value == null) return null;
    if (value is! Map<String, dynamic>) {
      throw const ContractDataException('latest_completed_result');
    }
    final attemptId = value['attempt_id'];
    final ordinal = value['attempt_number'];
    final status = value['status'];
    if (attemptId is! int || attemptId <= 0 ||
        ordinal is! int || ordinal <= 0 ||
        (status != 'completed' && status != 'failed')) {
      throw const ContractDataException('latest_completed_result');
    }
    return SavedAssessmentResultReference(
      attemptId: attemptId, status: status as String, attemptNumber: ordinal,
    );
  }
}

class AssessmentAttemptInfo {
  final bool hasPreviousAttempt;
  final int? latestScore;
  final int? highestScore;
  final String status;
  final bool hasPassed;
  final bool vrCompleted;
  final SavedAssessmentResultReference? latestCompletedResult;

  const AssessmentAttemptInfo({
    required this.hasPreviousAttempt,
    this.latestScore,
    required this.highestScore,
    required this.status,
    required this.hasPassed,
    required this.vrCompleted,
    this.latestCompletedResult,
  });

  factory AssessmentAttemptInfo.fromJson(Map<String, dynamic> json) {
    return AssessmentAttemptInfo(
      hasPreviousAttempt: requiredFact<bool>(json, 'has_previous_attempt'),
      latestScore: json['latest_score'] as int?,
      highestScore: json['highest_score'] as int?,
      status: requiredFact<String>(json, 'status'),
      hasPassed: requiredFact<bool>(json, 'has_passed'),
      vrCompleted: requiredFact<bool>(json, 'vr_completed'),
      latestCompletedResult: SavedAssessmentResultReference.parse(
        json['latest_completed_result'],
      ),
    );
  }
}

/// A single question with multiple-choice options.
class Question {
  final int id;
  final int questionNumber;
  final String questionText;
  final String? imageUrl;
  final String? explanation;
  final int? selectedOptionId;
  final List<AssessmentOption> options;

  const Question({
    required this.id,
    required this.questionNumber,
    required this.questionText,
    this.imageUrl,
    this.explanation,
    this.selectedOptionId,
    required this.options,
  });

  factory Question.fromJson(Map<String, dynamic> json) {
    var optionsList = <AssessmentOption>[];
    if (json['options'] != null) {
      optionsList = (json['options'] as List)
          .map((i) => AssessmentOption.fromJson(i as Map<String, dynamic>))
          .toList();
    }
    return Question(
      id: json['id'] as int,
      questionNumber: requiredCount(json, 'question_number'),
      questionText: json['question_text'] as String? ?? '',
      imageUrl: json['image_url'] as String?,
      explanation: json['explanation'] as String?,
      selectedOptionId: json['selected_option_id'] as int?,
      options: optionsList,
    );
  }
}

class AssessmentOption {
  final int id;
  final String label;
  final String text;
  final bool? isCorrect; // Only populated in review/result

  const AssessmentOption({
    required this.id,
    required this.label,
    required this.text,
    this.isCorrect,
  });

  factory AssessmentOption.fromJson(Map<String, dynamic> json) {
    return AssessmentOption(
      id: json['id'] as int,
      label: json['option_label'] as String? ?? '',
      text: json['option_text'] as String? ?? '',
      isCorrect: json['is_correct'] as bool?,
    );
  }
}

/// Result of a completed assessment.
class AssessmentResult {
  final int attemptId;
  final int assessmentId;
  final String assessmentType;
  final int score;
  final String percentage;
  final bool passed;
  final String status;
  final int attemptNumber;
  final DateTime? completedAt;
  final int totalQuestions;
  final int correctCount;
  final int incorrectCount;
  final String recommendationAction;
  final String recommendationRoute;
  final String journeyRelevance;
  final int timeTakenSeconds;
  final String? moduleSlug;
  final String? moduleTitle;
  final String? provenance;
  final String? integrityState;
  final int? snapshotVersion;

  const AssessmentResult({
    required this.attemptId,
    required this.assessmentId,
    required this.assessmentType,
    required this.score,
    required this.percentage,
    required this.passed,
    required this.status,
    required this.attemptNumber,
    this.completedAt,
    required this.totalQuestions,
    required this.correctCount,
    required this.incorrectCount,
    required this.recommendationAction,
    required this.recommendationRoute,
    required this.journeyRelevance,
    this.timeTakenSeconds = 0,
    this.moduleSlug,
    this.moduleTitle,
    this.provenance,
    this.integrityState,
    this.snapshotVersion,
  });

  String get type => assessmentType;
  bool get isPretest =>
      assessmentType == 'pre_test' || assessmentType == 'pretest';
  int get correctAnswers => correctCount;

  factory AssessmentResult.fromJson(Map<String, dynamic> json) {
    final summary = json['summary'] as Map<String, dynamic>? ?? {};
    final recommendation =
        json['recommendation'] as Map<String, dynamic>? ?? {};

    return AssessmentResult(
      attemptId: json['id'] as int,
      assessmentId: json['assessment_id'] as int,
      assessmentType: requiredFact<String>(json, 'assessment_type'),
      score: requiredCount(json, 'score'),
      percentage: requiredFact<String>(json, 'percentage'),
      passed: requiredFact<bool>(json, 'passed'),
      status: requiredFact<String>(json, 'status'),
      attemptNumber: requiredCount(json, 'attempt_number'),
      completedAt: json['completed_at'] != null
          ? DateTime.parse(json['completed_at'] as String)
          : null,
      totalQuestions: requiredCount(summary, 'total_questions'),
      correctCount: requiredCount(summary, 'correct_count'),
      incorrectCount: requiredCount(summary, 'incorrect_count'),
      recommendationAction: recommendation['action'] as String? ?? '',
      recommendationRoute: recommendation['route'] as String? ?? '',
      journeyRelevance: json['journey_relevance'] as String? ?? '',
      timeTakenSeconds: requiredCount(summary, 'time_taken_seconds'),
      moduleSlug: (json['module_summary'] as Map<String, dynamic>?)?['slug'] as String?,
      moduleTitle: (json['module_summary'] as Map<String, dynamic>?)?['title'] as String?,
      provenance: (json['integrity'] as Map<String, dynamic>?)?['provenance'] as String?,
      integrityState: (json['integrity'] as Map<String, dynamic>?)?['state'] as String?,
      snapshotVersion: (json['integrity'] as Map<String, dynamic>?)?['snapshot_version'] as int?,
    );
  }
}

/// Launch readiness for a VR module.
class LaunchReadiness {
  final String moduleTitle;
  final String moduleSlug;
  final bool preTestCompleted;
  final bool? preTestPassed;
  final bool canLaunchVr;
  final bool quest3Paired;
  final bool quest3Connected;
  final bool eligibleToLaunch;
  final String vrStatus;
  final String nextAction;
  final List<LaunchChecklistItem> checklist;
  final List<String> blockingReasons;
  final String recommendedAction;
  final String recommendedRoute;
  final bool? sceneUnlocked;

  const LaunchReadiness({
    required this.moduleTitle,
    required this.moduleSlug,
    required this.preTestCompleted,
    required this.preTestPassed,
    required this.canLaunchVr,
    required this.quest3Paired,
    required this.quest3Connected,
    required this.eligibleToLaunch,
    required this.vrStatus,
    required this.nextAction,
    required this.checklist,
    required this.blockingReasons,
    required this.recommendedAction,
    required this.recommendedRoute,
    this.sceneUnlocked,
  });

  // Starting a session and resuming an existing session are separate commands.
  // Descriptive text and activity status cannot grant a fresh launch.
  bool get canEnterWebXr =>
      sceneUnlocked != false &&
      ((canLaunchVr && eligibleToLaunch) || shouldResumeWebXr);

  bool get shouldResumeWebXr =>
      sceneUnlocked != false &&
      nextAction == 'continue_vr' &&
      vrStatus == 'in_progress';

  factory LaunchReadiness.fromJson(Map<String, dynamic> json) {
    final module = json['module'] as Map<String, dynamic>? ?? {};
    final checklistRaw = json['checklist'] as List? ?? [];
    final nextAction = json['next_action'] as String? ?? '';
    final launch = optionalBoolFact(json, 'can_launch_vr', [
      'eligible_to_launch',
    ]);
    final preCompleted = optionalBoolFact(json, 'pretest_completed', [
      'pre_test_completed',
    ]);
    if (launch == null || preCompleted == null) {
      throw const ContractDataException('launch_readiness');
    }

    return LaunchReadiness(
      moduleTitle: module['title'] as String? ?? '',
      moduleSlug: module['slug'] as String? ?? '',
      preTestCompleted: preCompleted,
      preTestPassed: optionalBoolFact(json, 'pretest_passed', [
        'pre_test_passed',
      ]),
      canLaunchVr: launch,
      quest3Paired: requiredFact<bool>(json, 'quest3_paired'),
      quest3Connected: requiredFact<bool>(json, 'quest3_connected'),
      eligibleToLaunch: launch,
      sceneUnlocked: optionalBoolFact(json, 'is_unlocked', ['scene_unlocked']),
      vrStatus: json['vr_status'] as String? ?? '',
      nextAction: nextAction,
      checklist: checklistRaw
          .map((e) => LaunchChecklistItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      blockingReasons: List<String>.from(json['blocking_reasons'] ?? []),
      recommendedAction:
          json['recommended_next_action'] as String? ?? nextAction,
      recommendedRoute: json['recommended_next_route'] as String? ?? '',
    );
  }
}

class LaunchChecklistItem {
  final String label;
  final bool status;

  const LaunchChecklistItem({required this.label, required this.status});

  factory LaunchChecklistItem.fromJson(Map<String, dynamic> json) {
    return LaunchChecklistItem(
      label: json['label'] as String? ?? '',
      status: requiredFact<bool>(json, 'status'),
    );
  }
}
