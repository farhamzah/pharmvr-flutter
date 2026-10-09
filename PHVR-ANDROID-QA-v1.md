# PHVR-ANDROID-001 QA v1

## Automated evidence

| Check | Result |
| --- | --- |
| `flutter analyze` | Ran. Exit 1 because repository lint diagnostics are fatal under default settings; no compiler error was reported. |
| `flutter analyze --no-pub --no-fatal-infos --no-fatal-warnings` | Exit 0; no compiler errors or learner-file diagnostics. Repository still reports 437 existing lint diagnostics. |
| `flutter test --no-pub` | Ran. Existing `live_backend` E2E cases failed because the localhost API refused connections. The remainder passed. |
| `flutter test --no-pub --exclude-tags live_backend` | 68 tests passed. |
| Learner widget tests | Home, Learn, material lock, VR, Progress, Profile, error copy and 320 dp viewport pass. |
| Journey integrity tests | 13 scene order, missing authorization locked, pretest/posttest separation and backend scene slug passed to VR gate pass. |
| `git diff --check` | Passed; line-ending notices only. |

Existing login widget tests, assessment readiness/navigation tests, production report model/service tests and validators run in the local suite. No official scoring or answer-key behavior was changed.

## Review still open

- Physical small and large Android, headset pairing, launch/resume and post-session return were not exercised on devices. No physical Android PASS is claimed.
- Live API integration is blocked until the test backend is available.
- Before/after screenshots are not available. The source-level screen inventory is in `PHVR-ANDROID-UX-AUDIT-v1.md`.
- Existing assessment question flow, deep-link utility routes, legacy error dialogs and the current Profile layout need a visual owner pass.
- Backend responses and content validation must be checked with real learner accounts before release.
