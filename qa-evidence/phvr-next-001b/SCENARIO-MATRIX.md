# Cross-client acceptance matrix

| Scenario | Android | Student Web | Limit |
|---|---|---|---|
| Primary learner page | Actual Home390/768, 200% | Actual Dashboard390/1440, 200% | Synthetic inputs |
| Journey / 13 scenes | Actual Journey390/768; fixture/full tests verify13 | Actual Journey390/1440; existing Web tests | No live completion claim |
| Unknown vs Locked | Both visible separately in native Journey | Existing status tests and real fixture Journey | Shared predicates unchanged |
| Assessment Intro | Actual390/768/200%; reachable from scene sheet | Actual390/1440/200%; visible saved-result entry | No Start/Submit |
| Saved result | Actual100% /18s; Back→Intro→Journey | Actual100/100,18s; refresh/back/forward | Synthetic score; no official recalculation |
| Keyboard/focus | Search→no match→clear retains focus; Back closes keyboard | Enter/Space drawer, Escape focus return, route navigation | No physical screen-reader certification |
| Loading / error / Retry / null | Full offline widget regression | Real browser state screenshots and Retry recovery | No QA backend |
| Ordinary build fixture exclusion | APK kernel markers absent | JS markers absent, ordinary login/deep link require sign-in | Native ordinary build compiled; native runtime uses fixture |
| Auth/result/readiness regressions | Shared/full suite PASS | Shared/Web suite PASS | No real authentication |
| Explicit denial + matching active session | Shared intent false | Web intent resume | Reproduced discrepancy; BLOCKED pending API contract |

No source authority change was made. Successful contradiction reproduction is not an authorization acceptance PASS.
