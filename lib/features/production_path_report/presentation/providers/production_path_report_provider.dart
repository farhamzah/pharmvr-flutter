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
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() {
      return ref
          .read(productionPathReportServiceProvider)
          .getProductionPathReport();
    });
  }

  Future<void> generateCertificate() async {
    state = const AsyncValue.loading();
    state = await AsyncValue.guard(() async {
      await ref
          .read(productionPathReportServiceProvider)
          .generateProductionPathCertificate();
      return ref
          .read(productionPathReportServiceProvider)
          .getProductionPathReport();
    });
  }
}

final productionPathReportProvider =
    AsyncNotifierProvider<ProductionPathReportNotifier, ProductionPathReport>(
      ProductionPathReportNotifier.new,
    );
