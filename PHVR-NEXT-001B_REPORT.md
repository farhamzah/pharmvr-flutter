# PHVR-NEXT-001B / PHVR-FLT-INT-004 — Unified offline candidate

**READY FOR PM REVIEW — offline integration scope only.** Existing Resume contract contradiction remains **BLOCKED**. This is not a release, live-backend acceptance or deployment approval.

AGENT-B / Android + shared Flutter integrator. PM authorized continuation after the INT-004 environment-preparation stop. A fresh branch/worktree was created; the earlier blocked candidate and its artifacts remain preserved.

## Exact source

| Role | SHA / tree |
|---|---|
| Shared F / recomputed merge-base | `39b19aa1cd4e5f3e2aaaeb8e4edda6f7fac6bcbb` |
| F tree | `66f035e1a78b806f32b7370c59dfe98bff72785b` |
| Android B / first merge parent | `ab386f4faaf1794fe1788ae4142f6b106585c7c6` |
| Student Web C / second merge parent | `dfe94cdb89dd55e419ed8405dadffb880aa02901` |
| Tested merged source | `3c945cd3451c2035be6b392df7d47091365f8693` |
| Merged source tree | `1e9d2a6b990a44ffdd4f0beed1edbf4396c033a8` |

Repository `farhamzah/pharmvr-flutter`; branch `codex/phvr-next-001b-integration`; worktree `E:/Flutter/pharmvrpro/.worktrees/phvr-next-001b-integration`.

The local merge already reviewed by C was reused exactly, not reimplemented. Its tree is the exact union of B+C:83 B paths,491 C paths, zero intersection. All other1,894 baseline paths match F. Both source worktrees remained clean on their immutable SHA. Canonical dirty main was not edited/reset/cleaned. See [source inventory](qa-evidence/phvr-next-001b/source-inventory.json) and [complete path matrix](qa-evidence/phvr-next-001b/PATH-MATRIX.md).

**No product source edits in NEXT-001B.** The effective product patch contains the reviewed four Android and eight Student Web presentation paths plus their scoped tests. New candidate changes are QA/report artifacts only. Shared models/providers/auth/session/network/router, official assessment/readiness/scoring, Web Resume adapter, ordinary entrypoints, original assets, lockfile and QA-008 guards remain unchanged. [Preservation proof](qa-evidence/phvr-next-001b/preservation.json) · [effective patch](qa-evidence/phvr-next-001b/effective-product.patch).

## Environment reconciliation

Installed Flutter3.41.4 / Dart3.11.1 selects six SDK/test package versions different from the accepted lock. The initial INT-004 stop was reported. PM then authorized isolated continuation, keeping authority issues separately blocked. In this fresh worktree, actual offline dependency resolution was recorded and only the eight task-generated lock/registrant files were restored. All builds/tests ran `--no-pub`; the accepted product lock is unchanged.

Actual runtime versions: characters1.4.1, matcher0.12.19, material_color_utilities0.13.0, test1.30.0, test_api0.7.10, test_core0.6.16. This is disclosed SDK resolution, not a committed dependency upgrade. Exact F analyzer comparison used the same package resolution. Reproduction must use these recorded runtime versions; the accepted lock alone does not pin this host toolchain. [Resolution diff](qa-evidence/phvr-next-001b/sdk-resolution.patch) · [all runtime packages](qa-evidence/phvr-next-001b/runtime-dependencies.json).

## Tests and builds — same source SHA

| Gate | Result |
|---|---|
| Complete guarded offline suite | **339 passed /3 skipped** |
| B Android + C Web targeted suite | **108 passed** (subset of full suite) |
| Explicit denial-vs-Resume isolated fixture | **1 passed as reproduction; authority remains BLOCKED** |
| Analyzer exact F vs candidate | **390→390;0 new,0 removed;23 warning/367 info/0 error** |
| Android ordinary debug `lib/main.dart` | **PASS** |
| Ordinary Student Web JS release `lib/main_web.dart` | **PASS** |
| Explicit native fixture debug | **PASS** |
| Explicit Web fixture JS release | **PASS** |
| Ordinary APK/kernel + JS fixture marker exclusion | **PASS** |
| Actual native/browser offline capture | **PASS within matrix below** |

Analyzer exits reflect existing warnings/info, not zero diagnostics. No unrelated warning cleanup or test weakening. [Commands/exit codes/timing](qa-evidence/phvr-next-001b/gate-receipts.json) · [exact analyzer comparison](qa-evidence/phvr-next-001b/analyzer-comparison.json) · [reproduction instructions](qa-evidence/phvr-next-001b/REPRODUCTION.md).

### Artifact identity

- Ordinary Android APK SHA256: `52ee726e2baf146c902861102efc9c12760a3a085fc40f2f1836a4d016b8a0db`.
- Ordinary Web main.dart.js SHA256: `38687cd21531ca7d4a16d0368e81d3c0242cd4dc06d9a8a537a082055248749e`.
- Native fixture APK SHA256: `caa93f31fcea3f31d7d8d2ab5804542b156738d172932c10f9bd6b3835c72fb5`.
- Web fixture main.dart.js SHA256: `7a018d9078d022a30bb7e823a2dd2c00de4f72bcdbc590597dd4647ccc893946`.

