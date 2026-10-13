# B/F handoff — explicit denial versus Resume intent

AGENT-C · PHVR-PAR-001C · **CONTRACT QUESTION / AUTHORITY AREA HELD**

Verified on accepted source `39b19aa1cd4e5f3e2aaaeb8e4edda6f7fac6bcbb`; both decision files are unchanged in this task. This is an offline inconsistent-payload reproduction, not proof that a live API currently emits it or that backend/WebXR would accept a handoff.

## Deterministic reproduction

`LaunchReadiness.fromJson` input:

```json
{
  "module": {"slug": "airlock", "title": "Airlock"},
  "is_unlocked": false,
  "can_launch_vr": false,
  "pretest_completed": true,
  "quest3_paired": false,
  "quest3_connected": false,
  "vr_status": "in_progress",
  "next_action": "continue_vr"
}
```

Existing WebXR context: synthetic session ID 7, scene airlock, status playing; global active session ID 7. No network or session creation.

| Existing predicate | Observed result |
|---|---|
| Shared `LaunchReadiness.shouldResumeWebXr` | false because `sceneUnlocked == false` |
| Web `sessionIntent` with matching scene/session/global context | `resume` |

Shared file: `lib/features/assessment/domain/models/assessment_models.dart`, getters `canEnterWebXr` / `shouldResumeWebXr`. Web file: `lib/web_student/student_web_resume.dart`, `sessionIntent`.

Executed reproduction: `test/web_student/student_par001c_test.dart`, test **B-F reproduction: accepted shared and Web adapters disagree on explicit denial**. Its passing assertion records the discrepancy; it is **not an authority acceptance PASS**.

## Request / boundaries

B/F should resolve precedence of explicit scene denial versus previously authorized matching active session and issue an immutable adapter/contract receipt. Also clarify whether such a contradictory payload is rejected before clients receive it. Do not fix by requiring new-session START grants for valid Resume; those grants may legitimately be false.

C has stopped changes to that authority area. Both existing adapters, backend contracts and WebXR validation remain unchanged. New Dashboard/Module/Simulation navigation does not promote a scene with `unlocked == false` as review-session activity; new test covers this. Direct existing simulation route remains subject to the documented adapter discrepancy and downstream backend validation. No claim of resolving that discrepancy is made.

This finding limits runtime authority acceptance. It does not block unrelated scoped visual work, the disconnected review package, or safe offline regression. No shared source edit, live QA, token or learner data operation is requested by this handoff.
