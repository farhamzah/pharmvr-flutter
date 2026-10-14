# Offline reproduction and provenance

All source builds and tests used `3c945cd3451c2035be6b392df7d47091365f8693`. Branch `codex/phvr-next-001b-integration` was created in a fresh worktree after PM NEXT-001B authorized continuation. No product file was edited.

## Environment preparation

Flutter 3.41.4 / Dart 3.11.1 selected six SDK/test packages while resolving cached dependencies offline. `sdk-resolution.patch` and `runtime-dependencies.json` record the actual resolution. Only task-generated lock/registrant changes were restored to accepted source; all subsequent commands use `--no-pub`. No product dependency upgrade is committed. The exact F analyzer export used the same resolved package configuration.

## Commands actually run

- `flutter test --no-pub --exclude-tags=live_backend --concurrency=2 --reporter expanded`
- `flutter test --no-pub --exclude-tags=live_backend test/par_001b test/web_student --concurrency=2 --reporter expanded`
- `flutter analyze --no-pub`
- `dart analyze --format machine .` in the ignored exact F source export
- `flutter test --no-pub --exclude-tags=live_backend test/web_student/student_par001c_test.dart --plain-name "B-F reproduction" --reporter expanded`
- `flutter build apk --debug --no-pub -t lib/main.dart`
- `flutter build web --release --no-pub --no-web-resources-cdn --no-wasm-dry-run -t lib/main_web.dart --output build/next001b-ordinary`
- `flutter build apk --debug --no-pub -t test/par_001b/offline_app.dart`
- `flutter build web --release --no-pub --no-web-resources-cdn --no-wasm-dry-run -t test/web_student/premium_visual_fixture.dart --dart-define=PHVR_STUDENT_QA_PRESENTATION=true --output build/next001b-fixture`

Live opt-in and approval variables were cleared in the QA child environment. QA-008 test-level guards and global HTTP block remain unchanged. The approved wrapper's offline command is retained; no historical authenticated runner was invoked.

## Runtime isolation

Native: fresh task-owned API35 AVD `PHVR_NEXT_001B`, port5574, Pixel7 configuration, 2048MB/2cores/SwiftShader. Actual Android15 emulator; not physical Pixel7. Airplane mode enabled, Wi-Fi disabled. The explicit test entrypoint uses the ordinary PharmVrApp/router/screens with synthetic provider overrides, a GET-only in-memory adapter and HttpOverrides denying external HTTP. No credentials or learner database.

Web: dedicated headless Chrome profile and debugging port9234, task-only static origins5284 (fixture) and5285 (ordinary). Before page navigation, CDP Fetch blocks every origin/method except GET/HEAD static assets from the selected local origin; `/api/` is forbidden. Google sign-in startup script and Roboto fallback-font requests were blocked before dispatch. Every successful response was a local static asset. Each screenshot receipt records the actual fetched JS bundle SHA.

Native font scale200 uses Android system font setting2; Web font200 uses the existing fixture TextScaler.linear(2), not a browser-zoom claim. Original screenshots are unmodified framebuffer/Chrome PNG captures. This is offline rendering acceptance, not authenticated Laravel/VR acceptance.

## Recovery of QA tooling

The first native boot became offline during simultaneous heavy builds, with approximately1.1GB free memory. Only the owned emulator was stopped, then restarted after builds. No OS security change or unrelated process termination. A startup hierarchy dump and exact row-label locator initially failed; actual framebuffer inspection and the observed merged accessibility label `Hygiene\nSedang berlangsung` corrected capture timing/locator. These are retained in logs; no application source repair was made. Chrome's first capture command ran before its debugging port was ready; the bounded retry succeeded.

## No mutation

No BE001/BE006 authentication, account creation, API request, token issue, assessment start/submit, VR session operation or database action. The fixture's score100/duration18 and identities are synthetic and must never be presented as live QA results.

Archived helpers retain their original working-directory assumptions. Copy them to the new task `.qa-local/` before replay; do not reuse occupied ports or another task profile.
