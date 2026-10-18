# PHVR-NEXT-005B — unified pinned Flutter Indonesian copy candidate

AGENT-B / Flutter integration. 18 October 2026 WIB. Offline review only.

## Source and ownership

Repository PRIVATE farhamzah/pharmvr-flutter. New worktree E:/Flutter/pharmvrpro/.worktrees/phvr-next-005b-unified-copy; branch codex/phvr-next-005b-unified-copy. Canonical dirty checkout and accepted B / uncommitted C checkouts are preserved.

Parent NEXT004B evidence: ae5ff3f7ef155a86f83fa227481efe7fc0fee848, tree b3f21e8be54a994184a17db0ffb6ad9317a969b2. Its tested source f7e417105cc8c77455a752210c060b5fcd601d59/tree aa954fce22ee1633b8149510d8af0ea7a0e2c3ec differs only by task evidence; that fact was independently checked. Its source parents are e46f52530ee3a9c21069f75d051eb267a1c46132 (pin) and e62661222e31f219d7a216d91a24647c883f8756 (Web UI).

This task's immutable source: **aa045135a472019b2859d7706115158558a66d76**, tree **2aeb8e763512ff85393f31112d39ab714653753c**, single parent ae5ff3f7ef155a86f83fa227481efe7fc0fee848. C's input is an uncommitted original patch, not an invented merge parent. Its base is e62661222e31f219d7a216d91a24647c883f8756. Incoming SHA256 d6299395bc55addccc7053be591413834e9b2165b4ea43ffd084b2d65c27312a. All five paths match that base in NEXT004B; git apply --check exited0 and every applied blob matches C's actual worktree. No B/C write collision. No C cache/build/docs imported into product source.

## Exact six source/test paths

1. lib/web_student/student_web_pages.dart — approved display-only login text.
2. lib/web_student/student_web_app.dart — approved null error fallback, restoration/check semantics and synthetic state copy. Existing route/auth behavior untouched.
3. test/web_student/student_next004c_copy_test.dart — original C test, fourteen cases; unchanged.
4. test/web_student/student_web_shell_test.dart — exactly two expected greeting strings.
5. test/web_student/student_saved_result_test.dart — exactly one expected action string.
6. test/features/auth/auth_session_lifecycle_test.dart — exactly one expected greeting in E: Web protected content disappears on explicit logout.

The shared test still logs in via its in-memory harness, asserts Protected learner data is visible, performs explicit logout, asserts that content disappears, checks the actual Indonesian login greeting, and asserts the Session expired message is absent. Reversing only the authorized string substitution restores the entire original test bytes. No assertion deletion/skip/relaxation, hidden English fallback, auth implementation edit or API change.

All other product/tests/pin/lock/assets are identical to the accepted parent. This preserves 13-scene/67 mapping source, entrypoints, generation protections, Start/Resume, nullable readiness, result discovery, scores, evidence and original logos. The incoming application differences are display strings only; shared-origin errors remain verbatim.

## Toolchain and safety

Fresh project metadata, never copied .dart_tool or native registrant. Exact Flutter3.41.4/Dart3.11.1/framework ff37bef603469fb030f2b72995ab929ccfc227f0/engine e4b8dca3f1b4ede4c30371002441c88c12187ed6. Existing host cache, JDK21.0.3+-12282718-b509.11, Gradle8.11, AGP8.7.3, Kotlin2.1.0, Android36/NDK27.0.12077973. Accepted script imported unchanged; only its evidence-directory variable is redirected in memory to docs/next005b.

`pub get --offline --enforce-lockfile` passed, all171 package versions match and all11 native registrations generated. Checkout lock SHA256 42ae2ac40890be522f5f4600e61ad530a311edeb32c5096a6b0e6fddcb2fefa4 remains unchanged. Pub regenerated seven desktop tracked files with identical normalized bytes; their original bytes were restored in this task only. No plugin/pin/lock source change is included.

Full and targeted tests use --no-pub --exclude-tags=live_backend, fail-closed environment checks and existing global no-network test override. No backend QA, credentials, registration, tokens, learner writes, assessment submission or VR session. Existing default debug identity is used by debug builds; no release signing key is retrieved or created.

