# Dual-client integration QA

Source checkpoint: `78056b7ef97ee87a409a320427e55de781dce8f9`. Final evidence checkpoint contains the same lib/test source and receives the same four validation commands before backup. The final full SHA and remote equality are in the owner handoff; [preflight.json](qa-evidence/phvr-flt-int-003/preflight.json) records source-candidate results.

## Builds and analyzer

Android debug `lib/main.dart`: PASS. Student Web ordinary release `lib/main_web.dart`: PASS. Full offline suite: 168 PASS. Analyzer: 433 existing diagnostics (25 warning, 408 info), zero errors and zero normalized changes. Wasm dry-run warnings from dependencies do not represent failure of the ordinary JS Web build; Wasm was not accepted or deployed. SDK lockfile/plugin churn was restored, with no intended dependency change.

## Actual runtime environment

- Disposable AVD PHVR_CLIENT_QA_004A, emulator-5556, sdk_gphone64_x86_64, Android API 35, viewport 390×844.
- Ordinary installed debug APK, no gallery entrypoint or authentication bypass.
- API in Android: `http://10.0.2.2:8000/api/v1`; host bind `127.0.0.1:8000`.
- Environment identity PHVR-QA-BE-001, health true, SQLite `E:/PharmVR-QA/PHVR-QA-BE-001/data/phvr_qa_be_001.sqlite`; 67 migrations, 3 synthetic users; external HTTP blocked, array mail, null queue.
- BE-004 runtime AttemptResource SHA-256: `36A5A2D68336FF68A733396C5AB88086476696C69C5A341010A52C7AE80F9FD2`, matching the reviewed overlay.
- DPAPI helper supplied synthetic Android credentials in memory. Remember-email disabled during login. No password/token was exported or logged.

## Screenshots

| Ordinary screen | Evidence |
|---|---|
| Startup settled at Login | [Login](qa-evidence/phvr-flt-int-003/01-login.png) |
| Authenticated Home | [Home](qa-evidence/phvr-flt-int-003/02-home.png) |
| Authenticated Profile | [Profile](qa-evidence/phvr-flt-int-003/03-profile.png) |
| Learn / journey, explicit Locked and Unknown | [Learn](qa-evidence/phvr-flt-int-003/04-learn.png) |
| VR overview | [VR](qa-evidence/phvr-flt-int-003/05-vr.png) |
| Laravel-authorized readiness, no connected headset | [Readiness](qa-evidence/phvr-flt-int-003/06-readiness.png) |
| Progress, mastery not established | [Progress](qa-evidence/phvr-flt-int-003/07-progress.png) |
| Explicit logout, no expired-session banner | [Logout](qa-evidence/phvr-flt-int-003/08-explicit-logout.png) |

Readiness requests continued independently through canonical scenes. Hygiene returned 200 with pretest complete and VR/posttest incomplete. Gowning returned explicit denial and displayed Locked; absent scene readiness returned 404 and displayed Unknown. No WebXR launch/evidence was forged.

Sanitized runtime metadata records login 200, protected GETs, logout 200 at 15:32:18 and anonymous home 401 at 15:32:19. That 401 did not expire an active session because no active session existed. No old-session timing claim is made for this specific request.

## Result recovery and preservation

[result-api-metadata.json](qa-evidence/phvr-flt-int-003/result-api-metadata.json): retained attempt 2 GET returned 200, completed, score100, passed=true, duration18, one question and immutable snapshot provenance. Separate synthetic API read only; ordinary result UI recovery remains untested because cold UI state lacks the attempt and VM source evaluation was unavailable. Backend code/database were not changed.

[data-before.json](qa-evidence/phvr-flt-int-003/data-before.json) and [data-after.json](qa-evidence/phvr-flt-int-003/data-after.json) match for all measured account counts: attempt1, answer1, progress1, VR0, verifiedVR0, handoff0, token0. Two temporary logins and corresponding token revocations are the intended data changes; token sequence/usage timestamps may change. No pretest start/submit, reset, seeding or official evidence mutation occurred.

## Remaining acceptance limits

Web runtime browser screenshots are inherited reviewed evidence, not recaptured for this auth-only correction; current Web widgets and release build passed. Emulator smoke is not physical-device, tablet, Google OAuth, validated VR journey or complete live A–J acceptance. QA module/report denominator differences and absent aggregate assessment score remain documented contract/data gaps. Rollback uses the accepted artifact/branch without touching QA learning records or rewriting history.
