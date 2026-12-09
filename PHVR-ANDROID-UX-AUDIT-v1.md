# PHVR-ANDROID-001 UX audit v1

Baseline: Flutter `4f08d034276ec0ce259a36c612ed8be88f924ae9`. Review target: Android learner presentation. PHVR-LD-001 at WebXR `8977e73fc519203e56cd8d8bf147fdfa419be5f4` supplied the sequence and content limits.

| Surface | Before | After in this branch | Owner review still needed |
| --- | --- | --- | --- |
| Login | Existing auth form and secure session flow | Preserved | Visual and physical device review |
| Home | Dense dashboard with news, AI, report, VR and mixed actions | Greeting, backend scene position, next activity, assessment state, VR state, progress, notice | Live API and visual review |
| Learn | Three material tabs, no single scene overview | 13 scene list with readiness status and materials | Content approval and live API review |
| Learning Journey | Home widget and legacy 12/12 copy | Canonical 13 order, current scene, locked future scenes | Confirm all backend slugs and responses |
| Module | Existing detail route | Preserved from material selection | Content validation and visual review |
| Assessment | Existing pre/post routes, timer and review | Next activity links respect pretest versus posttest; raw submit exception removed | Full assessment device review |
| VR readiness | Launch UI had static gowning content and a fallback slug | Active scene slug passed to the existing backend gate; static scientific claim removed | Quest and phone review |
| Progress | Report detail mixed completion, scores and activity | Summary separates learning, assessment, VR activity and remediation | Review live records |
| Profile | Settings already grouped | Preserved; placeholder email removed | Visual review |
| Loading | Spinner in multiple routes | Shared learner skeleton with an accessible loading label | Visual timing review open |
| Error | Several raw exception strings | Safe generic, offline, expired-session, maintenance and VR-unavailable states; assessment, VR summary and contextual AI errors sanitized | Live server-state review open |
| Small-screen Android | Five ornate tabs risked crowding | Short labels, reduced nav padding and 320 dp Home widget check | Physical 320–360 dp verification open |
| Large-screen Android | Existing rail at 768 dp | Rail matches five learner destinations; 900 dp Home widget check | Tablet screenshot and hardware review open |

No screenshot or physical Android pass is claimed. This table is a source-level before/after review inventory.
