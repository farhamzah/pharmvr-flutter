# Student Web QA — PHVR-WEB-001

## Toolchain

- `dart format lib/main_web.dart lib/web_student`: pass.
- `flutter analyze --no-pub lib/main_web.dart lib/web_student`: pass, no issues.
- `flutter test --no-pub -r expanded test/web_student/student_web_shell_test.dart`: pass, 2 widget tests for persistent desktop navigation and mobile drawer. Restricted-process runs stalled without output; the same command completed after process sandbox escalation.
- `flutter build web --no-pub -t lib/main_web.dart`: pass. Flutter warned that existing `flutter_secure_storage_web` code is incompatible with the optional Wasm target; JavaScript web build completed. The final source was rebuilt with `--no-wasm-dry-run` and passed.

Flutter's dependency resolution touched `pubspec.lock` and generated desktop plugin registrants. Those incidental changes were restored; the branch has no edits outside PM-allowed paths.

## Browser observations

The actual built `build/web` was served locally and opened in the in-app browser. Unauthenticated login layout was visually inspected at 1440×900, 1280×800, 1024×768, 768×900, and 390×844. The desktop split layout and tablet/mobile fallback displayed without visible overflow. A direct `/#/journey` navigation displayed the login guard, and browser refresh retained `/#/journey` in the URL.

No approved learner QA session was available during this run. Therefore authenticated Dashboard, Learn, Journey, Module, Simulation Launch, Assessment, Progress, Knowledge, Profile, loading/error, logout, expiry, and back-navigation browser evidence remains **unverified**. The only real browser screenshots observed were login at the stated widths and the protected deep-link login guard. No before/after screenshot files were added: the browser screenshot interface returned in-session images without a repository file export. These missing owner evidence items prevent a `WEB_OWNER_REVIEW` claim.

## Review checklist

| Check | Status |
| --- | --- |
| 1440 / 1280 / 1024 login | Observed |
| Tablet and mobile login fallback | Observed |
| Protected direct hash deep link + refresh | Observed unauthenticated; URL preserved |
| Authenticated routes and visual owner screenshots | Pending approved QA session |
| Session expiry, logout, back navigation | Code path inspected; browser check pending |
| Quest 3 secure handoff | Static integration checked; physical device/browser check pending |
| Backend content, assessment, progress correctness | Pending live learner record |
