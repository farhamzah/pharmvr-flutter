# PHVR-NEXT-002B — Dual-client toolchain / release preflight

AGENT-B / Android & Shared Flutter. Measured on 18 October 2026, Asia/Jakarta; PM ticket dated 15 October. Offline reproducibility only. No product or dependency change is proposed for acceptance by this report.

## Source and scope

- Repository: `farhamzah/pharmvr-flutter`, authenticated GitHub API confirmed PRIVATE; live origin ref for NEXT-001B matched the accepted final SHA before work.
- Task branch: `codex/phvr-next-002b-toolchain`.
- Task checkout: `E:/Flutter/pharmvrpro/.worktrees/phvr-next-002b-toolchain`.
- Immutable build input: `32d045709c1405c101584bba89f14f9d9c771916`, tree `ee3c1e4febc8237ff474158aa8e0bb6f7fd7c756`.
- Previously tested source: `3c945cd3451c2035be6b392df7d47091365f8693`, tree `1e9d2a6b990a44ffdd4f0beed1edbf4396c033a8`.
- Merge parents: Android `ab386f4faaf1794fe1788ae4142f6b106585c7c6`, Web `dfe94cdb89dd55e419ed8405dadffb880aa02901`.
- Exact final-versus-tested diff contains only two reports and NEXT-001B evidence. Product, assets, tests, lock and platform configuration are unchanged. Full path inventory: [source.json](qa-evidence/phvr-next-002b/source.json).
- Accepted B, C and NEXT-001B worktrees were clean and unchanged. Canonical main is dirty and was not edited. The earlier stopped INT-004 worktree was not reused.

## Technical decision

**Published-lock reproducibility is not closed.** The installed Flutter SDK directly pins versions incompatible with the published lock. A successful `--no-pub` build using the previous effective resolution cannot validate that lock. No lock regeneration, SDK update, package update, plugin-source commit, endpoint change, release-signing-key retrieval, backend authentication or deployment was performed.

Recommended next scope, requiring explicit PM approval: pin Flutter **3.41.4 / `ff37bef603469fb030f2b72995ab929ccfc227f0`**, Dart **3.11.1**, engine content **`99578ad0355da00edb26301c874a3c250a5716f5`**, and regenerate the lock under that SDK in a separate reviewed change. Review every resolution delta, then enforce the lock in a clean dependency preparation job and rebuild both clients. Do not treat these measured installed versions as an already committed project toolchain pin.

| Package | Published lock | Prior effective resolution / current cache |
|---|---:|---:|
| characters | 1.4.0 | 1.4.1 |
| matcher | 0.12.17 | 0.12.19 |
| material_color_utilities | 0.11.1 | 0.13.0 |
| test | 1.26.3 | 1.30.0 |
| test_api | 0.7.7 | 0.7.10 |
| test_core | 0.6.12 | 0.6.16 |

Installed `packages/flutter/pubspec.yaml` pins characters/material_color_utilities; `packages/flutter_test/pubspec.yaml` pins matcher/test_api. Effective test 1.30.0 pins test_api 0.7.10 and test_core 0.6.16. The root lock's SDK ranges are lower bounds, not a reproducible SDK pin.

Impact: characters/material color utilities are production transitive dependencies; matcher/test/test_api/test_core affect test tooling. The effective versions already powered NEXT-001B, so controlled reconciliation is smaller than guessing an older SDK. Pinning an older SDK is an alternative only after identifying and testing an exact compatible revision; it is not established here. No product compatibility change is justified by the current evidence.

A second independent determinism gap exists in the installed SDK: `packages/flutter_tools/lib/src/build_system/targets/web.dart:739` generates the bootstrap service-worker version with `Random().nextInt(1 << 32)`. Pinning dependencies alone cannot make the default complete Web directory byte-identical. Evidence: [web-randomness-source.json](qa-evidence/phvr-next-002b/web-randomness-source.json). A separate approved build-policy ticket must choose deterministic bootstrap/service-worker behavior and validate cache migration; do not rewrite output bytes merely to claim matching hashes.

