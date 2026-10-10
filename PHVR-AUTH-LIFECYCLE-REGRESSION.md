# Authentication lifecycle regressions

Tests use the real AuthNotifier and shared Dio interceptor with a controlled in-memory adapter, storage and Google cleanup fake. No backend accounts are used by the offline suite.

| Required case | Evidence / expected result |
|---|---|
| A: Logout 200 then old readiness 401 | Closed generation remains intentional logout; no expired error |
| B: A logout, B login, late A 401 | B remains authenticated; B token retained |
| C: genuine current 401 | Authentication and secure token cleared; expiry reported; also validates accepted-status 401 |
| D: out-of-order completion | Newer login wins; old 200 cancelled; delayed success after current 401 cannot restore data |
| E: protected navigation after logout | Android deep link redirects to login; Web protected content disappears |
| F: logout failure/recovery | Server 500 closes locally; new login succeeds; secure deletion failure surfaces and retry works; delayed cleanup cannot delete B |
| G: Start/Resume authority | Existing student_web_resume_test and readiness-authority tests passed unchanged |
| H: Intro pretest/posttest | Reviewed student_assessment_type_test and assessment intro tests passed |
| I: missing readiness | independent_readiness_test, launch_readiness_contract_test, shared_integrity_contract_test and production_journey_test passed; Unknown is preserved |
| J: account data isolation | Profile, assessment, bookmarks and Web session cache tests; old profile/result callbacks cannot repopulate B |

Additional cases cover startup restoration racing logout, anonymous 401, ordinary Splash boot, closed certificate download and stale certificate success without raw fallback. New lifecycle file contains 18 tests; certificate service adds two tests. Full offline suite: 168 passed.

Commands:

```powershell
flutter test --no-pub --exclude-tags=live_backend --reporter expanded
flutter analyze --no-pub
flutter build apk --debug --no-pub -t lib/main.dart
flutter build web --release --no-pub -t lib/main_web.dart
```

No production/live_backend test was run. The full offline command includes Android/shared and Student Web widget tests. Analyzer baseline comparison strips line/column offsets only and compares severity, path, message and rule as a multiset: 433 versus 433, zero added/removed, no errors.

Runtime evidence is narrower than deterministic coverage: an ordinary explicit logout 200 followed by anonymous `/home` 401 kept the normal login screen. Controlled old-session timing and A/B account switching were not claimed as live acceptance.
