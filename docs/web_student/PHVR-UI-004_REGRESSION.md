# PHVR-UI-004 — Regression

Commands ran in the isolated candidate worktree with the installed Flutter SDK at `E:/Project IT/flutter/bin/flutter.bat`.

| Gate | Command / result |
|---|---|
| Dependencies | `flutter pub get --offline`; cached resolution only. Generated lock/plugin deltas restored, not delivered. |
| Web suite | `flutter test --no-pub test/web_student --reporter expanded`: **70 passed**. |
| Saved-result suite | `flutter test --no-pub test/web_student/student_saved_result_test.dart --reporter expanded`: **21 passed**. |
| Full offline | `flutter test --no-pub --exclude-tags=live_backend --reporter expanded`: **256 passed**. This is the correct full-offline command. |
| Analyzer | `flutter analyze --no-pub`: **433 existing diagnostics, 0 errors, 0 added**. Nonzero exit is inherited warnings/info, not a clean-analyzer claim. |
| Ordinary Web | `flutter build web --release --no-pub --no-web-resources-cdn -t lib/main_web.dart`: passed. |
| Android regression | `flutter build apk --debug --no-pub`: passed; Android source/config unchanged. No new Android device smoke claim. |
| Synthetic Web | `flutter build web --release --no-pub --no-web-resources-cdn --dart-define=PHVR_STUDENT_QA_PRESENTATION=true -t test/web_student/premium_visual_fixture.dart --output build/ui004-fixture`: separate artifact, not deployable evidence. |

Logs: [evidence/ui-004](evidence/ui-004/). Baseline and candidate analyzer signatures are compared with line numbers normalized. Web and Android production configuration remain unchanged. The initial CDN build also succeeded, but Chrome could not load remote CanvasKit; the supported local-resources build was used on both sides of the screenshot comparison.

## Contracts retained

- `student_web_resume.dart`, `student_web_app.dart`, `student_assessment_type.dart`, `main_web.dart`, shared configuration, and original logos/artwork unchanged; see source-and-production-integrity.json.
- Pre/post learner URLs still use the canonical backend adapter. Start requires both server eligibility and start grants. No frontend score threshold was added.
- Saved-result route still carries module/type and `saved=true`; provider rediscovers the current authorized attempt. No result ID is stored in presentation state.
- Tests retain null/absent/invalid references; 401/404/409/timeout; missing score/duration; latest failed vs historical pass; zero score; account generation changes; late responses after logout; no answer-key rendering.
- WEB-002 resume tests retain false new-start grants during valid resume, matching scene/global session identity, wrong/expired sessions, no replacement, and desktop without Quest connectivity.
- Original seven destinations and 13 canonical scene IDs remain. Missing readiness stays unavailable; explicit false stays locked.
- Responsive widget tests cover Dashboard, Journey and Module at five widths and 100%/200% text; a long Indonesian hero/action is separately checked. Existing focus/reduced-motion/control-size tests remain.

## Failed exploratory runs

Early Web tests failed on obsolete English text expectations and four new style diagnostics; localized expectations and style issues were corrected. Contract assertions were retained. The first fixture browser run used an incorrect nested provider scope; its failed screenshot is diagnostic evidence only, not positive acceptance.

The first default full-suite run selected live E2E tests. It is **not** an offline PASS. Its QA-data side effects are documented in the incident report and remain a blocking gate despite the subsequent correct offline PASS.
