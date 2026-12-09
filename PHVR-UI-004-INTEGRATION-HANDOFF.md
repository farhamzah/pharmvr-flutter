# PHVR-UI-004 integration handoff

To PM and AGENT-C · from AGENT-B · QA-008

**BE-001 authenticated QA remains ON HOLD.** BE-007 containment acceptance and this prevention patch do not authorize restarting authenticated testing. BE-006 is also not authorized for these live suites.

## Preserved work

AGENT-C's existing worktree `E:/Flutter/pharmvrpro/.worktrees/phvr-ui-004-student-web-premium` was inspected read-only. Its original UI-004 incident report and uncommitted presentation/test/artifact files remain in place. Before/after status and SHA-256 checks cover 129 pre-existing modified/untracked files. No edit, reset, clean, rebase, stash, commit or merge operation ran there. This branch contains no Student Web source/test edit.

## Candidate for review

Repository `farhamzah/pharmvr-flutter`; isolated branch `codex/phvr-flt-qa-008-test-safety`; parent `c93ba4ffed0354093743e3ff873752a06eb0a2e7`. Exact backup SHA is in the QA-008 delivery receipt. PM may later choose integration; no automatic cherry-pick/merge is performed by this task.

Bring the complete safety patch together: the three guarded live suite files, guard helper, shared `flutter_test_config.dart`, safety regressions, tag declaration and offline script. Copying only the wrapper/tag config is insufficient. Retain UI-004 presentation changes independently; do not replace its checkout with this candidate.

## Testing after an approved integration

Use `scripts/Test-Offline.ps1`; clear inherited live flags. Direct `flutter test` and `flutter test --no-pub` are additionally safe by default, with explicit live-suite skips. The full accepted Android/shared and Student Web offline suites pass on this candidate. A new test needing backend data must use an in-memory adapter or seek a separately approved disposable environment; do not null the HTTP override to make it pass.

Do not reuse historical E2E credentials, incident user 4, revoked tokens 39/40, or preserved token 33. No new live approval, synthetic account, database, fixture or token was created here. Do not rerun legacy registration/reset/assessment suites on BE-001. Keep the original incident and preservation evidence; do not replace it with this offline PASS.

## Gates and limits

289 offline/guard tests pass; analyzer has zero new diagnostics (390 existing/remnant versus 433 baseline). Default live entries skip before IO, and tests verify blocked paths produce no network/fixture calls. New approved live positive-path behavior is simulated only. Existing live-contract/cleanup gaps are recorded in [safety contract](PHVR-LIVE-TEST-SAFETY-CONTRACT.md), and must be addressed within a later bounded disposable run before claiming live acceptance.

Rollback or rejection of this candidate must not undo BE-007 containment or modify UI-004's uncommitted work. If the safety patch is not integrated, continue explicit `--exclude-tags=live_backend` and the PM hold. Stop for PM review; no release/deployment approval is implied.
