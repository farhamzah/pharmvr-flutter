# PHVR-NEXT-003B — Pinned offline dual-client bootstrap

AGENT-B · 18 October 2026 · isolated source candidate · **release NOT AUTHORIZED**

## Decision

Controlled six-package lock reconciliation is implemented. Fresh project dependency preparation uses existing authorized local caches and the exact installed Flutter revision; no project metadata or native registrant is copied from an older worktree. Final build/verification measurements are recorded below and in the attached JSON/log receipts.

## Source and lease

- Repository `farhamzah/pharmvr-flutter`; authenticated GitHub repository metadata confirmed PRIVATE before work.
- New worktree `E:/Flutter/pharmvrpro/.worktrees/phvr-next-003b-bootstrap`.
- Branch `codex/phvr-next-003b-bootstrap`.
- Parent evidence SHA `32d045709c1405c101584bba89f14f9d9c771916`, tree `ee3c1e4febc8237ff474158aa8e0bb6f7fd7c756`.
- Its parent tested source `3c945cd3451c2035be6b392df7d47091365f8693`, tree `1e9d2a6b990a44ffdd4f0beed1edbf4396c033a8`. The 163 intervening paths are reports/evidence; product, tests, assets, platform config and dependencies are unchanged.
- Tested candidate source **`e46f52530ee3a9c21069f75d051eb267a1c46132`**, tree **`ccd026f81808691c931049150c2f8563c2932b0b`**, direct parent `32d0457…`.
- Four source paths only: `pubspec.lock`, `toolchain/phvr_flutter.json`, `scripts/toolchain/bootstrap_offline.py`, `scripts/toolchain/test_bootstrap_offline.py`.
- Exact authored/evidence paths were declared before creation in [LEASE.json](LEASE.json). No `lib/`, learning tests, Web presentation, Android config, assets, API or backend edits. Existing canonical dirty checkout and accepted worktrees are preserved.
- Subsequent checkpoint contains task evidence only. Its exact identity is provided in the final delivery receipt/Git branch, avoiding a self-referential commit hash inside its own content.

## Controlled dependency reconciliation

| Package | Accepted lock | Reconciled/effective | Reason and bounded risk |
|---|---:|---:|---|
| characters | 1.4.0 | 1.4.1 | Flutter SDK direct pin; Unicode/grapheme runtime behavior can differ from old lock. Effective NEXT-001B/002B already used 1.4.1. |
| material_color_utilities | 0.11.1 | 0.13.0 | Flutter SDK direct pin; palette algorithms may differ from old lock. No theme/UI rewrite; previous effective builds used 0.13.0. |
| matcher | 0.12.17 | 0.12.19 | flutter_test pin; test assertions/error rendering may differ from old lock. |
| test_api | 0.7.7 | 0.7.10 | flutter_test/test compatibility pin; test lifecycle/runner compatibility risk covered by offline suite. |
| test | 1.26.3 | 1.30.0 | Consistent cached runner with test_api 0.7.10 and test_core 0.6.16; no unrelated upgrade. |
| test_core | 0.6.12 | 0.6.16 | test 1.30.0 dependency; execution/discovery compatibility checked. |

Exactly 12 lock lines changed plus 12 removed (version + archive SHA for each package); package set, URLs, dependency classification and SDK bounds stay unchanged. All **171** effective package graph versions and cached package manifests agree with the reconciled lock. SDK packages intentionally have Pub version `0.0.0` and omit a manifest version. [bootstrap.json](bootstrap.json) records each measured package manifest SHA and the six archive hashes.

Lock file SHA256 on this Windows checkout: `42ae2ac40890be522f5f4600e61ad530a311edeb32c5096a6b0e6fddcb2fefa4`. Git normalizes line endings; do not confuse Git blob bytes with checkout bytes.

## Toolchain and provenance

