# PHVR-UI-004A — Premium Student Web safe integration

AGENT-C / STUDENT WEB · 13 October 2026 · **STUDENT_WEB_PREMIUM_READY_FOR_OWNER**

Ready for PM/Owner visual review, with the limitations below. No production acceptance, merge or deployment is implied.

## Source and scope

- Repository: `farhamzah/pharmvr-flutter`.
- Branch: `codex/phvr-ui-004a-safe-integration`.
- Worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-ui-004a-safe-integration`.
- Accepted parent: `dcfb6e92dd53b4b231474a0918470e039d32a6b4` (complete QA-008).
- Its parent: `c93ba4ffed0354093743e3ff873752a06eb0a2e7`; Android pilot `173e04ade7cbac0d1f92ba12cd9225b61183a281` and accepted Web recovery `f52bddb2b61bad8a8bd98c2d55f8ee0ea5c2db5d` are ancestors.
- Final delivery commit and live local/remote equality are recorded in `DELIVERY.json` inside the portable review ZIP. This avoids placing a commit's own SHA inside that commit.

## Delivered

Recovered the premium Dashboard, grouped 13-scene Journey, module workspace, Assessment Intro and saved-result presentation from UI-004. Atlas colors refer to the accepted shared Android constants; bundled Sora/Manrope and original PharmVR logos remain unchanged. Seven destinations and existing learner URLs remain intact.

Fixed the mobile accessibility defect: nested route semantics no longer suppress the shell. Menu controls expose button role and expanded state, the drawer has a named close control, and Escape returns focus to the opener. Destination selection closes the drawer. Narrow-screen title and drawer spacing accommodate 320 px and 200% text without suppressing the requested text scale.

No shared Flutter model/provider/auth/API, Android presentation, Laravel or WebXR source was modified. START/RESUME decision code, router/session-generation gate and canonical pre/post adapter are identical to the accepted parent.

## Acceptance summary

| Gate | Result |
|---|---|
| Direct `flutter test` | 307 passed, 6 skipped, zero failures |
| Direct `flutter test --no-pub` | 307 passed, 6 skipped, zero failures |
| Accepted `scripts/Test-Offline.ps1` | 307 passed, 3 skipped, zero failures |
| Student Web suite | 76 passed |
| Targeted saved-result suite | 21 passed |
| Nested-route AX regression | 4 passed; 320/390/768/1440 at 200% text |
| Analyzer | 390 existing diagnostics, zero errors, zero added diagnostics |
| Ordinary Web release | PASS, `lib/main_web.dart`, QA flag absent |
| Separate fixture Web release | PASS, explicit test entry and QA flag |
| Android debug regression build | PASS; no new native device smoke claimed |
| Chrome | Actual rendered screenshots and AX checks; deterministic local fixtures only |
| Original worktree | 129 file hashes and Git status preserved |
| QA-008 guard | All eight safety files unchanged |

Exact commands, logs, artifact hashes and checks are in [Regression](PHVR-UI-004A_REGRESSION.md) and `evidence/ui-004a/`. No live E2E suite ran. Counts are measured on this integration, not copied from either parent task.

## Limits requiring Owner awareness

- BE-001 authenticated QA remains **ON HOLD**. No BE-006 permission was used. No new live Laravel acceptance is claimed; QA-006A is historical evidence only.
- Browser result values, statuses and identity are deterministic fixtures, clearly labeled on screen. They are not new learner records or backend observations.
- Chrome AX tree and keyboard checks passed; NVDA/JAWS/VoiceOver/TalkBack testing was not performed. Full screen-reader acceptance is **NOT TESTED**.
- Shared startup code attempted Google sign-in and fallback font downloads. The Chrome guard blocked these before dispatch. All received application responses were local static assets on 5275; no backend requests occurred. Shared startup configuration was not changed.
- At 320 px/200% the long result, score and headings reflow vertically and require scrolling. The portable evidence includes this rather than hiding it.
- The existing pharmaceutical hero is a conceptual illustration, not evidence of a validated facility. Owner judgment on visual suitability remains pending.

## Review and rollback

Open `index.html` in the portable ZIP for comparisons and desktop/tablet/mobile galleries. UI-004 historical live screenshots and current fixture screenshots are explicitly separated; differing data makes those historical comparisons contextual, not pixel-equivalent.

Rollback: retain this branch/worktree for recovery and choose a new checkout at the accepted parent `dcfb6e92…`. If later integration is rejected, revert only this task's presentation/tests/docs commit through PM review. Do not remove QA-008, undo BE-007 containment, reset databases or alter the original UI-004 checkout.

**Stop for PM/Owner review.**
