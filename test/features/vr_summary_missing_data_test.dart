import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/features/vr_experience/data/repositories/vr_repository.dart';
import 'package:pharmvrpro/features/vr_experience/presentation/screens/vr_summary_screen.dart';

class _SummaryRepository extends VrRepository {
  _SummaryRepository(this.data) : super(Dio());
  final Map<String, dynamic>? data;
  @override
  Future<Map<String, dynamic>?> getCurrentSession() async => data;
}

void main() {
  for (final score in <int?>[null, 0]) {
    testWidgets(
      'VR summary preserves ${score == null ? 'unknown' : 'explicit zero'} score',
      (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              vrRepositoryProvider.overrideWithValue(
                _SummaryRepository(score == null ? null : {'score': score}),
              ),
            ],
            child: const MaterialApp(home: VrSummaryScreen()),
          ),
        );
        await tester.pumpAndSettle();
        expect(find.text('Level Up!'), findsNothing);
        expect(find.text('Training Complete'), findsNothing);
        expect(find.text('Sesi Selesai'), findsNothing);
        expect(find.text('Not reported'), findsNWidgets(3));
        expect(find.text('0'), score == null ? findsNothing : findsOneWidget);
        expect(tester.takeException(), isNull);
      },
    );
  }
}
