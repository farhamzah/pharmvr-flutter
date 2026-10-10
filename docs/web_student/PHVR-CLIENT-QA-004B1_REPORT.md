# PHVR-CLIENT-QA-004B1 — Assessment type URL compatibility

**Status: WEB_ASSESSMENT_OWNER_REVIEW.** The ordinary authenticated Student Web now requests the backend's canonical `pretest` and `posttest` Intro URLs. Both Hygiene requests returned HTTP 200 and the rendered Intro showed **1 question**. Post-test remained ineligible. No assessment attempt or submission was made.

## Source and scope

| Item | Value |
|---|---|
| Agent / owner | AGENT-C / STUDENT-WEB |
| Repository | `farhamzah/pharmvr-flutter` |
| Isolated branch | `codex/phvr-client-qa-004b1` |
| Exact baseline | `12d0b55b7653817eb3742d86cf07c71d114c6faf` |
| Checkout | `E:\Flutter\pharmvrpro\.worktrees\phvr-client-qa-004b1` |
| Entrypoint | `lib/main_web.dart`, ordinary release build |
| Browser / origin | Isolated headless Google Chrome, `http://127.0.0.1:5273` |
| QA API | Disposable Laravel at `http://127.0.0.1:8000/api/v1` |
| Account | Existing synthetic `web` QA identity, obtained only through the local DPAPI helper |

Only `lib/web_student/**`, `test/web_student/**`, and `docs/web_student/**` were changed. Shared Dart providers/models/auth, Laravel, WebXR, and production data were untouched. Flutter-generated files from offline dependency resolution were restored before commit.

## Cause and correction

The Assessments list, Journey, and history use learner routes `#/assessments/hygiene/pre` and `.../post`. Before this correction, `StudentAssessmentPage` forwarded those short route segments to `assessmentIntroProvider`; the shared repository therefore requested `/assessments/hygiene/pre` or `/post`, which the Laravel QA API rejects. The [prior authenticated Intro error](screenshots/client-qa-004b/assessment-intro-error-1440.png) documents the original result.

The presentation-owned `StudentAssessmentType` adapter maps `pre → pretest` and `post → posttest` only at the Intro provider boundary, including Retry. The route segments, visible Pre-test/Post-test labels, browser history, and existing shared API contract remain as before. An unknown route type is rejected without requesting an Intro. The one-question label is singular.

The Start path uses the returned assessment **ID** at `POST /assessments/{id}/start`; question retrieval and submission use the attempt **ID** at `/assessment-attempts/{id}` and `/assessment-attempts/{id}/submit`. Those paths do not use the short assessment type and require no shared Dart change. This was checked in source; Start/submission were deliberately **NOT TESTED** against QA because they would create or complete an attempt.

## Actual authenticated Chrome evidence

All following images came from the ordinary `lib/main_web.dart` release build authenticated to disposable QA, not the synthetic presentation-only fixture.

| Check | Evidence | Result |
|---|---|---|
| Assessment list | [List](screenshots/client-qa-004b1/assessment-list-1440.png) | Hygiene links present; Gowning explicitly locked; missing scenes unavailable. |
| Pretest from list | [Intro](screenshots/client-qa-004b1/pretest-intro-from-list-1440.png) | `#/assessments/hygiene/pre`, 1 question, Start offered from backend eligibility. |
| Posttest from list | [Intro](screenshots/client-qa-004b1/posttest-intro-from-list-1440.png) | `#/assessments/hygiene/post`, 1 question, Start disabled with backend prerequisite message. |
| Refresh and back | [Posttest after refresh](screenshots/client-qa-004b1/posttest-intro-after-refresh-1440.png), [list after back](screenshots/client-qa-004b1/assessment-list-after-back-1440.png) | Auth and intended short URL retained on refresh; browser back returned to list. |
| Journey navigation | [Settled Journey](screenshots/client-qa-004b1/learning-journey-settled-1440.png), [Hygiene module](screenshots/client-qa-004b1/hygiene-module-from-journey-settled-1440.png), [Intro](screenshots/client-qa-004b1/pretest-intro-from-journey-settled-1440.png), [back to module](screenshots/client-qa-004b1/hygiene-module-after-journey-back-1440.png) | Journey → module → pretest Intro used the same short learner route and canonical backend request. |
| Responsive | [1280](screenshots/client-qa-004b1/assessment-list-1280-1280.png), [1024](screenshots/client-qa-004b1/assessment-list-1024-1024.png), [tablet 768](screenshots/client-qa-004b1/assessment-list-tablet-768.png), [pretest 390](screenshots/client-qa-004b1/pretest-intro-mobile-390.png), [gated posttest 390](screenshots/client-qa-004b1/posttest-intro-mobile-390.png) | Desktop sidebar, compact tablet rail, and mobile Intro remained usable. |
| Logout protection | [After logout](screenshots/client-qa-004b1/after-logout-1440.png), [protected Assessment link](screenshots/client-qa-004b1/protected-assessment-after-logout-1440.png) | Logout HTTP 200; direct posttest URL after logout displayed sign-in, not learner content. |

