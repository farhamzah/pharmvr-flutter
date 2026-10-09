# PHVR-FLT-INT-002 — Flutter dual-client integration

**Status: PARTIAL — owner review candidate, Android runtime smoke unavailable.**

- Agent: AGENT-C / STUDENT-WEB
- Repository: private `farhamzah/pharmvr-flutter`
- Isolated checkout: `E:/Flutter/pharmvrpro/.worktrees/phvr-flt-int-002`
- Branch: `codex/phvr-flutter-integration-002`
- Date: 2026-10-10, Asia/Jakarta

## Exact ancestry and integration

The branch was created at the exact local INT-001 checkpoint `560461a8296f239e3db07b9a44b00071e66304cb`. The exact reviewed WEB-002 input is `0c0c3841f2f4b06a6c5e1596905a9400c5949e20`. Their merge base is `5d7d0ea6dbaafef4551a8a8c94ffbf714426eb6a`. A non-fast-forward merge was prepared with `--no-commit`; Git reported no conflicts. INT-001 changed only `test/web_student/student_status_integrity_test.dart` among the Student Web paths since the shared ancestor. WEB-002's complete 31-path reviewed delta was retained; WEB-001A and Android foundations were not reapplied. The final integration commit has INT-001 and WEB-002 as its two parents. The full local and live remote SHA equality is recorded in the delivery handoff, since a commit cannot embed its own SHA in a tracked report.

The merged WEB-002 inventory is seven `lib/web_student` files, three `test/web_student` files, six documentation/capture files and 15 actual screenshots under `docs/web_student/screenshots/web-002/`. This task adds the nullable corrections in `student_web_pages.dart`, `student_web_workspaces.dart`, and `student_web_status.dart`; updates synthetic fixtures and Student Web tests; and adds this report, an integration capture runner, a 19-image manifest and its screenshots under `docs/web_student/`. The final staged inventory has **54 paths, all within the PM-authorized Student Web directories**. No shared Dart model/provider or other source path was edited. Flutter-generated files and `pubspec.lock` changed during offline dependency resolution and were restored before staging.

## Nullable status bindings

All 13 former boolean bindings in the two PM-owned presentation files now explicitly distinguish `true`, `false`, and `null`. `unlocked == true` exposes only backend-permitted navigation; `false` is visibly Locked; `null` is Status unavailable and exposes no action. The stage strip uses the shared `pretestLabel` and `posttestLabel`, so missing facts never become Not completed or Not passed. The dashboard no longer calls an absent next activity a completed path. The local presentation helper also keeps unknown separate from locked and shows Module completed only for an explicit module-completion fact.

The assessment intro now shows the latest attempt outcome separately from an independently recorded historical pass. Its synthetic fixture demonstrates a latest failed post-test with a historical pass and makes no mastery or formal remediation claim. The old proposed patch was inspected but not applied because its `canEnterWebXr` replacement would have weakened WEB-002's separate Start and Resume decision.

## WEB-002 Resume preservation

`sessionIntent` still has distinct `start`, `resume`, `refresh`, and `unavailable` outcomes. Start requires backend new-session permission and no globally active VR session. Resume requires the current WebXR session to be active, with a positive matching session ID, requested scene, global active ID, and backend `in_progress`/`continue_vr` readiness. It does not require new-session grants or Quest connectivity for Desktop WebXR. Wrong/expired/mismatched contexts offer no Resume; another active VR session blocks a new Start. `SecureWebXrLauncher` and WebXR `SessionManager` retain downstream validation; no automatic session replacement was added. The targeted resume suite and synthetic Start/Resume screenshots cover these distinctions.

## Dual-client acceptance and ARCH-004 fixtures

