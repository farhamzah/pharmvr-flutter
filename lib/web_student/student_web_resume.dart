import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/network/dio_provider.dart';
import '../features/assessment/domain/models/assessment_models.dart';

/// Existing read-only WebXR endpoint, also checked by WebXR SessionManager.
final studentWebCurrentSessionProvider = FutureProvider<WebXrSessionContext?>((
  ref,
) async {
  final response = await ref
      .read(dioProvider)
      .get('/vr/webxr/sessions/current');
  final body = response.data;
  if (body is! Map || body['success'] == false) {
    throw const FormatException('WebXR session response unavailable');
  }
  if (body['data'] == null) return null;
  if (body['data'] is! Map) return const WebXrSessionContext.invalid();
  return WebXrSessionContext.fromJson(Map<String, dynamic>.from(body['data']));
});

typedef StudentWebSessionSnapshot = ({
  WebXrSessionContext? webXrSession,
  int? activeSessionId,
});

final studentWebSessionSnapshotProvider =
    FutureProvider<StudentWebSessionSnapshot>((ref) async {
      final current = await ref.watch(studentWebCurrentSessionProvider.future);
      final response = await ref.read(dioProvider).get('/vr/status');
      final body = response.data;
      if (body is! Map || body['success'] == false || body['data'] is! Map) {
        throw const FormatException('VR status response unavailable');
      }
      final activeId = (body['data'] as Map)['active_session_id'];
      if (activeId != null && (activeId is! int || activeId <= 0)) {
        throw const FormatException('Active session identity unavailable');
      }
      return (webXrSession: current, activeSessionId: activeId as int?);
    });

class WebXrSessionContext {
  const WebXrSessionContext({
    required this.id,
    required this.sceneSlug,
    required this.status,
  });
  const WebXrSessionContext.invalid()
    : id = null,
      sceneSlug = null,
      status = null;

  final int? id;
  final String? sceneSlug;
  final String? status;

  factory WebXrSessionContext.fromJson(Map<String, dynamic> json) {
    final scene = json['scene'];
    final sceneMap = scene is Map ? scene : const {};
    final rawId = json['session_id'];
    return WebXrSessionContext(
      id: rawId is int && rawId > 0 ? rawId : null,
      sceneSlug: sceneMap['slug']?.toString(),
      status: json['status']?.toString(),
    );
  }

  bool get active => status == 'starting' || status == 'playing';
}

enum StudentWebSessionIntent { start, resume, refresh, unavailable }

/// A presentation decision only. WebXR SessionManager still validates the
/// active session after the secure backend handoff.
StudentWebSessionIntent sessionIntent({
  required String requestedSlug,
  required LaunchReadiness readiness,
  required WebXrSessionContext? current,
  required int? activeSessionId,
}) {
  if (readiness.moduleSlug != requestedSlug) {
    return StudentWebSessionIntent.unavailable;
  }
  if (current != null) {
    if (current.id == null || !current.active) {
      return StudentWebSessionIntent.refresh;
    }
    if (activeSessionId != current.id) {
      return StudentWebSessionIntent.refresh;
    }
    if (current.sceneSlug != requestedSlug) {
      return StudentWebSessionIntent.unavailable;
    }
    return readiness.vrStatus == 'in_progress' &&
            readiness.nextAction == 'continue_vr'
        ? StudentWebSessionIntent.resume
        : StudentWebSessionIntent.refresh;
  }
  if (readiness.vrStatus == 'in_progress' ||
      readiness.nextAction == 'continue_vr') {
    return StudentWebSessionIntent.refresh;
  }
  if (activeSessionId != null) return StudentWebSessionIntent.unavailable;
  return readiness.canLaunchVr && readiness.eligibleToLaunch
      ? StudentWebSessionIntent.start
      : StudentWebSessionIntent.unavailable;
}
