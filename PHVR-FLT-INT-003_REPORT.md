# PHVR-FLT-INT-003 — Unified Flutter candidate

AGENT-B / SHARED FLUTTER INTEGRATOR · 2026-10-10

## Candidate and source ancestry

- Repository: `farhamzah/pharmvr-flutter`; authenticated GitHub API confirmed `private=true`.
- Isolated worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-flt-int-003`.
- Branch: `codex/phvr-flt-int-003`.
- Base and merge-base: `853b5d73b4c84e2fa2e023f003a59092bd2ebf6a`.
- Android parent: `5bf3952937331d2e8b777a639dbd4af76b96183e` (direct child of base).
- Web parent: `309ae2823714f8ee525bd8aff1d4c6c47e3db63f` (parent `12d0b55b7653817eb3742d86cf07c71d114c6faf`; base ancestor).
- Reviewed merge: `b8940733e39ba0c32bff35f3095a0aedee1433a6`; exact parents Android then Web. No conflicts; changed-path intersection empty.
- Authentication source checkpoint: `78056b7ef97ee87a409a320427e55de781dce8f9`. This is the source used by the emulator evidence; the subsequent evidence checkpoint changes reports/evidence only. The final full checkpoint and remote equality are supplied in the owner handoff after the final verification run.

All three requested objects were checked against authenticated private origin. Accepted worktrees had no tracked modifications; known Android QA scratch/AVD files were preserved. No accepted worktree was edited. Reviewed Android validator and Web Assessment Intro fixes were integrated with Git, without reimplementation. Full inventories: [integration-inventory.json](qa-evidence/phvr-flt-int-003/integration-inventory.json).

## Changes

Session generations bind requests, restoration, login, logout and async provider work to their originating identity. Explicit logout closes local authentication before awaiting network cleanup. Current authenticated 401 still expires the current session; old responses cannot expire or populate a newer session. Persistent token writes/deletes are serialized. Secure-storage fallback in ordinary HTTP and certificate/WebXR launch paths was removed to prevent resurrecting a closing session.

Account-owned caches reset at identity boundaries, including Web session adapters. Imperative async operations check their original generation before publishing state. Profile clears its old user; saved-news keys are scoped by user ID. Android protected deep links redirect to login; existing Student Web gates and Start/Resume authority remain intact.

An actual emulator startup exposed a provider mutation during Splash widget construction. Restoration now starts after the first frame; a widget regression covers ordinary startup. No changes were made to Student Web presentation after the reviewed merge, shared assessment models, official scoring, evidence, backend, WebXR runtime or authentication requirements.

## Verification

| Gate | Result on source candidate |
|---|---|
| Full offline Flutter suite | 168 passed, 0 failed; live_backend excluded |
| New deterministic lifecycle coverage | 18 tests, including A–F/J, restoration and startup |
| Certificate stale/closed-session tests | 2 added; passed |
| Student Web / Android / shared regressions | Included in the full offline suite |
| Android ordinary debug build | PASS, `lib/main.dart` |
| Student Web ordinary release build | PASS, `lib/main_web.dart`; JS build, not a Wasm claim |
| Analyzer comparison | 433 = baseline 433: 0 errors, 25 warnings, 408 info; zero normalized added/removed diagnostics |
| Security preflight | 117 outgoing text/image paths inventoried; zero high-confidence secret matches; images manually reviewed |
| Git whitespace check | PASS |

Final gates are repeated from one final evidence checkpoint before private backup. See [dual-client QA](PHVR-DUAL-CLIENT-INTEGRATION-QA.md) and [lifecycle regressions](PHVR-AUTH-LIFECYCLE-REGRESSION.md).

## Authenticated observations

Ordinary Android API 35 emulator login succeeded against disposable PHVR-QA-BE-001 using the synthetic Android account retrieved through its DPAPI helper. Home, Learn/journey, Profile, VR/readiness and Progress rendered. Explicit logout returned HTTP 200; a subsequent anonymous `/home` 401 did not display Session expired. No crash or Flutter error was observed in the collected current-process metadata.

Data inventory remained: one completed attempt, one saved answer, one progress record, zero Android VR sessions, zero verified sessions, zero handoffs and zero active tokens. Two temporary tokens were issued (ordinary app login and separate result API read) and revoked; token sequence/last-use metadata may change. No pretest resubmission, account seeding, database reset or official evidence creation occurred.

BE-004 overlay was verified at backend checkpoint `1930d7fdaa3da4825da8ead7e4d664d3fab9304d`. A separate authenticated GET of retained attempt 2 returned 200, completed, score 100, passed true, duration 18 seconds, total_questions 1, immutable snapshot provenance. This is API evidence, not an ordinary-app result-screen acceptance.

## Remaining gaps

- Controlled late old-session 401 and A-to-B switch were verified deterministically, not with a live timing injector. Installed debug VM evaluation lacked a compilation service even after attachment.
- Ordinary-app result recovery UI remains untested: cold navigation lacks retained attempt state, and the debugger could not invoke `loadResult(2)`. No attempt was recreated to bypass this limitation.
- Runtime smoke used a 390×844 API 35 emulator, not a physical device or a full new tablet visual acceptance. Web browser visuals remain the reviewed inherited evidence; current Web widgets/build were retested.
- QA backend has three seeded modules, not a complete canonical 13-scene dataset. Progress endpoint reports 12 recorded scenes while Home reports three modules; those distinct backend denominators remain unchanged. Progress shows no aggregate score despite the retained individual pretest score; no score was fabricated.
- No validated WebXR session or complete VR learning journey was performed. Google OAuth and real-device secure-storage failures were not exercised live.
- If backend logout fails, local access still closes and a safe warning reports that remote revocation was not confirmed. Secure-storage deletion failure is surfaced for retry; no claim that unavailable platform storage can be erased successfully.

## Security and rollback

Private origin was checked through authenticated GitHub metadata. Only `codex/phvr-flt-int-003` is eligible for push; the unrelated configured `production` remote is not used. No password, bearer token, DPAPI material, handoff secret, database, AVD data, local VM URL or debug-attach log is included in backup. Debug fixture credentials are synthetic. No dependency upgrade or generated plugin drift is retained.

Rollback: stop reviewing/installing this candidate and reinstall the accepted baseline/Android artifact if needed. Accepted branches/worktrees remain intact. Any subsequent reversal must be a new commit on a candidate branch; no history rewrite or database rollback is required. No main/master merge or deployment was performed.
