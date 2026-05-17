import 'package:flutter_test/flutter_test.dart';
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

    test('is null-safe for partial backend JSON', () {
      final report = ProductionPathReport.fromJson({
        'production_path_completed': null,
        'completed_scenes': null,
        'scene_results': null,
        'average_score': null,
        'certificate': null,
      });

      expect(report.productionPathSlug, 'solid_dosage_non_sterile');
      expect(
        report.productionPathTitle,
        'Non-Sterile Solid Dosage Production Path',
      );
      expect(report.productionPathCompleted, isFalse);
      expect(report.totalScenes, 11);
      expect(report.completedScenes, 0);
      expect(report.completedSceneSlugs, isEmpty);
      expect(report.sceneResults, isEmpty);
      expect(report.averageScore, isNull);
      expect(report.certificate.eligible, isFalse);
      expect(report.certificate.status, 'not_eligible');
    });

    test('handles empty scene_results and null average_score', () {
      final report = ProductionPathReport.fromJson({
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
    test('falls back safely when fields are missing', () {
      final scene = ProductionSceneResult.fromJson({
        'scene_slug': 'airlock',
        'completed': null,
        'score': null,
      });

      expect(scene.sceneSlug, 'airlock');
      expect(scene.title, 'airlock');
      expect(scene.completed, isFalse);
      expect(scene.completedAt, isNull);
      expect(scene.score, isNull);
      expect(scene.completionType, isNull);
    });
  });

  group('ProductionPathCertificate.fromJson', () {
    test('falls back safely when fields are missing', () {
      final certificate = ProductionPathCertificate.fromJson({});

      expect(certificate.eligible, isFalse);
      expect(certificate.status, 'not_eligible');
      expect(certificate.certificateId, isNull);
      expect(certificate.issuedAt, isNull);
      expect(certificate.downloadUrl, isNull);
    });
  });
}