| Gate | Final candidate result |
| --- | --- |
| Full offline Flutter tests | **145 passed** with `flutter test --no-pub --exclude-tags live_backend`; includes all 13-scene independent-readiness, Android/shared integrity, and Student Web tests. |
| Android/shared test subset | **111 passed** from `test/core`, `test/features`, `test/validators_test.dart`, and `test/widget_test.dart`. |
| Student Web test subset | **34 passed**, including WEB-002 Resume, unknown/locked/available, historical versus latest attempt, responsive and fixture exclusion tests. |
| Full `flutter analyze --no-pub` | Exit 1: **zero errors, 25 warnings, 408 infos = 433 diagnostics**, equal to INT-001's documented pre-existing count. Final scoped Student Web analysis passed with no issues; final full analysis adds no diagnostic. |
| Android debug build | **Passed**: `build/app/outputs/flutter-apk/app-debug.apk`. |
| Ordinary Student Web build | **Passed**: `flutter build web --no-pub --no-wasm-dry-run -t lib/main_web.dart --output build/web`. |
| Synthetic QA Web build | **Passed** with `PHVR_STUDENT_QA_PRESENTATION=true` to `build/qa_web_int002`. |
| Synthetic fixture exclusion | Ordinary `main.dart.js` contains none of the QA scenario key, QA identity/email/token, build flag or new scenario names. The fixture test and Dio interceptor also reject official requests. |
| Browser QA | **19 actual 900-px-high Chrome renders**, 1440 desktop, 768 tablet and 390 mobile; **zero official API requests** observed. PNG hashes and dimensions are in [the manifest](PHVR-FLT-INT-002-SCREENSHOTS.csv). |
| Android runtime smoke | **Not verified**. `flutter devices` had no Android device. The API 35 emulator appeared offline and exited before APK installation; no login or runtime screen was claimed. |

The unfiltered `flutter test --no-pub` was attempted once and failed because three existing tests tagged `live_backend` tried to reach a nonexistent localhost API. They were excluded from the offline acceptance run; no real learner credentials were used and the localhost connections were refused. This report does not describe that unfiltered run as passing.

Applicable ARCH-004 cases are covered by the independent-readiness, shared assessment/report, Student Web status and Resume suites. In particular: all 13 scene requests remain independent; missing authorization stays unknown; explicit denial is locked; low-score pretest completion does not imply post-test passage; historical pass and latest failed attempt remain separate; missing result/count data is unavailable while explicit valid zero remains zero; no local mastery/remediation is inferred; valid Resume works with false new-start grants; and wrong, expired or globally mismatched sessions cannot resume. Browser evidence displays presentation states only, not a live backend acceptance test.

## Owner screenshots

The synthetic banner identifies these images as QA-only. [Dashboard](screenshots/int-002/dashboard-1440.png), [Journey](screenshots/int-002/journey-1440.png), [Status Unknown](screenshots/int-002/status-unknown-1440.png), [Scene Locked](screenshots/int-002/scene-locked-1440.png), [Scene Available](screenshots/int-002/scene-available-1440.png), [Simulation Start](screenshots/int-002/simulation-start-1440.png), [Simulation Resume](screenshots/int-002/simulation-resume-1440.png), [Wrong session](screenshots/int-002/simulation-wrong-session-1440.png), [Expired session](screenshots/int-002/expired-session-1440.png), [Post-test with historical pass](screenshots/int-002/posttest-history-1440.png), [Progress](screenshots/int-002/progress-1440.png), [Mobile drawer](screenshots/int-002/mobile-drawer-390.png), and [Tablet](screenshots/int-002/tablet-dashboard-768.png) are the requested primary views. The manifest includes the remaining device and error views.

## Security, remaining gaps and rollback

The synthetic QA identity uses `example.invalid`; QA operations are disabled and its Dio interceptor rejects backend requests. The ordinary production bundle excludes QA access identifiers. Security preflight found **zero credential-pattern files across 32 scoped text files**, **zero staged whitespace errors**, and **zero paths outside the PM boundary**. The origin returned HTTP 404 to an anonymous GitHub metadata request and responded to authenticated `git ls-remote`; the exact task branch was absent before push. The exact local and live remote branch SHAs are verified in the final delivery handoff. No main/master push, force push, merge into another branch, or deployment is authorized.

The remaining acceptance gaps are live authenticated WebXR handoff/session continuation and Android runtime smoke. The analyzer's 433 existing warning/info diagnostics remain outside this bounded task. Roll back with a forward revert of this integration merge commit on a separately authorized branch, preserving both input checkpoints and their worktrees. No backend migration or deployment rollback is involved.
