# PHVR-UI-003B — Regression, integrity and security

Tested application source: `173e04ade7cbac0d1f92ba12cd9225b61183a281`.

| Check | Command/evidence | Result |
|---|---|---|
| Full offline suite | `flutter test --no-pub --exclude-tags live_backend --concurrency=2 --reporter expanded` | 244 passed |
| Android ordinary APK | `flutter build apk --debug --no-pub -t lib/main.dart` | PASS |
| Ordinary Student Web | `flutter build web --release --no-pub -t lib/main_web.dart` | PASS; JavaScript production build, no Wasm claim |
| Analyzer | `flutter analyze --no-pub` | 433 diagnostics, 25 warnings / 408 info / 0 errors; exact diagnostic multiset unchanged after removing line/column offsets |
| Whitespace | `git diff --check` | PASS |
| Real runtime | API 35 `PHVR_UI_003B`, `com.pharmvr.app`, `lib/main.dart` | Authenticated QA within scope passed |

Analyzer's nonzero exit represents the same inherited diagnostics. No unrelated warnings were edited. The SDK's cached dependency resolution was used locally; no package, pubspec or lockfile change is included in the checkpoint.

## Deterministic regression coverage

- New ordinary scene-sheet button test verifies the **actual rendered destination URI** `/assessment/intro/gowning/pre` and sheet dismissal. It does not infer route success from the browser URL: imperative native pushes do not update that URL by default.
- Two new result tests cover Indonesian `completed` and `failed` display wording while preserving the backend status, attempt identity, score and duration.
- Existing assertions continue to cover all 13 canonical scenes, unknown vs locked, non-Hygiene authorized activity, Start vs Resume, empty/error/Retry and 200% Indonesian layout at phone/tablet widths.
- Existing authentication generation tests cover explicit logout/late 401, current-session expiry, account switching, stale result suppression and protected routing.
- Existing saved-result tests cover nullable discovery, independent result reauthorization, foreign/stale/409/expired/timeout results, cold recovery and immutable result integrity.
- Existing Android and Student Web tests preserve Assessment Intro mapping, historical pass semantics, missing data and backend-authorized readiness.

The initial new navigation test inspected GoRouter's URL provider after a native push and failed although the intended Intro rendered. Its assertion was corrected to inspect the destination route URI in the rendered page. The final complete suite passed; no application routing behavior or prior test was weakened.

## Actual disposable runtime

The approved Laravel QA identity and `/up` marker were verified before authentication. The ordinary form used only the synthetic Android account from the existing local DPAPI helper. An early automation tap opened the Google sign-in chooser; no Google credentials were entered or submitted. It was dismissed and the ordinary local form was used successfully. Exploratory captures and any form containing a synthetic email were excluded from the review package.

The app independently read readiness, displayed the current server-authorized activity, navigated via Intro to the existing result, and returned to Journey. The sanitized trace records GET `/assessment-attempts/2/result` returning 200; that ID is observed QA metadata, never a client constant. Score 100, 1/1 answers and 18 seconds remained backend-owned. The only observed POSTs in the sanitized app trace are login and logout.

Runtime also covered phone/tablet navigation, modal Android Back, 200% text, empty search, emulator network interruption and successful Retry. The final logout returned to the sign-in screen; Android account token count was zero afterward. The task AVD was stopped. No live_backend test, Start/Submit, VR-session creation, reflection, official evidence, data reset or production access occurred.

## Data preservation

[Before](qa-evidence/phvr-ui-003b/data-before.json) and [after](qa-evidence/phvr-ui-003b/data-after.json) were read using SQLite read-only/query-only connections. Nine learning/evidence tables have identical counts and SHA-256 fingerprints: training progress, assessment attempts, answers, question snapshots, VR sessions, VR events, stage results, hints and session analytics.

There were two existing attempts and one existing VR session across the disposable database before this task; those counts remained unchanged. These are pre-existing records, not a claim that this task completed VR. One unrelated existing authentication token was preserved; the task's Android session was revoked by normal logout. Raw rows, passwords and token values are absent from evidence.

## Scoped security preflight

- Authenticated GitHub repository API confirms `farhamzah/pharmvr-flutter` is PRIVATE. Live baseline branch SHA matched the approved base.
- Source changes are restricted to six presentation/theme files and two tests. No backend, WebXR, Student Web presentation, authentication, assessment model/repository/provider, scoring/evidence or deployment changes.
- Original logo hashes match the baseline. The new artwork is code-authored, decorative and nonprocedural. No external image/dependency/license uncertainty is introduced.
- Added source lines were screened for token/private-key patterns. Review captures were inspected: only synthetic learner content is present, with no passwords, bearer tokens or handoff secrets.
- Backup includes only explicitly staged source, reports, safe JSON evidence, selected screenshots and the portable ZIP. SDK/AVD/build files, helper scripts, credential stores and unfiltered logs remain excluded.
- Technical details and sanitized evidence are in [technical-checks.json](qa-evidence/phvr-ui-003b/technical-checks.json), [runtime.json](qa-evidence/phvr-ui-003b/runtime.json), [runtime-requests.json](qa-evidence/phvr-ui-003b/runtime-requests.json), and [security-preflight.json](qa-evidence/phvr-ui-003b/security-preflight.json).

Remaining risks: subjective visual acceptance, existing synthetic content mojibake, physical-device and full assistive-technology review. Rollback uses accepted base `0e1906f` in a separate checkout; no database rollback or history rewrite is required.
