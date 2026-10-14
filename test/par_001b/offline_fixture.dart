import 'dart:async';
import 'package:flutter/material.dart';
import 'package:pharmvrpro/features/dashboard/domain/models/home_hub.dart';
import 'package:pharmvrpro/features/dashboard/presentation/providers/dashboard_provider.dart';
import 'package:pharmvrpro/features/education/domain/models/learning_module.dart';
import 'package:pharmvrpro/features/education/presentation/providers/education_provider.dart';
import 'package:pharmvrpro/features/production_path_report/domain/models/production_path_report.dart';
import 'package:pharmvrpro/features/production_path_report/presentation/providers/production_path_report_provider.dart';
import 'package:pharmvrpro/features/vr_experience/presentation/providers/vr_connection_provider.dart';
import 'package:pharmvrpro/features/profile/presentation/providers/profile_provider.dart';
import 'package:pharmvrpro/core/theme/theme_provider.dart';
import 'package:pharmvrpro/core/models/user.dart';

class FixtureDashboard extends DashboardNotifier {
  @override
  Future<HomeHubData> build() async => HomeHubData(
    userGreeting: {'full_name': 'Peserta offline'},
    vrStatusHeader: VrStatusHeader(
      isPaired: false,
      deviceType: 'meta_quest_3',
      connectionStatus: 'offline',
      pairedStatus: 'inactive',
      headsetName: 'No device',
      readyToEnter: false,
      launchReadinessHints: const [],
      recommendedNextAction: '',
      recommendedNextRoute: '',
    ),
    progressSummary: const {'completed_modules': 0, 'total_modules': 13},
    featuredLearningPreview: const {},
    latestNewsPreview: const [],
    smartActions: const [],
  );
}

class FixtureMaterials extends EdukasiNotifier {
  FixtureMaterials(this.materials);
  final List<LearningModule> materials;

  @override
  Future<List<LearningModule>> build() async => materials;
}

class FixtureConnection extends VrConnectionNotifier {
  @override
  VrConnectionState build() => const VrConnectionState();
}

class FixtureReport extends ProductionPathReportNotifier {
  @override
  Future<ProductionPathReport> build() async => const ProductionPathReport(
    productionPathSlug: 'solid_dosage_non_sterile',
    productionPathTitle: 'Production Path',
    productionPathCompleted: false,
    totalScenes: 13,
    completedScenes: 0,
    completedSceneSlugs: [],
    lastCompletedScene: null,
    generatedAt: null,
    sceneResults: [],
    totalHotspotsVisited: 0,
    totalReflectionsCompleted: 0,
    averageScore: null,
    certificate: ProductionPathCertificate(
      eligible: false,
      status: 'not_eligible',
      certificateId: null,
      issuedAt: null,
      downloadUrl: null,
    ),
  );
}

class FixtureProfile extends ProfileNotifier {
  @override
  ProfileState build() => const ProfileState(
    user: User(
      id: 9001,
      name: 'Peserta offline',
      email: 'learner@offline.invalid',
      role: 'Student',
    ),
  );
}

class FixtureTheme extends ThemeNotifier {
  @override
  ThemeMode build() => ThemeMode.light;
}
