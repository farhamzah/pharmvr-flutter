# Student Web saved-result regression

PHVR-CLIENT-QA-006 · AGENT-C · 2026-10-11.

All commands ran from the new isolated candidate checkout based on `b6e60a82c9d9044ae0dd13e04840a26764a72721`.

| Exact command | Outcome / log |
|---|---|
| `flutter pub get --offline` | Cached dependencies resolved; generated lock/plugin deltas restored after gates. No dependency change committed. |
| `flutter test --no-pub test/web_student/student_saved_result_test.dart --reporter expanded` | [21 passed](evidence/client-qa-006/test-result-targeted.txt). |
| `flutter test --no-pub test/web_student --reporter expanded` | [58 passed](evidence/client-qa-006/test-web-all.txt). |
| `flutter test --no-pub --exclude-tags=live_backend --reporter expanded` | [231 passed](evidence/client-qa-006/test-full-offline.txt). No live backend test suite. |
| `flutter analyze --no-pub` at exact baseline | [433 existing diagnostics](evidence/client-qa-006/analyzer-baseline.txt). |
| `flutter analyze --no-pub` at candidate | [433 diagnostics](evidence/client-qa-006/analyzer-current.txt); [comparison](evidence/client-qa-006/analyzer-comparison.json): 0 added/removed, 408 info, 25 warnings, 0 errors. Analyzer exit 1 reflects inherited diagnostics, not a clean whole-repo analyzer claim. |
| `flutter build web --release --no-pub --no-wasm-dry-run -t lib/main_web.dart` | [PASS](evidence/client-qa-006/build-web.txt), ordinary JS release; no WASM acceptance claimed. |
| `flutter build apk --debug --no-pub -t lib/main.dart` | [PASS](evidence/client-qa-006/build-android-debug.txt). |
| Chrome `qa_result_006.mjs` live-login/live-view/live-cold/live-logout | Actual authenticated Laravel null-discovery evidence; fresh auth/read after cold browser restoration; logout protection. |
| Chrome `qa_result_006.mjs` fixture/fixture-navigation | Positive result rendering and click/refresh/back/forward with fully intercepted transport, clearly separated from Laravel evidence. |

The baseline analyzer was measured in this task worktree by temporarily restoring only owned changed files to their exact HEAD contents while retaining copies, then restoring every task edit. No previous checkout was modified. Diagnostic comparison removes only line/column shifts and preserves severity, path, message, lint identity and multiplicity.

## Coverage retained

- Existing Android/shared saved-result parser, integrity, session generation, stale response, cold restoration and independent result authorization tests pass in the full suite.
- Existing Student Web Start versus Resume, wrong/expired session protection, no automatic replacement, desktop capability without Quest, nullable status semantics, 13-scene readiness, canonical pre/post mapping and backend eligibility tests pass.
- New Web UI tests verify positive identity/status/ordinal/score/duration/pass, explicit score zero, no answer-key display, completed-pretest entry, re-discovery on reopening, all required error states, Retry using fresh Intro, no result GET for null/absent, account-change clearing and late-result suppression after logout.
- Responsive widget and actual browser review cover 1440, 1280, 1024, 768 and 390. The existing shell's 200% text and keyboard/reduced-motion tests remain green.

During development, initial test harness failures concerned the existing retry label, an async callback assertion, and the education notifier override type. Those were corrected. Five new brace-style analyzer notices were fixed; final analyzer delta is zero. No failing gate was reported as passed.

## Risk and rollback

Live positive Web result, live foreign/409/timeout fault injection and VR handoff are not claimed. The existing Web account has no saved result, so positive acceptance is fixture-only. Unseeded scene readiness and synthetic backend title encoding remain inherited limits. Android regression is tests/build, not another device acceptance run.

The code change is confined to Web presentation plus tests/docs. Rebuild from the accepted baseline in a new checkout or review a revert of this task commit to roll back. No shared code, backend, production, or learner-data rollback is required.