All four were built from `3c945cd3451c2035be6b392df7d47091365f8693`. Final evidence-only checkpoint does not alter product/build inputs. Entire Web output file manifests are in [web-artifact-manifests.json](qa-evidence/phvr-next-001b/web-artifact-manifests.json); fixture exclusion evidence is [ordinary-fixture-exclusion.json](qa-evidence/phvr-next-001b/ordinary-fixture-exclusion.json). No signing-key retrieval or release signing occurred; no Wasm support is claimed.

## Actual runtime evidence

**53 new original screenshots: 17 Android, 36 Chrome.** [Screenshot index](qa-evidence/phvr-next-001b/SCREENSHOTS.md) · [dimension/hash/source manifest](qa-evidence/phvr-next-001b/screenshot-manifest.json) · [cross-client matrix](qa-evidence/phvr-next-001b/SCENARIO-MATRIX.md).

Android15/API35, disposable `PHVR_NEXT_001B`, emulator5574, Pixel7 configuration, SwiftShader,2048MB. Home/Journey/Intro at390×844 and768×1024;200% system font and long Indonesian Journey label; search no-match/clear; native scene sheet→Intro→saved result→Back Intro→Back Journey. Result shows synthetic100% and0m18s, with pretest completion explicitly separate from posttest/VR/mastery. Five navigation destinations remain visible. [Emulator identity](qa-evidence/phvr-next-001b/emulator.json) · [native flow receipt](qa-evidence/phvr-next-001b/android/flow-checks.json).

Real headless Chrome rendered Dashboard/Journey/Intro/results at390 and1440, drawer keyboard Enter/Space/Escape focus return at320/390/768, result refresh/back/forward,200% text, loading completion, null/error and Retry. Ordinary Web only tested empty login and protected saved-result redirect/refresh, without authentication. No browser runtime errors in receipts; blocked Google startup/font requests are explicitly recorded. [Browser summary](qa-evidence/phvr-next-001b/runtime-summary.json).

Native runtime uses an explicit test entrypoint rendering ordinary app/screens with in-memory provider overrides; it is **not authenticated ordinary-app acceptance**. Chrome learner screens are explicit synthetic QA builds. Original PNGs were not reconstructed or retouched. B/C historical screenshots remain provenance only, not substituted for these new captures. Physical Android, Quest, real screen readers and live Laravel: **NOT TESTED**.

First emulator boot became offline under build-time memory pressure; it recovered after stopping only its owned processes and restarting after heavy builds. Native hierarchy/row-locator and Chrome startup readiness retries are recorded, not silently reported as first-run success. Final filtered native Flutter/AndroidRuntime error log is empty. No product defect or product-source repair was required for these tooling issues.

## Contract boundary and peer review

Existing fixture: `is_unlocked=false`, `can_launch_vr=false`, Airlock `continue_vr`, matching active synthetic session7/playing. Shared `shouldResumeWebXr=false`; Web `sessionIntent=resume`. Reproduced without network/mutation. **BLOCKED pending F/API policy and immutable B/C/E contract.** No implicit grant, Start-gate substitution, route/auth change or session replacement. [Exact fixture and outcome](qa-evidence/phvr-next-001b/contract-blocker.json).

Agent C's bounded read-only receipt applies to the same immutable source SHA: GO for presentation-source integration, no new integration defect found; complete C Web source/tests/assets retained. C did not run or independently accept these new combined runtime tests. [Full C receipt](qa-evidence/phvr-next-001b/agent-c-review.json).

## Security, preservation and backup

BE001/BE006 remain HOLD. Zero QA login/account/token/assessment/VR/DB actions; no credentials obtained through QA DPAPI, no historical runner, reset, seeder or backend source edit. Test-level live guards precede IO; global HTTP block remains; every test command excludes `live_backend`. Fixture native adapter rejects writes, external HTTP is denied, and browser interception permits only task-local static GET/HEAD. No production data was read or changed.

Both original logo hashes are unchanged. PRIVATE origin and exact input refs were reverified through authenticated GitHub metadata without credential output. Outbound B/C/merge history and current QA/report content receive a scoped sensitive-material review before branch-only backup. [Security receipt](qa-evidence/phvr-next-001b/security-preflight.json).

Backup is limited to `codex/phvr-next-001b-integration`. Exact final checkpoint and live local/remote equality are recorded in the delivery `CHECKPOINT.json` / external `PHVR-NEXT-001B_CHECKPOINT.json`, after successful push; no equality is inferred from cached refs. No main/master merge, force push, deployment or production release.

## Files changed / risk / rollback

Changed product source in this continuation: **none**. New files: this report, INT-004 handoff report, and `qa-evidence/phvr-next-001b/` (logs,53-screen matrix where manifest is authoritative, source/artifact/security receipts and reproduction helpers). Full inherited B/C matrix linked above.

Remaining risks: unresolved Resume contradiction; no authenticated/live backend acceptance; disclosed SDK/runtime resolution differs from product lock; host emulator startup can be memory-sensitive; fixture screenshots cannot establish real learner progression or a completed VR journey. Offline scopes pass; these limitations remain explicit.

Rollback: continue using immutable F/B/C or tested merged source. If this candidate is later adopted and needs reversal, create a new reviewed revert; selecting merge parent1 preserves B and removes C. Never reset/clean accepted worktrees or rewrite history. Evidence-only commits can be reverted separately without changing application source. No release/deployment rollback is needed because nothing was deployed.

STOP FOR PM REVIEW.

PHVR-NEXT-001B_READY_FOR_PM_REVIEW
