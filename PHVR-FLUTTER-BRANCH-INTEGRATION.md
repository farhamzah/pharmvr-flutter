# PHVR-FLT-INT-001 branch integration

Date: 2026-10-10 (Asia/Jakarta). Agent: AGENT-B / ANDROID + SHARED FLUTTER INTEGRATOR.
Repository: farhamzah/pharmvr-flutter. Checkout: `E:/Flutter/pharmvrpro/.worktrees/phvr-flutter-integration-001`.
Branch: `codex/phvr-flutter-integration-001`.

## Provenance

- Android parent: `96ce6d1ffd4a441225462eeb23a74496f5c6670f` (`codex/phvr-android-002`).
- Student Web parent: `5d7d0ea6dbaafef4551a8a8c94ffbf714426eb6a` (`codex/phvr-web-001a`).
- Merge base: `060313c6bf10cf6fe212dbcf06d90668da311565`.
- Reversible candidate merge: `27013caa35220baab386ce36d2951fc0b374808c`.
- Authenticated GitHub repository metadata: `private=true`; authenticated ref reads and `git ls-remote origin` matched both full input SHAs before worktree creation.
- Android paths changed since base: 113. Student Web: 48. Changed-path intersection: 0.
- `git merge --no-ff --no-commit <web-sha>` completed without conflicts, followed by a reviewed candidate merge commit. No accepted task branch or main/master was merged into or edited.
- The inherited Android foundation occurs once in the common ancestry. Android `lib/main.dart` and theme are preserved; Web contributes its separate `lib/main_web.dart` and `lib/web_student/` surface.
- The canonical checkout's pre-existing dirty files were inspected and preserved. Accepted Android and Student Web input checkouts were clean at inspection.

## Android input inventory

```text
ANDROID-002_REPORT.md
ANDROID-002_SECURITY_REPORT.md
ANDROID-002_TEST_RESULTS.md
ANDROID-002_VISUAL_QA.md
PHVR-ANDROID-001A_REPORT.md
lib/core/theme/learner_theme.dart
lib/core/widgets/pharm_network_avatar.dart
lib/features/assessment/presentation/screens/assessment_intro_screen.dart
lib/features/assessment/presentation/screens/assessment_question_screen.dart
lib/features/assessment/presentation/screens/assessment_result_screen.dart
lib/features/auth/presentation/screens/login_screen.dart
lib/features/dashboard/presentation/screens/main_shell_screen.dart
lib/features/learner/application/production_journey_provider.dart
lib/features/learner/presentation/learner_screens.dart
lib/features/profile/presentation/screens/appearance_screen.dart
lib/features/profile/presentation/screens/profile_screen.dart
lib/features/vr_experience/presentation/providers/vr_readiness_provider.dart
lib/features/vr_experience/presentation/screens/vr_launch_screen.dart
lib/main.dart
qa/android-001a/after/assessment-large.png
qa/android-001a/after/assessment-small.png
qa/android-001a/after/home-large.png
qa/android-001a/after/home-small.png
qa/android-001a/after/journey-large.png
qa/android-001a/after/journey-small.png
qa/android-001a/after/learn-large.png
qa/android-001a/after/learn-small.png
qa/android-001a/after/login-large.png
qa/android-001a/after/login-small.png
qa/android-001a/after/offline-error-large.png
qa/android-001a/after/offline-error-small.png
qa/android-001a/after/profile-large.png
qa/android-001a/after/profile-small.png
qa/android-001a/after/progress-large.png
qa/android-001a/after/progress-small.png
qa/android-001a/after/questions-large.png
qa/android-001a/after/questions-small.png
qa/android-001a/after/session-error-large.png
qa/android-001a/after/session-error-small.png
qa/android-001a/after/vr-error-large.png
qa/android-001a/after/vr-error-small.png
qa/android-001a/after/vr-large.png
qa/android-001a/after/vr-readiness-large.png
qa/android-001a/after/vr-readiness-small.png
qa/android-001a/after/vr-small.png
qa/android-001a/before/assessment-large.png
qa/android-001a/before/assessment-small.png
qa/android-001a/before/home-large.png
qa/android-001a/before/home-small.png
qa/android-001a/before/journey-large.png
qa/android-001a/before/journey-small.png
qa/android-001a/before/learn-large.png
qa/android-001a/before/learn-small.png
qa/android-001a/before/login-large.png
qa/android-001a/before/login-small.png
qa/android-001a/before/offline-error-large.png
qa/android-001a/before/offline-error-small.png
qa/android-001a/before/profile-large.png
qa/android-001a/before/profile-small.png
qa/android-001a/before/progress-large.png
qa/android-001a/before/progress-small.png
qa/android-001a/before/questions-large.png
qa/android-001a/before/questions-small.png
qa/android-001a/before/session-error-large.png
qa/android-001a/before/session-error-small.png
qa/android-001a/before/vr-error-large.png
qa/android-001a/before/vr-error-small.png
qa/android-001a/before/vr-large.png
qa/android-001a/before/vr-readiness-large.png
qa/android-001a/before/vr-readiness-small.png
qa/android-001a/before/vr-small.png
qa/android-002/after/appearance-dark-small.png
qa/android-002/after/appearance-large.png
qa/android-002/after/appearance-small.png
qa/android-002/after/assessment-large.png
qa/android-002/after/assessment-small.png
qa/android-002/after/gallery-large.png
qa/android-002/after/gallery-small.png
qa/android-002/after/home-large.png
qa/android-002/after/home-small.png
qa/android-002/after/journey-large.png
qa/android-002/after/journey-small.png
qa/android-002/after/learn-large.png
qa/android-002/after/learn-small.png
qa/android-002/after/login-large.png
qa/android-002/after/login-small.png
qa/android-002/after/offline-error-large.png
qa/android-002/after/offline-error-small.png
qa/android-002/after/profile-large.png
qa/android-002/after/profile-small.png
qa/android-002/after/progress-large.png
qa/android-002/after/progress-small.png
qa/android-002/after/questions-large.png
qa/android-002/after/questions-small.png
qa/android-002/after/result-large.png
qa/android-002/after/result-small.png
qa/android-002/after/session-error-large.png
qa/android-002/after/session-error-small.png
qa/android-002/after/vr-error-large.png
qa/android-002/after/vr-error-small.png
qa/android-002/after/vr-large.png
qa/android-002/after/vr-readiness-large.png
qa/android-002/after/vr-readiness-small.png
qa/android-002/after/vr-small.png
qa/android-002/before/result-large.png
qa/android-002/before/result-small.png
qa/android_001a_main.dart
qa/android_002_main.dart
test/features/android_theme_responsive_test.dart
test/features/assessment/assessment_intro_visual_test.dart
test/features/auth/login_screen_input_test.dart
test/features/learner/production_journey_test.dart
test/features/vr_readiness_authority_test.dart
```

