# Student Web runtime QA — live null and fixture positive

PHVR-CLIENT-QA-006 · 2026-10-11 · **WEB_RESULT_UI_READY_FIXTURE_ONLY**.

All captures use the ordinary release build from `lib/main_web.dart`, served at `http://127.0.0.1:5273`. No presentation-only build define was used. Chrome uses separate isolated profiles for live Laravel and transport fixtures.

## Actual disposable Laravel Web account

Backend identity was verified as `PHVR-QA-BE-001`; the installed discovery resource/service hashes match the BE-005A handoff. One initial health request timed out under local load; a subsequent check returned 200 before authentication. Credentials came from the approved DPAPI helper and were never printed or written to evidence.

| Scenario | Actual evidence and result |
|---|---|
| Protected Intro login | [Intro](evidence/client-qa-006/laravel-browser/intro-null-after-login-1440.png): intended `/pre` route retained; GET canonical pretest 200; count 1; explicit null discovery; Lihat Hasil absent. |
| Saved deep link | [1440](evidence/client-qa-006/laravel-browser/null-saved-result-1440.png), [1280](evidence/client-qa-006/laravel-browser/null-saved-result-1280.png), [1024](evidence/client-qa-006/laravel-browser/null-saved-result-1024.png), [768](evidence/client-qa-006/laravel-browser/null-saved-result-768.png), [390](evidence/client-qa-006/laravel-browser/null-saved-result-390.png): explicit empty state with return/retry controls. No result GET. |
| Refresh | [Refresh](evidence/client-qa-006/laravel-browser/null-after-refresh-1440.png): saved route retained; fresh authenticated Intro still null. |
| Posttest | [Post Intro](evidence/client-qa-006/laravel-browser/post-intro-null-1440.png): canonical posttest 200/count 1/null; Start remains backend-ineligible. |
| Back/forward | [Back](evidence/client-qa-006/laravel-browser/null-after-back-1440.png), [forward](evidence/client-qa-006/laravel-browser/post-after-forward-1440.png): saved pretest → posttest Intro history remains correct. |
| Cold browser | [Cold restoration](evidence/client-qa-006/laravel-browser/null-cold-browser-restoration-1440.png): all task live Chrome processes stopped, same isolated profile reopened at blank, then protected route navigated. Fresh `/auth/me` 200 and Intro 200/null; no in-memory attempt ID. |
| Explicit logout | [Logout](evidence/client-qa-006/laravel-browser/explicit-logout-1440.png), [protected saved link](evidence/client-qa-006/laravel-browser/protected-saved-deep-link-1440.png): POST logout 200, then sign-in; no protected cached content and no misleading expiry copy in this run. |

Request inventories: [login](evidence/client-qa-006/laravel-browser/live-login.json), [view/refresh/history](evidence/client-qa-006/laravel-browser/live-view.json), [cold](evidence/client-qa-006/laravel-browser/live-cold.json), [logout](evidence/client-qa-006/laravel-browser/live-logout.json). CORS OPTIONS returned 204. Recorded successful auth/Intro reads establish browser token transport without storing token values. No console errors or network failures were recorded. No `/start`, `/submit`, result ID guessing, VR, progress, or completion request was sent.

## Deterministic transport fixtures — not live Laravel acceptance

Every QA API request in this separate Chrome profile was fulfilled locally by the automated runner. Synthetic fixture IDs (assessment 37, attempt 83) differ from disposable QA and are never compiled into the app. Fixture requests did not reach Laravel.

- [Fixture Intro](evidence/client-qa-006/fixture-browser/FIXTURE-intro-1440.png) shows Lihat Hasil for a valid discovered reference.
- Positive result presentation: [1440](evidence/client-qa-006/fixture-browser/FIXTURE-saved-result-1440.png), [1280](evidence/client-qa-006/fixture-browser/FIXTURE-saved-result-1280.png), [1024](evidence/client-qa-006/fixture-browser/FIXTURE-saved-result-1024.png), [768](evidence/client-qa-006/fixture-browser/FIXTURE-saved-result-768.png), [390](evidence/client-qa-006/fixture-browser/FIXTURE-saved-result-390.png). Score 100, duration 18 seconds, attempt 3 and pass are **fixture values**.
- [Lihat Hasil click](evidence/client-qa-006/fixture-browser/FIXTURE-lihat-hasil-click-1440.png), [refresh](evidence/client-qa-006/fixture-browser/FIXTURE-result-refresh-1440.png), [back](evidence/client-qa-006/fixture-browser/FIXTURE-result-back-1440.png), [forward](evidence/client-qa-006/fixture-browser/FIXTURE-result-forward-1440.png) demonstrate real browser routing with intercepted data. Refresh and forward trigger fresh Intro/result reads.
- [Fixture request metadata](evidence/client-qa-006/fixture-browser/fixture.json) and [navigation metadata](evidence/client-qa-006/fixture-browser/fixture-navigation.json) are explicitly marked `SYNTHETIC_TRANSPORT_FIXTURE`.

Automated Dart transport tests separately cover newer failed result versus historical pass, null/absent/invalid reference, missing score/duration, mismatched identity, 401/404/409/timeout, stale result after logout, account change and fresh Retry.

## Data preservation and remaining limit

[Before](evidence/client-qa-006/data-before.json) and [after](evidence/client-qa-006/data-after.json) are exactly equal: Web attempts, answers, snapshots, progress, VR sessions and handoffs remain zero with identical hashes; temporary auth tokens return to zero. Only normal disposable login/logout token writes occurred. No database reset or recreation was performed.

Positive Laravel browser acceptance remains **NOT TESTED** because the authorized Web account has null discovery. PM would need to authorize a separate isolated fixture environment with a valid owned final Web attempt and immutable snapshot; no such data was created here.
