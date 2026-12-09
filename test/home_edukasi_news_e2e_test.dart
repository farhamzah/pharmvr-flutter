@Tags(['e2e', 'live_backend'])
library;

import 'package:flutter_test/flutter_test.dart';
import 'package:dio/dio.dart';
import 'package:pharmvrpro/features/dashboard/data/repositories/home_repository.dart';
import 'package:pharmvrpro/features/education/data/repositories/education_repository.dart';
import 'package:pharmvrpro/features/news/data/repositories/news_repository.dart';
import 'package:pharmvrpro/features/auth/data/data_sources/auth_data_source.dart';

import 'support/live_backend_guard.dart';

Future<void> main({LiveBackendGuard? guard}) async {
  // Must precede credentials, client construction and all fixture/setup work.
  final permit = await (guard ?? LiveBackendGuard()).authorize(
    'home_edukasi_news',
  );
  if (permit == null) {
    test(
      'home_edukasi_news live suite is guarded',
      () {},
      skip: liveBackendDisabledReason,
    );
    return;
  }
  final credentials = await permit.readCredentials();
  late Dio dio;
  late HomeRepository homeRepository;
  late EducationRepository educationRepository;
  late NewsRepository newsRepository;
  late AuthDataSource authDataSource;

  // Use a fixed test user
  final testEmail = credentials['email']!;
  final testPassword = credentials['password']!;
  const testName = 'Content Tester';

  setUpAll(() async {
    // Setup Dio for local machine execution (not emulator)
    dio = permit.createDio();

    homeRepository = HomeRepository(dio);
    educationRepository = EducationRepository(dio);
    newsRepository = NewsRepository(dio);
    authDataSource = AuthDataSource(dio);

    try {
      // 1. Try to Login first

      final response = await authDataSource.login(testEmail, testPassword);
      final token = response['data']['token'];

      // Inject token manually for tests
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

  group('Home Hub E2E', () {
    test('Fetch Home Data returns valid structure', () async {
      final homeData = await homeRepository.getHomeData();

      expect(homeData.userGreeting, isNotEmpty);
      expect(homeData.userGreeting['full_name'], equals(testName));
      expect(homeData.vrStatusHeader, isNotNull);
      expect(homeData.progressSummary, isNotEmpty);
      expect(
        homeData.progressSummary.containsKey('progress_percentage'),
        isTrue,
      );
    });
  });

  group('Edukasi E2E', () {
    test('Fetch all modules returns a list', () async {
      final modules = await educationRepository.getModules();

      expect(modules, isA<List>());

      if (modules.isNotEmpty) {
        final first = modules.first;
        expect(first.title, isNotEmpty);
        expect(first.slug, isNotEmpty);
      }
    });

    test('Filter modules by type works', () async {
      final videos = await educationRepository.getModules(type: 'video');

      for (var v in videos) {
        expect(v.type, equals('video'));
      }
    });

    test('Fetch module detail works', () async {
      final modules = await educationRepository.getModules();
      if (modules.isEmpty) {
        return;
      }

      final slug = modules.first.slug;

      final detail = await educationRepository.getModuleDetail(slug);

      expect(detail.module.slug, equals(slug));
      expect(detail.relatedContent, isNotNull);
    });
  });

  group('News E2E', () {
    test('Fetch news list returns valid articles', () async {
      final news = await newsRepository.getNews();

      expect(news, isA<List>());

      if (news.isNotEmpty) {
        final first = news.first;
        expect(first.title, isNotEmpty);
        expect(first.publishedAt, isNotNull);
      }
    });

    test('Fetch news detail works', () async {
      final news = await newsRepository.getNews();
      if (news.isEmpty) {
        return;
      }

      final slug = news.first.slug;

      final detail = await newsRepository.getNewsDetail(slug);

      expect(detail.article.slug, equals(slug));
      expect(detail.relatedNews, isNotNull);
    });
  });
}
