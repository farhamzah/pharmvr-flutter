# Actual native screenshots and runtime QA

Task: PHVR-UI-003 | AGENT-B / ANDROID + SHARED FLUTTER | 2026-10-11

Repository: `farhamzah/pharmvr-flutter` (authenticated origin verified PRIVATE).

Isolated branch: `codex/phvr-ui-003-android-pilot`.

Worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-ui-003-android-pilot`.

Base: `f52bddb2b61bad8a8bd98c2d55f8ee0ea5c2db5d`.

Previous Android acceptance / merge-base: `b6e60a82c9d9044ae0dd13e04840a26764a72721`.

Source checkpoint: `e03a211ed81ce1f7adb89176c8ee0733459e9098`.

## Device and build

- Task-owned disposable AVD `PHVR_UI_003`, serial `emulator-5556`, model `sdk_gphone64_x86_64`, Android API 35 Google Play x86_64.
- Emulator 36.4.10.0, software SwiftShader, 2 CPU cores / 2048 MB. Initial boot/offline recovery used this AVD only. User AVDs and OS security settings were untouched.
- Ordinary package `com.pharmvr.app`, `lib/main.dart`, debug APK. No gallery, alternate entrypoint, synthetic provider override, hardcoded login or screenshot compositing.
- Viewports are actual emulator `wm size` values at density 160: phone 390×844, tablets 768×1024 and 900×1200. Font stress uses Android `font_scale=2.0`, restored to 1.0 afterward.
- Approved disposable API `http://10.0.2.2:8000/api/v1`; host 127.0.0.1:8000, guarded SQLite `PHVR-QA-BE-001`. Only the synthetic Android identity was used via DPAPI.
- Screens were captured during native QA and the accessibility correction pass. Primary Home/Journey, sheet, result, tablet and font captures were refreshed after those corrections. The final retry behavior has its own recovery capture. Login remains the inherited accepted screen.

## Actual screenshots

| Evidence | What is demonstrated |
|---|---|
| [00-login.png](qa-evidence/phvr-ui-003/00-login.png) | Ordinary login before authentication (unchanged accepted screen) |
| [01-home-390-id.png](qa-evidence/phvr-ui-003/01-home-390-id.png) | 390×844 authenticated Home, original logo, backend next activity |
| [02-journey-390-id.png](qa-evidence/phvr-ui-003/02-journey-390-id.png) | 390×844 Journey: In Progress, explicit Locked, independent Unknown |
| [03b-journey-loading.png](qa-evidence/phvr-ui-003/03b-journey-loading.png) | Actual async Journey loading skeleton |
| [04-scene-detail.png](qa-evidence/phvr-ui-003/04-scene-detail.png) | Native scene sheet; pretest complete remains separate from VR/posttest |
| [05a-saved-result-entry.png](qa-evidence/phvr-ui-003/05a-saved-result-entry.png) | Normal completed-pretest Intro and Lihat Hasil entry |
| [05-saved-result-preserved.png](qa-evidence/phvr-ui-003/05-saved-result-preserved.png) | Existing result: backend 100%, 18 seconds; no new attempt |
| [06-empty-search.png](qa-evidence/phvr-ui-003/06-empty-search.png) | Actual local search with no matches; no fabricated rooms |
| [07-offline-error.png](qa-evidence/phvr-ui-003/07-offline-error.png) | Network disabled on the task AVD; safe Retry presentation |
| [08-journey-tablet-768.png](qa-evidence/phvr-ui-003/08-journey-tablet-768.png) | 768×1024 Journey with compact rail and system safe areas |
| [09-home-tablet-768.png](qa-evidence/phvr-ui-003/09-home-tablet-768.png) | 768×1024 Home with compact rail |
| [10-home-tablet-900.png](qa-evidence/phvr-ui-003/10-home-tablet-900.png) | 900×1200 Home with expanded rail |
| [11-home-font200.png](qa-evidence/phvr-ui-003/11-home-font200.png) | 390×844 Home at Android font scale 2.0 |
| [12-journey-font200.png](qa-evidence/phvr-ui-003/12-journey-font200.png) | 390×844 Journey at Android font scale 2.0 |
| [12b-journey-font200-status.png](qa-evidence/phvr-ui-003/12b-journey-font200-status.png) | Large Indonesian status wrapping; Unknown differs from Locked |
| [13-home-records-tools.png](qa-evidence/phvr-ui-003/13-home-records-tools.png) | Separate backend records, real 0-of-3 completion, contextual tools |
| [14-long-indonesian.png](qa-evidence/phvr-ui-003/14-long-indonesian.png) | Long Indonesian reflection explanation at 200%; no automatic reflection/completion |
| [14a-home-unavailable-font200.png](qa-evidence/phvr-ui-003/14a-home-unavailable-font200.png) | Unavailable readiness after network interruption; no inferred authorization |
| [15-journey-later-scenes.png](qa-evidence/phvr-ui-003/15-journey-later-scenes.png) | Canonical production scenes 07–10 with independent Unknown states |
| [15b-journey-final-scenes.png](qa-evidence/phvr-ui-003/15b-journey-final-scenes.png) | Final canonical group including scene 13 |
| [16-logout.png](qa-evidence/phvr-ui-003/16-logout.png) | Ordinary sign-out returns to Login |
| [17-retry-recovered.png](qa-evidence/phvr-ui-003/17-retry-recovered.png) | Final correction: Retry refreshes both authoritative providers |

## Runtime observations

1. Login uses the normal form and Laravel auth. An initial ADB email input was truncated; numeric key-event entry corrected the automation without modifying application authentication.
2. Home and Journey use fresh provider requests. All 13 readiness paths are requested. Hygiene and Gowning have actual authorized/denied facts; missing canonical backend modules return 404 and remain Unknown. The third seeded module is not an invented canonical replacement.
3. Tap Hygiene → Pretest selesai → Lihat Hasil retrieves the existing backend attempt, displaying 100% and 18 seconds. No Start, Submit or simulation launch was invoked.
4. The four Home mode controls only explain learning activities. Selecting Refleksi changes local explanatory text and does not create reflection evidence.
5. Disconnecting only emulator Wi-Fi/data produces the safe Home error. Runtime testing found Retry needed to invalidate readiness as well as dashboard; the scoped UI callback was fixed and covered by a new deterministic regression.
6. The emulator briefly dropped offline/restarted during concurrent build pressure. It was reidentified before use. Subsequent ordinary sign-in/recovery used the same approved synthetic account. An abandoned task authentication token was removed with exact scoped cleanup; learning records were unchanged.
7. Runtime logs contain method/path/status only. No password, bearer token, handoff secret, response body or real account is included.

## Limitations

This is emulator acceptance evidence, not physical Android PASS, full TalkBack certification, production backend acceptance or a validated VR-session journey. The screenshots preserve actual synthetic content, including its pre-existing encoding defect. The owner must accept the native visual differences listed in the parity report before any broader rollout.
