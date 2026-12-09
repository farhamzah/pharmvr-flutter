# PHVR-FLT-INT-001 dual-client QA

Date: 2026-10-10 (Asia/Jakarta). Current overall result: **PARTIAL — Student Web status-binding ownership decision pending**.

| Gate | Actual result |
| --- | --- |
| Authenticated private origin and exact inputs | PASS: `private=true`, both requested full SHAs match authenticated refs and `ls-remote` |
| Feature-branch combination | PASS: zero changed-path intersection, no merge conflicts, preserved separate entrypoints |
| Android/shared local tests | PASS: 111 tests, excluding `live_backend`; synthetic fixtures only |
| New independent-readiness and unknown-data cases | PASS in Android/shared suite: all 13 scene requests, denial/error continuation, missing/contradictory facts, historical pass/latest fail, missing score/count/threshold, stale result clearing |
| Android build | PASS: `flutter build apk --debug --no-pub -t lib/main.dart` |
| Student Web widget suite | BLOCKED: `flutter test --no-pub test/web_student --reporter expanded` completed with 3 passing fixture tests and 2 test-file compilation failures, both caused by the shared nullable facts at 13 source bindings |
| Ordinary Student Web production build | BLOCKED: `flutter build web --release --no-pub -t lib/main_web.dart` fails at those same 13 nullable bindings. No QA dart-define was supplied |
| Flutter analyze | BLOCKED: 13 errors in Student Web bindings; 433 pre-existing warning/info diagnostics. No added warning/info diagnostics remain compared with Android-002 recorded analyzer evidence |
| Private backup | NOT PERFORMED: dual-client technical gate has not passed |
| Live backend / physical Android / headset acceptance | NOT TESTED and not claimed |

## Exact remaining Web bindings

- `lib/web_student/student_web_pages.dart`: original input lines 472, 476, 547, 639, 661, 684, 689, 691.
- `lib/web_student/student_web_workspaces.dart`: original input lines 32, 232, 233, 241, 249.

These consumers assume `unlocked`, `pretestCompleted`, and `posttestPassed` are non-null booleans. The corrected shared model preserves unknown facts as null. Replacing them with false would reintroduce G-01/G-04. Existing Web widgets must render an unknown label and only enable actions on explicit true.

A proposed change is saved at `qa/integration-001/proposed-student-status-bindings.patch`. It updates only status bindings, labels, and the existing validated launch/resume predicate; no layout or theme redesign. It has **not been applied**. `git apply --check --unidiff-zero` passes. Applying it requires the pending boundary decision because the task reserves Student Web presentation to AGENT-C. After approval, apply it in this candidate and rerun the Web widgets, ordinary production build, analyzer, and any affected shared/Android tests before private push.

## Execution notes

Initial synthetic fixtures that omitted backend-required fields were updated to supply them; old tests expecting fabricated zero/false reports now require unavailable records. An initial 401 regression fixture timed out because Riverpod retried failures; disabling retries only in that test container made the error-propagation check deterministic. Final Android/shared suite: 111 passed.

Flutter SDK local resolution generated lockfile and plugin-registrant drift in this fresh checkout. Those tool-generated changes were restored; dependencies, build configuration, and deployment files are unchanged. Debug builds were compiled only. No production service was exercised and no build/deploy artifacts were deleted.
