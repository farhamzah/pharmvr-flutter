import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/network/dio_provider.dart';
import 'package:pharmvrpro/web_student/student_assessment_type.dart';
import 'package:pharmvrpro/web_student/student_web_pages.dart';
import 'package:pharmvrpro/web_student/student_web_theme.dart';

void main() {
  for (final type in StudentAssessmentType.values) {
    testWidgets(
      '${type.routeSegment} route requests canonical intro without starting an attempt',
      (tester) async {
        final calls = <String>[];
        final dio = Dio(
          BaseOptions(baseUrl: 'https://qa.example.invalid/api/v1'),
        );
        dio.interceptors.add(
          InterceptorsWrapper(
            onRequest: (options, handler) {
              calls.add('${options.method} ${options.path}');
              handler.resolve(
                Response(
                  requestOptions: options,
                  data: {
                    'data': {
                      'id': type == StudentAssessmentType.pre ? 1 : 2,
                      'type': type.backendType,
                      'title': 'Hygiene ${type.label}',
                      'description': 'Synthetic intro metadata',
                      'total_questions': 1,
                      'estimated_duration': '12 menit',
                      'passing_score': 70,
                      'module_summary': {'title': 'Hygiene', 'slug': 'hygiene'},
                      'attempt_info': {
                        'has_previous_attempt': false,
                        'latest_score': null,
                        'highest_score': 0,
                        'status': 'not_started',
                        'has_passed': false,
                        'vr_completed': false,
                      },
                      'is_eligible': type == StudentAssessmentType.pre,
                      'can_start': type == StudentAssessmentType.pre,
                      'eligibility_message': type == StudentAssessmentType.post
                          ? 'Complete VR first'
                          : null,
                      'recommended_action': 'Review requirements',
                      'answer_key': 'SHOULD_NOT_RENDER',
                    },
                  },
                ),
              );
            },
          ),
        );
        await tester.pumpWidget(
          ProviderScope(
            overrides: [dioProvider.overrideWith((ref) => dio)],
            child: MaterialApp(
              theme: StudentWebTheme.theme,
              home: Scaffold(
                body: StudentAssessmentPage(
                  slug: 'hygiene',
                  type: type.routeSegment,
                ),
              ),
            ),
          ),
        );
        await tester.pumpAndSettle();

        expect(calls, ['GET /assessments/hygiene/${type.backendType}']);
        expect(find.text('Hygiene · ${type.label}'), findsOneWidget);
        expect(find.text('1 soal'), findsOneWidget);
        expect(find.text('12 menit'), findsOneWidget);
        expect(find.textContaining('SHOULD_NOT_RENDER'), findsNothing);
        final start = tester.widget<FilledButton>(
          find.widgetWithText(FilledButton, 'Mulai asesmen'),
        );
        expect(
          start.onPressed,
          type == StudentAssessmentType.pre ? isNotNull : isNull,
        );
        expect(tester.takeException(), isNull);
      },
    );
  }

  testWidgets('unknown route type does not request assessment data', (
    tester,
  ) async {
    await tester.pumpWidget(
      const ProviderScope(
        child: MaterialApp(
          home: Scaffold(
            body: StudentAssessmentPage(slug: 'hygiene', type: 'pretest'),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Asesmen tidak ditemukan.'), findsOneWidget);
  });
}
