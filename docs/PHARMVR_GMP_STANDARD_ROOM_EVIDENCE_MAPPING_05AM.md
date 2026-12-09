# PharmVR GMP Standard Room Evidence and Report Mapping Audit - 05AM

## A. Purpose

This document audits how the GMP Standard Room / Ruang Standar CPOB learning path is currently evidenced across Flutter, Laravel backend, and VRXR after the local 05AF E2E pass.

This is a documentation and mapping baseline only. It does not certify production readiness, does not change source code, and does not add backend persistence. The goal is to identify what already exists, what can be reused, and what still needs implementation so the GMP Standard Room can produce reportable learning evidence.

## B. Current confirmed E2E evidence

Task 05AF confirmed the local end-to-end smoke path:

1. Flutter login succeeded.
2. The Education card for `PH-CPOB-00` / GMP Standard Room was visible.
3. The module detail page opened.
4. The pretest gate was reached.
5. The pretest loaded and was submitted.
6. The result screen showed `LULUS`.
7. Backend readiness after pretest showed:
   - `pretest_completed=true`
   - `pretest_passed=true`
   - `vr_status=not_started`
   - `can_launch_vr=true`
   - `eligible_to_launch=true`
   - `next_action=launch_vr`
8. Flutter requested secure WebXR handoff.
9. WebXR opened `/scene/gmp_standard_room`.
10. Raw token was not visible in the final route.
11. The WebXR canvas was visible.

Local evidence references from 05AF:

| Evidence | Local path | Commit policy |
| --- | --- | --- |
| Flutter GMP card | `C:\tmp\05af_flutter_gmp_card.png` | Local evidence only, not committed |
| Flutter GMP detail | `C:\tmp\05af_flutter_gmp_detail.png` | Local evidence only, not committed |
| Flutter pretest intro | `C:\tmp\05af_flutter_gmp_pretest_intro.png` | Local evidence only, not committed |
| Flutter pretest result/review | `C:\tmp\05af_flutter_gmp_pretest_review_or_result.png` | Local evidence only, not committed |
| WebXR GMP scene from Flutter | `E:\Flutter\VRXR\scratch\05af_webxr_gmp_from_flutter.png` | Local evidence only, not committed |

## C. Current backend evidence inventory

Inspected evidence sources:

- `backend/routes/api.php`
- `backend/app/Http/Controllers/Api/V1/Auth/WebxrHandoffController.php`
- `backend/app/Http/Controllers/Api/V1/Vr/WebxrSessionController.php`
- `backend/app/Http/Controllers/Api/V1/Vr/ProductionPathReportController.php`
- `backend/app/Http/Controllers/Admin/Api/AdminDashboardSummaryController.php`
- `backend/app/Http/Controllers/Admin/Api/AdminReportController.php`
- `backend/app/Models/VrSession.php`
- `backend/app/Models/VrSessionEvent.php`
- `backend/app/Models/VrStepCompletion.php`
- `backend/database/seeders/SceneSeeder.php`
- `backend/database/seeders/GmpStandardRoomAssessmentSeeder.php`
- `backend/config/production_path.php`

Current backend capabilities:

