import '../../../../core/network/session_task.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/authoritative_fields.dart';
import '../../data/repositories/vr_repository.dart';

class VrReadinessState {
  final bool isLoading;
  final bool? isEligible;
  final List<VrChecklistItem> checklist;
  final List<String> blockingReasons;
  final String? error;

  VrReadinessState({
    this.isLoading = false,
    this.isEligible,
    this.checklist = const [],
    this.blockingReasons = const [],
    this.error,
  });

  VrReadinessState copyWith({
    bool? isLoading,
    bool? isEligible,
    List<VrChecklistItem>? checklist,
    List<String>? blockingReasons,
    String? error,
  }) {
    return VrReadinessState(
      isLoading: isLoading ?? this.isLoading,
      isEligible: isEligible ?? this.isEligible,
      checklist: checklist ?? this.checklist,
      blockingReasons: blockingReasons ?? this.blockingReasons,
      error: error,
    );
  }
}

class VrChecklistItem {
  final String label;
  final bool status;

  VrChecklistItem({required this.label, required this.status});

  factory VrChecklistItem.fromJson(Map<String, dynamic> json) {
    return VrChecklistItem(
      label: json['label'] as String,
      status: json['status'] as bool,
    );
  }
}

class VrReadinessNotifier extends Notifier<VrReadinessState> {
  int _requestId = 0;

  @override
  VrReadinessState build() {
    return VrReadinessState();
  }

  Future<void> fetchReadiness(String moduleSlug) async {
    final task = SessionTask(ref);
    final requestId = ++_requestId;
    state = VrReadinessState(isLoading: true);
    try {
      final data = await ref
          .read(vrRepositoryProvider)
          .getLaunchReadiness(moduleSlug);

      final eligible = optionalBoolFact(data, 'can_launch_vr', [
        'eligible_to_launch',
      ]);
      if (eligible == null) {
        throw const ContractDataException('launch_readiness');
      }

      final checklist = (data['checklist'] as List)
          .map((item) => VrChecklistItem.fromJson(item as Map<String, dynamic>))
          .toList();

      if (!task.isCurrent || requestId != _requestId) return;

      state = state.copyWith(
        isLoading: false,
        isEligible: eligible,
        checklist: checklist,
        blockingReasons: List<String>.from(data['blocking_reasons'] ?? []),
      );
    } catch (e) {
      if (!task.isCurrent || requestId != _requestId) return;
      state = VrReadinessState(error: e.toString());
    }
  }
}

final vrReadinessProvider =
    NotifierProvider<VrReadinessNotifier, VrReadinessState>(() {
      return VrReadinessNotifier();
    });
