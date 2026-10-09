# PHVR-WEB-002 — Resume contract QA

## Existing contract used

- `GET /vr/modules/{slug}/launch-readiness` supplies backend new-start permission and next action.
- `GET /vr/webxr/sessions/current` supplies the authenticated active WebXR `session_id`, scene slug, and status.
- `GET /vr/status` supplies the globally active VR session ID, including Quest sessions.
- `POST /auth/webxr/handoff` remains inside `SecureWebXrLauncher`; Student Web does not start a session itself.
- WebXR `SessionManager` fetches readiness and current WebXR session again, verifies ID/scene/active status, and resumes or rejects. Student Web does not bypass it.

The read-only APIs provide sufficient context for a cautious presentation decision. There is no new backend contract and this subfeature is **not contract blocked**.

## Decision table

| Case | Student Web action | Evidence |
| --- | --- | --- |
| No current session, new-start grants true, no global active ID | Offer Start | `student_web_resume_test.dart`; [Start](screenshots/web-002/simulation-start-1440.png) |
| Matching active WebXR session and global ID, readiness says continue; new-start grants false | Offer Resume | Test; [Resume](screenshots/web-002/simulation-resume-1440.png) |
| Expired/interrupted session or stale readiness | Offer status refresh; no handoff | Test; [Expired](screenshots/web-002/expired-session-1440.png) |
| Wrong scene, absent ID, or mismatched global ID | No Resume or replacement | Tests; [wrong scene](screenshots/web-002/simulation-wrong-session-1440.png) |
| Another VR session active while new-start grant appears true | No Start | Test; [other active](screenshots/web-002/simulation-other-active-1440.png) |
| Quest disconnected, Desktop WebXR permitted | Offer desktop Start | Test; [desktop](screenshots/web-002/simulation-desktop-no-quest-1440.png) |

The synthetic fixture is enabled only with `PHVR_STUDENT_QA_PRESENTATION=true`. URL `qa_scenario` selection is compiled out of the ordinary build. Its Dio interceptor rejects requests before transport; launch and assessment actions are disabled in QA. The screenshot runner observed zero official API requests.
