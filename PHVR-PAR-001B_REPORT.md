# PHVR-PAR-001B — Android presentation implementation and offline UX regression

AGENT-B · 14 October 2026 · isolated candidate, **not a release or deployment approval**.

## Source and ownership

- Repository: `farhamzah/pharmvr-flutter`; canonical checkout `E:/Flutter/pharmvrpro` was not edited.
- Task checkout: `E:/Flutter/pharmvrpro/.worktrees/phvr-par-001b-android`.
- Branch: `codex/phvr-par-001b-android`.
- Exact source / parent: `39b19aa1cd4e5f3e2aaaeb8e4edda6f7fac6bcbb`.
- Accepted source tree: `66f035e1a78b806f32b7370c59dfe98bff72785b`.
- Git object, clean accepted UI-004A checkout, origin SHA and ancestry verified. UI-003B `c93ba4ffed0354093743e3ff873752a06eb0a2e7`, test-safety `dcfb6e92dd53b4b231474a0918470e039d32a6b4`, and UI-004A product `06db2b0ba6723d0a80a5827c6bcc33d7b7a66e49` are ancestors.
- Lease coordinated with Agent A for the four presentation paths below. C's existing and active worktrees were not modified. No shared model/provider/auth/session/router/network/theme, Student Web presentation, Laravel or WebXR change.
- References read: VIS-001 product vision, cross-platform contract, gap matrix/native captures; INT-001 source/authority inventory; DES-002A handoff; accepted UI-003B visual and regression evidence.

## Implemented product changes

| Product path | Evidence and correction | Authority preserved |
|---|---|---|
| `lib/features/learner/presentation/atlas_pilot.dart` | Home places current learning position, separated assessment/VR status and existing CTA before decorative illustration. Existing rights-cleared native artwork remains below the task. Journey adds a labelled, minimum 48 dp clear-search control and returns focus to search. | Same active-scene selector, route, CTA eligibility, 13 canonical groups/scenes and result-discovery entry. |
| `lib/features/dashboard/presentation/screens/main_shell_screen.dart` | Existing Android adaptive shell now covers all five destinations. At 700 dp, switching from Home/Learn to VR/Progress/Profile no longer changes rail into bottom navigation. Indonesian labels remain consistent. | Same five branch indices and `goBranch` behavior; Web branch and auth listeners unchanged. Existing theme consumed, no token changes. |
| `lib/features/learner/presentation/learner_screens.dart` | Empty VR journey now says readiness unavailable, instead of claiming every posttest passed. | Only empty-state copy changes; launch/posttest conditions and actions unchanged. |
| `lib/features/assessment/presentation/screens/assessment_intro_screen.dart` | Android metadata stacks in narrow/large-text layouts and wraps both columns on wide layouts. The long-duration fixture previously overflowed by 1207 px under linear 200% text scaling. A disabled action with no recommendation receives “Belum tersedia” instead of blank text. | Display only: no change to Intro parsing, saved attempt identity, scoring, readiness, callback or `enabled` calculation. |

Scoped harness/tests: `test/par_001b/offline_app.dart`, `offline_fixture.dart`, `android_presentation_test.dart`.

## Screen audit and preserved behavior

| Screen | Audit / disposition |
|---|---|
| Home | Real baseline/candidate render; one existing authorized contextual action retained. Illustration moved below it per VIS task priority. No fabricated KPI, assignment or mastery. |
| Learn / Journey | All 13 canonical scenes retained; independent Unknown and Locked remain separate. Search-empty recovery improved. Scene detail and completed-pretest entry retained. |
| VR | Empty-state false completion fixed; device/launch/readiness authority untouched. No session created. |
| Progress | Existing completion, assessment, VR and remediation sections retained. Unknown score and mastery wording preserved; adaptive shell unified. |
| Profile | Existing identity/settings/logout UI retained. Adaptive shell unified. No auth implementation change. |
| Assessment Intro | Long Indonesian metadata/200% overflow corrected; unavailable action labelled; visible “Lihat Hasil” retained. |
| Saved Result | Existing authorized Intro discovery → result route/read exercised with synthetic read-only contracts. Score 100, duration 18 seconds, final attempt status and pretest disclaimer are fixture facts, **not live learner evidence**. No Result source changes. |

## QA and provenance

See [native evidence index](qa-evidence/phvr-par-001b/SCREENSHOTS.md), [provenance](qa-evidence/phvr-par-001b/provenance.json), [analyzer comparison](qa-evidence/phvr-par-001b/analyzer-comparison.json), [commands](qa-evidence/phvr-par-001b/COMMANDS.md), and [original logo hashes](qa-evidence/phvr-par-001b/logo-manifest.json).

