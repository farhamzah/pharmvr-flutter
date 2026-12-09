# PHVR-CLIENT-QA-004A — Authenticated Android Learner QA

**Status: CONTRACT_BLOCKED** for the pretest result flow. The disposable Android emulator is visible and the ordinary app ran authenticated against the isolated Laravel QA API. The backend stored the synthetic pretest attempt, but its result response contains a negative duration that the accepted Flutter result model correctly rejects. No backend or shared-model correction was made in this task.

## Scope and environment

- Agent: AGENT-B / ANDROID. Repository: `farhamzah/pharmvr-flutter`, isolated checkout `E:/Flutter/pharmvrpro/.worktrees/phvr-client-qa-004a`, branch `codex/phvr-client-qa-004a` from accepted source `853b5d73b4c84e2fa2e023f003a59092bd2ebf6a`.
- Ordinary app: `lib/main.dart`, debug APK built from the accepted source and again after the scoped login validator fix. Device: disposable `PHVR_CLIENT_QA_004A`, Android API 35, `sdk_gphone64_x86_64`, ADB `emulator-5556`.
- Backend: `PHVR-QA-BE-001`, local `127.0.0.1:8000` / emulator `10.0.2.2:8000`; BE-002 source checkpoint `ad3c1debb30380f958e50a61a63c25d5b76d1330`. Health endpoint returned 200 with `X-PhVR-QA-Environment: PHVR-QA-BE-001`. SQLite database is disposable. Only the synthetic `android` QA identity was used. Credentials came from the local DPAPI helper and were never printed or saved.
- The QA fixture has three seeded learning modules, not thirteen complete scenes. No production data, default historical seeder, WebXR evidence, backend code, or shared Flutter model was changed.

## Runtime evidence

| Check | Result | Evidence |
| --- | --- | --- |
| Visible Windows emulator | PASS. The disposable emulator was restarted without `-no-window`, Android boot completed, ADB was online, and its Windows window was moved to foreground within the monitor. The unrelated old `emulator-5554` remains offline and untouched. | [Windows window](qa-evidence/windows-visible-emulator.png) |
| Accepted source login | BLOCKED. Email validator rejected the synthetic `.invalid` address before any request. | [Baseline validation](qa-evidence/baseline-validation.png) |
| Scoped login fix | PASS. Validator accepts valid long TLDs, including reserved `.invalid`, and app authenticated with a real request. | [Candidate login](qa-evidence/candidate-login.png), [Home](qa-evidence/auth-home-initial.png) |
| Home and Learn | PASS for the three QA modules. Initial Hygiene available; after pretest, Hygiene in progress. Gowning explicitly locked; missing Airlock readiness unknown. No fabricated readiness. | [Learn](qa-evidence/auth-learn-after-pretest.png), [journey end](qa-evidence/auth-journey-bottom.png) |
| Assessment intro | PASS. Hygiene pretest showed **1 question**, matching BE-002, and an unstarted attempt. | [Intro](qa-evidence/auth-assessment-visible.png) |
| Pretest start and submit | PARTIAL. One synthetic question was answered and submitted through Android. Backend persisted a completed attempt and one answer. Result parsing threw an unhandled `ContractDataException`, leaving the question page onscreen. | [Question](qa-evidence/auth-question.png), [stuck screen](qa-evidence/auth-pretest-result.png) |
| VR readiness | PASS for read-only state. After pretest, backend requirements show scene open and pretest complete, while device remains offline, VR completion absent, and posttest pass absent. No VR session was started or forged. | [Readiness](qa-evidence/auth-vr-after-pretest.png) |
| Progress | PARTIAL. Completion and mastery remain separate; no VR activity is manufactured. UI says 0 of 12 recorded scenes although the canonical journey has 13, and it says no score reported although this completed pretest has a backend score. These are reporting gaps requiring contract review. | [Progress](qa-evidence/auth-progress-after-pretest.png) |
| Profile and logout | PASS. Profile loaded for the synthetic identity, logout revoked the app token, and the sign-in screen returned. | [Profile](qa-evidence/auth-profile-after-pretest.png), [logged out](qa-evidence/logged-out-login.png) |
| Expired session | NOT RUNTIME TESTED. Offline widget coverage passed; no production-style expiry or token tampering was performed. |

