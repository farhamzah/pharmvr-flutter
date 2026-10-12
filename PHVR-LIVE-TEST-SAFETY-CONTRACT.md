# PHVR live-test safety contract

## Discovery and complete live inventory

At baseline there was no `dart_test.yaml`, `flutter_test_config.dart`, integration-test directory or offline wrapper. Flutter discovers `test/**/*_test.dart`. `@Tags(['e2e', 'live_backend'])` labels but does not exclude a suite. Two suites also removed HttpOverrides before setup. A browser runner's request guard does not protect Dart processes.

| Suite | Cases | Setup / possible writes | Requests from retained cases |
|---|---:|---|---|
| `auth_profile_e2e_test.dart` | 9 | Timestamp registration previously generated an account; token issuance/revocation, reset record, profile/password and audit writes | POST `/auth/register`; POST `/auth/login` (valid, invalid, changed password); POST `/auth/forgot-password`; GET `/auth/me`; GET `/profile`; POST `/profile`; PUT `/profile/password`; POST `/auth/logout` |
| `assessment_e2e_test.dart` | 5 | Setup login, registration fallback, token issuance; attempt/answers/score/evidence-related submission writes | GET `/assessments/{module}/pre_test`; POST `/assessments/{id}/start`; GET `/assessment-attempts/{id}`; POST `/assessment-attempts/{id}/submit`; GET `/vr/modules/{module}/launch-readiness` |
| `home_edukasi_news_e2e_test.dart` | 6 | Setup login, registration fallback, token issuance; authenticated reads may update token usage/audit metadata | GET `/home`; GET `/education/modules` with/without filter; GET `/education/modules/{slug}`; GET `/news`; GET `/news/{slug}` |

All three suites are classified as mutating, including apparently read-only content tests. The inventory is 20 declared cases, not the earlier incident's 11 failed outcomes. Failed setup can affect the runner's reported totals differently.

Other discovered tests use in-memory repository/provider overrides, resolving/rejecting Dio interceptors or a controlled adapter. Potentially mutating auth/result/certificate service calls in those tests are synthetic, with no real backend/credential store. No direct SQL/process/backend fixture creator was found among baseline Flutter tests. Current coverage includes auth lifecycle, result recovery, assessment mapping, independent readiness, learner UI, report service and Student Web Start/Resume. The default HTTP fence adds protection for future accidentally networked tests.

## Enforcement order

1. At the first executable statement of each live `main`, obtain authorization. No client, account identifier generation, credential read or setup registration comes first.
2. Absent/empty per-invocation Dart define `PHVR_LIVE_TESTS`: return no permit; register one clearly skipped placeholder and exit. No approval/marker/credential file, path resolution or network probe is performed.
3. Only an explicit invocation with `--dart-define=PHVR_LIVE_TESTS=approved-disposable` can opt in. An inherited shell variable with that name cannot opt in. Any Dart-define value other than exact `approved-disposable`: sanitized hard failure before any IO. An exact opt-in still requires `PHVR_LIVE_APPROVAL`.
4. Parse the approval; require schema 1, task, approver, independent data approval, exclusive/disposable flags, named suite and every operation that suite can perform. Approval must expire in the next eight hours.
5. Require `PHVR-FLUTTER-LIVE-` plus 32 lowercase hexadecimal characters as a unique environment ID. Only `http://127.0.0.1:<49152–65535>/api/v1` is accepted, with no userinfo/query/fragment. Port 8000, BE identities, `localhost`, emulator aliases and remote addresses cannot pass.
6. Resolve actual filesystem paths. Root basename must match the environment ID and cannot contain BE-001/BE-006. The provisioner's `live-test-identity.json`, database and suite credential file must resolve inside that root; shared paths and symlink escapes are rejected. The marker must independently agree with the approved environment, API and disposable/exclusive status.
7. First permitted request is unauthenticated GET `/up`, exact loopback target, proxy DIRECT, no redirect and bounded timeout. Require HTTP 200 and exact `X-PhVR-QA-Environment`. Failure grants no permit and reads no credentials. This uses an existing health/header convention, not a new Laravel endpoint.
8. Only then read that suite's approved fixture and register its tests. No legacy email/password fallback exists.
9. Live Dio cannot change API host/port/scheme or escape `/api/v1/`; redirects and proxies are disabled. Recheck lease before each request and each credential read.