Screenshots are actual Android emulator framebuffers, not widget galleries, HTML, or reconstructed images. The isolated test entrypoint renders the existing `PharmVrApp`, ordinary router, shell and product screens with memory-only providers/transport. The visible QA OFFLINE marker identifies synthetic evidence. This does not constitute authenticated `lib/main.dart` acceptance. Both ordinary entrypoints are separately built.

Device profile: fresh disposable Pixel 7 configuration, Android API 35 x86_64 Google APIs Play Store image; software graphics. Phone 390×844, tablet 768×1024, and boundary 700×1000 at 160 dpi. Android font scale 2.0 is tested natively; widget tests additionally use linear `TextScaler(2)` (Android native scaling can be nonlinear). Long Indonesian labels, unknown/denied/available fixtures, empty/error/Retry/loading, original logo and native modal/back behavior are included. **Physical Android and Quest: NOT TESTED.**

Initial 1536 MB emulator boot became offline; recovery used only this task's AVD with 2048 MB. A real System UI ANR during first boot is retained separately as a limitation. Subsequent screens were captured only after boot completion and accessibility-text verification. Occasional `am start -W` timeout was followed by verified rendered content; a launch command alone was not counted as a render PASS.

### Regression/build results

Final results and exact logs are in `qa-evidence/phvr-par-001b/logs/` and `verification.json`.

- Full guarded offline suite: **325 passed / 3 live suites skipped**, exit 0. All existing tests retained; 18 scoped cases added.
- Stable harness against exact baseline: **13 pass / 4 fail**, reproducing empty VR, 700 dp navigation, absent clear-search, and Intro overflow. Early harness/deferred-load errors were corrected before this valid baseline comparison.
- Baseline and candidate analyzer set: **390 diagnostics = 23 warning / 367 info / 0 error**, zero added diagnostics. Older 433 counts belong to earlier checkpoints, not this baseline.
- Ordinary Android debug and ordinary Student Web release builds: **PASS**, final rerun after the disabled-label correction. Android 33.0 s; Web compilation 96.1 s.
- Existing auth/session, saved-result, readiness, Start/Resume, 13-scene and Student Web offline regressions retained. No existing test weakened.
- Both original logo files unchanged byte-for-byte. No dependency added; Flutter-generated lock/plugin churn restored only in this task checkout.

## Shared/API needs for F and PM — no implementation here

1. Existing `_activeScene` / `activityRoute` precedence can suppress activities after a historical posttest pass; determine current-session Resume authority independently. This task retains accepted selectors and gates.
2. Agent C's offline reproduction on the same base: explicit denial (`is_unlocked=false`, `can_launch_vr=false`) plus matching in-progress session yields shared `shouldResumeWebXr=false` versus existing Web `sessionIntent=resume`. Source: `E:/Flutter/pharmvrpro/.worktrees/phvr-par-001c-student-web/docs/web_student/par-001c/BF-RESUME-CONTRACT-REPRO.md`. This is an inconsistent synthetic payload reproduction, not live acceptance. F/PM must establish explicit-denial precedence and issue an immutable adapter receipt; do not substitute START grants for valid Resume authority.
3. Missing readiness/recommendation behavior still requires the API decision. Only the already-disabled Android control gets readable copy here; no new eligibility fallback is introduced.
4. Backend content encoding issues remain backend/content work; no global text replacement.

BE-001 and BE-006 authenticated QA remain HOLD. No live auth, account creation, attempt start/submit, VR creation/completion, database access, reset, seed or learner-data mutation was performed. No claim is made about all 13 live scenes being ready or the January 2027 release gate being satisfied.

## Security, backup and rollback

Origin was authenticated and verified private (`farhamzah/pharmvr-flutter`). Only the task branch may be pushed after the final gates. Test transport has no IO adapter; `HttpClient` creation is blocked, writes are rejected before transport, and no credentials/tokens are loaded. Emulator networking is disabled. Builds, SDK/AVD files, caches, local credential material and temporary logs are excluded from the checkpoint. Published logs/patch/manifests are checked for secrets.

See [security and checkpoint receipt](qa-evidence/phvr-par-001b/SECURITY.md). The exact post-commit SHA and local/remote equality are recorded in CHECKPOINT.json in the portable review package, as described there. No main/master merge, force push, deployment or production configuration change.

Rollback: select the accepted parent `39b19aa1cd4e5f3e2aaaeb8e4edda6f7fac6bcbb` in a separate clean checkout, or revert the isolated presentation commit through PM's normal review flow. No data rollback is needed. Discard only this task's fixture APK/AVD when no longer needed; accepted worktrees remain intact.

**Scope-ready for PM presentation review only; remaining API/security/runtime release gates are open.**

PHVR-PAR-001B_READY_FOR_PM_REVIEW