**Native bootstrap gap found by inspecting the APK:** copying package descriptors alone was insufficient. Initial cold `--no-pub` Android builds compiled successfully and were byte-identical to each other, but omitted `io.flutter.plugins.GeneratedPluginRegistrant`. They contained 11,498 DEX classes versus 11,499 in NEXT-001B; the missing registrant was the only class-inventory difference. These preliminary APKs are **INCOMPLETE_NATIVE_BOOTSTRAP**, not accepted runtime-equivalent artifacts. No runtime failure is fabricated; the static omission itself is enough to withhold that claim.

The accepted environment's ignored registrant was available, byte-hashed and checked against all 11 native plugins in the copied descriptor. It was copied unchanged into this task's ignored generated location, without Pub, lock updates or a generated-file commit. Android passes 3/4 use this complete cached bootstrap. [Native bootstrap provenance](qa-evidence/phvr-next-002b/native-bootstrap.json), [APK class inventory](qa-evidence/phvr-next-002b/apk-inspection.json). This local recovery is not the proposed CI workflow: after PM approves lock reconciliation, normal offline dependency preparation must generate the registrant from the pinned package set and verify its inclusion before packaging.

## Measurement method and limits

Task-owned `.dart_tool/package_config.json`, `package_graph.json`, version marker and plugin descriptor were copied from the accepted NEXT-001B environment, not resolved afresh. Local Pub sources, Flutter SDK artifacts and Gradle distribution/dependency caches are reused. The task has its own Gradle user home and an init script enforcing `gradle.startParameter.offline = true`; cache/wrapper junctions point to existing host caches. Gradle can update its shared cache metadata. This is **cache-backed traceability**, not a hermetic or cross-machine reproduction. Inventory covers 171 dependency/SDK packages and 18,924 files, with per-package content-manifest hashes; these are measurements of the local cache, not a fresh registry authenticity validation.

| Tool/config | Measured value |
|---|---|
| Flutter / Dart | 3.41.4 exact revision above / 3.11.1; installed Flutter tracked tree clean |
| JDK | JetBrains 21.0.3+-12282718-b509.11; project Java/Kotlin bytecode target 17 |
| Gradle / AGP / Kotlin | Cached Gradle 8.11-all / source pin 8.7.3 / source pin 2.1.0 |
| Android compile / target SDK | 36 / 36; installed platform 36 revision 2 |
| Android build tools available | 34.0.0 and 35.0.0 |
| NDK | 27.0.12077973 (r27), matching source pin |
| Gradle distribution SHA-256 | `73d2d553933194d8eefed0a291acbe45392ca3572ba13834cbbf373da375276d` |

All Flutter commands use `--no-version-check` and `--no-pub`. Live approval variables and Dart defines are absent in child processes. Analytics are suppressed; HTTP(S) proxy points to a closed local port. QA008 HTTP blocking and explicit live-tag exclusion apply to tests. No application was launched against its compiled default API. No BE-001/BE-006 request or learner-data mutation was authorized or executed.

Ordinary identities:

```text
flutter --no-version-check build apk --debug --no-pub -t lib/main.dart
flutter --no-version-check build web --release --no-pub --no-web-resources-cdn --no-wasm-dry-run -t lib/main_web.dart --output build/next002b-ordinary
```

The full executable paths, child environment controls and commands are in [run.py](qa-evidence/phvr-next-002b/run.py). No QA entrypoint or QA presentation define is used. Android is a debug artifact using normal debug signing, not a release-custody validation.

For repeat passes, only this task's build, Flutter compiler and Android project Gradle outputs are moved into task-local preservation folders. Shared dependency caches remain warm. This tests repeatability within the same host/cache environment; even identical hashes cannot prove independent-machine reproducibility. Passes 1/2 document the incomplete native bootstrap; passes 3/4 repeat Android after the exact cached registrant is present. The generated Java file is not a tracked product change and is not included in the checkpoint.

## Build and regression receipts

[receipts.json](qa-evidence/phvr-next-002b/receipts.json) is the command/source/exit/duration record. [toolchain.json](qa-evidence/phvr-next-002b/toolchain.json), [packages.json](qa-evidence/phvr-next-002b/packages.json) and [compiler-distribution-hashes.json](qa-evidence/phvr-next-002b/compiler-distribution-hashes.json) record actual toolchain/cache provenance.

Web ordinary JS release: both passes succeeded (135.5 / 122.0 seconds). Both `main.dart.js` hashes exactly match NEXT-001B:

`38687cd21531ca7d4a16d0368e81d3c0242cd4dc06d9a8a537a082055248749e`

