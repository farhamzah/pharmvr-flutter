// Emulator-only fixture entrypoint. Never used by either production build.
import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pharmvrpro/main.dart';
import 'package:pharmvrpro/core/localization/locale_provider.dart';
import 'package:pharmvrpro/core/network/dio_provider.dart';
import 'package:pharmvrpro/core/router/app_router.dart';
import 'package:pharmvrpro/core/theme/theme_provider.dart';
import 'package:pharmvrpro/features/auth/presentation/providers/auth_provider.dart';
import 'package:pharmvrpro/features/dashboard/presentation/providers/dashboard_provider.dart';
import 'package:pharmvrpro/features/education/presentation/providers/education_provider.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';
import 'package:pharmvrpro/features/production_path_report/presentation/providers/production_path_report_provider.dart';
import 'package:pharmvrpro/features/profile/presentation/providers/profile_provider.dart';
import 'package:pharmvrpro/features/vr_experience/presentation/providers/vr_connection_provider.dart';
import 'offline_fixture.dart';

class NoNetwork extends HttpOverrides {
  @override
  HttpClient createHttpClient(SecurityContext? context) =>
      throw StateError('Offline fixture forbids external HTTP');
}

class FixtureAuth extends AuthNotifier {
  @override
  AuthState build() =>
      const AuthState(isAuthenticated: true, sessionGeneration: 1);
  @override
  Future<void> checkAuth() async {}
  @override
  Future<void> logout() async {
    state = const AuthState(sessionGeneration: 2);
  }
}

class FixtureLocale extends LocaleNotifier {
  @override
  Locale build() => const Locale('id');
}

final scenarioProvider = NotifierProvider<FixtureScenario, String>(
  FixtureScenario.new,
);

class FixtureScenario extends Notifier<String> {
  @override
  String build() => 'normal';
  void select(String value) => state = value;
}

List<LearnerScene> fixtureScenes(String scenario) => [
  for (var i = 0; i < productionScenes.length; i++)
    LearnerScene(
      slug: productionScenes[i].slug,
      title: scenario == 'long' && i == 0
          ? 'Hygiene — Persiapan kebersihan peserta sebelum memasuki area produksi farmasi'
          : productionScenes[i].title,
      unlocked: i == 0
          ? true
          : i == 1
          ? false
          : null,
      pretestCompleted: i == 0 ? true : null,
      vrStatus: i == 0 ? 'not_started' : 'unknown',
      posttestPassed: i == 0 ? false : null,
      nextAction: i == 0 ? 'launch_vr' : '',
    ),
];

// Only these read-only synthetic contracts exist. No real HTTP adapter,
// credentials, token issuance, assessment submission, or VR creation.
class FixtureAdapter implements HttpClientAdapter {
  FixtureAdapter(this.scenario);
  final String Function() scenario;
  final List<String> reads = [];
  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    if (options.method != 'GET') {
      throw StateError('Offline fixture forbids mutations');
    }
    reads.add(options.path);
    final Object data;
    if (options.path == '/assessments/hygiene/pre_test') {
      data = {
        'id': 9037,
        'type': 'pretest',
        'title': 'Pretest Hygiene · fixture offline',
        'module_summary': {'slug': 'hygiene', 'title': 'Hygiene'},
        'total_questions': 1,
        'estimated_duration': scenario() == 'long'
            ? '5 menit untuk membaca petunjuk dan menjawab pertanyaan'
            : '5 menit',
        'passing_score': 80,
        'is_eligible': true,
        'can_start': false,
        'attempt_info': {
          'has_previous_attempt': true,
          'latest_score': 100,
          'highest_score': 100,
          'status': 'completed',
          'has_passed': true,
          'vr_completed': false,
          'latest_completed_result': {
            'attempt_id': 9083,
            'status': 'completed',
            'attempt_number': 3,
          },
        },
      };
    } else if (options.path == '/assessment-attempts/9083/result') {
      data = {
        'id': 9083,
        'assessment_id': 9037,
        'assessment_type': 'pretest',
        'module_summary': {'slug': 'hygiene', 'title': 'Hygiene'},
        'score': 100,
        'percentage': '100%',
        'passed': true,
        'status': 'completed',
        'attempt_number': 3,
        'completed_at': '2026-10-14T01:00:18Z',
        'summary': {
          'total_questions': 1,
          'correct_count': 1,
          'incorrect_count': 0,
          'time_taken_seconds': 18,
        },
        'integrity': {
          'state': 'captured_complete',
          'provenance': 'immutable_attempt_snapshot',
          'snapshot_version': 1,
        },
      };
    } else {
      return ResponseBody.fromString(
        '{}',
        404,
        headers: {
          Headers.contentTypeHeader: ['application/json'],
        },
      );
    }
    return ResponseBody.fromString(
      jsonEncode({'data': data}),
      200,
      headers: {
        Headers.contentTypeHeader: ['application/json'],
      },
    );
  }

  @override
  void close({bool force = false}) {}
}

