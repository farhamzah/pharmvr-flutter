# PHVR test-guard regression

## Final results

| Execution | Passed | Skipped | Outcome |
|---|---:|---:|---|
| `flutter test` | 289 | 6 | PASS, default discovery, no exclusion flags |
| `flutter test --no-pub` | 289 | 6 | PASS, default discovery, no exclusion flags |
| `scripts/Test-Offline.ps1` | 289 | 3 | PASS, recommended offline workflow |

The 289 are the unchanged 244 offline cases plus 45 guard regressions. Direct discovery skips each real live suite once; the safety test also invokes those three real entrypoints with explicit no-opt-in and observes three skips. Thus six skips are deliberate; **none is a claim that the 20 live cases passed**. With tag exclusion, only the three nested guard-verification skips remain.

Additional real runner checks: inherited shell opt-in plus a nonexistent approval path with `--tags live_backend` yields three skips and exit 0; explicit per-command Dart opt-in without an approval yields the expected sanitized `Separate approval file required` failure before setup. A following plain invocation again defaults to offline, proving no cached live opt-in persists.

## Deterministic proof

- Imports and calls all three actual suite `main` functions with no opt-in inside an instrumented HTTP zone. Approval reads, marker/fixture/credential reads, canonical path resolutions, identity probes and HttpClient constructions all remain zero. Side-effectful setup is never registered.
- Calls those actual entrypoints with a general boolean opt-in and with a shared BE-001 approval. Every call fails before credentials/probes/setup.
- Confirms default ordinary tests cannot construct a real HTTP client.
- Denies BE-001/BE-006 identity/path/database targets, symlink database escape, non-loopback and alias URLs, port 8000/8006, embedded userinfo/query, missing approval fields, missing suite/operation scope, non-disposable/non-exclusive instances, expired/unbounded approval and mismatching provisioned markers before HTTP or credential access.
- Runtime mismatch permits only the simulated unauthenticated `/up` probe; no credentials or authenticated operation follows.
- Parse/file errors are sanitized: a secret sentinel is absent from the reported error.
- Each valid simulated suite checks exact runtime identity before a fixture read. Positive-path fixtures, marker, clock and probe are in memory only.
- A recording adapter proves target escapes and expired leases cannot reach transport; redirect following is forcibly false. No socket or live account is used.
- Inventory regression requires every legacy E2E file to retain its tag, authorization-before-credential ordering, permitted Dio factory, and absence of shared URL/global-override removal.

All original live case declarations and assertions remain: auth/profile 9 cases / 8 `expect`; assessment 5 / 10; Home/content 6 / 16. Each file adds one disabled-suite placeholder. No application test assertion was weakened or removed.

## Analyzer

`flutter analyze --no-pub`: exit 1 due to existing diagnostics; **no added diagnostic**.

| | Errors | Warnings | Info | Total |
|---|---:|---:|---:|---:|
| Accepted baseline | 0 | 25 | 408 | 433 |
| Candidate | 0 | 23 | 367 | 390 |

43 removals are confined to the edited live-test logging/imports. Comparison is a multiset of severity/path/message/rule, not merely a total count. [Machine-readable comparison](qa-evidence/phvr-flt-qa-008/analyzer-comparison.json) records all removals and an empty added list.

## Execution environment and evidence

Windows; local Flutter SDK `E:/Project IT/flutter`. No new package dependencies. `pub get --offline` initially resolved the existing cached SDK-compatible package set; ordinary `flutter test` also performed its usual package check. Accepted manifest/lock bytes were restored, with no dependency change committed. Test network protection concerns test application traffic; it does not block Flutter's own package tooling or the separately authorized private Git backup.

Local detailed logs are in `qa-evidence/phvr-flt-qa-008/*.log` (ignored, not pushed). Portable metadata and log hashes are in [execution results](qa-evidence/phvr-flt-qa-008/execution-results.json). Intermediate compile issues and the zone-lifetime regression were fixed before final gates; final results above supersede those development runs.

No authenticated QA, backend fingerprint read, account provisioning, assessment/VR submission, Android/Web rebuild or emulator activity was performed. Application source is unchanged, and the full offline suite exercises both Android/shared and Student Web behavior. Positive live execution and disposal remain untested and require a separate approved task.
