# PHVR-ANDROID-002 — Unified Golden Android UI

**Owner:** AGENT-B / ANDROID
**Repository:** `E:\Flutter\pharmvrpro` (`farhamzah/pharmvr-flutter`)
**Isolated checkout:** `E:\Flutter\pharmvrpro\.worktrees\phvr-android-002`
**Branch:** `codex/phvr-android-002`
**Accepted baseline:** `96b7fbec16f59390b342d077800507271a5347d2`

## Changes

- Mapped the proposed PHVR-ARCH-002 light palette, type, radii, spacing, and minimum 48 logical pixel controls into `lib/core/theme/learner_theme.dart`, the single source for new Android tokens. Flutter Web continues to use its existing theme.
- Added a provisional dark mapping in that same layer so the existing Appearance preference remains functional. ARCH-002 does not specify dark colors; owner review is required for that mapping.
- Rebuilt Android Login, Assessment Intro, Questions, Result, VR Readiness, and Appearance presentation. Assessment scoring, repository calls, secure launch path, and backend eligibility decisions are unchanged.
- Made the five-destination Android shell use native Material navigation. Home, Learn, VR, and Progress now use the same token layer and a centered tablet content width; Profile uses the same reading width.
- Kept pretest completion, posttest passage, VR verification, module completion, and mastery wording distinct. The Result screen treats a completed pretest as completion even when its score is below the posttest pass threshold.
- Prevented a previous scene's VR eligibility from remaining visible while another scene loads, and ignored a late response for an older scene.
- Added Indonesian UI labels for the selected locale on the priority flows. Backend-authored course titles, questions, and readiness labels remain source data; no client translation is used to make unvalidated scientific content appear official.

## Verification

- Actual Android emulator images at **1080×2400 / 420 dpi** and **1600×2560 / 320 dpi**: [visual QA matrix](ANDROID-002_VISUAL_QA.md).
- Offline Flutter tests and exact baseline analyzer comparison: [test results](ANDROID-002_TEST_RESULTS.md).
- Security preflight and network/storage isolation: [security report](ANDROID-002_SECURITY_REPORT.md).

The QA gallery uses synthetic learner fixtures and rejects HTTP requests. It does not establish live backend or physical device integration PASS. No production data was changed.

## Contract decisions and remaining review

- PHVR-ARCH-002 is marked **PROPOSED_FOR_PM**. Its light values are used as the task reference, while the dark palette is a provisional mapping. PM/design owner should approve or revise the dark palette and any platform-specific token differences.
- Existing backend-provided scientific/course content and older nonpriority Android settings pages were not rewritten in this presentation pass. Their content and full locale coverage need separate owner review.
- No merge or deployment was performed.

## Rollback

The work is isolated to `codex/phvr-android-002`; the accepted baseline remains at `96b7fbec16f59390b342d077800507271a5347d2`. Revert the task branch or omit its merge to retain the baseline.
