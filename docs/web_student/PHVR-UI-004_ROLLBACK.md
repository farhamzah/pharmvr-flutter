# PHVR-UI-004 — Rollback and reproduction

No accepted branch/worktree, remote branch, production service or deployment was changed. Candidate source is isolated and uncommitted. To decline the visual proposal, keep using accepted `c93ba4ffed0354093743e3ff873752a06eb0a2e7`; do not merge this candidate. Preserve the ZIP and evidence before any separately authorized worktree cleanup.

The package contains `source-delta.patch` for tracked scoped changes plus `new-source/` for new scoped Dart/test files. Apply only in a fresh checkout of the exact base after review. It does not contain build outputs, credentials, browser profiles, databases or dependency/configuration changes.

## Safe regression commands

```powershell
flutter pub get --offline
flutter test --no-pub test/web_student --reporter expanded
flutter test --no-pub --exclude-tags=live_backend --reporter expanded
flutter analyze --no-pub
flutter build web --release --no-pub --no-web-resources-cdn -t lib/main_web.dart
flutter build apk --debug --no-pub
```

**Do not run the default unfiltered full suite against a disposable backend.** Its live E2E tests can register accounts and mutate auth/profile records. The current task's incident is not repaired by restoring Flutter source. PM/Agent D must separately disposition those records; do not reset BE-001 or BE-006.

The ordinary local Web build targets BE-001:8000 through unchanged shared configuration. Fixture builds use the explicit test entrypoint and must never be deployed. Local screenshot runners are QA utilities, not product features. Their credentials remain memory-only; API writes beyond login/logout are rejected.