## API contract finding

After the submit flow, a temporary synthetic QA token was used only in memory to inspect `GET /api/v1/assessment-attempts/{id}/result`, then revoked with `/auth/logout`. Response: HTTP 200, `status=completed`, score present, `integrity.state=captured_complete`, `summary.availability=verified_snapshot`, all summary count fields present, **`summary.time_taken_seconds=-18`**. No credentials, token, answer payload, or raw response body were saved.

Flutter `AssessmentResult.fromJson` calls `requiredCount(summary, 'time_taken_seconds')`; `requiredCount` rejects negative numbers. Laravel `AttemptResource::timeTakenSeconds()` calls `completed_at->diffInSeconds(started_at)`. In the installed Carbon version, this returns a negative signed duration when completion follows start. The result screen cannot render. This is a backend response contract defect requiring its owner; the task explicitly prohibited backend and shared-model edits.

## Data-change inventory

Read-only SQLite counts for the synthetic Android identity:

| Record | Before | After logout |
| --- | ---: | ---: |
| Assessment attempts | 0 | 1 completed |
| Submitted answers | 0 | 1 |
| Training progress rows | 0 | 1 |
| Active personal access tokens | 0 | 0 |
| VR sessions / verified sessions | 0 / 0 | 0 / 0 |
| WebXR handoff tokens | 0 | 0 |

The test did not reset or edit QA data directly. [Before counts](qa-evidence/data-before.json) and [after counts](qa-evidence/data-after.json) contain counts only.

## Regression and build

- `flutter test --no-pub --exclude-tags=live_backend --reporter=compact`: **145 passed**, 0 failed. Live-backend tests were intentionally excluded because they are not scoped to the disposable authenticated fixture.
- `flutter analyze --no-pub`: **0 errors, 25 warnings, 408 infos = 433 diagnostics**, equal to the accepted integration baseline. No unrelated warning cleanup.
- `flutter build apk --debug --no-pub -t lib/main.dart`: PASS for both baseline and scoped candidate. The candidate APK was installed and launched on the API 35 emulator.
- `flutter build web --release --no-pub -t lib/main_web.dart`: PASS. The ordinary Student Web entrypoint was built; no Student Web presentation file was edited. Web build emitted existing Wasm compatibility notices for dependencies, without build failure.

## Files changed, risk, and rollback

- Source: `lib/core/utils/validators.dart` accepts 2–63 character email TLDs; `test/validators_test.dart` covers `.invalid` and `.technology`. This scoped fix was needed to authenticate the approved synthetic QA account. No routing, scoring, readiness, session, backend, or shared model code was altered.
- Report and selected PNG evidence are stored in this branch. The disposable `.qa-avd/` device data and scratch XML/log files are local and must not be staged.
- Security preflight: authenticated GitHub API confirmed `farhamzah/pharmvr-flutter` is private; the explicit outgoing text file list yielded zero high-confidence credential/key hits; screenshots were reviewed for synthetic-only data; `git diff --check` found no whitespace errors. The DPAPI helper, raw API response, token, password, and emulator data are excluded from the commit.
- Risk: assessment submission is persisted but the result UI remains blocked until the Laravel duration contract is corrected. The backend's 12 recorded scene total versus 13-scene journey and missing score in Progress need owner review. Authenticated QA covered only the three seeded modules and no actual WebXR session.
- Rollback: revert the isolated validator/test commit on a separately authorized branch, and discard the disposable emulator data only when no longer needed. No main/master merge, deployment, or backend rollback occurred.
