import 'package:flutter_test/flutter_test.dart';
import 'package:pharmvrpro/core/network/authoritative_fields.dart';
import 'package:pharmvrpro/features/production_path_report/domain/models/production_path_report.dart';

void main() {
  group('ProductionPathReport.fromJson', () {
    test('parses complete backend JSON', () {
      final report = ProductionPathReport.fromJson({
        'production_path_slug': 'solid_dosage_non_sterile',
        'production_path_title': 'Non-Sterile Solid Dosage Production Path',
        'production_path_completed': true,
        'total_scenes': 11,
        'completed_scenes': 11,
        'completed_scene_slugs': ['hygiene', 'gowning'],
        'last_completed_scene': 'secondary-packing',
        'generated_at': '2026-05-17T08:00:00Z',
        'scene_results': [
          {
            'scene_slug': 'hygiene',
            'title': 'Hygiene',
            'completed': true,
            'completed_at': '2026-05-17T07:00:00Z',
            'score': 92.5,
            'completion_type': 'automatic',
          },
        ],
        'total_hotspots_visited': 30,
        'total_reflections_completed': 11,
        'average_score': 88.4,
        'certificate': {
          'eligible': true,
          'status': 'issued',
          'certificate_id': 'CERT-001',
          'issued_at': '2026-05-17T08:30:00Z',
          'download_url': '/api/v1/vr/certificates/production-path/download',
        },
      });

      expect(report.productionPathSlug, 'solid_dosage_non_sterile');
      expect(report.productionPathCompleted, isTrue);
      expect(report.totalScenes, 11);
      expect(report.completedScenes, 11);
      expect(report.completedSceneSlugs, ['hygiene', 'gowning']);
      expect(report.sceneResults, hasLength(1));
      expect(report.sceneResults.first.score, 92.5);
      expect(report.averageScore, 88.4);
      expect(report.certificate.status, 'issued');
      expect(report.certificate.certificateId, 'CERT-001');
    });

    test('partial authoritative report data is unavailable, never zero', () {
      expect(
        () => ProductionPathReport.fromJson({
          'production_path_completed': null,
          'completed_scenes': null,
          'scene_results': null,
          'average_score': null,
          'certificate': null,
        }),
        throwsA(isA<ContractDataException>()),
      );
    });

    test('handles empty scene_results and null average_score', () {
      final report = ProductionPathReport.fromJson({
        'total_scenes': 12,
        'completed_scenes': 0,
        'production_path_completed': false,
        'total_hotspots_visited': 0,
        'total_reflections_completed': 0,
        'scene_results': [],
        'average_score': null,
        'certificate': {'eligible': true, 'status': 'eligible'},
      });

      expect(report.sceneResults, isEmpty);
      expect(report.averageScore, isNull);
      expect(report.certificate.eligible, isTrue);
      expect(report.certificate.status, 'eligible');
    });
  });

  group('ProductionSceneResult.fromJson', () {
    test('missing completion is an unavailable record, not false', () {
      expect(
        () => ProductionSceneResult.fromJson({
          'scene_slug': 'airlock',
          'completed': null,
          'score': null,
        }),
        throwsA(isA<ContractDataException>()),
      );
    });
    test('VR verification and posttest pass do not manufacture mastery', () {
      final scene = ProductionSceneResult.fromJson({
        'scene_slug': 'airlock',
        'completed': true,
        'vr_completed': true,
        'post_test_passed': true,
      });
      expect(scene.completed, isTrue);
      expect(scene.vrCompleted, isTrue);
      expect(scene.posttestPassed, isTrue);
      expect(scene.mastery, isNull);
    });
  });

  group('ProductionPathCertificate.fromJson', () {
    test(
      'missing certificate authority is an error rather than not eligible',
      () {
        expect(
          () => ProductionPathCertificate.fromJson({}),
          throwsA(isA<ContractDataException>()),
        );
      },
    );
  });
}
