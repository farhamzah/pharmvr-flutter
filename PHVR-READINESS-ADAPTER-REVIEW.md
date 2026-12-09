# PHVR-FLT-INT-001 readiness adapter review

## Existing API and source evidence

All scene reads use the existing authenticated GET `/vr/modules/{slug}/launch-readiness`. The canonical Laravel repository was read only. `backend/app/Services/LearningReadinessService.php` returns canonical `is_unlocked`, `pretest_completed`, `pretest_passed`, `posttest_passed`, `is_completed`, `can_launch_vr`, `vr_status`, and `next_action`. Its explicit compatibility fields include `scene_unlocked`, `pre_test_completed`, `pre_test_passed`, `post_test_passed`, and the equivalent launch fact `eligible_to_launch`.

`recommended_next_action` is human-facing recommendation text, not an alias of the machine action `next_action`. `vr_status=in_progress` alone is not fresh launch authority. An explicit `continue_vr` action together with the active VR status can lead to the existing secure resume handoff; backend session authorization remains responsible for the operation.

## Corrections

- `productionJourneyProvider` requests every one of the 13 configured scene slugs independently, including Raw Material Warehouse, and never derives a later denial from an earlier failed or unpassed scene.
- No response, missing authorization, network failure, or non-authentication HTTP error produces an unknown scene. An explicit false access fact produces Locked; an explicit true access fact produces Available or its separately recorded activity/completion state. 401 remains an authentication failure.
- Canonical/legacy boolean conflicts produce `ContractDataException`. Canonical null does not fall through to a legacy grant. A conflicting journey record becomes unknown with `contractError=true`, while subsequent scenes are still read.
- Assessment launch and Android readiness adapters validate the equivalent grant fields rather than OR them. Descriptive recommendations cannot bypass a denial.
- Missing authoritative assessment/result/report fields produce an existing friendly unavailable/error path. Nullable values remain nullable where consumers can support them. No score threshold, percentage, attempt state, or count is synthesized.

## Contract gaps retained for owners

- The existing report controller enumerates 12 scenes while the requested learning map enumerates 13. Flutter preserves the report's supplied total and does not change official evidence slugs or backend calculations. Adding Raw Material Warehouse to that official report/certificate is backend-owned scope and would require separate approval.
- The readiness contract has no mastery fact. Mastery remains unknown even when `is_completed` or a report scene completion is true.
- Scientific/content validation and previously documented WebXR client evidence issues are outside this shared adapter correction. No official assessment snapshots, scoring, authentication or session authorization were changed.
