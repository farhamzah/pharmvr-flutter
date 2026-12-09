# PHVR-ANDROID-001 integrity gaps v1

| ID | Evidence | Handling |
| --- | --- | --- |
| AND-01 | Old dashboard readiness parsing defaulted missing `scene_unlocked` to true. | Changed to false. New journey also defaults locked. |
| AND-02 | Old dashboard said 12/12 while PHVR-LD-001 defines 13 canonical scenes. | Removed hardcoded count from retained dashboard; new journey lists 13. |
| AND-03 | VR launch had static gowning, duration and an unvalidated ISO/GMP sentence regardless of current scene. | Current scene slug is passed from journey and static claim removed. |
| AND-04 | Report model defaulted missing `total_scenes` to 12. | Changed to 0; progress UI says summary unavailable rather than inventing a total. |
| AND-05 | Existing provider and legacy dialog paths stored exception strings. | Shared generic and typed error states, assessment, VR summary and contextual AI user copy sanitized. Providers may retain diagnostic values internally; live server-state review remains open. |
| AND-06 | PHVR-LD-001 identifies WebXR mobile auto-answer, local final score 100 in Secondary Packing, auto-reflection in multiple scenes and participation-only evidence. | Read-only finding. No WebXR runtime edited; backend scores remain authoritative. |
| AND-07 | `Assessment.passingScore` is shown as assessment information in the existing intro. | No scene eligibility calculation uses it in the new journey. |
| AND-08 | VR pairing screen displayed a fixed `85%` battery and `Stabil` connection quality while provider also supplied a placeholder battery value. | Removed the fabricated metrics; shows confirmed connection state only. |
| AND-09 | The first learner journey draft selected buttons from backend flags alone. | Buttons now require recognized backend `next_action`; unknown actions have no direct route. |

PHVR-LD-001 is a draft reference with `CONTENT_VALIDATION_REQUIRED`; its scientific fixtures and content do not establish learner-facing authority. No official backend score, attempt or result was changed.
