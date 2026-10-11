# Premium Native Android — Home and Journey Pilot

Task: PHVR-UI-003 | AGENT-B / ANDROID + SHARED FLUTTER | 2026-10-11

Repository: `farhamzah/pharmvr-flutter` (authenticated origin verified PRIVATE).

Isolated branch: `codex/phvr-ui-003-android-pilot`.

Worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-ui-003-android-pilot`.

Base: `f52bddb2b61bad8a8bd98c2d55f8ee0ea5c2db5d`.

Previous Android acceptance / merge-base: `b6e60a82c9d9044ae0dd13e04840a26764a72721`.

Source checkpoint: `e03a211ed81ce1f7adb89176c8ee0733459e9098`.

## Outcome

**ANDROID_PREMIUM_PILOT_READY_FOR_OWNER** — stop for owner visual acceptance.

Limited native Atlas pilot for owner visual acceptance. This is not full product approval or a production release. No deployment or main/master merge was performed.

## Source and ownership

The workspace repository map, agent ownership, workspace rules, startup instructions and `E:/Flutter/AGENTS.md` were read before implementation. Agent-B owns Android and the scoped Flutter presentation integration. The accepted source worktree was clean. The canonical checkout contains unrelated work and was not edited. The new worktree started clean at the exact private-origin base above.

`b6e60a8` is an ancestor of `f52bddb`; the only intervening commit is the accepted Student Web saved-result recovery. The pilot inherits it unchanged. No reviewed fix was manually reimplemented.

## Implemented scope

- Home: original logo header, localized welcome, server-backed current learning position/action, four explanatory learning modes, separate assessment/VR records, backend completion summary, contextual VIRA and VR tools.
- Journey: all 13 canonical rooms, local search, four visual process groups, numbered room rows, independent status chips and a native inspection sheet. Grouping is visual only and adds no prerequisite.
- Scene sheet retains server-authorized activity navigation and the completed-pretest result entry. Unknown rooms remain inspectable without receiving fabricated activity access.
- Atlas light colors and typography are scoped through the existing `LearnerTheme` layer. Exact supplied Sora and Manrope files are bundled with OFL licenses. Existing PharmVR logos are unchanged and byte-identical to the approved ZIP.
- Five native destinations remain. Bottom navigation below 600 dp, compact rail from 600 dp, expanded rail from 840 dp at ordinary text scale. Native SafeArea protects system status/navigation bars.
- Minimum 48 dp button targets, scrollable sheets, wrapping text and full-width records at large font.

## Exact implementation paths

- `lib/core/theme/learner_theme.dart`
- `lib/features/dashboard/presentation/screens/main_shell_screen.dart`
- `lib/features/learner/presentation/learner_screens.dart`
- `lib/features/learner/presentation/atlas_pilot.dart` (new part)
- `lib/features/learner/presentation/atlas_components.dart` (new part)
- `pubspec.yaml` (approved font registration only)
- `assets/fonts/Sora.ttf`, `assets/fonts/Manrope.ttf`, `assets/fonts/Sora-OFL.txt`, `assets/fonts/Manrope-OFL.txt`
- `test/features/learner/learner_screens_test.dart`

Four PHVR-UI-003 reports and the allowlisted `qa-evidence/phvr-ui-003/` files provide review evidence. Shared assessment/auth/readiness models, providers, repositories, routing contracts, Student Web presentation, Laravel, WebXR, official evidence and deployment configuration are unchanged.

## Verification

See [regression](PHVR-UI-003_REGRESSION.md), [native screenshots](PHVR-UI-003_NATIVE-SCREENSHOTS.md), and [visual parity/deviations](PHVR-UI-003_VISUAL-PARITY.md).

- Full offline suite: 241 PASS, including Android/shared, authentication lifecycle, saved-result recovery and Student Web tests.
- Android ordinary debug `lib/main.dart`: PASS.
- Ordinary Student Web release `lib/main_web.dart`: PASS.
- Analyzer: exactly 433 baseline diagnostics, 25 warnings / 408 info / 0 errors; zero added or removed diagnostics after ignoring source line shifts.
- Actual API 35 emulator: authenticated Home/Journey, phone/tablet, loading, empty search, unavailable/denied readiness, offline retry, large Indonesian text/font and saved result navigation.

## Data and security

Only the approved disposable Laravel QA instance and synthetic Android identity were used. Credentials came from the existing Windows DPAPI helper and were never saved in the repository or reports. All assessment/result/readiness operations were GETs. No assessment start/submit, answer write, VR session creation, evidence generation, seeding or database reset was performed. Learning-table fingerprints and temporary-token cleanup are recorded in the evidence. One token left by the interrupted emulator session was revoked by exact token ID, creation timestamp and synthetic-account ownership using the existing guarded QA bootstrap. This affected only authentication metadata, not learning data or backend source.

Security preflight covers explicit changed paths, original asset hashes/licenses, accidental secret patterns, prohibited source directories, binary allowlist and diff whitespace. Emulator images, local design extraction, build outputs and SDK-generated file churn are excluded from backup.

## Remaining boundaries

- QA contains three seeded modules; only Hygiene/Gowning intersect the canonical journey. Missing readiness remains Unknown; 13 populated production scenes were not invented.
- No physical Android device, TalkBack session, production backend, real learner, actual VR learning session or production release was accepted by this work.
- DES-002A is a light-theme direction. Dark-theme reconciliation and the other native screens remain outside this limited pilot.
- Existing synthetic content has a mojibake sequence in its backend title; screenshots retain the real response. Backend content was not edited.
- Emulator initially went offline under concurrent build/memory load. Software rendering and sequential final runtime QA were used; no OS security settings or user AVDs were modified.

## Rollback

Reject or stop using this isolated branch; accepted branches/worktrees remain intact. To compare, create another isolated worktree at the exact base above. For local runtime rollback, sign out and reinstall an accepted ordinary debug APK. No database rollback is needed because learning data was preserved. Do not force-push, rewrite history or reset accepted worktrees.

## Owner gate

Stop here for owner visual acceptance of the limited Home/Journey pilot. No additional screen rollout is authorized by this report.

## Private backup

The implementation checkpoint above is followed only by the report/evidence commit. Push is restricted to `origin/codex/phvr-ui-003-android-pilot`; the final branch SHA and equality verification are returned in the task completion message. No merge or deployment is performed.
