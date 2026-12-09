import '../../../../core/network/session_task.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../data/repositories/production_path_report_service.dart';
import '../../domain/models/production_path_report.dart';

class ProductionPathReportNotifier extends AsyncNotifier<ProductionPathReport> {
  @override
  Future<ProductionPathReport> build() async {
    return ref
        .watch(productionPathReportServiceProvider)
        .getProductionPathReport();
  }

  Future<void> refresh() async {
    final task = SessionTask(ref);
    state = const AsyncValue.loading();
    final result = await AsyncValue.guard(() {
      return ref
          .read(productionPathReportServiceProvider)
          .getProductionPathReport();
    });
    if (task.isCurrent) state = result;
  }

  Future<void> generateCertificate() async {
    final task = SessionTask(ref);
    state = const AsyncValue.loading();
    final result = await AsyncValue.guard(() async {
      await ref
          .read(productionPathReportServiceProvider)
          .generateProductionPathCertificate();
      if (!task.isCurrent) throw StateError("Session changed");
      return ref
          .read(productionPathReportServiceProvider)
          .getProductionPathReport();
    });
    if (task.isCurrent) state = result;
  }
}

final productionPathReportProvider =
    AsyncNotifierProvider<ProductionPathReportNotifier, ProductionPathReport>(
      ProductionPathReportNotifier.new,
    );
