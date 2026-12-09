# PHVR-UI-003 regression and security preflight

Task: PHVR-UI-003 | AGENT-B / ANDROID + SHARED FLUTTER | 2026-10-11

Repository: `farhamzah/pharmvr-flutter` (authenticated origin verified PRIVATE).

Isolated branch: `codex/phvr-ui-003-android-pilot`.

Worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-ui-003-android-pilot`.

Base: `f52bddb2b61bad8a8bd98c2d55f8ee0ea5c2db5d`.

Previous Android acceptance / merge-base: `b6e60a82c9d9044ae0dd13e04840a26764a72721`.

Source checkpoint: `e03a211ed81ce1f7adb89176c8ee0733459e9098`.

## Required gates

| Gate | Command / evidence | Result |
|---|---|---|
| Full offline suite | `flutter test --no-pub --exclude-tags live_backend --concurrency=2 --reporter expanded` | 241 PASS |
| Focused native pilot | `test/features/learner/learner_screens_test.dart` | 21 PASS (11 preserved + 10 new) |
| Android build | `flutter build apk --debug --no-pub -t lib/main.dart` | PASS |
| Student Web ordinary build | `flutter build web --release --no-pub -t lib/main_web.dart` | PASS; no Wasm acceptance claim |
| Analyzer | `flutter analyze --no-pub` | 433 diagnostics, zero added; existing warning/info exit status is not a new failure |
| Contrast | Theme-token luminance ratios | All 8 measured pairs ≥4.5:1 |
| Real runtime | Ordinary app, API 35, approved synthetic account | See screenshot report |

Tooling: Flutter 3.41.4 / Dart 3.11.1; Android emulator 36.4.10.0, API 35 Google Play x86_64, software renderer. SDK-required local dependency resolution used the available cached SDK packages. No dependency upgrade or generated platform-file change is included in this branch; accepted lockfile is preserved.

## New / adapted tests

- All 13 canonical rooms remain searchable and Unknown without a fabricated grant.
- Home uses a non-Hygiene authorized scene and preserves Resume wording.
- Empty Home does not claim every posttest passed.
- Native scene inspection retains completed-pretest entry and 48 dp controls; no VR verification/posttest pass is fabricated.
- Retry refreshes both dashboard and scene readiness after an offline failure; a deterministic test asserts both reads recur.
- Error presentation is safe and retryable; test disables automatic Riverpod retry for a deterministic terminal state.
- Indonesian Home and Journey at 390 and 900 dp with 200% text, scrolling across the content, no layout exceptions.
- Existing progress and locked-material assertions are preserved. Scroll targeting is explicit because the new search field introduces its own scrollable; Home completion summary is asserted after scrolling to its new position.

## Preserved integrity coverage in full suite

Authentication generation/lifecycle (logout/late401/account switch/protected routes); saved-result nullable discovery, identity validation, independent reauthorization, stale/foreign/409/expired/timeout states and cold recovery; independent readiness, canonical/alias conflict handling, unknown/missing values, historical pass vs latest fail; backend-authorized Start/Resume; Android and Student Web assessment intro and result presentation.

No live_backend-tagged test was run. Actual emulator API requests are restricted to approved disposable QA and existing results. No production/live-account acceptance is claimed.

## Security preflight

- Authenticated GitHub API confirms `farhamzah/pharmvr-flutter` is PRIVATE; baseline branch points at the exact approved SHA.
- Explicit staging allowlist contains only scoped presentation/theme/fonts/tests, four reports, and reviewed QA evidence.
- No Laravel, WebXR, Student Web presentation, assessment contract, authentication contract, deployment or secret-config edit.
- No new external endpoint, analytics, dependency, auth bypass or debug-only production fixture.
- Approved logo/font hashes match the ZIP exactly; OFL files retained.
- Synthetic credentials obtained in memory through DPAPI; passwords/tokens never printed or committed. Android password input was masked and credentials are absent from the evidence.
- Runtime logs retain only request method/path/status; no authorization headers or bodies.
- Learning records compared by read-only fingerprints. The current token is removed by ordinary logout. The abandoned token from the interrupted emulator session is removed by exact ID/creation timestamp/Android-account ownership using the existing guarded disposable bootstrap; no other token or learning record is touched.
- `git diff --check` and scoped secret/binary/path review precede commit. Build output, `.qa-avd`, `.design-reference` and local SDK artifacts are excluded.

## Evidence

`qa-evidence/phvr-ui-003/`: offline test log, analyzer log/comparison, Android/Web build logs, sanitized runtime requests, original asset hashes, contrast ratios, private-origin verification, APK/runtime metadata, screenshots, data-before/data-after and preservation comparison. Consult the manifest for individual hashes and dimensions.

## Rollback and acceptance boundary

The base and accepted worktrees were preserved. Roll back by choosing the accepted base in a separate worktree / reinstalling its local APK after sign-out. No learning-data rollback or history rewrite is required. Owner visual approval is the next gate; no merge or deployment is part of this work.
