# PHVR-WEB-001A QA evidence

## Capture method

Built `lib/main_web.dart` with the QA compile-time flag and served `build/qa_web` at `127.0.0.1:8766`. `qa_capture.mjs` used Chrome DevTools device metrics and verified `window.innerWidth` before each capture. All captures are 900 px high with device pixel ratio 1. The 390 px images were taken with a 390 CSS px viewport, not a cropped desktop window. The script has no credential input and makes no official API calls.

## Screenshot matrix

Each cell links to a real PNG in `screenshots/`; `—` means this route was checked at 1440 only. Every requested route has a 1440 capture. The core workspaces were also captured at each responsive width.

| Surface / route | 1440 | 1280 | 1024 | 768 | 390 |
| --- | --- | --- | --- | --- | --- |
| Dashboard `/#/dashboard` | [PNG](screenshots/after-dashboard-1440.png) | [PNG](screenshots/after-dashboard-1280.png) | [PNG](screenshots/after-dashboard-1024.png) | [PNG](screenshots/after-dashboard-768.png) | [PNG](screenshots/after-dashboard-390.png) |
| Learn `/#/learn` | [PNG](screenshots/after-learn-1440.png) | — | — | — | — |
| Journey `/#/journey` | [PNG](screenshots/after-journey-1440.png) | [PNG](screenshots/after-journey-1280.png) | [PNG](screenshots/after-journey-1024.png) | [PNG](screenshots/after-journey-768.png) | [PNG](screenshots/after-journey-390.png) |
| Module `/#/module/airlock` | [PNG](screenshots/after-module-1440.png) | — | — | — | — |
| Simulation launch `/#/simulation/airlock` | [PNG](screenshots/after-simulation-launch-1440.png) | [PNG](screenshots/after-simulation-launch-1280.png) | [PNG](screenshots/after-simulation-launch-1024.png) | [PNG](screenshots/after-simulation-launch-768.png) | [PNG](screenshots/after-simulation-launch-390.png) |
| Assessments `/#/assessments` | [PNG](screenshots/after-assessments-1440.png) | [PNG](screenshots/after-assessments-1280.png) | [PNG](screenshots/after-assessments-1024.png) | [PNG](screenshots/after-assessments-768.png) | [PNG](screenshots/after-assessments-390.png) |
| Progress `/#/progress` | [PNG](screenshots/after-progress-1440.png) | — | — | — | — |
| Knowledge `/#/knowledge` | [PNG](screenshots/after-knowledge-1440.png) | — | — | — | — |
| Profile `/#/profile` | [PNG](screenshots/after-profile-1440.png) | — | — | — | — |
| Loading `/#/qa/loading` | [PNG](screenshots/after-loading-1440.png) | — | — | — | — |
| Error `/#/qa/error` | [PNG](screenshots/after-error-1440.png) | — | — | — | — |

The loading and error URLs exist only when the QA flag is true. The ordinary build has no `/qa/:kind` route.

## Interaction checks

| Check | Evidence | Result |
| --- | --- | --- |
| Persistent desktop sidebar | Widget tests at 1440, 1280, 1024; browser captures | Passed |
| Tablet rail and labeled drawer | Widget test at 768; browser capture | Passed |
| Mobile drawer fallback | Widget test at 390; browser capture | Passed |
| QA direct deep link and refresh | Opened `/#/simulation/airlock` at 390; reloaded; URL remained and Flutter view returned | Passed |
| Browser back | Navigated from simulation to journey, then back; URL returned to simulation | Passed |
| Ordinary protected deep link | Opened `/#/module/airlock` without credentials; rendered sign-in, retained URL through refresh | Passed |
| Session expiry | Widget test switched injected auth state to signed out; protected view replaced by sign-in | Passed in widget test |
| Logout | Widget test invoked shell logout and checked `/login` plus sign-in | Passed in widget test |
| QA network | QA Dio provider rejects before transport; Chrome request log contained local assets, CanvasKit, and fonts; no PharmVR API host | Passed for preview navigation |
| Normal build exclusion | Compiled JS scan for QA identity, email, banner, token, route | Passed |

## Before and after

The baseline `393805d...` build and the current ordinary build were served separately. Both [before](screenshots/before-login-1440.png) and [after](screenshots/after-login-1440.png) are rendered sign-in pages at 1440 × 900. The after image reflects the ARCH-002 color, type, corner, and action token mapping. Baseline authenticated screenshots were unavailable; the new QA captures show the signed-in presentation without suggesting real account data.
