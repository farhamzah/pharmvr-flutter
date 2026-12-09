# PHVR-ANDROID-001A — Android owner review

**Status: ANDROID_OWNER_REVIEW** for the scoped Flutter UX fixes and rendered emulator evidence. Live backend integration remains unverified.

## Scope and baseline

- Agent: AGENT-B / ANDROID. Repository: `E:/Flutter/pharmvrpro` (Flutter Android). Isolated checkout: `E:/Flutter/pharmvrpro/.worktrees/phvr-android-001a-qa`.
- Branch: `codex/phvr-android-001a-qa`, created from exact accepted SHA `060313c6bf10cf6fe212dbcf06d90668da311565`. No Student Web, WebXR, or backend paths were edited.
- The five-destination learner shell, routing, providers, storage, repositories, assessment scoring, and backend readiness gate from ANDROID-001 remain intact.

## Rendered before/after evidence

All PNGs are **actual `adb shell screencap` captures from the Android 15 API 35 emulator**, using Flutter's Android build. Phone: 1080×2400 pixels at 420 dpi (about 393×873 dp). Large viewport: 1600×2560 pixels at 320 dpi (800×1280 dp). The authenticated learner screens use a QA-only gallery that renders production widgets with synthetic provider data (`QA Learner`, `qa@example.invalid`); the gallery blocks backend requests. Login uses the normal app entry point with the visible cached email cleared. These screenshots verify rendering and layout, not live backend behavior.

| Surface | Phone before | Phone after | Large before | Large after |
| --- | --- | --- | --- | --- |
| Login | [PNG](qa/android-001a/before/login-small.png) | [PNG](qa/android-001a/after/login-small.png) | [PNG](qa/android-001a/before/login-large.png) | [PNG](qa/android-001a/after/login-large.png) |
| Home | [PNG](qa/android-001a/before/home-small.png) | [PNG](qa/android-001a/after/home-small.png) | [PNG](qa/android-001a/before/home-large.png) | [PNG](qa/android-001a/after/home-large.png) |
| Learn | [PNG](qa/android-001a/before/learn-small.png) | [PNG](qa/android-001a/after/learn-small.png) | [PNG](qa/android-001a/before/learn-large.png) | [PNG](qa/android-001a/after/learn-large.png) |
| 13-scene journey (scrolled) | [PNG](qa/android-001a/before/journey-small.png) | [PNG](qa/android-001a/after/journey-small.png) | [PNG](qa/android-001a/before/journey-large.png) | [PNG](qa/android-001a/after/journey-large.png) |
| Assessment intro | [PNG](qa/android-001a/before/assessment-small.png) | [PNG](qa/android-001a/after/assessment-small.png) | [PNG](qa/android-001a/before/assessment-large.png) | [PNG](qa/android-001a/after/assessment-large.png) |
| Assessment question | [PNG](qa/android-001a/before/questions-small.png) | [PNG](qa/android-001a/after/questions-small.png) | [PNG](qa/android-001a/before/questions-large.png) | [PNG](qa/android-001a/after/questions-large.png) |
| VR | [PNG](qa/android-001a/before/vr-small.png) | [PNG](qa/android-001a/after/vr-small.png) | [PNG](qa/android-001a/before/vr-large.png) | [PNG](qa/android-001a/after/vr-large.png) |
| VR readiness | [PNG](qa/android-001a/before/vr-readiness-small.png) | [PNG](qa/android-001a/after/vr-readiness-small.png) | [PNG](qa/android-001a/before/vr-readiness-large.png) | [PNG](qa/android-001a/after/vr-readiness-large.png) |
| Progress | [PNG](qa/android-001a/before/progress-small.png) | [PNG](qa/android-001a/after/progress-small.png) | [PNG](qa/android-001a/before/progress-large.png) | [PNG](qa/android-001a/after/progress-large.png) |
| Profile | [PNG](qa/android-001a/before/profile-small.png) | [PNG](qa/android-001a/after/profile-small.png) | [PNG](qa/android-001a/before/profile-large.png) | [PNG](qa/android-001a/after/profile-large.png) |
| Offline error | [PNG](qa/android-001a/before/offline-error-small.png) | [PNG](qa/android-001a/after/offline-error-small.png) | [PNG](qa/android-001a/before/offline-error-large.png) | [PNG](qa/android-001a/after/offline-error-large.png) |
| Session expired | [PNG](qa/android-001a/before/session-error-small.png) | [PNG](qa/android-001a/after/session-error-small.png) | [PNG](qa/android-001a/before/session-error-large.png) | [PNG](qa/android-001a/after/session-error-large.png) |
| VR unavailable | [PNG](qa/android-001a/before/vr-error-small.png) | [PNG](qa/android-001a/after/vr-error-small.png) | [PNG](qa/android-001a/before/vr-error-large.png) | [PNG](qa/android-001a/after/vr-error-large.png) |

