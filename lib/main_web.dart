import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'web_student/student_web_app.dart';
import 'web_student/student_qa_fixture.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(
    ProviderScope(
      overrides: studentQaPresentation ? studentQaOverrides : const [],
      child: const StudentWebApp(),
    ),
  );
}
