import '../domain/models/assessment_models.dart';

enum AssessmentResultNextActionKind {
  launchVr,
  resumeVr,
  waitingForReadiness,
  retryReadiness,
  blockedByBackend,
  posttestComplete,
  posttestRemediation,
}

class AssessmentResultNextAction {
  final AssessmentResultNextActionKind kind;
  final String title;
  final String subtitle;
  final bool enabled;

  const AssessmentResultNextAction({
    required this.kind,
    required this.title,
    required this.subtitle,
    required this.enabled,
  });

  factory AssessmentResultNextAction.resolve({
    required AssessmentResult result,
    LaunchReadiness? readiness,
    bool isLoadingReadiness = false,
    bool hasReadinessError = false,
  }) {
    if (!result.isPretest) {
      return result.passed
          ? AssessmentResultNextAction(
              kind: AssessmentResultNextActionKind.posttestComplete,
              title: result.recommendationAction.isNotEmpty
                  ? result.recommendationAction
                  : 'Lihat Ringkasan Pelatihan',
              subtitle: 'Lihat analisis performa lengkap Anda',
              enabled: true,
            )
          : AssessmentResultNextAction(
              kind: AssessmentResultNextActionKind.posttestRemediation,
              title: result.recommendationAction.isNotEmpty
                  ? result.recommendationAction
                  : 'Rekomendasi belum tersedia',
              subtitle: result.recommendationAction.isNotEmpty
                  ? 'Ikuti rekomendasi pelatihan yang tercatat'
                  : 'Muat ulang hasil untuk memeriksa rekomendasi',
              enabled:
                  result.recommendationAction.isNotEmpty &&
                  result.recommendationRoute.isNotEmpty,
            );
    }

    if (isLoadingReadiness) {
      return const AssessmentResultNextAction(
        kind: AssessmentResultNextActionKind.waitingForReadiness,
        title: 'Memeriksa Kesiapan VR',
        subtitle: 'Menunggu keputusan akses dari backend',
        enabled: false,
      );
    }

    if (hasReadinessError || readiness == null) {
      return const AssessmentResultNextAction(
        kind: AssessmentResultNextActionKind.retryReadiness,
        title: 'Periksa Ulang Kesiapan VR',
        subtitle: 'Kesiapan belum dapat dikonfirmasi oleh backend',
        enabled: true,
      );
    }

    if (readiness.canEnterWebXr) {
      final shouldResume = readiness.shouldResumeWebXr;
      return AssessmentResultNextAction(
        kind: shouldResume
            ? AssessmentResultNextActionKind.resumeVr
            : AssessmentResultNextActionKind.launchVr,
        title: readiness.recommendedAction.isNotEmpty
            ? readiness.recommendedAction
            : shouldResume
            ? 'Lanjutkan Sesi VR'
            : 'Lanjut ke Simulasi VR',
        subtitle: shouldResume
            ? 'Lanjutkan sesi yang diverifikasi backend'
            : 'Buka simulasi sesuai kesiapan backend',
        enabled: true,
      );
    }

    return AssessmentResultNextAction(
      kind: AssessmentResultNextActionKind.blockedByBackend,
      title: readiness.recommendedAction.isNotEmpty
          ? readiness.recommendedAction
          : 'Tahap VR belum tersedia',
      subtitle: readiness.blockingReasons.isNotEmpty
          ? readiness.blockingReasons.first
          : 'Akses menunggu prasyarat yang ditentukan backend',
      enabled: false,
    );
  }
}
