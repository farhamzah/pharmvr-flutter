import '../../../../core/network/session_task.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/dio_provider.dart';
import '../../data/repositories/home_repository.dart';
import '../../domain/models/home_hub.dart';
import '../../../auth/presentation/providers/auth_provider.dart';
import '../../../../core/models/user.dart';
import '../../../../core/models/user_profile.dart';

final homeRepositoryProvider = Provider<HomeRepository>((ref) {
  final dio = ref.watch(dioProvider);
  return HomeRepository(dio);
});

class DashboardNotifier extends AsyncNotifier<HomeHubData> {
  @override
  Future<HomeHubData> build() async {
    final repository = ref.watch(homeRepositoryProvider);
    return repository.getHomeData();
  }

  Future<void> refresh() async {
    final task = SessionTask(ref);
    state = const AsyncValue.loading();
    final result = await AsyncValue.guard(() async {
      final repository = ref.read(homeRepositoryProvider);
      return repository.getHomeData();
    });
    if (task.isCurrent) state = result;
  }
}

final dashboardProvider = AsyncNotifierProvider<DashboardNotifier, HomeHubData>(
  () {
    return DashboardNotifier();
  },
);