## Runtime evidence classification

Ordinary Android lib/main.dart and ordinary Student Web lib/main_web.dart build from the same source and lock. Separate explicit test entrypoints provide synthetic runtime screenshots; those bundles are never treated as ordinary builds. Browser page interception accepts only task-loopback static GET/HEAD and blocks all other requests. Original PNGs are unchanged. Baseline login PNGs are original historical C captures, hash-verified; their loaded JS matches the actual accepted NEXT004B ordinary bundle. The old raw receipt's fixture label is documented as inconsistent with that bundle identity, not silently relabelled as a new capture.

Native smoke, if successful, uses a fresh task-owned API35 AVD, airplane mode and disabled Wi-Fi, plus no-network synthetic app adapters. Physical Android/Quest and screen readers remain NOT TESTED. No broad PID/port kill is used. PM-retained baseline server PID52004/port5306 is not used or stopped by this ticket.

## Open authority/release gates

- Explicit denial versus matching active session remains **BLOCKED / UNKNOWN-CONFLICT** pending F/API policy; discrepancy regression is not a permission grant. No automatic Resume/launch change.
- BE001/BE006, Hygiene/FAC and authenticated backend acceptance remain HOLD. No production release, main merge, deployment, VPS or live E2E.
- Independent-machine/clean-cache reproducibility, external service-worker migration/update/rollback, signing custody, staging origins, App Links/XR return and physical devices remain OPEN.
- Web bootstrap service-worker version and .last_build_id can vary. No deprecated PWA strategy or SDK/vendor/output patch was used to force byte equality.

## Rollback / PM handoff

Rejecting this candidate leaves the accepted checkpoints and C's patch intact. Any future rollback uses a separately reviewed revert on a new branch, never history rewrite or force push. Agent C may conduct an independent read-only post-integration review; this report notifies PM of readiness for that review, and does not claim a message was sent to another chat.

## Measured gates at immutable source aa045135a472019b2859d7706115158558a66d76

| Gate | Actual outcome | Exit |
|---|---|---|
| Fresh offline enforce-lockfile | 171 versions match, 11 native registrations | 0 |
| Bootstrap Python regression | 12 PASS | 0 |
| Full guarded offline Flutter | 364 PASS / 3 intentional nested live-guard skips / 0 FAIL | 0 |
| Web + shared auth targeted | 133 PASS / 0 FAIL | 0 |
| Analyzer | 390: 23 warnings, 367 info, 0 errors; normalized added0/removed0 vs exact accepted baseline | 1, expected existing diagnostics |
| Ordinary Android debug lib/main.dart | PASS, 430.0 seconds | 0 |
| Ordinary Student Web JS release lib/main_web.dart | PASS, 127.5 seconds | 0 |
| Explicit native synthetic fixture | PASS, 201.0 seconds | 0 |
| Explicit Web synthetic fixture | PASS, 104.6 seconds | 0 |
| Artifact scope / preserved sources / logos / plugin checks | PASS | 0 |

The full offline test result is not advertised as live integration acceptance. The three skips are existing intentionally disabled live-suite smoke groups; auth/localization coverage was not skipped. Test HTTP login/logout lines are from in-memory adapters. Auth test E remains a behavior test: protected content appears, disappears on explicit logout, and no Session expired label is shown. See behavior-receipt.json and byte-reversal proof.

### Actual browser evidence

Four ordinary unauthenticated captures: localized login390/1440, blank-form validation (AX invalid=true on both fields), protected-result refresh returning to login without protected content. Four synthetic saved-result pre/post Intro/result captures, with refresh and browser Back. Six synthetic state captures: loading/error320 at200%, unknown768 distinct from locked, Journey320 at200%, null and mismatched result without fabricated score. Accepted runs: 14 PNG, all loaded bundle hashes match artifact receipts, zero runtime exceptions and zero backend attempts. External Google identity/font resources were blocked; resulting expected console warnings are retained. This is not external-font/cache migration acceptance.

