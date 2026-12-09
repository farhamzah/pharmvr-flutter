import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/network/dio_provider.dart';
import 'package:pharmvrpro/features/learner/application/production_journey_provider.dart';

void main() {
  test(
    'all 13 scenes are read independently after denial, error and missing data',
    () async {
      final requested = <String>[];
      final dio = Dio();
      dio.interceptors.add(
        InterceptorsWrapper(
          onRequest: (request, handler) {
            final slug = request.path.split('/')[3];
            requested.add(slug);
            if (slug == 'gowning') {
              handler.reject(
                DioException(
                  requestOptions: request,
                  type: DioExceptionType.connectionError,
                ),
              );
              return;
            }
            handler.resolve(
              Response(
                requestOptions: request,
                statusCode: 200,
                data: {
                  'data': slug == 'airlock'
                      ? <String, dynamic>{}
                      : {
                          'is_unlocked': slug != 'hygiene',
                          'pretest_completed': false,
                          'posttest_passed': false,
                          'is_completed': false,
                          'next_action': slug == 'hygiene'
                              ? 'scene_locked'
                              : 'take_pretest',
                        },
                },
              ),
            );
          },
        ),
      );
      final container = ProviderContainer(
        retry: (_, _) => null,
        overrides: [dioProvider.overrideWithValue(dio)],
      );
      addTearDown(container.dispose);
      final scenes = await container.read(productionJourneyProvider.future);
      expect(requested, productionScenes.map((s) => s.slug).toList());
      expect(scenes, hasLength(13));
      expect(scenes[0].status, LearnerSceneStatus.locked);
      expect(scenes[1].status, LearnerSceneStatus.unknown);
      expect(scenes[2].status, LearnerSceneStatus.unknown);
      expect(scenes[1].posttestPassed, isNull);
      expect(scenes[2].activityRoute, isNull);
      expect(scenes.last.status, LearnerSceneStatus.available);
      expect(scenes.last.activityRoute, '/assessment/intro/warehouse/pre');
    },
  );

  test(
    'contradictory aliases invalidate only that scene; later scenes still load',
    () async {
      final dio = Dio();
      var requests = 0;
      dio.interceptors.add(
        InterceptorsWrapper(
          onRequest: (request, handler) {
            requests++;
            handler.resolve(
              Response(
                requestOptions: request,
                data: {
                  'data': {
                    'is_unlocked': true,
                    'scene_unlocked': requests == 1 ? false : true,
                  },
                },
              ),
            );
          },
        ),
      );
      final container = ProviderContainer(
        retry: (_, _) => null,
        overrides: [dioProvider.overrideWithValue(dio)],
      );
      addTearDown(container.dispose);
      final scenes = await container.read(productionJourneyProvider.future);
      expect(requests, 13);
      expect(scenes.first.contractError, isTrue);
      expect(scenes.first.status, LearnerSceneStatus.unknown);
      expect(scenes.last.status, LearnerSceneStatus.available);
    },
  );

  test('403 is unavailable rather than a fabricated scene denial', () async {
    final dio = Dio();
    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (request, handler) {
          handler.reject(
            DioException(
              requestOptions: request,
              response: Response(requestOptions: request, statusCode: 403),
            ),
          );
        },
      ),
    );
    final container = ProviderContainer(
      retry: (_, _) => null,
      overrides: [dioProvider.overrideWithValue(dio)],
    );
    addTearDown(container.dispose);
    final scenes = await container.read(productionJourneyProvider.future);
    expect(scenes.every((s) => s.status == LearnerSceneStatus.unknown), isTrue);
  });

  test(
    '401 preserves session failure rather than swallowing authentication',
    () async {
      final dio = Dio();
      dio.interceptors.add(
        InterceptorsWrapper(
          onRequest: (request, handler) {
            handler.reject(
              DioException(
                requestOptions: request,
                response: Response(requestOptions: request, statusCode: 401),
              ),
            );
          },
        ),
      );
      final container = ProviderContainer(
        retry: (_, _) => null,
        overrides: [dioProvider.overrideWithValue(dio)],
      );
      addTearDown(container.dispose);
      await expectLater(
        container.read(productionJourneyProvider.future),
        throwsA(isA<DioException>()),
      );
    },
  );
}