Of 43 output files, 42 are identical between current passes. Only `flutter_bootstrap.js` differs: the service-worker version is `4227821320` versus `716839642`. A comparison-only mask of that field produces identical text; distributed files were not modified. Versus historical NEXT-001B, `.last_build_id` also differs. Web full file-manifest digests (not ZIP hashes): pass 1 `2be3520e345aeaaba6eaf4ce0172ee96e6c6ae4a5def4131b84796a5e9e99dcc`; pass 2 `8abfa84221aa12564fb6ea682b3a700c9dac7a6d4e2e629f69dcc477466d9de8`. [Artifact comparison](qa-evidence/phvr-next-002b/artifact-comparison.json), [bootstrap difference](qa-evidence/phvr-next-002b/web-bootstrap-difference.json).

Preliminary Android passes 1/2 compiled in 274.2 / 165.8 seconds, both SHA-256 `7f193ac52bc776ad61a9f52412424c2a396f6264a93f72a254eda17d7532d644`. They are retained only as evidence of the missing generated registrant; they must not be promoted as ordinary runtime acceptance. Complete-bootstrap Android measurements follow below.

**Complete-bootstrap Android passes 3/4:** both succeeded, 139.8 / 112.5 seconds, **167,186,286 bytes**, byte-identical APK SHA-256:

`a7248295ffb057a1c65b3ba37902ed6cae5b985068c8af0f246c34849979f8f7`

Both have the same 11,499-class inventory as NEXT-001B. Every ZIP entry payload except `assets/flutter_assets/kernel_blob.bin` matches the historical NEXT-001B APK; the kernel contains each build's absolute worktree path. Path dependence is observed, but complete kernel semantic equivalence across paths is not claimed. Between current passes 3/4, every entry and the complete APK match. Public signature verification confirms Android Debug, certificate SHA-256 `28e270c62ce7a791dbaaf648cd3837cbcbda383c0e1bfb16b3c770e950d9c7f7` (not a release identity).

Both original logo files are byte-identical in source, complete Android APK and Web output. Known QA fixture markers are absent from the ordinary Android kernel and Web JavaScript. [Logo/ordinary check](qa-evidence/phvr-next-002b/ordinary-logo-fixture-check.json). No plugin-runtime, physical-device or backend acceptance is inferred from these static checks.

| Acceptance | Result / boundary |
|---|---|
| Two ordinary clients compile from identical Git source | PASS with explicitly inventoried cached/bootstrap inputs |
| Complete Android repeated APK bytes | PASS on this host/path/cache/debug certificate only |
| Web application JavaScript bytes | PASS between both runs and NEXT-001B |
| Entire Web directory bytes | NOT identical: random bootstrap service-worker version |
| Clean repository + published lock bootstrap | BLOCKED: six SDK pin mismatches; no Pub regeneration approved |
| Independent-machine / hermetic release reproduction | NOT PROVEN; shared caches and generated inputs used |
| Release / staging / live E2E | NOT ACCEPTED |

Targeted suites cover the live-test guard, Android presentation and 13-scene journey, Student Web presentation and denial/Resume reproduction, shared score/outcome integrity, saved-result recovery, session-generation lifecycle and independent readiness. They use synthetic offline inputs. A fresh full suite is intentionally not repeated for this evidence-only source: NEXT-001B's 339 pass / 3 skipped is historical evidence, not a newly measured result.

Fresh targeted result: **166 passed / 3 skipped**, exit 0, 85.7 seconds. Initial setup attempt exited before tests because the copied cache lacked `package_graph.json`; copying that existing descriptor allowed the retry without Pub or lock edits. The initial failure receipt/log is retained. Flutter's crash diagnostics attempted public dependency-host checks through the deliberately closed proxy and received connection refusals; no successful dependency download or QA API request resulted.

Analyzer comparison uses the exact accepted source's existing log under the same effective package resolution. The relevant baseline is **390 diagnostics (23 warnings, 367 info, 0 errors)**, not a claim of zero and not the older 433 count. Compare normalized severity/path/code/message and report added/removed diagnostics explicitly.

Fresh analyzer: **390 diagnostics, 0 added / 0 removed**, exit 1 due to the existing warnings/info, 161.6 seconds. No diagnostics were suppressed or repaired. [Comparison](qa-evidence/phvr-next-002b/analyzer-comparison.json).