| Component | Pinned/measured |
|---|---|
| Flutter | 3.41.4, stable, Git `ff37bef603469fb030f2b72995ab929ccfc227f0`; tracked SDK clean |
| Engine | `e4b8dca3f1b4ede4c30371002441c88c12187ed6`; content `99578ad0355da00edb26301c874a3c250a5716f5` |
| Dart | 3.11.1 |
| JDK | JetBrains 21.0.3+-12282718-b509.11; Android Java/Kotlin target remains 17 |
| Gradle | 8.11-all, existing cached archive SHA256 `73d2d553933194d8eefed0a291acbe45392ca3572ba13834cbbf373da375276d` |
| AGP / Kotlin | 8.7.3 / 2.1.0, existing project settings |
| Android | compile/target 36, installed platform revision 2, Build Tools 35.0.0, NDK 27.0.12077973 |
| Recipe host | Windows x64, Python 3.13 standard library |

Installed paths are explicit command arguments, not production configuration. The recipe checks SDK Git identity/clean state, SDK metadata, JDK release, Android components, Gradle archive hash and project pins before starting Flutter. Missing cache/toolchain fails; it never invokes installation or network repair. It rejects inherited live approval, Dart defines, registry overrides and custom Java/Gradle options. Offline dependency resolution and Gradle offline mode are the enforcement mechanisms; proxy settings add protection but are not a machine-wide firewall.

Host Pub/SDK caches and existing host Gradle caches/wrapper are reused. Gradle user home/init file belongs to this worktree under `.dart_tool/phvr-offline-gradle`; cache junctions point to the explicitly supplied existing Gradle cache. Host cache metadata may be updated by Gradle. This is not a clean-cache or hermetic build.

## Fresh bootstrap and native completeness

1. New worktree had no package_config, plugin descriptor or Android GeneratedPluginRegistrant.
2. `flutter --no-version-check pub get --offline` resolved exactly the authorized six changes from cache (46.3 seconds).
3. The checker initially rejected the SDK manifest's omitted version. The error was fixed narrowly for SDK-source `0.0.0`; hosted missing versions still fail. A regression covers both cases. No dependency failure was hidden.
4. First generated metadata and registrant were retained under ignored `build/next003b-first-preparation/`. Active metadata/registrant were moved there, with paths verified inside this worktree.
5. `pub get --offline --enforce-lockfile` rebuilt fresh metadata/registrant from the new lock (33.4 seconds), then was rerun from committed candidate HEAD (27.5 seconds). No project metadata was copied back.
6. All 11 Android plugin declarations must match generated Java registrations. Artifact verification also checks registrant and plugin classes actually exist in APK DEX; a successful Gradle compile alone is insufficient.

The first two receipts used newline-normalized `lock_before` while `lock_after` hashed raw bytes; the checker was corrected before candidate commit. Their text equality check passed. Final candidate receipts use raw bytes for both sides and require byte equality. Initial bootstrap-test run hit sandbox Temp permissions (four fixture setup errors); fixtures were confined to task-owned build storage and all 12 tests passed. Initial failure details remain in the appended test log.

Normal Flutter generation rewrites seven tracked Linux/macOS/Windows registrants with LF on this Windows checkout; normalized Git content is unchanged. Their checkout line endings were restored only in this task worktree after confirming an empty normalized Git diff. They are not source changes or committed generated artifacts. Android registrant and local.properties remain ignored tool output.

## Reproduction commands

From the candidate worktree, with the stated SDK/cache already provisioned:

```powershell
$pinArgs = @('--flutter-sdk','E:/Project IT/flutter',
  '--java-home','C:/Program Files/Android/Android Studio/jbr',
  '--android-sdk','C:/Users/farha/AppData/Local/Android/Sdk',
  '--gradle-cache','C:/Users/farha/.gradle')
python scripts/toolchain/bootstrap_offline.py enforce @pinArgs
python scripts/toolchain/test_bootstrap_offline.py
python scripts/toolchain/bootstrap_offline.py offline-tests @pinArgs
python scripts/toolchain/bootstrap_offline.py analyzer @pinArgs
python scripts/toolchain/bootstrap_offline.py android @pinArgs
python scripts/toolchain/bootstrap_offline.py web @pinArgs
```