The Intro rendered title, description, count, attempt status, and eligibility message. It did not render any answer key. The widget test injects an `answer_key` sentinel and confirms that it stays absent from the UI. The UI uses backend `can_start` and `is_eligible` for the Start button; it did not infer a score, pass, or eligibility. Pretest and posttest Intro are readable independently, while posttest Start remains gated.

## Browser requests and contract boundaries

Redacted request inventories: [Assessment navigation](screenshots/client-qa-004b1/requests-assessment.json), [Journey](screenshots/client-qa-004b1/requests-journey.json), [login/refresh](screenshots/client-qa-004b1/requests-login.json), [logout](screenshots/client-qa-004b1/requests-session.json). Each log contains only method, path, status, and failure count; it excludes headers, bodies, credentials, cookies, and tokens.

| Request family | Observed |
|---|---|
| `GET /assessments/hygiene/pretest` | 200 from list and Journey; rendered 1 question. |
| `GET /assessments/hygiene/posttest` | 200 from list and after deliberate refresh; rendered 1 question; backend gated Start. |
| `GET /auth/me` | 200 on authenticated refresh. |
| `GET /vr/modules/{slug}/launch-readiness` | 13 independent scene paths in the Assessment run: Hygiene and Gowning 200, other 11 QA-unseeded paths 404. Missing records remained unavailable/unknown, not Locked. |
| CORS preflight | 204; no browser network failures or console errors in the captured Assessment run. |
| Assessment attempt/submit | **Zero POST requests** in the Assessment run; no answer, score, completion, or session was manufactured. |
| `POST /auth/logout` | 200; protected direct Assessment link displayed login afterward. |

Existing WEB-002 Start/Resume separation and session identity checks were not edited. The Student Web test suite covers matching active Resume with new-start grants false, expired or mismatched session rejection, no automatic replacement, and desktop use without Quest connectivity. No live active VR session or trusted HTTPS WebXR runtime was available in this task; live handoff remains **NOT TESTED**.

## Tests and security

- `flutter test --no-pub test/web_student`: **37/37 passed**, including new canonical URL, no-attempt, eligibility, answer-key display, and unknown-route tests.
- `flutter analyze --no-pub lib/main_web.dart lib/web_student test/web_student`: **no issues**.
- `flutter build web --release --no-pub --no-wasm-dry-run -t lib/main_web.dart --output build/web`: **passed**.
- Browser: authenticated ordinary release build, successful pre/post HTTP 200, one-question display, responsive captures, refresh/back, and logout protection. Request logs show no Assessment POST, network failure, or console error.
- `git diff --check`: clean. Production bundle contains none of `QA_ONLY_NO_NETWORK`, `qa_scenario`, or the presentation fixture identity. New text files and request logs contain neither the DPAPI-provided username nor password. The origin is readable through authenticated Git and returned 404 through unauthenticated GitHub API; push must target **origin**, not the unrelated `production` remote.

## Remaining owner/integration gaps

1. **Shared auth logout race:** In the first 004B1 logout run, `POST /auth/logout` returned 200, then a late in-flight readiness GET returned 401 and the sign-in page displayed “Session expired.” The second clean logout run did not show the copy. `lib/core/network/dio_provider.dart` calls `expireSession()` on any 401; `lib/features/auth/presentation/providers/auth_provider.dart` writes the expiry error even after explicit logout. The owning shared auth layer should distinguish a stale 401 from an active session's 401, such as by checking the request's session/token generation before expiring auth. No shared auth change was authorized here.
2. Synthetic backend assessment/module text contains a visible encoding artifact (`â€”`). Its source is backend QA content, outside AGENT-C's write scope.
3. Eleven canonical journey scene readiness endpoints are unseeded in disposable QA and return 404. The UI safely shows unavailable. Live session mismatch/expiry, Start/Resume handoff, and submission were outside this non-mutating authenticated check.

No main/master merge, deployment, force push, or QA database reset occurred. Backend mutations were limited to disposable QA login and logout token actions; no Assessment, progress, or VR record was created.
