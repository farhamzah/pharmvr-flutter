# PHVR-NEXT-004B — Unified offline Flutter candidate

AGENT-B · 18 October 2026 WIB · Offline review only; release NOT AUTHORIZED.

## Source and integration

- Repository: PRIVATE `farhamzah/pharmvr-flutter`; live authenticated metadata and source branch equality reverified before integration.
- Worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-next-004b-unified`; branch `codex/phvr-next-004b-unified`.
- Base: `32d045709c1405c101584bba89f14f9d9c771916`, tree `ee3c1e4febc8237ff474158aa8e0bb6f7fd7c756`; tested earlier source `3c945cd3451c2035be6b392df7d47091365f8693`.
- B source parent: `e46f52530ee3a9c21069f75d051eb267a1c46132`, tree `ccd026f81808691c931049150c2f8563c2932b0b`. Its accepted evidence descendant `dbbcb62ed93da73cea95011ec1300215840f887d` adds 20 evidence files only. Those files were inspected but not imported.
- C source parent: `e62661222e31f219d7a216d91a24647c883f8756`, tree `563bf85abe705005549682899acabd3ce9004a22`.
- Exact merge-base B/C: `32d045709c1405c101584bba89f14f9d9c771916`. Changed-path intersection: **empty**. Merge conflicts: **none**.
- Tested merge: **`f7e417105cc8c77455a752210c060b5fcd601d59`**, tree **`aa954fce22ee1633b8149510d8af0ea7a0e2c3ec`**, parents B source then C source above. Created using authorized `git merge --no-commit --no-ff` in the new worktree, followed by exact blob/union review and commit.

| Owner | Exact accepted changed path |
|---|---|
| B | pubspec.lock |
| B | toolchain/phvr_flutter.json |
| B | scripts/toolchain/bootstrap_offline.py |
| B | scripts/toolchain/test_bootstrap_offline.py |
| C | lib/web_student/student_web_shell.dart |
| C | test/web_student/premium_visual_fixture.dart |
| C | test/web_student/student_par001c_test.dart |
| C | test/web_student/student_next003c_test.dart |

Each input blob is preserved exactly once, unchanged. No extra product patch was applied. All other source paths equal the accepted base, including main.dart/main_web.dart, 13 canonical scenes, auth generation, saved-result authority, nullable readiness, score/evidence rules, Start/Resume adapters and QA-008 guards. New writes are task evidence/proof scripts only. See source.json, LEASE.json and validation.json.

## Offline recipe and test scope

The task runner imports the accepted bootstrap recipe unchanged, redirects only its evidence directory to this task, and invokes `enforce`, `offline-tests`, `analyzer`, `android`, `web`. This is not a copied .dart_tool bootstrap. The worktree started without ignored package metadata/registrant. `flutter pub get --offline --enforce-lockfile` generated fresh metadata and all 11 native registrations; no lock rewrite. All 171 resolved package versions match the accepted lock. Existing authorized host caches are reused; no registry download or silent dependency upgrade.

Pin: Flutter3.41.4/Dart3.11.1, framework ff37bef603469fb030f2b72995ab929ccfc227f0, engine e4b8dca3f1b4ede4c30371002441c88c12187ed6, JetBrains JDK21.0.3+-12282718-b509.11, Gradle8.11/AGP8.7.3/Kotlin2.1.0, Android36/NDK27.0.12077973. Exact arguments, timings, exit codes, SDK metadata and source/tree are in receipts.json. Checkout lock SHA256 remains `42ae2ac40890be522f5f4600e61ad530a311edeb32c5096a6b0e6fddcb2fefa4`.

Full tests explicitly use `--exclude-tags=live_backend`, inherited live/define/registry settings are rejected, global test HttpOverrides and live guard remain intact. Synthetic login/debug lines in logs are in-memory adapters with example.invalid identities and REDACTED placeholders, not authenticated backend calls. Python bootstrap regressions exercise missing/partial native registrant, stale graph, disallowed upgrades and fail-closed conflicting environment.

No additional learning test was weakened or rewritten. Existing C tests cover positive typed pre/post Intro→saved-result discovery, assessment identity/duration, cross-type rejection, mutation rejection, compact accessible names/48dp targets and 320/390/768/1440 text200 word layout. Existing navigation tests cover keyboard focus; Android/shared tests cover auth/logout races, saved results, nullable/missing scores, independent 13-scene readiness and scoring/evidence integrity.

## Runtime evidence method

Ordinary Android artifact targets lib/main.dart; ordinary Web targets lib/main_web.dart. Separate fixture artifacts target existing test/par_001b/offline_app.dart and test/web_student/premium_visual_fixture.dart (explicit PHVR_STUDENT_QA_PRESENTATION=true). Fixture state is **SYNTHETIC**, not authenticated learner acceptance. Native fixture blocks external HttpClient and rejects non-GET operations. Web capture permits only GET/HEAD static requests to its task loopback origin; all other page requests are blocked before dispatch.

Native capture uses a new task-owned Pixel7 API35/Android15 x86_64 AVD and ADB screencap, never a widget gallery. Original PNGs are not edited. Web before uses the previously built accepted baseline fixture (source3c945cd, same Web source as B e46f525); captures are fresh, build provenance historical. Web after uses this candidate's freshly built fixture. Screenshot manifest identifies actual loaded JS/APK hashes, source, viewport and synthetic mode. Browser AX/keyboard testing is not physical screen-reader certification.

### Failure and recovery history

The emulator initially became offline after boot; a reconnect restricted to emulator-5578 restored device/boot-completed status. Airplane mode and disabled Wi-Fi were then confirmed. No global ADB reset or existing device alteration.

First browser navigation timed out; fresh-profile retry failed CDP discovery with ECONNRESET. Logs are retained, not counted as PASS. Gradle reported requesting 3.4GB with 1.3GB free; only task Chrome/emulator were stopped so builds could finish before runtime capture. No OS security settings changed. Initial fresh Chrome profile also logged background GCM registration warnings, separate from intercepted page traffic; no PharmVR credentials/login occurred. Later browser launch uses a blocked proxy except loopback. Do not interpret page interception as proof of zero system-wide background traffic.

## Measured gates

| Gate | Actual result | Exit / detail |
|---|---|---|
| Fresh pinned offline preparation | PASS | 0; 171 packages match lock; 11 generated native registrations |
| Python bootstrap regressions | 12 PASS | 0 |
| Named C typed fixture/AX/denial tests | 25 PASS | 0; 106.9 seconds; no skip |
| Full guarded offline Flutter suite | 350 PASS / 3 SKIP | 0; 94.6 seconds |
| Analyzer compared by severity/path/code/message | No additions or removals | exit 1; baseline/current 390 (23 warnings, 367 info, zero errors) |
| Ordinary Android debug | PASS | 0; 267.6 seconds; lib/main.dart |
| Ordinary Web JS release | PASS | 0; 147.7 seconds; lib/main_web.dart |
| Native synthetic fixture build | PASS | 0; 251.2 seconds |
| Web synthetic fixture build | PASS | 0; 380.8 seconds |
| Native API35 synthetic runtime | 12 successful PNGs | exit 0; phone 390x844 and tablet 768x1024 |
| Browser baseline/candidate/ordinary | 26 checks PASS; 12 PNGs | 8 + 13 + 5 checks; real Chrome renderer |
| Original source and bundled logo bytes | PASS | both logos match all four bundles |
| Ordinary fixture exclusion / APK plugin inventory | PASS | no five selected QA marker strings; all 11 native plugin classes plus registrant |
| Accepted/canonical worktree preservation | PASS | recorded HEAD/status snapshots unchanged |

Artifact hashes, internal file manifests, lock hash and exact receipts are in validation.json / artifact-manifests.json / receipts.json. All four artifacts were built at the immutable merge f7e4171, with the same unchanged lock. Ordinary artifacts remain distinct from synthetic capture artifacts. Targeted receipt records the additional named C fixture/AX/contradiction checks.

Browser warnings: original page attempts for Google Sign-In and a Roboto fallback font were blocked before dispatch. No backend API request attempts were seen; only local static GET/HEAD responses were accepted. This does not certify an externally isolated operating system. Service-worker bypass/cache disabling were capture controls, not a cache lifecycle acceptance test.

Capture harness corrections only: wait for ready semantics after enabling accessibility, and match observed grouped Intro accessible names by title prefix. Earlier timeout/assertion logs are retained as failed attempts. The accepted before-complete, after and ordinary receipts have no runtime exceptions. No product changes were made to get screenshots passing.

The emulator reports that an unreachable proxy is ignored. Therefore the proxy is NOT claimed as an isolation boundary. Airplane mode/Wi-Fi state and the fixture's no-network/GET-only adapters are the app capture controls. No ordinary Android app is run against a backend in this task.

## Determinism and release limits

Machine-local existing-cache reproducibility only. Clean-cache, independent-machine, physical Android, Quest, TalkBack/NVDA remain **NOT TESTED**. Native APK class inventory is checked separately from runtime screenshots. Original logo hashes and fixture exclusion are checked in ordinary bundles. No credential files, keys, browser profiles, caches, APKs or full application source archive enter the PM package.

Default Web bootstrap includes random service-worker version; .last_build_id also varies. No deprecated PWA strategy enabled and no SDK/vendor/generated artifact edited to force identical hashes. Existing default SDK worker unregisters/reloads; this task does not accept cache migration/update/rollback behavior.

### Native runtime outcome

Fresh API35/Android15 Pixel7-model AVD: Home, Journey, native scene sheet, Assessment Intro, saved pretest result and Back to Journey captured at both 390x844 and 768x1024. Twelve successful original PNGs; visible QA OFFLINE badge. Synthetic result is attempt 3, score100%, 1/1, duration18 seconds. Pretest completion disclaimer remains separate from posttest/module mastery. No assessment/VR mutation was invoked. Native app log has slow-frame warnings under software emulation; no performance certification is claimed.

The first restart remained offline. Supported software GPU mode with Vulkan disabled allowed boot; a System UI ANR then obscured the first launch. Its actual blocker PNG and failed receipt remain. Choosing Wait allowed all captures to complete with exit0. Airplane1/Wi-Fi0 were verified before install and after capture. The disposable AVD was shut down gracefully; existing user AVDs were untouched.

VISUAL-INDEX.html is a derived layout linking untouched PNGs. screenshots.json includes dimensions/hash/source and separates accepted captures from failed harness/blocker evidence. There are 24 successful native/browser screenshots, plus retained failed-attempt/blocker captures.

### Cleanup approval limitation

Candidate static servers PID48160 and PID39568 were stopped after exact command-line checks. Chrome's recorded task PID was already absent. Automatic approval review twice rejected stopping baseline static server PID52004 because it serves a historical fixture outside the new worktree. PM subsequently chose OPTION 2: leave PID52004/loopback5306 running and defer cleanup to the PHVR-NEXT-002C owner with identity verification and authorization. It was not stopped or taken over. This cleanup restriction does not change build/test/source results. No rejected action was executed.

## Artifact identity

Android SHA256 covers the complete APK; Web SHA256 below covers main.dart.js. Complete Web file manifests (including randomized bootstrap) are in artifact-manifests.json.

| Artifact | SHA256 |
|---|---|
| android-ordinary | `aa2d5e5696d753f9504ffd414545e2ca0575eabfbe8d7e996a71382a8bd82129` |
| android-fixture | `41df7cd9718afd2806913f750cba89e9ea665df030d9e7a38a9813df6a193f7e` |
| web-ordinary | `e71118e9075c104aa8985461ec760e564f8a949d1efcdb815b8c455d229dc965` |
| web-fixture | `dfa99fa528b90594d7897b8b9aad7182c0a4a489d7adc9f8180e3cb5615cffe8` |

## Security preflight and preservation

The exact origin was reverified as PRIVATE by authenticated GitHub metadata; GitHub connector access returned 404, so the existing Git credential helper was used in memory. No credential value was printed, saved or exported. No new credential/account was created. The separate existing Laravel `production` remote was not used or changed.

Outgoing source history contains the two reviewed input commits and this merge; changed-path union is exactly eight files, with no intersection. Every changed blob and task evidence text was scanned for private keys, PATs, JWTs, credential URLs and AWS keys; initial scan found none. Source patch and explicit staged path list receive final review before checkpoint. This is a scoped preflight, not a comprehensive repository-history audit.

All ordinary bundle fixture checks are negative; no QA artifact is substituted for an ordinary build. Secrets/credential stores, databases, browser profiles, SDK/build caches, APKs, full app source and Web distributions are excluded from the review package. Synthetic display identities and redacted in-memory test placeholders are not live credentials.

Canonical dirty status, accepted B/C/previous-integration status and C's historical dirty UI worktree are preserved. Generated desktop registrant line-ending-only changes were restored only in this new checkout after confirming empty normalized source diffs. Native ignored registrant was freshly generated and verified in APK classes.

## Open follow-up backlog

1. Explicit scene denial versus matching active session: **UNKNOWN/CONFLICT / BLOCKED** pending F/API policy and immutable B/C/E contract. Existing reproduction can pass as a discrepancy test; it is not a Resume grant. No eligibility/automatic-launch change.
2. External browser service-worker/cache migration, two tabs, update/rollback and logout isolation require a separate controlled policy ticket.
3. Signing custody/release fail-closed gate, explicit staging API/Web/XR origins and Android App Links/XR return remain OPEN. Debug signing uses the existing local debug identity; no release key retrieval or release package.
4. Physical Android/Quest/screen-reader acceptance and authenticated backend E2E remain OPEN. BE-001/BE-006 and all security/Hygiene holds remain. No login, attempts, submissions, VR sessions, DB changes or backend restart.
5. Existing out-of-scope English copy findings remain; no broad Web redesign/copy patch imported.

## Cross-client scenario matrix

| Scenario | Android / shared | Student Web | Acceptance boundary |
|---|---|---|---|
| 13 independent scenes, Unknown distinct from Locked | Existing offline regression PASS; source unchanged | Existing presentation tests PASS; source unchanged | Synthetic/offline only |
| Typed pretest/posttest Intro -> saved result | Shared identity validation and result/auth tests PASS | Positive fixture discovery/result tests PASS; browser IDs 37/38 and durations 18/24 verified | Server-owned discovery contract unchanged; no live read |
| Explicit denial + matching active session | Existing adapter discrepancy reproduced | Existing discrepancy test PASS | **Policy BLOCKED/UNKNOWN/CONFLICT**, not authorized Resume |
| Nullable score/readiness, historical pass versus current activity | Existing offline regression PASS | Named current activity/historical pass tests PASS | No fabricated grant/score/mastery |
| 200% text and navigation | Existing Android presentation tests PASS | 320/390/768/1440 layout tests PASS; 320 runtime capture | Physical assistive technology NOT TESTED |
| Keyboard/focus/back | Existing shared/widget regressions PASS | AX compact name once; Enter -> Learn; Escape focus restoration; Back -> Intro, runtime PASS | Desktop browser semantics only |
| Ordinary protected result route | Auth generation sources/tests unchanged | Ordinary release redirects to login; no fixture banner or API attempt | No authenticated live acceptance |
| QA fixtures isolated from ordinary artifacts | Markers absent in ordinary APK; all 11 plugins present | Markers absent in ordinary JS | Synthetic artifacts separately hashed |

No additional source fixes were needed. Integration imports the exact approved eight paths only; there is no duplicated UI foundation or new contract implementation.

## Rollback

Do not reset accepted worktrees. Review the new branch independently. If rejected, retain B/C accepted sources unchanged; any future code rollback must be a new PM-reviewed revert (merge mainline choice must be explicit), not history rewrite or force push. No main/master merge or deployment.

PHVR-NEXT-004B_READY_FOR_PM_REVIEW