`prepare` is the bounded initial reconciliation mode for fresh project metadata; after accepting this lock, use `enforce`. Build/test modes reject tracked product/toolchain/lock diffs from HEAD. Exact expanded commands, SHA/tree, exit and timing are in [receipts.json](receipts.json). No `flutter clean`, cache copying, SDK modification, live tag, custom endpoint or signing-key retrieval is required.

## Tests and artifacts

Full offline tests **339 PASS / 3 SKIP**, targeted Python bootstrap **12 PASS**. Android debug build passed in **215.8 seconds**; APK DEX contains GeneratedPluginRegistrant and all **11/11** native plugin classes (11,499 total classes). Ordinary Student Web release build passed in **70.8 seconds**. Both ordinary builds used the same candidate HEAD/tree and byte-identical lock before/after. Three tagged historical live suites are excluded; the safety regression also proves the guarded legacy entrypoints skip without opt-in. Existing HTTP override and live-test guard are unchanged. Login/status lines in the test log come from in-memory synthetic adapters (`example.invalid`, password `REDACTED`), not BE-001/006 or authenticated network testing. Auth, saved-result recovery, 13 independent scenes, unknown/locked, backend scoring and explicit-denial contradiction tests are included in the full suite; passing the contradiction test records the unresolved conflict, not approved Resume behavior.

Analyzer actual and exact merged-source baseline are both **390 = 23 warning + 367 info + 0 error**; **0 added, 0 removed** by code/message/path/severity comparison. Exit 1 reflects existing warnings; it is not called a clean analyzer pass. The earlier historical 433 is not this source baseline. No mass warning edits.

## Separate Web build-policy experiment

Installed SDK `packages/flutter_tools/lib/src/build_system/targets/web.dart` generates a random 32-bit service-worker version when service-worker settings are included. The ordinary default build remains unchanged. Full ordinary Web byte reproducibility is not claimed.

Separate `web-policy-1` and `web-policy-2` actions use the supported but deprecated SDK option **`--pwa-strategy=none`**. They compile the same ordinary `lib/main_web.dart` source into separate ignored output directories. No SDK/vendor/output edits or production setting changes. Comparison covers every output file, including `.last_build_id`; any difference is reported, not normalized away. These are separate build invocations on the same machine with shared compiler caches, not independent-machine or cold-cache reproductions.

Recommendation for a future release-policy ticket: prefer a deliberate no-service-worker-cache policy with explicit HTTP caching and versioned artifact directories **only after migration acceptance**. The SDK default worker currently unregisters itself and reloads clients; the `none` strategy emits an empty worker, which by itself does not prove old registrations/caches are removed. Test existing worker → update, two open tabs, offline recovery, rollback to previous artifact, and logout/data isolation in a controlled browser before adopting it. Require revalidation headers for HTML/bootstrap/worker, immutable caching only for content-addressed/versioned assets, and atomic artifact switching. This task proves compilation/file behavior only; no staging/VPS/cache migration test or deployment is authorized. The deprecated flag requires reevaluation on SDK upgrades.

## Final measured receipts

| Gate | Actual |
|---|---|
| enforce | PASS; exit 0; 27.5 s; lock unchanged |
| offline-tests | PASS; exit 0; 73.5 s; lock unchanged |
| analyzer | BASELINE DIAGNOSTICS, delta 0; exit 1; 105.7 s; lock unchanged |
| android | PASS; exit 0; 215.8 s; lock unchanged |
| web | PASS; exit 0; 70.8 s; lock unchanged |
| web-policy-1 | PASS; exit 0; 116.6 s; lock unchanged |
| web-policy-2 | PASS; exit 0; 66.2 s; lock unchanged |

All candidate test/build receipts identify `e46f52530ee3a9c21069f75d051eb267a1c46132`. Twelve bootstrap regressions passed before checkpointing the same script content. No learning tests were changed.

