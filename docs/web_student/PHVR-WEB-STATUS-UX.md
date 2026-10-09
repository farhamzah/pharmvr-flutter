# PHVR-WEB-002 — Status and content language

| Backend evidence | Learner text | Boundary |
| --- | --- | --- |
| VR `completed` | VR Session Completed | Does not claim a passed post-test |
| Post-test pass boolean true | Post-test Passed | Independent of pre-test completion |
| Production report counts | Module Completion: X of Y scenes | No progress bar when denominator is absent |
| Pre-test complete with synthetic score 38 | Pre-test Complete | Does not infer unlock or post-test pass from score |
| `retake_posttest` | Review retake options | Does not claim formal remediation |
| Unknown/absent enum | Status unavailable | Raw API value is not displayed |
| Missing attempt score or result denominator | Status unavailable | No fabricated zero score |
| Resource without explicit approval evidence | Available resource | Does not label it approved |

Known assessment, certificate, resource type, VR state, and readiness-reason enums are mapped in `student_web_status.dart`. Unknown values use plain fallbacks. Raw backend recommendation text is not used as an official remediation statement. Existing backend eligibility remains authoritative; no local `passingScore` unlock was added.

The QA fixture uses a low synthetic pre-test score and passed earlier post-tests to show these states separately. [Assessment](screenshots/web-002/assessment-1440.png), [Journey](screenshots/web-002/journey-1440.png), [Progress](screenshots/web-002/progress-1440.png), and [Knowledge](screenshots/web-002/knowledge-1440.png) are rendered evidence.
