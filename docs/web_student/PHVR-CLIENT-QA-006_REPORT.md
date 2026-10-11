# PHVR-CLIENT-QA-006 — Student Web saved assessment result recovery

**Status: WEB_RESULT_UI_READY_FIXTURE_ONLY** — 2026-10-11, Asia/Jakarta.

Ordinary Student Web now offers **Lihat Hasil** for an authenticated Intro's valid saved-result reference. Opening the result rediscovers and reauthorizes it through the accepted shared contract. The existing Web QA identity has no completed attempt; its real Laravel null-discovery case passed. Positive result rendering, reopening, and browser navigation passed with explicitly separated deterministic transport fixtures. This does not claim positive live Laravel Web acceptance.

## Source and ownership

- Agent: AGENT-C / STUDENT WEB; repository `farhamzah/pharmvr-flutter`.
- Exact baseline: `b6e60a82c9d9044ae0dd13e04840a26764a72721`.
- New branch: `codex/phvr-client-qa-006-result-recovery`.
- New checkout: `E:/Flutter/pharmvrpro/.worktrees/phvr-client-qa-006-result-recovery`.
- Backend QA source: `ff5435039665bbc5b3e5c768e0ea39ba962a2d2e`; loopback API `http://127.0.0.1:8000/api/v1`, verified environment `PHVR-QA-BE-001`.
- All prior worktrees/checkpoints were preserved. No shared Dart, Android, Laravel, WebXR, dependency, or configuration change is included.

## Files changed

| File | Purpose |
|---|---|
| `lib/web_student/student_web_app.dart` | Resolve `?saved=true` inside the existing assessment route; dispose presentation state when the shared session generation changes. |
| `lib/web_student/student_web_pages.dart` | Provide a completed-pretest Intro entry from the module page while retaining backend next-activity navigation. |
| `lib/web_student/student_web_workspaces.dart` | Show Lihat Hasil only when discovery exists; explicit empty discovery copy otherwise. |
| `lib/web_student/student_saved_result_page.dart` | Desktop result presentation, loading/empty/error states, retry, and Assessment/Journey return navigation using the shared recovery provider. |
| `test/web_student/student_saved_result_test.dart` | Deterministic transport tests for rendering, navigation, account isolation, failure states, and responsive widths. |
| `docs/web_student/qa_result_006.mjs` | Ordinary Chrome evidence runner; separate live and intercepted-fixture profiles; blocks unexpected mutating requests. |
| `docs/web_student/evidence/client-qa-006/**` | Actual screenshots, redacted request inventories, test/build/analyzer logs, source hashes, data-preservation and security evidence. |
| Four PHVR-CLIENT-QA-006 reports | Scope, contract, runtime boundary, regression, risk and rollback records. |

## Verification

| Gate | Result |
|---|---|
| Targeted Student Web result tests | **21 passed** |
| All Student Web offline tests | **58 passed** |
| Full Flutter offline suite, excluding `live_backend` | **231 passed** |
| Analyzer against exact baseline | **0 added / 0 removed**; both 408 info, 25 warnings, 0 errors |
| Ordinary Web release, `lib/main_web.dart` | **PASS** |
| Android debug regression, `lib/main.dart` | **PASS** |
| Authenticated Chrome null discovery | **PASS** — Intro 200, explicit null, count 1; no result GET and no assessment POST |
| Chrome cold session restoration | **PASS** — new Chrome process with retained isolated profile; fresh `/auth/me` and Intro 200 |
| Chrome logout / protected result deep link | **PASS** — logout 200; sign-in rendered with no protected result |
| Responsive positive fixture and live null | **PASS** at 1440, 1280, 1024, 768, 390 |
| Synthetic Web data preservation | Identical before/after fingerprints and row counts; 0 temporary auth tokens afterward |

Exact commands and logs are in [regression](PHVR-WEB-RESULT-REGRESSION.md). [Runtime QA](PHVR-WEB-RESULT-RUNTIME-QA.md) separates actual Laravel evidence from intercepted fixture evidence. [Contract](PHVR-WEB-SAVED-RESULT-CONTRACT.md) documents authorization, identity, and error semantics.

## Limits and PM test-data requirement

The real synthetic Web account has zero attempts, answers, snapshots, progress, VR sessions, and handoffs. No result was invented or created. Genuine positive Web browser acceptance requires a **separately authorized isolated QA fixture environment** containing a completed or failed final attempt owned by the Web identity, with a valid immutable snapshot, score, passed flag, duration, assessment/module/type context, and readable result discovery. Its Intro must return the reference; the client must not receive a hardcoded attempt ID. Do not add such data to the existing BE-001 database under this task.

Positive saved-result data, foreign/mismatched result, 401/404/409, timeout, and account-switch races are covered by deterministic tests, not claimed as live Laravel fault injection. No live VR handoff or positive Web learner result was tested. The existing backend synthetic title encoding artifact remains visible. Android device QA was not repeated; its unchanged shared recovery tests and debug build passed.

## Security and rollback

DPAPI credentials were consumed in memory only. Browser evidence stores method/path/status and selected non-sensitive Intro facts; no headers, payloads, credentials, tokens, answer keys, or raw learner rows are recorded. Ordinary production JS excludes fixture identities and transport markers. The Web learner's temporary login token was revoked through ordinary logout. Task Chrome profiles and local server were cleaned up after evidence capture.

Backup is restricted to the isolated task branch on verified private **origin**. The full local and remote commit SHA equality is recorded in the final delivery receipt. No main/master merge, force push, deployment, production change, or destructive QA operation occurred.

Rollback by selecting baseline `b6e60a82c9d9044ae0dd13e04840a26764a72721` in a new isolated checkout and rebuilding, or reviewing a revert of this task's commit. Preserve accepted worktrees and history. No learning-data rollback is needed.
