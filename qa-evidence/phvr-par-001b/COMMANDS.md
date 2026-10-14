# Commands and interpretation

Working directory: `.worktrees/phvr-par-001b-android`; Flutter 3.41.4 / Dart 3.11.1.

1. `git cat-file -t 39b19aa1cd4e5f3e2aaaeb8e4edda6f7fac6bcbb`, `rev-parse`, `merge-base --is-ancestor`, `status`, `remote -v`, `ls-remote`: exact source/isolation checks. Private origin verified with authenticated GitHub repository metadata, credentials retained only in memory.
2. `flutter pub get --offline`: existing cached dependencies; six SDK-driven lock changes were not retained. No new dependency.
3. Test discovery/configuration inspected before execution. No PHVR live opt-in or QA credentials supplied.
4. `flutter test --no-pub --exclude-tags=live_backend --concurrency=1 --reporter expanded`: complete guarded offline suite; test-level HttpOverrides protection remains enabled.
5. Same exclusion plus `test/par_001b/android_presentation_test.dart`: scoped regressions. Valid baseline reproduction temporarily read exact parent bytes into ONLY the four task-owned files, then restored candidate bytes in `finally`. No accepted checkout changed.
6. `flutter analyze --no-pub`: compared diagnostic severity/message/path/code, ignoring shifted line numbers. Exit 1 reflects accepted warnings/info; zero new diagnostics is the gate.
7. `flutter build apk --debug --no-pub -t lib/main.dart`: ordinary Android build only; not authenticated runtime acceptance.
8. `flutter build web --release --no-pub -t lib/main_web.dart`: ordinary Student Web release build; wasm dry-run compatibility notices are not a wasm acceptance claim.
9. `flutter build apk --debug --no-pub -t test/par_001b/offline_app.dart`: clearly separated offline native evidence APK. HttpOverrides rejects IO and Dio uses memory-only synthetic reads; POST is rejected.
10. Fresh AVD `PHVR_PAR_001B`, port5572, API35, `-no-window -no-snapshot -no-audio -no-boot-anim -gpu swiftshader -memory 2048 -cores 2`. `adb -s emulator-5572` only. Airplane mode on, Wi-Fi off, `wm density 160`, `wm size` 390x844 / 700x1000 / 768x1024, `settings put system font_scale` 1 / 2. No user device/OS security settings changed.
11. Native framebuffers obtained using `adb exec-out screencap -p` into original PNG bytes. `uiautomator dump` checks expected visible text before each accepted capture. No screenshot pixels altered; derived montages, if present, are separately labelled.
12. Original logo bytes compared against `git show <parent>:<asset>`. `git diff --check`, allowed-path check and secret preflight before isolated checkpoint/private backup.

No backend command, authenticated QA request, DPAPI helper, database query or learning-data mutation was run.

Published text logs normalize trailing whitespace only. Original PNG bytes are unchanged. Portable patch context-space lines retain Git patch syntax and pass reverse-application validation.