| Evidence area | Current status | Notes |
| --- | --- | --- |
| Authentication | Present | `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, Sanctum bearer token flow. |
| Secure WebXR handoff | Present | Flutter calls `POST /api/v1/auth/webxr/handoff`; WebXR exchanges via `POST /api/v1/auth/webxr/exchange`. |
| Handoff token lifetime | Present | Handoff token expires after 120 seconds and is stored hashed. |
| Scene registration | Present | `gmp_standard_room` is seeded as a foundation scene with its own module. |
| Assessment registration | Present | GMP Standard Room pretest and posttest seeders exist. |
| Readiness gate | Present | Backend launch readiness is source of truth for `can_launch_vr` and related flags. |
| WebXR session start | Present | `POST /api/v1/vr/webxr/sessions/start` creates a `VrSession` with `platform=webxr`. |
| Generic telemetry event | Present | `POST /api/v1/vr/webxr/sessions/{session}/events` stores `VrSessionEvent`. |
| Step completion | Present | `POST /api/v1/vr/webxr/sessions/{session}/step-complete` stores `VrStepCompletion` and a `step_completed` event. |
| Mistake logging | Present | `POST /api/v1/vr/webxr/sessions/{session}/mistakes` stores mistake events. |
| Session finish | Present | `POST /api/v1/vr/webxr/sessions/{session}/finish` completes session and updates progress. |
| Admin dashboard VR visibility | Partial | Latest VR sessions are visible, but GMP-specific learning evidence is not summarized. |
| Admin report CSV | Partial | Student performance CSV maps assessment attempts; it does not yet include GMP hotspot/checklist evidence. |
| Production Path certificate | Excludes GMP Room | `config/production_path.php` includes the 11 Production Path scenes only. `gmp_standard_room` remains a foundation scene and should not affect Production Path certificate eligibility. |

Backend gap summary:

- The backend has a generic event and session persistence foundation.
- There is no GMP-specific evidence contract enforcing required hotspot event names, event categories, or payload fields.
- There is no admin/report projection that summarizes GMP Room hotspot coverage, checklist completion, mini-review completion, or final scene completion as learning evidence.
- Existing Production Path report logic should remain separate because GMP Standard Room is a foundation scene outside the 11-scene certificate path.

## D. Current Flutter evidence inventory

Inspected evidence sources:

- `lib/features/education/domain/models/learning_module.dart`
- `lib/features/assessment/data/repositories/assessment_repository.dart`
- `lib/features/assessment/presentation/screens/assessment_result_screen.dart`
- `lib/features/vr_experience/application/secure_webxr_launcher.dart`
- `lib/features/vr_experience/data/repositories/vr_repository.dart`
- `lib/features/education/presentation/widgets/pharm_edukasi_card.dart`

Current Flutter capabilities:

| Evidence area | Current status | Notes |
| --- | --- | --- |
| Module discovery | Present | `PH-CPOB-00`, `gmp_standard_room`, and `/scene/gmp_standard_room` are supported in local fallback and backend-driven module data. |
| Education detail | Present | The 05AF smoke confirmed the detail path works. |
| Assessment intro/start/submit/result | Present | Flutter calls backend assessment endpoints and records attempt outcomes through backend. |
| Readiness query | Present | Flutter reads `/vr/modules/{moduleSlug}/launch-readiness`. |
| Secure WebXR launch | Present | Flutter creates a handoff and opens the WebXR route. |
| Raw credential exposure | Controlled | Secure handoff is used; debug logging says whether a token exists, but must continue avoiding secret values in reports/logs. |

Flutter gap summary:

- Flutter currently validates access and launches the scene, but does not show a detailed post-VR GMP evidence summary.
- Flutter does not yet consume a dedicated GMP Room evidence/report endpoint.
- If future UI shows GMP evidence, it should read backend-derived event/session summaries rather than trusting client-only local state.

## E. Current VRXR evidence inventory

Inspected evidence sources:

- `src/App.tsx`
- `src/services/api/apiClient.ts`
- `src/services/SessionManager.ts`
- `src/stores/useSceneStore.ts`
- `src/components/navigation/SceneRouter.tsx`
- `src/scenes/GmpStandardRoomScene.tsx`
- `src/components/production-kit/ProductionHotspot.tsx`
- `src/components/production-kit/ProductionChecklistPanel.tsx`
- `src/components/production-kit/ProductionCompletionPanel.tsx`

Current VRXR capabilities:

| Evidence area | Current status | Notes |
| --- | --- | --- |
| Handoff exchange | Present | WebXR reads `handoff_token`, exchanges it, stores a Sanctum token, and removes auth query params from the URL. |
| Route gate | Present | `/scene/*` routes are protected by `WebXRAuthGate` unless explicit dev fallback is enabled. |
| Scene registration | Present | `gmp_standard_room` is registered in route preloading, scene router, and lobby/module navigation. |
| Session start | Present | `SceneRouter` calls `sessionManager.startSession(slug)` when access is allowed. |
| Backend event service | Present | `SessionManager.trackEvent`, `trackStepComplete`, `trackMistake`, and `completeCurrentScene` can call backend session APIs. |
| Local dev fallback | Present | When explicit fallback is enabled, events are logged locally only and are not backend evidence. |
| GMP hotspot taxonomy | Present in scene data | `GmpStandardRoomScene.tsx` defines 12 GMP event names. |
| Hotspot event submission | Missing/partial | `ProductionHotspot` calls `onOpen(id)`, but the GMP scene does not currently send the declared `eventName` to `SessionManager.trackEvent`. |
| Step completion submission | Missing/partial | GMP scene has seeded steps (`inspect-room`, `readiness-checklist`, `mini-review`), but current UI state does not call `trackStepComplete` for those steps. |
| Session finish submission | Missing/partial | GMP completion panel marks the review as successful in UI, but does not call `sessionManager.completeCurrentScene` for backend completion. |

VRXR gap summary:

- VRXR is visually and pedagogically structured for GMP Room evidence.
- The 12 event names exist, but they are not yet wired as persisted backend events.
- Completion remains UI-local until connected to `SessionManager` finish/step APIs.

## F. Proposal-based evidence requirements

Based on the proposal learning framework and Task 05AH matrix, GMP Standard Room evidence should support:

| Framework area | Evidence requirement |
| --- | --- |
| CPOB/GMP | Student inspects cleanroom design controls and explains how they reduce contamination and operational risk. |
| OBE/KPT/CPL/RPS | Evidence must map to the stated learning outcome: identify and explain cleanroom design elements supporting GMP implementation. |
| CAMIL | Evidence should capture meaningful interaction, agency, immersion, and instructional guidance rather than passive viewing only. |
| TPACK | Evidence should connect content knowledge, pedagogy, and WebXR technology in observable interactions. |
| Cognitive Apprenticeship | Evidence should show guided briefing, inspection, checklist practice, and reflective explanation. |
| Assessment design | Pretest and posttest remain backend-authored; VR evidence should complement, not replace, assessment attempts. |
| Dashboard/reporting | Admin/instructor views should show that the learner inspected required GMP elements and completed the room readiness activity. |

Minimal reportable evidence should answer:

- Did the learner enter the GMP Standard Room through an authorized flow?
- Did the learner inspect all required cleanroom design elements?
- Did the learner complete the readiness checklist?
- Did the learner answer the mini-review correctly?
- Did the learner finish the scene with a backend-persisted session?
- Can an admin/instructor verify this evidence without relying on screenshots?

## G. Recommended VR event taxonomy

Use the existing WebXR session/event foundation where possible. Recommended categories:

| Category | Use | Existing backend support |
| --- | --- | --- |
| `system` | session started, auth gate result, backend handoff status | Generic event endpoint supports this category. |
| `learning` | hotspot opened, concept reviewed, Vira briefing completed | Needs category allowance or can be stored under `telemetry` until backend expands validation. |
| `checklist` | readiness checklist item checked, checklist completed | Needs category allowance or step completion mapping. |
| `reflection` | mini-review answer submitted, mini-review passed | Needs category allowance or `telemetry` payload mapping. |
| `step_complete` | seeded step completed (`inspect-room`, `readiness-checklist`, `mini-review`) | Supported by `step-complete` endpoint. |
| `mistake` | incorrect mini-review answer or blocked completion attempt | Supported by mistake endpoint. |
| `completion` | scene completion summary submitted | Supported through session finish payload. |

Recommended event payload fields:

- `scene_slug`
- `module_slug`
- `hotspot_id`
- `hotspot_title`
- `element_key`
- `language`
- `learning_point`
- `student_action`
- `completion_source`
- `device_mode`
- `duration_seconds`
- `client_timestamp`

Recommended naming convention:

- Prefix every GMP Room learning event with `gmp_standard_room.`
- Use past-tense action names for completed learning evidence.
- Keep payloads educational and non-sensitive.

## H. GMP Standard Room evidence map

| Element | Proposed event | Backend step relation | Report meaning |
| --- | --- | --- | --- |
| Floor surface | `gmp_standard_room.floor_inspected` | `inspect-room` | Student inspected cleanable floor surface. |
| Wall surface | `gmp_standard_room.wall_inspected` | `inspect-room` | Student inspected smooth cleanroom wall panels. |
| Coved corner | `gmp_standard_room.coved_corner_inspected` | `inspect-room` | Student identified dust-reducing cleanroom corner design. |
| Ceiling and lighting | `gmp_standard_room.ceiling_lighting_inspected` | `inspect-room` | Student connected visibility and cleanable ceiling design to inspection readiness. |
| HVAC supply grille | `gmp_standard_room.hvac_supply_inspected` | `inspect-room` | Student inspected filtered supply air path. |
| Return grille | `gmp_standard_room.return_grille_inspected` | `inspect-room` | Student inspected return air path and stagnant-zone risk. |
| Pressure gauge | `gmp_standard_room.pressure_gauge_checked` | `inspect-room` | Student checked differential pressure indicator. |
| Pressure cascade panel | `gmp_standard_room.pressure_cascade_reviewed` | `inspect-room` | Student reviewed room pressure hierarchy. |
| Door and airlock | `gmp_standard_room.door_airlock_inspected` | `inspect-room` | Student inspected controlled entry and contamination barrier. |
| Signage/status label | `gmp_standard_room.signage_reviewed` | `inspect-room` | Student reviewed room identity/status communication. |
| Equipment/machine base | `gmp_standard_room.equipment_readiness_checked` | `readiness-checklist` | Student checked production equipment readiness cues. |
| Line clearance/checklist panel | `gmp_standard_room.readiness_checklist_completed` | `readiness-checklist` | Student completed readiness checklist before operation. |

Additional recommended reflection events:

| Evidence | Proposed event | Report meaning |
| --- | --- | --- |
| Vira briefing acknowledged | `gmp_standard_room.vira_briefing_completed` | Student received guided framing. |
| Mini-review answered | `gmp_standard_room.mini_review_answered` | Student attempted conceptual explanation. |
| Mini-review passed | `gmp_standard_room.mini_review_passed` | Student selected the correct systems-level explanation. |
| Scene completed | `gmp_standard_room.scene_completed` | Student completed all required GMP Room evidence actions. |

## I. Minimal implementation recommendation

Recommended next implementation should be small and backend-first:

1. Reuse the existing WebXR session tables and endpoints if they can satisfy reporting.
2. Add backend tests that prove GMP event payloads are accepted, stored, scoped to the authenticated user, and sanitized.
3. If `event_category` validation is too narrow, either:
   - extend allowed categories to include `learning`, `checklist`, `reflection`, and `completion`; or
   - keep the database unchanged and store category-specific details inside the existing `telemetry` category payload.
4. Add a backend service or query object to summarize GMP Room evidence from:
   - `vr_sessions`
   - `vr_session_events`
   - `vr_step_completions`
   - assessment attempts
5. Wire VRXR GMP scene interactions to:
   - call `sessionManager.trackEvent` when a hotspot opens;
   - call `sessionManager.trackStepComplete('inspect-room', ...)` after all 12 hotspots;
   - call `sessionManager.trackStepComplete('readiness-checklist', ...)` after checklist completion;
   - call `sessionManager.trackStepComplete('mini-review', ...)` after correct mini-review;
   - call `sessionManager.completeCurrentScene(...)` after final review.
6. Add report/admin read projection after persistence is stable.

Recommended next task:

`05AN - Implement Backend VR Learning Event Logging Foundation`

Suggested scope for 05AN:

- Backend only.
- No Flutter, VRXR, admin UI, migrations, or deploy changes unless an explicit schema gap is confirmed.
- Add tests for GMP evidence event storage, ownership, validation, and privacy.
- Document whether the existing event table is sufficient or a new model/table is needed.

## J. Security and privacy notes

- Do not store raw handoff tokens in logs, reports, admin views, or screenshots.
- Do not expose Sanctum bearer tokens in URL, report exports, local QA docs, or console evidence.
- Handoff tokens should remain short-lived, single-use, and hashed at rest.
- Event payloads should avoid passwords, access tokens, authorization headers, private keys, and raw user secrets.
- Admin reports should show educational evidence, not sensitive auth material.
- Student-facing assessment delivery must continue hiding `correct_answer` and `is_correct`.
- Instructor/admin scoping must apply to any new evidence/report endpoint.
- Local dev fallback is not authenticated backend evidence and should be labeled clearly in QA reports.

## K. Gaps and risks

| Gap/risk | Impact | Suggested handling |
| --- | --- | --- |
| GMP hotspot events are defined but not persisted | Admin/report cannot verify element-level learning evidence yet. | Wire VRXR hotspot openings to `SessionManager.trackEvent`. |
| GMP completion is currently UI-local | Backend readiness/report may not reflect completed GMP scene after VR. | Call backend step-complete and finish APIs from GMP scene. |
| Event category validation is narrow | Desired learning/checklist/reflection categories may be rejected. | Extend validation or use `telemetry` payload until taxonomy is formalized. |
| Admin reports focus on assessment attempts | VR evidence is not visible in CSV/dashboard yet. | Add GMP evidence summary projection after backend persistence exists. |
| Production Path report excludes GMP Room | Correct for certificate path, but may confuse stakeholders. | Document GMP Room as foundation scene outside 11-scene certificate path. |
| Local QA attempt state exists | Re-running smoke may inherit state. | Use fresh test accounts or reset QA data intentionally, never destructive cleanup by default. |
| Quest/headset evidence not yet captured | 05AF verifies browser path, not headset comfort/readability. | Run Quest QA after evidence persistence is wired. |

## L. Next recommended task

Next recommended task:

`05AN - Implement Backend VR Learning Event Logging Foundation`

Recommended acceptance criteria for 05AN:

- Backend tests pass.
- `gmp_standard_room` events can be stored for an authenticated WebXR session.
- Event payloads are sanitized and scoped to the session owner.
- Existing assessment/readiness contract is not regressed.
- Production Path certificate logic remains unchanged.
- No Flutter, VRXR, admin UI, or deploy files are touched unless explicitly authorized.
