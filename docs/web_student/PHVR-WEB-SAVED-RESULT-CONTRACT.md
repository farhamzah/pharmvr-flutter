# Student Web saved-result contract

PHVR-CLIENT-QA-006 · AGENT-C · 2026-10-11.

The accepted shared parser, repository and provider from Flutter baseline `b6e60a82c9d9044ae0dd13e04840a26764a72721` remain read-only. Web adds presentation only.

## Audit and reuse

| Existing source | Role retained |
|---|---|
| `student_assessment_type.dart` | Short learner route `pre/post` maps to canonical backend `pretest/posttest`. |
| `assessment_models.dart` | Strict nullable `SavedAssessmentResultReference`: positive integer attempt ID and ordinal, terminal completed/failed status; missing/null stays null, malformed data rejected. |
| `assessment_repository.dart` | Authorized Intro GET and result GET; validates returned attempt/assessment/module/type/status/ordinal, score, final timestamp and immutable captured snapshot integrity. |
| `saved_assessment_result_provider.dart` | Fresh Intro on each result entry, current-session check before result GET and after response; auto-dispose; retry disabled until user requests another read. |
| `auth_provider.dart`, `session_data_reset.dart`, `session_task.dart` | Session generation, identity-bound cache reset, stale-response suppression and normal 401 handling. |

The Web route remains `#/assessments/{slug}/pre` or `/post`. `?saved=true` selects the saved-result view. There is no attempt ID in the URL, browser storage, or Web-owned provider. The shared provider receives only module slug and the existing canonical backend type.

## Read sequence

1. Require authenticated Web gate and valid canonical scene/type.
2. GET `/assessments/{slug}/{pretest|posttest}` using current shared authentication.
3. Read `attempt_info.latest_completed_result`. Null/absent means no available saved result and causes no result request.
4. Use only the server-returned reference through `AssessmentRepository.getSavedResult`. GET `/assessment-attempts/{attempt_id}/result` independently enforces backend access.
5. Display only the validated result's actual assessment ID, module/type, final attempt status/number, score, duration and passed flag.

The reference is discovery, not authorization. Neither `highest_score` nor historical `has_passed` selects the result. A newer failed result remains failed even when an older pass is recorded. Score zero and duration zero are valid explicit backend values; missing required facts reject the result instead of becoming zero. No answer/options/review keys are rendered. A pretest pass does not grant VR completion, module completion, or mastery.

## Lifecycle and error states

| State | Web outcome |
|---|---|
| Loading | Visible loading message, bounded by existing Dio timeouts; shared recovery has no automatic retry loop. |
| Null/absent discovery | Explicit no-saved-result state, safe return navigation, optional fresh Retry. |
| Invalid reference/context/missing required result fact | Explicit invalid-data message; no partial score or stale result shown. |
| 401 | Normal shared session expiry; protected Web gate renders sign-in. Standalone result error also has explicit session-ended copy. |
| 404 | Result unavailable/no longer accessible. |
| 409 | Result integrity unavailable. |
| Timeout/network error | Connection message and Retry. Retry repeats Intro discovery before using any ID. |
| Logout/account change | Shared providers invalidate; Web subtree is keyed by shared session generation; old local presentation state is disposed. |
| Refresh/reopen/cold browser | Only module/type are restored from URL; fresh authenticated Intro/result reads rebuild the screen. |

During a provider reload the page displays loading instead of any retained previous AsyncValue data. Existing shared generation checks reject stale responses after logout or account change. No shared contract fix or AGENT-B escalation was required.
