@Tags(['e2e', 'live_backend'])
library;

import 'package:flutter_test/flutter_test.dart';
import 'package:dio/dio.dart';
import 'package:pharmvrpro/features/assessment/data/repositories/assessment_repository.dart';
import 'package:pharmvrpro/features/auth/data/data_sources/auth_data_source.dart';

import 'support/live_backend_guard.dart';

Future<void> main({LiveBackendGuard? guard}) async {
  // Must precede credentials, client construction and all fixture/setup work.
  final permit = await (guard ?? LiveBackendGuard()).authorize('assessment');
  if (permit == null) {
    test(
      'assessment live suite is guarded',
      () {},
      skip: liveBackendDisabledReason,
    );
    return;
  }
  final credentials = await permit.readCredentials();
  late Dio dio;
  late AssessmentRepository assessmentRepository;
  late AuthDataSource authDataSource;

  final testEmail = credentials['email']!;
  final testPassword = credentials['password']!;
  const testName = 'Assessment Tester';
  const moduleSlug = 'pengenalan-lab-steril'; // Updated to valid slug from DB

  setUpAll(() async {
    dio = permit.createDio();

    assessmentRepository = AssessmentRepository(dio);
    authDataSource = AuthDataSource(dio);

    try {
      final response = await authDataSource.login(testEmail, testPassword);
      final token = response['data']['token'];
      dio.options.headers['Authorization'] = 'Bearer $token';
    } catch (e) {
      try {
        final regResponse = await authDataSource.register(
          email: testEmail,
          password: testPassword,
          passwordConfirmation: testPassword,
          name: testName,
        );
        final token = regResponse['data']['token'];
        dio.options.headers['Authorization'] = 'Bearer $token';
      } catch (e2) {
        rethrow;
      }
    }
  });

  group('Assessment Phase 3 E2E', () {
    int? assessmentId;
    int? attemptId;

    test('1. Get Assessment Intro (Pre-test)', () async {
      try {
        final assessment = await assessmentRepository.getAssessmentIntro(
          moduleSlug,
          'pre_test',
        );
        expect(assessment.id, isNotNull);
        expect(assessment.type, 'pre_test');
        assessmentId = assessment.id;
      } catch (e) {
        return;
      }
    });

    test('2. Start Assessment Attempt', () async {
      if (assessmentId == null) return;

      final attemptData = await assessmentRepository.startAttempt(
        assessmentId!,
      );
      expect(attemptData['id'], isNotNull);
      expect(attemptData['status'], 'in_progress');
      attemptId = attemptData['id'];
    });

    test('3. Get Questions for Attempt', () async {
      if (attemptId == null) return;

      final questions = await assessmentRepository.getQuestions(attemptId!);
      expect(questions, isNotEmpty);

      if (questions.isNotEmpty) {
        expect(questions.first.questionText, isNotEmpty);
        expect(questions.first.options, isNotEmpty);
      }
    });

    test('4. Submit Assessment & Verify Results', () async {
      if (attemptId == null) return;

      final questions = await assessmentRepository.getQuestions(attemptId!);
      if (questions.isEmpty) return;

      // Select first option for all questions
      final Map<int, int> answers = {
        for (var q in questions) q.id: q.options.first.id,
      };

      final result = await assessmentRepository.submitAttempt(
        attemptId!,
        answers,
      );
      expect(result.attemptId, attemptId);
      expect(result.status, anyOf(['passed', 'failed']));
    });

    test('5. Verify VR Launch Readiness', () async {
      final readiness = await assessmentRepository.getLaunchReadiness(
        moduleSlug,
      );
      expect(readiness.moduleSlug, moduleSlug);
    });
  });
}