## Student Web input inventory

```text
docs/web_student/PHVR-STUDENT-WEB-IA-v1.md
docs/web_student/PHVR-STUDENT-WEB-INTEGRITY-GAPS-v1.md
docs/web_student/PHVR-STUDENT-WEB-JOURNEY-v1.md
docs/web_student/PHVR-STUDENT-WEB-QA-v1.md
docs/web_student/PHVR-STUDENT-WEB-SURFACE-AUDIT-v1.md
docs/web_student/PHVR-WEB-001_REPORT.md
docs/web_student/WEB-001A_QA_EVIDENCE.md
docs/web_student/WEB-001A_REPORT.md
docs/web_student/WEB-001A_SCREENSHOT_MANIFEST.csv
docs/web_student/qa_capture.mjs
docs/web_student/screenshots/after-assessments-1024.png
docs/web_student/screenshots/after-assessments-1280.png
docs/web_student/screenshots/after-assessments-1440.png
docs/web_student/screenshots/after-assessments-390.png
docs/web_student/screenshots/after-assessments-768.png
docs/web_student/screenshots/after-dashboard-1024.png
docs/web_student/screenshots/after-dashboard-1280.png
docs/web_student/screenshots/after-dashboard-1440.png
docs/web_student/screenshots/after-dashboard-390.png
docs/web_student/screenshots/after-dashboard-768.png
docs/web_student/screenshots/after-error-1440.png
docs/web_student/screenshots/after-journey-1024.png
docs/web_student/screenshots/after-journey-1280.png
docs/web_student/screenshots/after-journey-1440.png
docs/web_student/screenshots/after-journey-390.png
docs/web_student/screenshots/after-journey-768.png
docs/web_student/screenshots/after-knowledge-1440.png
docs/web_student/screenshots/after-learn-1440.png
docs/web_student/screenshots/after-loading-1440.png
docs/web_student/screenshots/after-login-1440.png
docs/web_student/screenshots/after-module-1440.png
docs/web_student/screenshots/after-profile-1440.png
docs/web_student/screenshots/after-progress-1440.png
docs/web_student/screenshots/after-simulation-launch-1024.png
docs/web_student/screenshots/after-simulation-launch-1280.png
docs/web_student/screenshots/after-simulation-launch-1440.png
docs/web_student/screenshots/after-simulation-launch-390.png
docs/web_student/screenshots/after-simulation-launch-768.png
docs/web_student/screenshots/before-login-1440.png
lib/main_web.dart
lib/web_student/student_qa_fixture.dart
lib/web_student/student_web_app.dart
lib/web_student/student_web_pages.dart
lib/web_student/student_web_shell.dart
lib/web_student/student_web_theme.dart
lib/web_student/student_web_workspaces.dart
test/web_student/student_qa_fixture_test.dart
test/web_student/student_web_shell_test.dart
```
