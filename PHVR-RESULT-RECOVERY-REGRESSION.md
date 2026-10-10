# Saved result regression and session integrity

Task: PHVR-FLT-QA-005A | AGENT-B / ANDROID + SHARED FLUTTER | 2026-10-10

Repository: `farhamzah/pharmvr-flutter`  
Branch: `codex/phvr-flt-qa-005a-result-ui`  
Worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-flt-qa-005a-result-ui`  
Accepted base: `e40ff552e9c1a50a34bd3a2533f174914d6eeb8e`  
Tested source checkpoint: `f3f5326ca719d7d8e9c5515334b3e3674aa87a4e`  
Disposable backend source: `ff5435039665bbc5b3e5c768e0ea39ba962a2d2e`

## Commands and outcomes

| Command | Outcome |
|---|---|
| `flutter test --no-pub test/features/assessment/saved_result_recovery_test.dart --reporter expanded` | 42 passed |
| `flutter test --no-pub --exclude-tags=live_backend --reporter expanded` | 210 passed |
| `flutter build apk --debug --no-pub -t lib/main.dart` | PASS |
| `flutter build web --release --no-pub -t lib/main_web.dart` | PASS (ordinary JS release) |
| `flutter analyze --no-pub` | 433 existing diagnostics, 25 warning / 408 info / 0 error |
| `git diff --check` | PASS |

Analyzer comparison normalizes location line/column shifts, retaining diagnostic severity, path, message and lint identity. There are zero added or removed diagnostics compared with INT-003's accepted analyzer output. Existing warnings were not mass-edited. Dependency lock/generated desktop files changed by offline pub resolution were restored; no dependency change is committed.

## Deterministic coverage

- Missing and explicit null reference; malformed object, zero/negative/fractional/string ID, invalid final status and invalid/missing ordinal.
- Owned completed result; correct score, duration and snapshot provenance; incompatible/missing result identity, assessment, module/type/status/ordinal/timestamp/score/passed/integrity.
- Negative duration rejected. Latest failed result preserved despite historical Intro pass.
- Fresh Intro null/missing causes no result request. Mismatched Intro module is rejected before GET result.
- Independently authorized result 404, 409 and current-session 401; no old result retained.
- Late result after explicit logout; A logout/B login/late A result; no account A result displayed for B.
- Same-session refresh finishing out of order retains the newer result. Stale 404 followed by fresh null Intro clears result.
- New provider container after process death restores a stored session, has no attempt ID in memory, then discovers/fetches the result anew.
- No in-memory ID gives explicit empty state rather than infinite loading.
- Inaccessible UI, network timeout with Retry/Back, official score/duration/status rendering and ordinary Intro Lihat Hasil navigation.

The existing full suite also retains INT-003 logout/late-401/new-account/active-401/storage-failure/deep-link/cache-reset tests, backend-authorized Start/Resume tests, pretest/posttest mapping, missing/denied/available readiness, historical pass versus latest fail, and thirteen-scene journey tests.

## Auth lifecycle design

The recovery provider observes both authentication state and `sessionGeneration`, uses `SessionTask` before/after awaits and is explicitly invalidated with other protected data on identity transitions. It is auto-disposed when no result route observes it. It never writes the discovered ID or result into the global live-assessment state or device persistence. It captures fresh Intro context and makes a new result GET with the current authenticated Dio session. INT-003 interceptor generation checks remain unchanged.

Riverpod automatic retries are disabled for this provider so terminal errors become visible promptly. User-triggered Retry repeats discovery, rather than retrying an old ID. No HTTP 401 is blindly suppressed. Current active-session 401 still expires auth; stale old-session responses retain existing INT-003 cancellation semantics.

## Verification boundaries and repairs during development

An initial UI insertion caused a compile error and was corrected before acceptance. The first provider test run exposed automatic Riverpod retry delaying terminal errors; the explicit-retry design fixed it. Final tests/builds/analyzer above are green for the checkpoint, without weakening existing tests.

Live QA used only read operations for the retained result, normal authentication/logout, and normal app navigation. Foreign/409/timeout/account-switch cases use synthetic transport fixtures; no QA result was corrupted or reassigned. No production/live-backend test suite was run. [Structured results and log fingerprints](qa-evidence/phvr-flt-qa-005a/test-results.json).
