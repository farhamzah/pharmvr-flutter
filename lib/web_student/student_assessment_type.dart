/// Keeps the short learner URL stable while using the backend assessment type.
enum StudentAssessmentType {
  pre(routeSegment: 'pre', backendType: 'pretest', label: 'Pre-test'),
  post(routeSegment: 'post', backendType: 'posttest', label: 'Post-test');

  const StudentAssessmentType({
    required this.routeSegment,
    required this.backendType,
    required this.label,
  });

  final String routeSegment;
  final String backendType;
  final String label;

  static StudentAssessmentType? fromRoute(String segment) {
    for (final type in values) {
      if (type.routeSegment == segment) return type;
    }
    return null;
  }
}