ProviderContainer fixtureContainer() => ProviderContainer(
  retry: (_, _) => null,
  overrides: [
    authProvider.overrideWith(FixtureAuth.new),
    localeProvider.overrideWith(FixtureLocale.new),
    themeProvider.overrideWith(FixtureTheme.new),
    dashboardProvider.overrideWith(FixtureDashboard.new),
    edukasiProvider.overrideWith(() => FixtureMaterials(const [])),
    vrConnectionProvider.overrideWith(FixtureConnection.new),
    productionPathReportProvider.overrideWith(FixtureReport.new),
    profileProvider.overrideWith(FixtureProfile.new),
    dioProvider.overrideWith(
      (ref) => Dio(BaseOptions(baseUrl: 'https://offline.invalid'))
        ..httpClientAdapter = FixtureAdapter(() => ref.read(scenarioProvider)),
    ),
    productionJourneyProvider.overrideWith((ref) async {
      final scenario = ref.watch(scenarioProvider);
      if (scenario == 'loading') return Completer<List<LearnerScene>>().future;
      if (scenario == 'error') throw StateError('SYNTHETIC_PRIVATE_ERROR');
      if (scenario == 'empty') return const [];
      return fixtureScenes(scenario);
    }),
  ],
);

void main() {
  HttpOverrides.global = NoNetwork();
  WidgetsFlutterBinding.ensureInitialized();
  final container = fixtureContainer();
  container.read(appRouterProvider).go('/dashboard');
  runApp(
    UncontrolledProviderScope(
      container: container,
      child: const FixtureControls(),
    ),
  );
}

// Explicit QA controls outside product source. The ordinary app, router,
// shell, screens and existing presentation are rendered beneath this marker.
class FixtureControls extends ConsumerStatefulWidget {
  const FixtureControls({super.key});
  @override
  ConsumerState<FixtureControls> createState() => _FixtureControlsState();
}

class _FixtureControlsState extends ConsumerState<FixtureControls> {
  bool open = false;
  @override
  Widget build(BuildContext context) => Directionality(
    textDirection: TextDirection.ltr,
    child: Stack(
      children: [
        const PharmVrApp(),
        Positioned(
          top: 70,
          right: 64,
          child: Material(
            color: Colors.amber.shade100,
            child: InkWell(
              onTap: () => setState(() => open = !open),
              child: const Padding(
                padding: EdgeInsets.all(8),
                child: Text(
                  'QA OFFLINE',
                  style: TextStyle(fontSize: 10, color: Colors.black),
                ),
              ),
            ),
          ),
        ),
        if (open)
          Positioned(
            top: 70,
            left: 20,
            right: 20,
            child: Material(
              color: Colors.white,
              elevation: 8,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  for (final scenario in [
                    'normal',
                    'long',
                    'empty',
                    'loading',
                    'error',
                  ])
                    TextButton(
                      onPressed: () {
                        ref.read(scenarioProvider.notifier).select(scenario);
                        setState(() => open = false);
                      },
                      child: Text('Fixture: $scenario'),
                    ),
                  for (final path in [
                    '/dashboard',
                    '/education',
                    '/vr',
                    '/progress',
                    '/profile',
                    '/assessment/intro/hygiene/pre',
                  ])
                    TextButton(
                      onPressed: () {
                        ref.read(appRouterProvider).go(path);
                        setState(() => open = false);
                      },
                      child: Text(path),
                    ),
                ],
              ),
            ),
          ),
      ],
    ),
  );
}