Login was not changed; the large-viewport before/after links intentionally use the same capture. Other unchanged surfaces were recaptured separately to show the final build. The QA gallery's debug banner and sample records are capture fixtures, not learner production content.

## Scoped fixes and visual findings

1. The assessment intro rendered **two simultaneous Start pre-test buttons**. It now has one persistent bottom action; a widget regression test checks a single post-test start action. Raw attempt status `NOT_STARTED` now reads `Not Started` (with explicit labels for other known statuses).
2. Learn now calls a backend `vr_status=completed` **VR completion verified**, and separately names **Post-test passed** only when `post_test_passed=true`. The journey no longer displays that pass as a generic scene or module “Completed.” Home identifies the dashboard's completed-module count as **Module completion**. Progress retains the backend report's recorded-scene completion and explicitly states **Mastery not yet established**.
3. Assessment-result fallback copy no longer claims exceptional mastery or implies a pre-test alone grants VR access. It directs learners to the separate readiness check and module record. No score or readiness authorization logic changed.
4. Visual follow-ups for owner decision: Login, assessment, VR launch, and Profile still use older cyan/purple/dark treatments while the learner cards use the provisional light teal layer. At 800 dp width, several cards and the login form span almost the full width. Some older assessment/VR labels remain Indonesian while the learner shell is English. These are visible in the linked captures and were left out of this scoped bugfix branch.

## Tests and integration

- Baseline `flutter test --no-pub --exclude-tags live_backend`: **75 passed** after `flutter pub get` initialized this fresh worktree. Final run: **76 passed**, including the new assessment CTA/status test. `dart analyze` on the QA gallery and new test: **0 issues**.
- `flutter analyze --no-pub --no-fatal-infos --no-fatal-warnings --machine`: **435 baseline, 435 final, 0 new diagnostics**. The command exits successfully with nonfatal lint flags; no unrelated warnings were mass-edited.
- Emulator rendering succeeded at both viewports. No physical Android device was tested.
- Live backend integration: **not run / no PASS claimed**. Tagged tests hardcode `127.0.0.1:8000`; no local listener was present. This checkout has no `backend/vendor/autoload.php`, `.env.testing`, or SQLite test database. The tests register users, change profile/password, start attempts, and submit answers, so running them against an unverified listener could change real data. The accepted checkpoint's 11 live failures were connection failures; this branch neither asserts those API contracts pass nor changes backend scoring. A disposable seeded backend is required for a later integration run.

## Design tokens and integrity

No ARCH-002 token approval was found in the workspace coordination files; tokens remain provisional in `lib/core/theme/learner_theme.dart`: canvas `#F5F8F8`, ink `#17323B`, teal `#087E83`, blue `#315F85`, green `#2E755C`, line `#DCE7E6`, radius `20`, page padding `20`. The older screens have not been reconciled to that layer on this branch.

The QA fixture uses synthetic records and refuses all Dio requests. Learner readiness still comes from the backend `scene_unlocked`, `next_action`, and assessment fields. The UI does not derive launch access from `passingScore`. The tagged E2E test's “first option for every question” is test-only behavior and was not carried into the learner UI.

## Security preflight for private backup

`origin` resolves to `https://farhamzah@github.com/farhamzah/pharmvr-flutter.git`. Authenticated `git ls-remote origin HEAD` succeeded; the same repository's anonymous GitHub API lookup returned HTTP 404. The intended QA branch did not exist on origin before push. Staged paths contain only Flutter source/tests, this report, the QA fixture, and 52 PNGs; no backend, admin, Student Web, or WebXR files. `git diff --cached --check` passed, a staged text scan found no credential/key patterns, and all 52 PNGs decoded at the expected phone/tablet dimensions. The visible login email was cleared before capture; learner identities in fixture captures are synthetic.

## Files changed, risk, rollback

Application changes: `lib/features/learner/application/production_journey_provider.dart`, `lib/features/learner/presentation/learner_screens.dart`, `lib/features/assessment/presentation/screens/assessment_intro_screen.dart`, `lib/features/assessment/presentation/screens/assessment_result_screen.dart`. QA changes: `test/features/learner/production_journey_test.dart`, `test/features/assessment/assessment_intro_visual_test.dart`, `qa/android_001a_main.dart`, and the PNG captures under `qa/android-001a/`.

Risk: live integration and physical-device behavior remain unverified; provisional visual tokens differ from older screens. Rollback: revert this task branch's commit in an isolated checkout. No main push, merge, history rewrite, or deploy is part of this task.
