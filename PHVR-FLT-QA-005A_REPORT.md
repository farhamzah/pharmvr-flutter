# Saved assessment result recovery — owner review

Task: PHVR-FLT-QA-005A | AGENT-B / ANDROID + SHARED FLUTTER | 2026-10-10

Repository: `farhamzah/pharmvr-flutter`  
Branch: `codex/phvr-flt-qa-005a-result-ui`  
Worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-flt-qa-005a-result-ui`  
Accepted base: `e40ff552e9c1a50a34bd3a2533f174914d6eeb8e`  
Tested source checkpoint: `f3f5326ca719d7d8e9c5515334b3e3674aa87a4e`  
Disposable backend source: `ff5435039665bbc5b3e5c768e0ea39ba962a2d2e`

## Decision

**ANDROID_RESULT_OWNER_REVIEW** within the disposable synthetic-account scope. The ordinary Android app now recovers its existing completed Hygiene pretest through Home → Learn → Completed pretest → Assessment Intro → **Lihat Hasil**. It displays backend score **100%**, **1/1** correct answers and **18 seconds**. Back/reopen and a real force-stop/normal-launch recovery both passed.

This is a technical QA candidate, not a production release. No main/master merge or deployment occurred. INT-003 and QA-005 worktrees/artifacts were preserved.

## Implementation

- Strict optional `latest_completed_result` parser. Missing/null remains null; invalid references fail closed.
- Android Journey adds a completed-pretest Intro entry; Intro shows Lihat Hasil only for a server-provided reference.
- Saved-result route carries only module/type plus `saved=true`, no attempt ID. Each open fetches fresh authorized Intro, then independently authorized result GET.
- Result context/identity, terminal status, ordinal, backend score/passed, non-negative duration and immutable snapshot provenance are validated before display.
- Recovery state is disposed on leaving the route, observes session generation, and is invalidated on auth identity changes. Old responses cannot publish across logout/account switch.
- Explicit empty/inaccessible/network-retry/expired states replace the no-ID spinner. All states provide safe return navigation.
- Existing submission flow, simulation action, readiness authority, Student Web presentation and backend scoring are retained.

## Exact source changes

- `lib/core/router/app_router.dart`
- `lib/features/assessment/data/repositories/assessment_repository.dart`
- `lib/features/assessment/domain/models/assessment_models.dart`
- `lib/features/assessment/presentation/providers/saved_assessment_result_provider.dart`
- `lib/features/assessment/presentation/screens/assessment_intro_screen.dart`
- `lib/features/assessment/presentation/screens/assessment_result_screen.dart`
- `lib/features/auth/presentation/providers/session_data_reset.dart`
- `lib/features/learner/presentation/learner_screens.dart`
- `test/features/assessment/saved_result_recovery_test.dart`

## Verification

| Gate | Result |
|---|---|
| New parser/recovery/UI tests | 42 passed |
| Full offline suite, excluding `live_backend` | 210 passed, 0 failed |
| Android debug, ordinary `lib/main.dart` | PASS |
| Student Web release, ordinary `lib/main_web.dart` | PASS |
| Analyzer | 433: 25 warnings / 408 info / 0 errors; 0 added or removed |
| Real Android saved result and cold-start recovery | PASS |
| Explicit logout and protected result deep link | PASS |
| Synthetic learning data preservation | All checked row counts and fingerprints identical |
| Temporary Android auth tokens after QA | 0 |
| Scoped security preflight | PASS |

The ordinary Web JavaScript release built successfully. Existing WASM dry-run compatibility warnings are not claimed as a WASM pass. Tests use deterministic fixtures for foreign/404, ineligible/409, timeout, out-of-order and account-switch cases; these were not induced against the live QA database.

## Evidence and reports

- [Android screenshots and real request sequence](PHVR-ANDROID-RESULT-UI-EVIDENCE.md)
- [Saved-result API contract](PHVR-SAVED-RESULT-CONTRACT-QA.md)
- [Regression and auth integrity](PHVR-RESULT-RECOVERY-REGRESSION.md)
- [Security and backup review](PHVR-FLT-QA-005A-SECURITY.md)
- [Machine-readable results](qa-evidence/phvr-flt-qa-005a/test-results.json)
- [Data fingerprints before](qa-evidence/phvr-flt-qa-005a/integrity-before.json) / [after](qa-evidence/phvr-flt-qa-005a/integrity-after.json)

## Remaining gaps / risk

- The disposable API has only three seeded scenes. Missing canonical scenes remain Unknown; no full thirteen-scene completion is claimed.
- No VR session was launched or verified. A pretest pass does not establish posttest pass, module completion or mastery.
- Synthetic module titles contain an existing encoding artifact returned by the API; this task did not change content or Laravel.
- Real UI QA used one API 35 emulator at 390×844. No physical-device, production, live foreign-account or live failure-injection acceptance is claimed.
- Health initially timed out under local load; a later fresh `/up` check returned 200 with the expected QA identity. Saved-result reads succeeded.

## Checkpoint / rollback

The source checkpoint above identifies the exact implementation and tests used for the captured APK. The subsequent evidence-only commit does not change application source. The final branch tip and live remote equality are reported in the delivery receipt.

Rollback by selecting the accepted baseline in a new isolated checkout and rebuilding/reinstalling its ordinary app, or by reviewing a revert of the source checkpoint on this task branch. Do not reset accepted worktrees or rewrite history. No learning-data rollback is needed; learning records were not changed. No backend rollback was performed.
