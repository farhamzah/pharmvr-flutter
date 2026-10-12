# UI-004A integration proof

## Ancestry

```text
f52bddb2… accepted Student Web saved-result recovery
  ...
173e04ade7cbac0d1f92ba12cd9225b61183a281 Android UI-003B
c93ba4ffed0354093743e3ff873752a06eb0a2e7 original shared/UI-004 base
dcfb6e92dd53b4b231474a0918470e039d32a6b4 accepted QA-008
  └─ codex/phvr-ui-004a-safe-integration delivery commit
```

`git merge-base --is-ancestor f52bddb2b61bad8a8bd98c2d55f8ee0ea5c2db5d HEAD` returned 0. QA-008's parent was verified directly from the Git object. No branch merge or history rewrite was needed.

## Recovery before editing

Original checkout: `E:/Flutter/pharmvrpro/.worktrees/phvr-ui-004-student-web-premium`, HEAD `c93ba4ff…`, 11 tracked modifications plus 118 untracked files. All 129 files were inventoried with byte length and SHA-256 before editing. Recovery directory:

`E:/Flutter/pharmvrpro/.artifacts/PHVR-UI-004A/recovery/`

It contains `manifest.json`, `original-status.txt`, `ui004-tracked.patch` and `ui004-untracked.zip`. The archive includes every untracked original file, including historical runners and the original review ZIP. No reset, clean, stash, force checkout, deletion or overwrite was used on that worktree.

The QA-008 changed-path inventory and all UI-004 changed/untracked paths had **zero overlap**. `git apply --check` succeeded in the new clean QA-008 worktree. The reviewed tracked patch and selected untracked presentation/tests/docs/evidence were applied there. Nine historical scripts/archives were left only in the original/recovery archive; in particular the credential-capable UI-004 browser runners were not integrated or executed. `integration-inventory.json` records all selected and excluded paths.

## Guard retained in full

The following remain content-identical to QA-008:

- `test/auth_profile_e2e_test.dart`
- `test/assessment_e2e_test.dart`
- `test/home_edukasi_news_e2e_test.dart`
- `test/support/live_backend_guard.dart`
- `test/flutter_test_config.dart`
- `test/safety/live_backend_guard_test.dart`
- `dart_test.yaml`
- `scripts/Test-Offline.ps1`

The live entrypoints authorize before credentials/client/setup. Without explicit per-invocation disposable approval they register a skip and return. The global test HTTP override rejects ordinary real transports. No live approval was supplied. Direct test runs verify that the complete guard works without relying on tag exclusions.

## Changed source inventory

Recovered presentation:

- `lib/web_student/student_web_theme.dart`
- `lib/web_student/student_web_components.dart` (new)
- `lib/web_student/student_web_premium.dart` (new)
- `lib/web_student/student_web_shell.dart`
- `lib/web_student/student_web_pages.dart`
- `lib/web_student/student_web_workspaces.dart`
- `lib/web_student/student_web_status.dart`
- `lib/web_student/student_saved_result_page.dart`

UI-004A adds focused shell semantics, drawer keyboard/focus behavior and 320 px spacing. Test changes stay under `test/web_student/`: existing label assertions, premium layout regression, test-only visual fixture, and the new nested-route navigation accessibility test. Documentation and evidence stay under `docs/web_student/`.

`final-source-manifest.json` provides exact hashes. `source-delta.patch` covers tracked source/test edits; the portable ZIP also includes changed source/test files, including new files. `guard-and-protected-source.json` verifies protected code and original asset hashes.

Flutter tooling regenerated platform registrants and `pubspec.lock` during dependency resolution. Only these task-generated changes in the new checkout were restored from its exact HEAD after gates; none are included in the delivery. Original UI-004 files were independently rehashed and their Git status compared unchanged.
