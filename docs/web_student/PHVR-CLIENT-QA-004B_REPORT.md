# PHVR-CLIENT-QA-004B — Authenticated Student Web Learner QA

**Status: PARTIAL.** Ordinary Student Web authenticated successfully against disposable Laravel QA and rendered the seven learner destinations. The Assessment Intro UI cannot show the corrected count because its `pre` URL returns 404; the backend's `pretest` URL returns 200 with **1 question**. No live active WebXR session or secure HTTPS runtime was available, so Resume and final handoff were **NOT TESTED** in the browser.

## Identity and scope

| Item | Verified value |
|---|---|
| Agent | AGENT-C / STUDENT-WEB |
| Repository | `farhamzah/pharmvr-flutter` |
| Isolated checkout | `E:\Flutter\pharmvrpro\.worktrees\phvr-client-qa-004b` |
| Branch / source | `codex/phvr-client-qa-004b` from exact `853b5d73b4c84e2fa2e023f003a59092bd2ebf6a` |
| Entrypoint | `lib/main_web.dart` |
| Browser / origin | Google Chrome 154, isolated headless QA profile, `http://127.0.0.1:5273` |
| API | `http://127.0.0.1:8000/api/v1` |
| Backend identity | `GET /up` 200, `X-PhVR-QA-Environment: PHVR-QA-BE-001`; SQLite at the QA-only path |
| Account | Separate synthetic `web` identity via the existing local DPAPI helper |

The ordinary release build used `flutter build web --release --no-pub --no-wasm-dry-run -t lib/main_web.dart` with no presentation fixture define. The source at the requested commit was not modified. The added JavaScript file is only a reproducible Chrome evidence runner and reads login input from stdin; no credential or token is written to disk.

## Authenticated route and layout evidence

All links below are actual Chrome captures from the ordinary build, using the disposable backend.

| Area | Evidence | Result |
|---|---|---|
| Login → Dashboard | [Login](screenshots/client-qa-004b/login-before-1440.png), [Dashboard](screenshots/client-qa-004b/dashboard-after-login-1440.png) | Synthetic Web login succeeded; Dashboard displayed backend greeting and current Hygiene position |
| Learn | [Learn](screenshots/client-qa-004b/learn-1440.png) | Thirteen-scene map entry and current scene displayed |
| Journey | [Journey](screenshots/client-qa-004b/journey-1440.png) | Hygiene Available, Gowning Locked, later unseeded scenes Status unavailable |
| Module | [Hygiene module](screenshots/client-qa-004b/module-hygiene-1440.png) | Backend next action shown as Start pre-test; no completion inferred |
| Simulation | [Launch workspace](screenshots/client-qa-004b/simulation-1440.png) | Session unavailable without pre-test and active context; no handoff issued |
| Assessments | [List](screenshots/client-qa-004b/assessments-1440.png), [Intro error](screenshots/client-qa-004b/assessment-intro-error-1440.png) | List shown; intro blocked by URL type mismatch |
| Progress | [Progress](screenshots/client-qa-004b/progress-1440.png) | No mastery claim; report shows 0 of 12 completed |
| Knowledge | [Knowledge](screenshots/client-qa-004b/knowledge-1440.png) | Three synthetic QA resources visible |
| Profile | [Profile](screenshots/client-qa-004b/profile-1440.png) | Separate synthetic Web identity visible |
| Responsive | [1280](screenshots/client-qa-004b/dashboard-desktop-1280.png), [1024](screenshots/client-qa-004b/journey-compact-1024.png), [768](screenshots/client-qa-004b/journey-tablet-768.png), [390](screenshots/client-qa-004b/dashboard-mobile-390.png), [drawer](screenshots/client-qa-004b/mobile-drawer-390.png) | Persistent sidebar on desktop, compact rail on tablet, operable drawer on mobile |

## Backend request inventory and contract findings

Browser request metadata is in [login](screenshots/client-qa-004b/requests-login.json), [routes](screenshots/client-qa-004b/requests-routes.json), [session](screenshots/client-qa-004b/requests-session.json), [Assessment Intro error](screenshots/client-qa-004b/requests-assessment-error.json), and [final logout](screenshots/client-qa-004b/requests-logout.json). These files contain only method, path, status, and failure counts; no headers, bodies, credentials, or tokens.

| Request family | Observed result |
|---|---|
| `POST /auth/login` | 200 on corrected browser input. One earlier automation mis-entry returned 422; this was not a product validation result. |
| `GET /auth/me` | 200 after a deliberate authenticated refresh. |
| `GET /home` | 200, used for Dashboard. |
| `GET /education/modules` | 200, used for Knowledge and module material. |
| `GET /vr/reports/production-path` | 200, used for Progress. |
| `GET /vr/modules/{slug}/launch-readiness` | All 13 canonical slugs requested independently. Direct read-only API verification: Hygiene and Gowning 200; other 11 slugs 404. The UI safely shows unavailable rather than locked for missing records. |
| `GET /vr/webxr/sessions/current`, `GET /vr/status` | Both 200; no matching active WebXR session was present. |
| `GET /assessments/hygiene/pre` | 404; UI retries then displays “Assessment details are unavailable.” |
| `GET /assessments/hygiene/pretest` | 200; `total_questions=1`, `can_start=true`, `is_eligible=true` on disposable QA. |
| `GET /assessments/hygiene/posttest` | 200; `total_questions=1`, `can_start=false`, `is_eligible=false`. |
| `POST /auth/logout` | 200. A late in-flight readiness GET returned 401 during logout. |

