# PHVR-FLT-INT-001 status semantics regression

| Fact | Authoritative source | Missing behavior | Separation |
| --- | --- | --- | --- |
| Pretest completed | readiness `pretest_completed` / documented alias, or recorded submitted assessment state | Unknown or unavailable record | A failed submitted pretest is still complete; no posttest pass inferred |
| VR session verified | server `vr_status=completed` / report `vr_completed` | Unknown | Does not imply posttest passage |
| Posttest passed | readiness `posttest_passed` / documented alias | Unknown | Historical pass is retained independently of latest attempt failure |
| Module completed | readiness `is_completed` or report `completed` | Unknown or unavailable record | Never derived from posttest alone in the scene model |
| Mastery | No authoritative field in the inspected contract | Unknown | Never manufactured from completion |
| Score/threshold/result/count | Explicit assessment/result/report fields | Unavailable/error, or nullable optional score | Explicit zero and false remain valid facts; missing values do not become them |
| Recommendation/remediation | Explicit backend action | No inferred retake recommendation | A failed result without a recommendation does not create a VR remediation CTA |

Synthetic regressions cover all 13 scene reads, early denial followed by later grant, network and 403 unknown states, 401 propagation, canonical/alias conflicts including canonical null, pretest complete with no pass, VR complete with missing posttest, historical passing attempt with latest failure, missing scalar fields, explicit zero counts, report count preservation, and stale result clearing when another attempt cannot load.

Android and Student Web widget regressions also check that missing scene facts do not render as Locked, Not passed or Not completed. See the dual-client QA report for actual executed results and any pending gates.