Default shared test configuration rejects normal HttpClient construction at registration and per-test setup. A zone-only implementation was rejected by a deterministic regression because callbacks outlived the registration zone; the final implementation uses an isolate-global override reinstalled in setup. Live transport is private to the approved guard path. Tags and the wrapper are additional convenience, not authorization.

## Future approval handoff (not granted by this task)

PM and the environment owner must provision a genuinely separate disposable instance, isolated database, unique identity marker/runtime header, external-service isolation and per-suite fixture data. Neither BE-001 nor BE-006 is a substitute. The test author must not fabricate a marker or approval to enable these suites. The client runner never creates or repairs an environment/database/marker.

The external approval JSON has these fields:

| Field | Required meaning |
|---|---|
| `schema` | integer 1 |
| `task`, `approved_by`, `data_approval` | Explicit PM run authorization and separately approved disposable data scope |
| `expires_at` | ISO timestamp, at most eight hours away |
| `environment_id`, `api_url`, `root` | Exact provisioned exclusive instance identity, high-port loopback API, canonical dedicated directory |
| `disposable`, `exclusive` | Both true; provisioner must verify actual runtime/database isolation |
| `suites.<suite>.operations` | Every operation listed in `liveBackendSuites` for that named suite |
| `suites.<suite>.credentials_file` | Restricted local file inside that approved environment, never in Git |

The independently provisioned marker at `<root>/live-test-identity.json` contains matching `environment_id`, `api_url`, `disposable`, `exclusive`, and `database_path`. Each suite fixture supplies `email`, `password`, `replacement_password`; the two passwords must be distinct for the auth negative-login test. These files are not supplied by this change. No current shared credentials or DPAPI material were read or copied.

Approval is a trusted local operational handoff, not an authenticated signature service. Runtime header checks prevent accidental connection to the known shared environment; the provisioner must ensure its header accurately represents its database, owns the listener for the lease, and has not reused/hard-linked shared data. This guard does not protect against an operator deliberately falsifying approval/identity or modifying tests to bypass it.

## Preserved legacy gaps — not live acceptance

- Assessment still uses its historical module fixture and can return early when it is absent. Its old `passed/failed` assertion may not match modern `completed/failed`; retained rather than changing assessment semantics in a safety task.
- Assessment selects the first answer in its disposable legacy test. This must never reach shared learner data or be represented as official learner evidence.
- Content repositories have fallback behavior; successful synthetic/offline tests do not prove live content availability.
- Auth/profile response expectations and task-token cleanup need review for any future live acceptance. Some successful logins issue extra tokens; these suites do not track/revoke every token. Independently disposable data and an approved owner cleanup plan are mandatory before live use.
- The production profile data source still prints backend error data on profile-update failures. This task removed raw printing from the test files; it does not certify all application logging for live QA.

## Safe commands

After normal dependency setup, run `powershell -NoProfile -File scripts/Test-Offline.ps1` from the repository. It executes `flutter test --no-pub --exclude-tags=live_backend --concurrency=2 --reporter expanded` and rejects inherited live flags.

Direct `flutter test`, direct `flutter test --no-pub`, individual live file selection and `--tags live_backend` remain guarded without the wrapper. Invalid opt-in fails closed rather than silently reporting live success. Do not enable live flags during the BE-001 hold. A later live run needs its own PM approval, bounded data-change inventory, preservation checks and token cleanup; QA-008 grants none of those operations.
