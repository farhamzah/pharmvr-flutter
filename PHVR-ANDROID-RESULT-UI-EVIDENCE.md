# Actual Android result UI evidence

Task: PHVR-FLT-QA-005A | AGENT-B / ANDROID + SHARED FLUTTER | 2026-10-10

Repository: `farhamzah/pharmvr-flutter`  
Branch: `codex/phvr-flt-qa-005a-result-ui`  
Worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-flt-qa-005a-result-ui`  
Accepted base: `e40ff552e9c1a50a34bd3a2533f174914d6eeb8e`  
Tested source checkpoint: `f3f5326ca719d7d8e9c5515334b3e3674aa87a4e`  
Disposable backend source: `ff5435039665bbc5b3e5c768e0ea39ba962a2d2e`

## Device and authentication

- Existing disposable AVD: `PHVR_CLIENT_QA_004A`, serial `emulator-5556`.
- Model `sdk_gphone64_x86_64`, Android API 35; viewport 390×844, density 160.
- Ordinary debug package `com.pharmvr.app`, `lib/main.dart`; no widget gallery, auth bypass or hardcoded attempt.
- APK SHA-256: `4AF42A2DA36705493E9B551EDE2C34A8F98A01CD117952ABED49041D79D71B1D`.
- Only the synthetic Android QA account was authenticated, using the approved DPAPI helper under the authorized Windows user.
- API target `http://10.0.2.2:8000/api/v1` maps to disposable host QA. No real Google account was used. An initially open Google sign-in activity was dismissed before ordinary PharmVR QA.

## Required screenshots

| Stage | Screen/action | Evidence | Outcome |
|---|---|---|---|
| 01 | Authenticated Home | [Actual emulator screenshot](qa-evidence/phvr-flt-qa-005a/01-authenticated-home.png) | PASS |
| 02 | Completed pretest entry via Learn | [Actual emulator screenshot](qa-evidence/phvr-flt-qa-005a/02-completed-pretest-entry.png) | PASS |
| 03 | Assessment Intro, one question | [Actual emulator screenshot](qa-evidence/phvr-flt-qa-005a/03-assessment-intro.png) | PASS |
| 04 | Visible Lihat Hasil, simulation action preserved | [Actual emulator screenshot](qa-evidence/phvr-flt-qa-005a/04-lihat-hasil-action.png) | PASS |
| 05 | Actual saved result | [Actual emulator screenshot](qa-evidence/phvr-flt-qa-005a/05-saved-result.png) | PASS |
| 06 | Score and duration after Back/reopen | [Actual emulator screenshot](qa-evidence/phvr-flt-qa-005a/06-score-duration-reopened.png) | PASS |
| 07 | Return to Journey | [Actual emulator screenshot](qa-evidence/phvr-flt-qa-005a/07-return-journey.png) | PASS |
| 08 | Saved result after force-stop / normal restart | [Actual emulator screenshot](qa-evidence/phvr-flt-qa-005a/08-cold-start-result-recovery.png) | PASS |
| 09 | Explicit logout returns to login | [Actual emulator screenshot](qa-evidence/phvr-flt-qa-005a/09-logged-out.png) | PASS |
| 10 | Protected result after logout stays at login | [Actual emulator screenshot](qa-evidence/phvr-flt-qa-005a/10-protected-result-after-logout.png) | PASS |

![Saved result rendered by the ordinary Android app](qa-evidence/phvr-flt-qa-005a/05-saved-result.png)

![Cold-start recovery in a new process](qa-evidence/phvr-flt-qa-005a/08-cold-start-result-recovery.png)

## Cold-start proof

The app was force-stopped while the result was open. The old process was absent before normal launcher start. The new process restored auth through GET `/auth/me` 200. Ordinary taps then opened Learn → Completed pretest → Intro → Lihat Hasil. The new process made fresh GET Intro 200 and GET discovered result 200, and rendered the same score/duration without a second attempt.

[Process identities](qa-evidence/phvr-flt-qa-005a/cold-start.json), [cold-start Home](qa-evidence/phvr-flt-qa-005a/08a-cold-start-home.png), [fresh Intro](qa-evidence/phvr-flt-qa-005a/08b-cold-intro.png), [sanitized cold request log](qa-evidence/phvr-flt-qa-005a/runtime-cold-requests.log).

The protected result after logout was an explicit Android VIEW deep-link test. Result retrieval before logout used ordinary taps, not externally injected navigation.

## Readiness and logout observations

[Actual readiness screen](qa-evidence/phvr-flt-qa-005a/07b-vr-readiness-after-pretest.png) shows module available, scene open, pretest complete, VR not completed, posttest not passed, device offline. No simulation/VR-session action was invoked.

Logout returned 200. A pending `/home` request returned 401 afterward; the login screen stayed clear of a false session-expired message and displayed no old score. Protected result navigation remained at login. Server-side temporary-token count was zero at end.

## Limits

Screenshots are unmodified emulator captures, not generated mockups. No physical Android, complete VR journey, production, tablet or live foreign-account acceptance is claimed. The API's synthetic title has a pre-existing encoding artifact visible in Intro/result. Live error/account-switch injection was deliberately avoided; deterministic regression tests cover those cases. No Flutter error lines were present in the captured app-process logs.
