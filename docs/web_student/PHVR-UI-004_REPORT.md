# PHVR-UI-004 — Premium Student Web

## Status: PARTIAL — PM/Owner review; no private push

AGENT-C / STUDENT WEB · 12 October 2026. The visual implementation and technical regression evidence are available locally. **QA environment preservation failed during an incorrectly selected live E2E run.** This package is not a release or deployment approval. See [the incident report](PHVR-UI-004_SECURITY-AND-QA-INCIDENT.md).

## Source and ownership

- Repository: `farhamzah/pharmvr-flutter`; canonical checkout resolved from the workspace map.
- Independent worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-ui-004-student-web-premium`.
- Branch: `codex/phvr-ui-004-student-web-premium`.
- Exact base / current committed HEAD: `c93ba4ffed0354093743e3ff873752a06eb0a2e7`.
- Ancestry: `f52bddb2` Web saved-result recovery → `e03a211` Android pilot → `0e1906f` pilot evidence → `173e04a` Android polish → `c93ba4f` accepted evidence.
- Both accepted Web recovery `f52bddb2b61bad8a8bd98c2d55f8ee0ea5c2db5d` and tested Android `173e04ade7cbac0d1f92ba12cd9225b61183a281` are ancestors of the base.
- The new worktree started clean. Existing canonical and accepted worktrees were not modified.
- Implementation remains an **uncommitted local delta**. The portable package includes its patch and new source files. There is no new final commit SHA or remote SHA equality claim.

## Files changed

Owned presentation:

- `student_web_theme.dart`: aliases accepted shared Atlas tokens without modifying their definitions; bundled Sora/Manrope; visible focus and 48px controls.
- `student_web_shell.dart`: original logo, navy navigation, cyan active destination, Indonesian shell labels, responsive sidebar/drawer.
- `student_web_components.dart`: responsive columns, original conceptual brand illustration, reading stages, status and fact components.
- `student_web_premium.dart`: Dashboard composition, four Journey groups with 13 stable scenes, search, Assessment Intro layout.
- `student_web_pages.dart`: module composition and Indonesian Learn/Module labels; explicit empty status rather than claiming completion for an empty scene list.
- `student_web_workspaces.dart`: Assessment list/Intro presentation only. Existing start/submission functions and simulation logic remain unchanged.
- `student_saved_result_page.dart`: document-style authorized result, actual score/duration/attempt identity, existing retry and recovery behavior.
- `student_web_status.dart`: localized labels retaining nullable readiness, distinct pretest/VR/posttest facts and retake terminology.

Scoped tests and evidence are listed in the package manifest. Shared Dart, Android presentation, APIs, WebXR, configuration, dependencies and original assets have no delivered changes.

## Design

Reference: `PHVR-DES-002A_OWNER-REVIEW.zip` and accepted native UI-003B. The Web adapter reads `LearnerTheme.atlas*` values. Original logos and artwork are byte-identical. The artwork is labelled a conceptual PharmVR illustration, not a photograph or validated scene. Existing artwork distribution-rights confirmation remains an Owner concern before any later public release.

The primary Dashboard control opens the learner workspace; it does not start an assessment or VR session. Four learning lenses explain the learning experience without recording completion. Journey grouping is visual and does not become a prerequisite algorithm.

## Verification and limits

See [regression evidence](PHVR-UI-004_REGRESSION.md), [visual evidence](PHVR-UI-004_VISUAL-QA.md), and [rollback](PHVR-UI-004_ROLLBACK.md).

- 70 Student Web tests; 21 saved-result tests; 256 full offline tests passed.
- Analyzer: 433 baseline and candidate diagnostics, zero added, zero errors.
- Ordinary `lib/main_web.dart` Web release and Android debug build passed.
- Real authenticated Chrome screenshots at 1440, 1280, 1024, 768 and 390px; separate labelled deterministic saved-result/text-scale fixtures.
- Real BE-001 discovery is null. Positive saved results in this package are fixtures, not live Laravel acceptance. BE-006 health check failed; it was not restarted or modified.
- Mobile menu pointer behavior was checked. Chrome's AX tree did not expose its tooltip in this setup; full screen-reader acceptance remains open.
- The initial full-test command omitted `--exclude-tags=live_backend`, creating unwanted synthetic account/auth records in BE-001. Learning tables were preserved, but the environment-preservation gate is failed. No cleanup was attempted without PM direction.

## Backup and handoff

No commit, push, main merge, force push, deployment or production change. Private backup is withheld because required QA/security gates did not all pass. Stop here for PM/Owner visual review and disposition of the local QA incident.

## Portable review package

[PHVR-UI-004_OWNER-REVIEW.zip](PHVR-UI-004_OWNER-REVIEW.zip) contains 80 original Chrome screenshots, a linked HTML comparison viewer, the reports, test logs, source delta and rollback notes. ZIP integrity, member SHA-256 values and 152 viewer links were checked. Task-owned preview/Chrome processes were stopped; backend services were left running.
