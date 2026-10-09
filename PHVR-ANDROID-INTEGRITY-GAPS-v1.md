# PHVR-ANDROID-001 integrity gaps v1

| ID | Evidence | Handling |
| --- | --- | --- |
| AND-01 | Old dashboard readiness parsing defaulted missing `scene_unlocked` to true. | Changed to false. New journey also defaults locked. |
| AND-02 | Old dashboard said 12/12 while PHVR-LD-001 defines 13 canonical scenes. | Removed hardcoded count from retained dashboard; new journey lists 13. |
| AND-03 | VR launch had static gowning, duration and an unvalidated ISO/GMP sentence regardless of current scene. | Current scene slug is passed from journey and static claim removed. |
| AND-04 | Report model defaulted missing `total_scenes` to 12. | Changed to 0; progress UI says summary unavailable rather than inventing a total. |
| AND-05 | Existing provider and legacy dialog paths still store or may display exception strings. | Shared generic error and assessment submit message sanitized. Remaining paths need a separate full error-copy sweep. |
| AND-06 | PHVR-LD-001 identifies WebXR mobile auto-answer, local final score 100 in Secondary Packing, auto-reflection in multiple scenes and participation-only evidence. | Read-only finding. No WebXR runtime edited; backend scores remain authoritative. |
| AND-07 | `Assessment.passingScore` is shown as assessment information in the existing intro. | No scene eligibility calculation uses it in the new journey. |

PHVR-LD-001 is a draft reference with `CONTENT_VALIDATION_REQUIRED`; its scientific fixtures and content do not establish learner-facing authority. No official backend score, attempt or result was changed.
