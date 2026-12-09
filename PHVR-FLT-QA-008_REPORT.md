# PHVR-FLT-QA-008 — live-test prevention

AGENT-B / SHARED FLUTTER · 12 October 2026 · **FLUTTER_TEST_GUARD_READY_FOR_PM**

## Source and authority

- Repository: `farhamzah/pharmvr-flutter`; authenticated GitHub metadata confirms PRIVATE origin.
- Exact base and remote source branch: `c93ba4ffed0354093743e3ff873752a06eb0a2e7`, `codex/phvr-ui-003b-polish`.
- Candidate: `codex/phvr-flt-qa-008-test-safety`, fresh worktree `E:/Flutter/pharmvrpro/.worktrees/phvr-flt-qa-008-test-safety`.
- Read BE-007 prevention handoff, containment report/security retest, and the original UI-004 incident report before implementation. The incident remains recorded as an incident.
- **Authenticated BE-001 testing remains ON HOLD.** This task does not release that hold or authorize BE-006. No live QA API, DPAPI helper, account, database, Laravel source, or backend process was accessed by this task.

## Correction

Each of the three live suite entrypoints now awaits a shared authorization guard before reading credentials, constructing Dio, creating fixtures, or registering live setup/tests. Default execution produces an explicit skipped-suite result. Invalid opt-in/approval fails the suite load with a sanitized error.

Opt-in requires a per-invocation Dart define (inherited shell flags cannot enable live tests), separate expiring PM/data approval; canonical filesystem identity; a dedicated disposable environment/database; and an exact unauthenticated runtime identity check. Shared BE-001/BE-006 identities/paths, port 8000, hostname/emulator aliases and non-loopback endpoints are rejected before probing. Approved test transport is pinned to its API, disables redirects/proxies and expires with approval. No approved environment or real approval was created during this task.

`test/flutter_test_config.dart` additionally blocks ordinary Dart HTTP clients before registration and before each test. The live guard supplies its own restricted transport only after local approval checks. `scripts/Test-Offline.ps1` provides the recommended command and rejects inherited live flags; safety does not depend on that wrapper or tag exclusion.

Hardcoded legacy live credentials and raw test response/error printing were removed from the three live files. Future live credentials come only from that separately approved disposable environment, after identity verification. All 20 existing live case bodies and all 34 `expect` assertions are retained. Their live behavior was **not** accepted or executed here.

## Files changed

- Existing tests: `test/auth_profile_e2e_test.dart`, `test/assessment_e2e_test.dart`, `test/home_edukasi_news_e2e_test.dart`.
- New enforcement/regressions: `test/support/live_backend_guard.dart`, `test/flutter_test_config.dart`, `test/safety/live_backend_guard_test.dart`.
- Discovery documentation/convenience: `dart_test.yaml`, `scripts/Test-Offline.ps1`.
- Four requested reports and metadata evidence under `qa-evidence/phvr-flt-qa-008/`.
- No `lib/`, Student Web presentation/test files, platform source, package manifest/lock, Laravel or WebXR changes. SDK-generated lock/plugin churn was restored in this new worktree only.

## Verification

| Gate | Result |
|---|---|
| Direct `flutter test` (no exclusions) | PASS: 289 tests, 6 explicit skips |
| Direct `flutter test --no-pub` (no exclusions) | PASS: 289 tests, 6 explicit skips |
| `scripts/Test-Offline.ps1` | PASS: 289 tests, 3 guard-verification skips |
| Existing offline coverage | All 244 tests retained and passing, Android/shared and Student Web included |
| New guard coverage | 45 passing deterministic regressions; no backend fixture or HTTP requests |
| Analyzer comparison | 433 → 390: **zero added diagnostics**, 0 errors; 23 warnings / 367 info remain |
| Agent-C UI-004 preservation | Read-only before/after status and hashes recorded; no writes to its worktree |
| Security preflight | Scoped outgoing-file, source-boundary, credential and remote checks; see evidence |

Analyzer exit code is 1 because existing diagnostics remain. The 43 removed diagnostics belong to the scoped live-test print statements/unused imports; no unrelated analyzer cleanup was performed. Comparison uses a multiset of severity, path, message and rule, allowing line shifts. Full details: [regression report](PHVR-TEST-GUARD-REGRESSION.md).

No Android/Web build or emulator run: application and dependency source are unchanged and QA-008 requests guarded tests/analyzer, not another UI acceptance. No live integration PASS is claimed.

## Remaining limits and risk

- A future live run needs a separately provisioned, approved environment. The marker and approval are a trusted PM/provisioner handoff, not cryptographic proof of approval or a sandbox against deliberately malicious test code. No ready-to-run approval is shipped.
- Guard covers the audited Dart suites and ordinary HttpClient/Dio usage. Raw sockets, subprocesses, plugins, new custom transports or deliberately replacing test configuration require review; this is not an OS firewall.
- Legacy live tests still have separate acceptance gaps: missing-content early returns, a historical result-status expectation, repository fallback behavior and incomplete token cleanup. They must not be used to claim live acceptance on shared QA. See the safety contract.
- Database preservation is established here by not accessing the environments and by zero live paths in deterministic regressions, not by rereading QA database fingerprints during the hold.

## Checkpoint and rollback

Only this isolated branch may be backed up after gates. Exact final local/remote SHA is recorded in the external private backup receipt at `E:/Flutter/pharmvrpro/.artifacts/PHVR-FLT-QA-008/checkpoint.json` and in the delivery response; the commit cannot embed its own SHA. There is no merge, deployment or force push.

Rollback: do not integrate this candidate, or revert its test/config/document commit on a later isolated branch. Do not reset accepted/Agent-C worktrees or undo BE-007 containment. Removing the guard would restore the incident risk; retain the BE-001 hold and explicit offline exclusion until a reviewed replacement exists.

**STOP FOR PM REVIEW.**
