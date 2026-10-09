# Student Web information architecture — PHVR-WEB-001

The separate `lib/main_web.dart` target opens a light desktop workspace with a persistent, collapsible sidebar at 1024 px and wider, a navigation drawer below that width, a context header, and content constrained to 1180 px. Main sections are Dashboard, Learn, Simulation, Assessments, Progress, Knowledge, and Profile. The theme tokens live in `lib/web_student/student_web_theme.dart` for later remapping to the AGENT-A design contract.

| Route | Purpose | Data authority |
| --- | --- | --- |
| `/#/dashboard` | Continue learning, session, assessments, progress, resources | dashboard + journey providers |
| `/#/learn`, `/#/journey` | Learning entry and ordered 13-scene overview | journey provider |
| `/#/module/:slug` | Scene state, supported stages, linked material | journey + education providers |
| `/#/simulation`, `/#/simulation/:slug` | Scene selection, device/readiness check, secure handoff | journey + launch-readiness endpoint |
| `/#/assessments`, `/#/assessments/:slug/:type` | Assessment availability, attempt, backend result | journey + assessment API |
| `/#/progress` | Recorded completion, score summary, VR activity and timeline | production path report + journey |
| `/#/knowledge` | Approved student resources | education provider, excluding local fallback |
| `/#/profile` | Account identity and logout | auth provider |

The web app restores the existing secure-storage session through `authProvider.checkAuth` before rendering a route. Protected routes render the login page while unauthenticated and retain their URL. After sign-in, the intended route renders; direct `/#/journey` refresh was browser checked. Shared Dio handling expires a session on unauthorized API responses. The profile and sidebar call shared logout.

The interface does not expose VIRA/Ask PharmVR because this task has no verified Student Web contract for it. Material links are opened only when a backend-supplied HTTP(S) URL exists. No native assessment answer review is offered because review authorization was not verified.
