import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../ai_assistant/presentation/providers/chat_provider.dart';
import '../../../assessment/presentation/providers/assessment_provider.dart';
import '../../../assessment/presentation/providers/saved_assessment_result_provider.dart';
import '../../../dashboard/presentation/providers/dashboard_provider.dart';
import '../../../education/presentation/providers/education_provider.dart';
import '../../../learner/application/production_journey_provider.dart';
import '../../../news/presentation/providers/news_provider.dart';
import '../../../production_path_report/presentation/providers/production_path_report_provider.dart';
import '../../../production_path_report/data/repositories/production_path_report_service.dart';
import '../../../profile/presentation/providers/edit_profile_provider.dart';
import '../../../profile/presentation/providers/profile_provider.dart';
import '../../../vr_experience/presentation/providers/vr_ai_provider.dart';
import '../../../vr_experience/presentation/providers/vr_connection_provider.dart';
import '../../../vr_experience/presentation/providers/vr_readiness_provider.dart';
import '../../../../web_student/student_web_resume.dart';

/// Clear account-owned values, including family instances, at every identity
/// boundary. The Web providers are data adapters; their presentation is intact.
final sessionDataResetProvider = Provider<void Function()>(
  (ref) => () {
    ref.invalidate(dashboardProvider, asReload: true);
    ref.invalidate(edukasiProvider, asReload: true);
    ref.invalidate(moduleDetailProvider, asReload: true);
    ref.invalidate(newsProvider, asReload: true);
    ref.invalidate(newsFilterProvider, asReload: true);
    ref.invalidate(articleDetailProvider, asReload: true);
    ref.invalidate(savedNewsProvider, asReload: true);
    ref.invalidate(productionJourneyProvider, asReload: true);
    ref.invalidate(productionPathReportServiceProvider, asReload: true);
    ref.invalidate(productionPathReportProvider, asReload: true);
    ref.invalidate(assessmentProvider, asReload: true);
    ref.invalidate(savedAssessmentResultProvider, asReload: true);
    ref.invalidate(assessmentIntroProvider, asReload: true);
    ref.invalidate(launchReadinessProvider, asReload: true);
    ref.invalidate(profileProvider, asReload: true);
    ref.invalidate(editProfileProvider, asReload: true);
    ref.invalidate(vrReadinessProvider, asReload: true);
    ref.invalidate(vrConnectionProvider, asReload: true);
    ref.invalidate(currentSessionProvider, asReload: true);
    ref.invalidate(vrAiProvider, asReload: true);
    ref.invalidate(aiSessionsProvider, asReload: true);
    ref.invalidate(activeSessionIdProvider, asReload: true);
    ref.invalidate(chatMessagesProvider, asReload: true);
    ref.invalidate(chatControllerProvider, asReload: true);
    ref.invalidate(studentWebCurrentSessionProvider, asReload: true);
    ref.invalidate(studentWebSessionSnapshotProvider, asReload: true);
  },
);