**Assessment Intro defect:** `StudentAssessmentPage` routes with `pre` / `post` and passes that value unchanged to the shared intro provider. The backend accepts `pretest` / `posttest`. The corrected backend count is confirmed by API, but **not by the ordinary Web UI**. This needs a scoped Web presentation mapping; no shared provider was edited in this QA task. No attempt was started or submitted.

**Readiness data gap:** The disposable database has three seeded training modules, including `gmp_standard_room`, which is outside the 13-slug Student Web journey. Only two canonical slugs therefore resolve. Independent 404s did not become false explicit denials.

**Progress/content gaps:** The Progress report denominator is 12 while Journey has 13 slots; the UI faithfully displays the backend report. Synthetic QA resource/timeline titles contain a visible encoding artifact (`â€”`). These are owner-visible integration gaps, not evidence of learner completion.

## Start / Resume and session navigation

- The ordinary Simulation workspace read launch readiness and the current/global session endpoints. Hygiene had incomplete pre-test and no active WebXR context, so no Start or Resume action was offered. No VR session, handoff, completion, or replacement request was made.
- [Student Web Resume tests](../../test/web_student/student_web_resume_test.dart) passed: Start requires backend new-session grants; Resume accepts a matching active session even when new-start grants are false; expired/mismatched identities refresh or block; an active other session cannot be replaced; Desktop WebXR does not require Quest connectivity. These are offline contract tests. Live Resume, mismatch, expiry, and final secure WebXR handoff remain **NOT TESTED** without an existing authorized active session and HTTPS runtime.
- [Settled Journey after refresh](screenshots/client-qa-004b/journey-after-refresh-settled-1440.png) retained `#/journey` and restored authentication via `/auth/me` 200. [Knowledge direct link](screenshots/client-qa-004b/knowledge-deep-link-1440.png) remained authenticated. [Back navigation](screenshots/client-qa-004b/back-navigation-1440.png) returned to Dashboard.
- [Logout](screenshots/client-qa-004b/after-logout-1440.png) revoked the token and [protected Progress deep link](screenshots/client-qa-004b/protected-deep-link-after-logout-1440.png) displayed login. A [final clean logout](screenshots/client-qa-004b/final-logout-1440.png) again returned to login with POST 200. The login page briefly said “Session expired” during the first explicit logout after an in-flight readiness 401; copy should distinguish this case. True time-based token expiry was not exercised.

## CORS, token transport, tests, and security

Chrome observed successful 204 CORS preflights from origin `127.0.0.1:5273`, authenticated 200 GETs after login, **zero** recorded `Network.loadingFailed` events, and **zero** console error events. This supports working browser token transport without recording the token itself. The expected 404s, one automation-induced 422, and a late 401 during logout are documented above.

- Ordinary Student Web release build: **PASS**. An initial worktree build crashed because its package config pointed at the primary checkout. `flutter pub get --offline` regenerated worktree metadata; the subsequent build passed. Generated plugin and lockfile changes were restored, leaving accepted source unchanged.
- `flutter test --no-pub test/web_student`: **34/34 PASS**, including Resume and fixture exclusion tests.
- `flutter analyze --no-pub lib/main_web.dart lib/web_student test/web_student`: **PASS, no issues**.
- No backend source or shared Dart provider/model was modified. No synthetic presentation-only build was used. The QA account belongs to the disposable environment, separate from Agent B’s Android identity. The database was not reset or recreated.
- Data changes were limited to QA authentication token creation/revocation by login/logout. There were no assessment attempts, VR sessions, progress completions, or production writes.
- The isolated Chrome QA profile was removed after logout; the QA Chrome and local Web server processes started for this task were stopped.

## Remaining gates

1. Map Web route types `pre` / `post` to backend `pretest` / `posttest` within AGENT-C-owned presentation code, then re-run authenticated Assessment Intro to verify the displayed one-question count.
2. Reconcile the 13-position journey with the backend report denominator 12 and seed/contract coverage for the other 11 canonical slugs.
3. Re-test live Start and Resume only with genuinely authorized backend state and a trusted HTTPS WebXR runtime. Final handoff is **NOT TESTED** here.
4. Verify actual token expiry and session mismatch when a safe disposable active session exists; this QA task did not manufacture one.
5. Correct the synthetic content encoding and explicit-logout “Session expired” copy in their owning layers.

No main/master merge, deployment, or force push was performed.