| Artifact | SHA-256 / measurement |
|---|---|
| Android debug APK, 167,186,390 bytes | `0ab52c4ccdfc04bb28e5613ce241c61e350bbb533eddeff1da71919ea1e201f5` |
| Ordinary Web main.dart.js | `38687cd21531ca7d4a16d0368e81d3c0242cd4dc06d9a8a537a082055248749e` |
| Ordinary Web 43-file manifest digest | `5daf8e219f8fa1d8887b34da7c7991bd54e0a002dd2dc5c51a1725f4c58edbf5` |
| Policy 1 full manifest | `abfeb6e87795ee181fe5ab06b10402ca1cfcf41de434e7c26e17458e693a0b43` |
| Policy 2 full manifest | `68a76540e88e8b8e94f027e7fa4b9dc8c077c917e333d1d78c2a2bff27d85407` |

Ordinary outputs: `build/app/outputs/flutter-apk/app-debug.apk` and `build/next003b-web/`. Policy experiment outputs: `build/next003b-web-policy-1/` and `build/next003b-web-policy-2/`. Build binaries are local ignored artifacts, not committed. Full file SHA/size inventories are in [artifact-manifests.json](artifact-manifests.json); validation and public APK debug certificate are in [validation.json](validation.json). No private signing material was read/exported by the agent.

Both original logos are byte-identical in source, APK and all Web outputs. Six known QA/fixture markers are absent from APK kernel and Web JS. All protected tracked input bytes are preserved; accepted worktree heads/status and canonical dirty status remain unchanged. SDK tracked files remain clean.

The ordinary Web JS equals NEXT-001B exactly; only `.last_build_id` and `flutter_bootstrap.js` differ across those ordinary output manifests. This APK embeds its absolute worktree path; no cross-path byte equivalence is claimed.

**Policy experiment result:** both builds emit the same bootstrap (`243b516586178b7d7e857cb5592bd03a151477bb54add21fc9776dee301ac0d4`), no service-worker version, and an empty worker. All 42 other files are equal; `.last_build_id` differs. Full bundles are therefore **not byte-identical**, even with this option. A future release packaging contract must explicitly decide treatment of build metadata; this task does not strip or modify generated output.

**Security/current scope:** [security.json](security.json) records high-confidence pattern scans of declared files and outgoing source history plus manual review. [source.patch](source.patch) contains only the four approved source paths; [changed-paths.txt](changed-paths.txt) inventories all task paths. Logs contain synthetic fixture identities/redacted placeholders only. Private task-branch backup is allowed only after this check and fresh PRIVATE metadata verification; final Git SHA equality is recorded in the delivery response. No cache, generated registrant, SDK, signing data or build binary is staged.

## Open gates and signoff boundary

- **Machine-local, existing-cache fresh-project bootstrap:** measured here. **Empty/clean-cache build: NOT TESTED**; offline cache miss must block. **Independent machine: NOT TESTED.** No claim that one-host successful builds establish universal byte reproducibility.
- Debug APK only; existing debug identity used by Gradle. No private key contents retrieved/generated, no release signing. Existing release fallback to debug remains a **release-blocking gap**, requiring a separate signing custody/fail-closed release ticket.
- R06 staging API/Web/XR origin matrix remains OPEN. Unknown Web origin currently falls back to loopback; no endpoint selection edits here.
- Android App Links/XR return allowlist, public certificate binding, stale/foreign/cancel/replay URI handling and backend reauthorization remain OPEN. No native return or session authority changes.
- Explicit scene denial versus matching-session Resume remains **UNKNOWN/CONFLICT**, pending immutable F/API + B/C/E contract. No client grant or automatic launch introduced.
- All security/Hygiene holds remain. BE-001/BE-006, QA accounts, DB/assessment/VR mutations were not accessed. No live/authenticated/backend acceptance.
- Physical Android phone and Quest **NOT TESTED**. No emulator/runtime claim is made by this toolchain task.
- QC NEXT-002C accessible-name duplication, 320px/200% Journey heading, posttest fixture type and copy findings remain outside this lease; no C worktree edits.

## Rollback

Keep accepted `32d0457…` and current branch immutable. If PM rejects this toolchain candidate, continue reviewing the accepted baseline with its documented resolution gap; do not reset another worktree or silently reuse an inconsistent lock. A future integration can use a new reviewed revert of the four source paths if needed. Reports/logs and generated artifacts remain available locally. No main merge, force push, release or deploy.

PHVR-NEXT-003B_READY_FOR_PM_REVIEW