## Release contracts still required

Read-only findings and exact proposed tickets: [config-audit.json](qa-evidence/phvr-next-002b/config-audit.json).

| Ticket | Observed configuration | Required separate contract / offline acceptance |
|---|---|---|
| R06-ORIGINS | Web recognizes current production hosts; unknown hosts fall back to loopback API. Android debug uses local/emulator; nondebug uses production. WEBXR_BASE_URL only overrides XR. | PM/F approve exact staging API/Web/XR HTTPS origin matrix and unknown-host behavior. Test URI selection with synthetic values; no invented hostname or endpoint change here. |
| R06-SIGNING | Application ID com.pharmvr.app; release configuration falls back to debug signing without key.properties. | Approve application identity, public certificate fingerprints, custody/rotation owner and fail-closed release gate. No release key inspected/retrieved or release Android build here. Ordinary debug signing is performed by the build tool. |
| R06-APP-LINKS | Main manifest declares launcher only, no autoVerify VIEW/BROWSABLE App Link. Launcher opens XR externally. | B/D/E approve exact verified host/path and assetlinks public identity; return must refresh backend authority, never grant completion. Offline foreign/stale/replayed/cancelled URI cases after F policy. |
| R06-WEB-CACHE | SDK-generated bootstrap; previous ordinary worker unregisters itself and navigates clients, without fetch caching. | Approve base path, cache headers, versioned assets and migration from old worker. Offline two-tab update/rollback/logout-isolation test; no deployment here. |

## Remaining acceptance boundaries

- Explicit scene denial versus matching active Resume is still **UNKNOWN/CONFLICT / BLOCKED pending F/API and immutable B/C/E policy**. The inherited fixture reproduces disagreement; its passing test is not approval to launch. No automatic launch or eligibility change was added.
- F source/security HOLD and BE-001/BE-006 authentication HOLD remain. No live E2E acceptance.
- Physical Android phone and Quest: **NOT TESTED**. No new emulator/runtime acceptance is claimed by this build preflight.
- Staging origins, signing custody, verified XR return, cache migration and cross-machine deterministic builds remain release gaps.
- No production release, main/master merge, force push or deployment.

## Security, checkpoint and rollback

Only this report and `qa-evidence/phvr-next-002b/` are eligible for the task checkpoint. Ignored task-local build outputs, dependency configuration, SDK/cache data and Android packages are excluded. Original logos and all tracked product/test/config bytes are checked against the starting input. Outbound review is limited to the new task diff/history; no credentials, bearer tokens, handoff secrets or signing files are included.

The measured commands are archived execution helpers, not a new CI pipeline. The local bootstrap additionally copied the exact package graph/version and ignored Android registrant from the existing accepted environment; hashes are in `cache-descriptors.json` and `native-bootstrap.json`. Do not interpret `--no-pub` alone as a complete clean-checkout setup command. Task-owned Gradle daemon was stopped after the last build; no emulator or browser was launched.

Final preservation check: **414 tracked product/test/asset/platform inputs unchanged**, zero tracked source diff, original logo hashes preserved, accepted B/C/NEXT-001B worktrees still clean at their exact SHAs. Scoped outgoing scan reviewed **46 report/evidence files**, with no high-confidence secret findings. [Changed paths](qa-evidence/phvr-next-002b/changed-paths.json), [security preflight](qa-evidence/phvr-next-002b/security-preflight.json). This bounded preflight is not a production security signoff.

Raw command logs retain terminal padding/trailing whitespace, so the broad Git whitespace check reports those log lines. Authored report/JSON/helpers pass the scoped whitespace check. No logs were trimmed to hide output. Security file hashes describe captured workspace bytes; Git text line-ending normalization may differ on checkout. Artifact hashes always describe the actual unmodified binary/build output.

The report checkpoint has the immutable build input as its parent; its own SHA is recorded in the delivery receipt outside the commit to avoid self-reference. If private-origin/security gates cannot be verified, backup is marked blocked. Rollback is to retain accepted `32d045709c1405c101584bba89f14f9d9c771916` (identical product to tested `3c945cd...`); if a report reversal is needed, use a new reviewed revert. No reset or rewriting accepted branches.

PHVR-NEXT-002B_READY_FOR_PM_REVIEW
