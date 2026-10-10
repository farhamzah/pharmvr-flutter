# Saved-result contract QA

Task: PHVR-FLT-QA-005A | AGENT-B / ANDROID + SHARED FLUTTER | 2026-10-10

Repository: `farhamzah/pharmvr-flutter`  
Branch: `codex/phvr-flt-qa-005a-result-ui`  
Worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-flt-qa-005a-result-ui`  
Accepted base: `e40ff552e9c1a50a34bd3a2533f174914d6eeb8e`  
Tested source checkpoint: `f3f5326ca719d7d8e9c5515334b3e3674aa87a4e`  
Disposable backend source: `ff5435039665bbc5b3e5c768e0ea39ba962a2d2e`

## Verified live source/runtime

`GET http://127.0.0.1:8000/up` returned 200 and `X-PhVR-QA-Environment: PHVR-QA-BE-001`. Runtime database identity is the disposable SQLite file under `E:/PharmVR-QA/PHVR-QA-BE-001/data`; no production API/database was used.

Runtime BE-005A files match the accepted handoff hashes:

- `AssessmentResource.php`: `4776B6AB186F35E7A3DCFEA30AFE525DC73E76CD7942F86EA43C864AEE1D9BB4`
- `AssessmentResultDiscovery.php`: `2A1BED455C7FAD9D0352C1FBE3FF0EE0E454AA89B5FCF3BC3B84AF6AB05F5B72`

The separate QA source checkout was clean at the exact BE-005A SHA. It is not the canonical Laravel Git checkout; no Laravel changes were made.

## Actual read sequence and allowlisted metadata

| Request | Status | Observed metadata |
|---|---|---|
| POST `/auth/login` | 200 | Synthetic Android identity, DPAPI credential, temporary token retained only in memory/ordinary secure storage |
| GET `/assessments/hygiene/pre_test` | 200 | Assessment 1, type `pretest`, module `hygiene`, total_questions 1 |
| Intro `attempt_info.latest_completed_result` | present | Server observed ID 2, status completed, attempt_number 1 |
| GET `/assessment-attempts/{discovered_id}/result` | 200 | Same attempt and assessment, module hygiene/type pretest, completed, 100, passed true, duration 18 |
| Result integrity | verified | `captured_complete`, `immutable_attempt_snapshot`, snapshot_version 1 |
| POST `/auth/logout` | 200 | Temporary auth token revoked |

ID 2 is recorded only as observed QA evidence. The production client never hardcodes, guesses, persists globally, or derives an attempt ID. Test fixtures deliberately use different IDs. Route segments `pre`/`post` remain Android presentation values, mapped to API `pre_test`/`post_test`.

## Client validation

- Optional absent/null discovery reference is accepted without fabricating zero.
- Non-object, non-integer/non-positive attempt ID, unsupported nonfinal status, or non-integer/non-positive attempt ordinal is rejected.
- Discovery is tied to the requested Intro module/type and positive assessment identity.
- Result GET independently authorizes ownership. The client then compares returned attempt ID, assessment ID, module slug, normalized assessment type, final status and ordinal with the fresh Intro.
- Required backend score/passed/summary values retain strict parsing. Negative duration is rejected, not clamped into a fabricated official result.
- Saved result requires completed timestamp, score in [0,100], captured-complete immutable snapshot provenance and positive snapshot version.
- A newer failed final result remains failed and uses its own passed flag and score even when Intro records historical `has_passed=true`.

## Stale and unavailable contract states

Null/absent → no saved result. HTTP 404 → inaccessible/foreign/stale. HTTP 409 → no longer readable/integrity unavailable. Context mismatch → inaccessible contract error. Timeout/network → retry that refetches Intro. HTTP 401 → normal INT-003 auth expiration. Errors reveal no raw backend exceptions.

The client does not infer replacement IDs, start a new attempt or submit answers to repair missing discovery. No endpoint, scoring, evidence slug, snapshot, session authorization or backend schema changed.

## Data-change inventory

The existing Android learner retains exactly one completed attempt, one answer, one snapshot and one progress row; zero VR sessions, verified VR sessions and handoffs. Before/after fingerprints for these owned records are identical. Temporary auth token issuance/use/revocation is the only intended write activity; token count is zero afterward. This is per-learner learning-data preservation, not a claim that the entire shared QA SQLite file is byte-identical.

Detailed metadata: [api-metadata.json](qa-evidence/phvr-flt-qa-005a/api-metadata.json). No answer keys, snapshot bodies, passwords, bearer tokens or credential handoff secrets are included.