Two rejected harness attempts are retained with labels: initial browser port collision attached an existing blank tab before the failure was noticed; its evidence is excluded from acceptance, the tab was returned to blank, and the existing process remains running. Accepted capture uses separately verified task Chrome/profile on9276. A state assertion initially expected an incorrect wording; corrected against observed approved Status belum tersedia and separate Terkunci without touching product source. See browser-summary.json for exact disclosure.

All ordinary and fixture binaries are excluded from the portable ZIP. Artifact hashes and internal manifests identify them independently. Baseline and candidate PNGs remain unmodified; VISUAL-INDEX.html is a labelled derived comparison layout.

### Artifact hashes

| Artifact | SHA-256 |
|---|---|
| android-ordinary APK | 97fa1b859083978aa110a7adb5869e37fbeb26332074c9c68125049a844deeca |
| android-fixture APK | 9fad2a269dba0434cb4af544d7c03df7a8cdde3f9b6f7dedd14da31258622fb4 |
| web-ordinary main.dart.js | e1426b604b93ccbea1f6cb7a8e28ce9fca9079d045f5a36fa728e97df99361f7 |
| web-fixture main.dart.js | dea640c619bc4f03d38c9354817ac0c8d5c2b020b4582cccab628453e681b477 |


### Final runtime, security and delivery

Native **PASS within offline scope**: fresh PHVR_NEXT_005B API35 emulator, Pixel7 profile, software renderer,390x844,density160. First boot completed after several minutes; airplane mode1/Wi-Fi0 verified before app installation. Six original synthetic captures cover Home, Journey, scene detail, Intro, saved result and return. Then ordinary lib/main.dart APK was installed and its real unauthenticated login rendered. No sign-in attempted. App-only logcat contains no FATAL EXCEPTION, E/flutter or ANR entries in captured windows. This is startup/synthetic navigation evidence, not authenticated E2E.

The first native harness attempt could not open its QA-only overlay menu (located under the Pixel profile's large top system inset); its failure/screenshot is retained. Continuing through the real Belajar bottom destination completed the smoke without product edits. Actual ordinary screenshot remains English Android copy, unchanged by this Web-only localization ticket. No Android translation claim is made. Physical device, Quest and screen reader remain NOT TESTED; tablet/200% coverage is Web runtime plus existing offline widget coverage, not newly claimed native tablet testing.

Task-owned static servers, verified Chrome and exact PHVR_NEXT_005B emulator were stopped after capture. Baseline server52004/5306 and other ticket processes were left running. Disposable AVD/profile files are local build output and excluded from the review package.

Security preflight reviews the exact six-path patch, every outgoing changed blob and task logs/evidence for known token/private-key/JWT/credential-URL signatures, with explicit file-type/path and image review. No SDK/APK/build binaries, browser profile, environment file, credential, learner record or complete app source archive is included. Synthetic fixtures use example.invalid identities. Final post-commit scan and exact private local/remote equality are in DELIVERY.json in the portable package; no backup equality is claimed until that receipt exists.

Raw evidence preserves original trailing whitespace in tool logs and patch context. Product source `git diff --check` exits0; evidence-wide check exits2 only for those recorded raw whitespace lines (see raw-evidence-whitespace.json). No log content was trimmed to claim a clean check.

### Separate acceptance statuses

| Scope | Status |
|---|---|
| Approved six-path UI/test integration | **PASS — ready for PM review** |
| Guarded offline tests and dual ordinary builds | **PASS**, analyzer baseline390/delta0 |
| Ordinary unauthenticated startup + synthetic runtime | **PASS within documented scope** |
| Explicit-denial versus Resume policy | **BLOCKED / UNKNOWN-CONFLICT**, existing discrepancy reproduced |
| Authenticated backend / BE001 / BE006 / Hygiene / FAC | **BLOCKED / HOLD**, no tests run |
| Production/release, signing, staging or deployment | **BLOCKED / NOT AUTHORIZED** |
| Physical device / Quest / screen reader | **NOT TESTED** |

The candidate is a branch-only offline review checkpoint. Agent C may independently review it read-only; no message to another chat has been sent. See DELIVERY.json for final evidence SHA/tree and verified branch-only private backup, and MANIFEST.json for portable file hashes.

PHVR-NEXT-005B_READY_FOR_PM_REVIEW
