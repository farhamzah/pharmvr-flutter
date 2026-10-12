# UI-004A regression

Run in the new isolated worktree with Flutter 3.41.4 / Dart 3.11.1. Before every gate the process environment cleared `PHVR_LIVE_TESTS`, `PHVR_LIVE_APPROVAL`, `DART_DEFINES`, and `PHVR_STUDENT_QA_PRESENTATION`. No live-test dart-define was passed. Complete QA-008 guard source was inspected first.

| Command | Measured result | Log under `evidence/ui-004a/` |
|---|---|---|
| `flutter test` | 307 passed / 6 skipped / 0 failed | `direct-test.log` |
| `flutter test --no-pub` | 307 / 6 / 0 | `direct-test-no-pub.log` |
| `scripts/Test-Offline.ps1` | 307 / 3 / 0 | `test-offline.log` |
| `flutter test --no-pub test/web_student --reporter expanded` | 76 passed | `web-tests.log` |
| `flutter test --no-pub test/web_student/student_saved_result_test.dart --reporter expanded` | 21 passed | `result-tests.log` |
| Nested-route AX targeted test | 4 passed | `ax-tests.log` |
| `flutter analyze --no-pub` | 390 existing diagnostics / 0 errors / 0 new | `analyzer-final.log` |
| `flutter build web --release --no-pub --no-web-resources-cdn -t lib/main_web.dart --output build/ui004a-production` | PASS | `build-web.log` |
| `flutter build web --release --no-pub --no-web-resources-cdn -t test/web_student/premium_visual_fixture.dart --dart-define=PHVR_STUDENT_QA_PRESENTATION=true --output build/ui004a-fixture` | PASS, fixture only | `build-fixture.log` |
| `flutter build apk --debug --no-pub` | PASS | `build-android.log` |

Analyzer exit 1 reports existing lint/info findings; it is not described as a clean analyzer. `analyzer-comparison.json` compares exact diagnostic lines to a fresh unmodified QA-008 baseline. Web builds are JS releases; existing Wasm dry-run warnings remain, with no Wasm acceptance claimed. `--no-web-resources-cdn` packages the renderer locally for reproducible isolated QA.

## Covered contracts

- Thirteen independent scene readiness results; unknown remains unavailable and explicit denial remains locked.
- Pretest completion, low score, posttest pass and VR completion stay independent.
- Historical pass does not replace a newer failed final result; zero and missing values stay distinct.
- Canonical UI `pre`/`post` URL adapter remains unchanged.
- Saved-result reads use current authenticated discovery; invalid/absent/401/404/409/timeout/mismatch states are bounded.
- Reopening, result retry, account change and stale response after logout retain auth-generation protection.
- START requires new-session authorization; valid RESUME can exist with new-start grants false. Wrong/expired scene/session context cannot resume. No replacement session is created. Desktop capability is not universally gated by Quest connection.
- Actual Chrome menu, responsive layouts, result open/refresh/Back/Forward and fixture retry are recorded separately from shared transport tests.

## Development failures and resolutions

Early AX tests exposed nested-route shell semantics and then test-harness issues: merged flags needed `getSemanticsData()`, the tooltip finder returned `RawTooltip`, and reopened drawer navigation needed scrolling from its retained position. Those failures are retained in early logs; final mandatory suites pass. Six initially added analyzer diagnostics (deprecated flag API plus missing braces) were corrected; zero remain added.

The first browser inspection failed an overly strict assertion requiring zero blocked assets. It revealed existing Google startup/font requests, which stayed blocked. The final browser contract requires zero backend attempts, only the explicitly identified startup asset attempts blocked before dispatch, and exclusively local received responses. No exception allowing Google or a backend was introduced.

## Preservation

No backend was authenticated, restarted, seeded, queried for account data or fingerprinted. No QA credential helper was used. The Git credential helper was used only in memory for the authorized private repository backup. No tokens or learning rows were created/revoked/edited. The guard and browser request evidence support task non-mutation; this is not a new database-state certification while the hold is active. Native Android saved-result code and tests are unchanged and included in the full regression; no new device smoke result is claimed.

Source/test/document whitespace checks pass. Embedded `.patch` evidence retains mandatory diff context spaces; those patch artifacts are excluded from whitespace lint to preserve their recoverability.
