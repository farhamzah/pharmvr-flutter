# PharmVR Admin Panel Information Architecture and Implementation Plan

Task 02 - Admin Panel Information Architecture Implementation Plan

This document defines the recommended information architecture, access model, UX direction, backend dependencies, MVP scope, and future implementation roadmap for the PharmVR admin panel.

Source documents reviewed:

- `docs/project-governance/AGENTS_WORKSPACE_RULES.md`
- `docs/product/PHARMVR_PRODUCT_EXPERIENCE_BLUEPRINT.md`
- `docs/api/PHARMVR_API_CONTRACT.md`

Current project structure inspected:

- `pharmvrpro/admin` exists and is a Next.js admin application with React, TypeScript, lucide-react, and Recharts.
- `pharmvrpro/backend` exists and is the Laravel API backend with admin controllers, API controllers, models, services, roles, assessments, VR sessions, AI knowledge source models, certificates, and audit logs.
- `pharmvrpro/docs` is the tracked documentation area.
- `VRXR` is the separate WebXR/VR application and is not modified by this plan.

## 1. Executive Summary

The PharmVR admin panel should be the operational control center for the learning platform, VR simulation program, content management workflow, reporting baseline, and research/dissertation data access. It should give lecturers, admins, and super admins one trusted place to monitor participants, manage learning content, review assessment and VR outcomes, issue certificates, and audit sensitive platform actions.

The admin panel must stay aligned with the stable backend contract:

- Laravel backend is the source of truth for authentication, roles, assessment rules, VR readiness, unlock logic, progress, certificate eligibility, reports, and audit trails.
- Flutter is the primary learner experience.
- WebXR/VRXR records VR interactions and submits telemetry to the backend.
- The admin panel reads, manages, and reports on backend data without duplicating business rules in the UI.

The admin panel should cover these operational domains:

| Domain | Admin purpose |
| --- | --- |
| Users | Manage participant, instructor, admin, and super admin accounts. |
| Roles | Control access through role-based permissions. |
| Modules | Manage learning modules, ordering, status, and prerequisites. |
| Scenes | Manage VR/WebXR scenes, production path order, support modules, and completion rules. |
| Question bank | Manage pretest and posttest questions, answer keys, explanations, and tags. |
| Assessment results | Monitor attempts, scores, pass/fail status, remediation, and integrity metadata. |
| VR sessions | Monitor active and completed VR sessions, devices, duration, status, and completion. |
| VR event logs | Inspect step events, mistakes, hints, machine interactions, and research payloads. |
| Documents | Manage SOP, GMP/CPOB, teaching, and reference documents. |
| Videos | Manage instructional videos connected to modules and scenes. |
| News | Manage curated news and announcements. |
| AI knowledge base | Manage approved AI tutor sources, versions, indexing status, and visibility. |
| Reports | Generate operational, instructor, student, VR, certificate, and research reports. |
| Certificates | Generate, revoke, download, and audit learning certificates. |
| Audit logs | Track sensitive admin actions and system events. |

The MVP should prioritize clarity, security, and reliable data over breadth. The first implementation should focus on dashboard visibility, user/module/scene management, assessment monitoring, VR session monitoring, basic reports, certificates, and audit logs.

## 2. Recommended Admin Technology Direction

### Current Structure Findings

The repository already contains an `admin` application using:

- Next.js
- React
- TypeScript
- lucide-react
- Recharts
- local admin layout/components
- report pages and analytics pages

The backend already contains Laravel admin/API-related files such as:

- `backend/app/Http/Controllers/Admin/*`
- `backend/app/Http/Controllers/Api/V1/*`
- `backend/app/Models/User.php`
- `backend/app/Models/Role.php`
- `backend/app/Models/TrainingModule.php`
- `backend/app/Models/Scene.php`
- `backend/app/Models/Assessment.php`
- `backend/app/Models/AssessmentAttempt.php`
- `backend/app/Models/VrSession.php`
- `backend/app/Models/VrSessionEvent.php`
- `backend/app/Models/Certificate.php`
- `backend/app/Models/AuditLog.php`
- `backend/app/Models/AiKnowledgeSource.php`
- `backend/app/Services/LearningReadinessService.php`

This means PharmVR already has the foundation for a custom admin UI and a Laravel source-of-truth backend.

### Option A: Laravel Filament Admin Panel

Filament would provide fast CRUD, policies, forms, tables, filters, actions, relation managers, and admin resource scaffolding directly inside Laravel.

Strengths:

- Fastest way to build secure CRUD screens.
- Good fit for Laravel models, policies, validation, and permissions.
- Strong table/filter/action patterns.
- Lower frontend implementation overhead.
- Useful for internal operations and content management.

Tradeoffs:

- Requires adding and configuring a new Laravel admin dependency later.
- UI may feel less custom/premium unless themed carefully.
- Advanced VR analytics, interactive dashboards, and research visualizations may be more constrained than a custom Next.js UI.
- It would create a second admin direction beside the existing `admin` Next.js folder.

Best fit:

- Rapid CRUD for users, roles, modules, scenes, question bank, documents, videos, news, AI sources, certificates, and audit logs.

### Option B: Custom Admin Panel Using Existing Admin Folder

The existing `pharmvrpro/admin` folder is already a Next.js admin application. This path keeps the admin experience separate from Laravel views and can deliver a premium dashboard/reporting interface.

Strengths:

- Uses the admin application already present in the repo.
- Better fit for premium dashboard UX, charts, dense data tables, research exports, and VR monitoring flows.
- Keeps Laravel focused on APIs, policies, validation, and business rules.
- Aligns with a modern web app architecture.
- Recharts is already available for dashboard/report visualizations.

Tradeoffs:

- Requires more frontend implementation work than Filament.
- Must carefully avoid duplicating backend business rules.
- Requires robust API contracts, admin auth, token handling, and permission checks.
- CRUD forms, filters, and table patterns must be built or standardized.

Best fit:

- Dashboard, reporting, instructor monitoring, VR sessions, VR event timeline, research export, and a polished admin UX.

### Option C: Hybrid Approach

The hybrid approach uses Laravel as the source-of-truth API and permission layer, while the existing Next.js admin app provides the premium admin interface. Filament can be considered later only for rapid internal back-office CRUD if the team wants to accelerate low-risk content/resource management.

Strengths:

- Preserves current structure.
- Keeps admin UX premium and research/reporting friendly.
- Keeps backend rules centralized in Laravel.
- Allows future Filament adoption for CRUD-heavy internal screens without blocking the custom admin MVP.

Tradeoffs:

- Needs clear boundaries between custom Next admin and any future Filament resources.
- Requires disciplined API design and permission contracts.
- If both custom admin and Filament are used later, audit rules and validation must remain consistent.

### MVP Recommendation

Recommendation: use Option C, with the MVP implemented through the existing Next.js `pharmvrpro/admin` application connected to Laravel admin/API endpoints.

For MVP, do not introduce Filament yet. The existing custom admin folder already exists, and the product requires premium UI/UX, reporting, VR monitoring, and dissertation-friendly exports. Laravel should remain the source of truth through policies, validation, services, and report endpoints. Filament can be revisited later if CRUD delivery speed becomes more important than a unified custom experience.

MVP direction:

- Admin UI: existing Next.js admin app.
- Backend authority: Laravel API and admin endpoints.
- Auth: Laravel-issued token/session model with role/permission checks.
- Reports: Laravel calculates official metrics; Next.js renders dashboards and exports.
- VR monitoring: Laravel stores sessions/events; Next.js displays active/completed sessions and event timelines.

## 3. Admin Roles and Permissions

Internal role keys should remain stable in English:

- `super_admin`
- `admin`
- `instructor`

Display labels may be localized later.

| Area | super_admin | admin | instructor |
| --- | --- | --- | --- |
| Dashboard | Full access | Full access | Scoped view |
| Users | Full CRUD and role assignment | Manage students/instructors, limited admin editing | View assigned participants |
| Roles & Permissions | Full CRUD | View only or no access | No access |
| Modules | Full CRUD/publish | CRUD/publish if permitted | View module structure |
| Scenes | Full CRUD/publish | CRUD/publish if permitted | View scene structure |
| Question Bank | Full CRUD/import/export | CRUD/import/export if permitted | View and propose/review only |
| Attempts & Scores | Full view/export/invalidate | View/export/invalidate if permitted | View/export assigned class/cohort |
| VR Sessions | Full monitoring/export | Full monitoring/export | View assigned class/cohort |
| VR Event Logs | Full payload access/export | Access if permitted | Limited scoped access, sensitive payload masked |
| Reports | Full report access | Operational and learning reports | Assigned class/cohort reports |
| Documents | Full CRUD/version/publish | CRUD/version/publish if permitted | View/publish request if configured |
| Videos | Full CRUD/version/publish | CRUD/version/publish if permitted | View/publish request if configured |
| News | Full CRUD/publish | CRUD/publish if permitted | View or draft if configured |
| AI Knowledge Base | Full CRUD/index/disable | Manage approved sources if permitted | View source registry only |
| Certificates | Generate/revoke/regenerate/download | Generate/download if permitted | View/download assigned participants |
| Settings | Full access | Limited operational settings | No access |
| Audit Logs | Full access | Read access for operational scope | No access or limited own-action view |

Permission groups:

- `dashboard.view`
- `users.view`, `users.create`, `users.update`, `users.deactivate`, `users.assign_role`
- `roles.view`, `roles.manage`
- `modules.view`, `modules.manage`, `modules.publish`
- `scenes.view`, `scenes.manage`, `scenes.publish`
- `questions.view`, `questions.manage`, `questions.import`, `questions.export`
- `attempts.view`, `attempts.export`, `attempts.invalidate`
- `vr_sessions.view`, `vr_sessions.export`, `vr_sessions.review`
- `vr_events.view`, `vr_events.export_payload`
- `content.documents.manage`
- `content.videos.manage`
- `content.news.manage`
- `ai_sources.view`, `ai_sources.manage`, `ai_sources.index`
- `reports.view`, `reports.export`, `reports.research_export`
- `certificates.view`, `certificates.generate`, `certificates.revoke`
- `settings.manage`
- `audit_logs.view`, `audit_logs.export`

Instructor scoping rule:

- Instructors should only see students, attempts, VR sessions, and reports for assigned classes/cohorts once the class/cohort model is finalized.
- Until class/cohort assignment exists, instructor access should be read-only and explicitly limited by backend policies.

## 4. Admin Main Navigation

Recommended final navigation:

1. Dashboard
2. Users
3. Roles & Permissions
4. Modules
5. Scenes
6. Question Bank
7. Attempts & Scores
8. VR Sessions
9. VR Event Logs
10. Documents
11. Videos
12. News
13. AI Knowledge Base
14. Reports
15. Certificates
16. Settings
17. Audit Logs

### Navigation Details

| Menu | Purpose | Primary users | Key data shown | Main actions | Filters | Export options | Access role |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Dashboard | Show platform, learning, VR, assessment, and system overview. | super_admin, admin, instructor | KPIs, trends, active sessions, latest attempts, latest logs. | Refresh, drill down, change date range. | Date, module, scene, class, role. | PDF/XLSX summary later. | All admin roles, scoped for instructor. |
| Users | Manage participants, instructors, admins, and status. | super_admin, admin | Name, email, role, status, class/cohort, progress, last login. | Create, edit, deactivate, reset password, view profile. | Role, status, class/cohort, last login. | CSV/XLSX. | super_admin, admin; instructor read scoped. |
| Roles & Permissions | Manage access control. | super_admin | Role, permissions, user count, updated at. | Create role, edit role, assign permissions. | Role, permission group. | Audit export only. | super_admin. |
| Modules | Manage learning modules. | super_admin, admin | Title, slug, order, status, scenes, assessments. | Create, edit, publish, unpublish, reorder. | Status, category, updated by. | CSV. | super_admin, admin; instructor view. |
| Scenes | Manage VR/WebXR scenes and production path. | super_admin, admin | Title, slug, module, path type, order, device support, status. | Create, edit, publish, unpublish, reorder, map steps. | Module, status, device, production/support. | CSV. | super_admin, admin; instructor view. |
| Question Bank | Manage pretest/posttest questions. | super_admin, admin, instructor reviewer | Prompt, type, module, assessment type, difficulty, status, version. | Create, edit, archive, import, export, review. | Module, type, difficulty, tag, status. | CSV/XLSX import/export. | super_admin, admin; instructor limited. |
| Attempts & Scores | Monitor assessment outcomes. | super_admin, admin, instructor | User, module, test type, attempt no, score, passed, submitted at. | View detail, export, invalidate if permitted. | Module, type, pass/fail, score range, class, date. | CSV/XLSX/PDF. | All admin roles, scoped for instructor. |
| VR Sessions | Monitor active and completed VR sessions. | super_admin, admin, instructor | User, scene, device, status, progress, duration, started/ended. | View detail, mark review, export. | Scene, device, status, user, class, date. | CSV/XLSX. | All admin roles, scoped for instructor. |
| VR Event Logs | Inspect telemetry and event payloads. | super_admin, admin, instructor researcher | Session, event, step, payload summary, timestamp, device. | View payload, filter sequence, export. | Event type, scene, user, device, date. | CSV/JSON for research. | super_admin/admin; instructor limited/masked. |
| Documents | Manage SOP, GMP/CPOB, and learning documents. | super_admin, admin | Title, category, module, scene, version, status, visibility. | Upload, edit metadata, approve, publish, archive. | Category, module, scene, status, visibility. | Metadata CSV. | super_admin, admin. |
| Videos | Manage educational video references. | super_admin, admin | Title, provider, module, scene, duration, status, visibility. | Add URL, edit metadata, approve, publish, archive. | Module, provider, status, visibility. | Metadata CSV. | super_admin, admin. |
| News | Manage announcements and curated news. | super_admin, admin | Title, source, category, status, publish date. | Create, approve, publish, unpublish, archive. | Category, source, status, date. | Metadata CSV. | super_admin, admin. |
| AI Knowledge Base | Manage AI tutor sources. | super_admin, admin | Source title, type, module, version, status, indexed at. | Add source, approve, re-index, disable, archive. | Source type, module, status, indexed state. | Source registry CSV. | super_admin, admin if permitted. |
| Reports | Generate learning, VR, certificate, and research reports. | super_admin, admin, instructor | Report cards, tables, trends, exports. | Generate, filter, export, schedule later. | Date, module, scene, class, role, device. | PDF/XLSX/CSV/JSON later. | All admin roles, scoped for instructor. |
| Certificates | Manage certificates and eligibility. | super_admin, admin, instructor | User, certificate no, module/program, status, issued/revoked at. | Generate, download, revoke, regenerate. | Status, module, class, date. | PDF/CSV. | super_admin/admin; instructor view/download scoped. |
| Settings | Manage platform settings. | super_admin | App config, thresholds, feature flags, integrations. | Update settings, rotate keys if supported later. | Setting group. | Audit export only. | super_admin. |
| Audit Logs | Review sensitive action trail. | super_admin, admin auditor | Actor, action, target, IP, timestamp, metadata. | View detail, filter, export. | Actor, action, target type, date, IP. | CSV/XLSX. | super_admin; admin read if permitted. |

## 5. Dashboard UX Plan

Dashboard principles:

- One operational screen for "what needs attention now".
- Cards should be dense, readable, and role-scoped.
- Official numbers must come from backend report endpoints or trusted query services.
- Instructor dashboard must default to assigned class/cohort once scoping exists.

| Widget | Data source | Display type | Refresh behavior | Scope |
| --- | --- | --- | --- | --- |
| Active users | Auth/session activity, last login/activity table if available | KPI card with trend | Poll every 60-120 seconds or manual refresh | MVP |
| Active VR sessions | `vr_sessions` with `status = in_progress` | KPI + mini table | Poll every 15-30 seconds; WebSocket later | MVP |
| Completion rate | Progress/readiness/report service | KPI + line/bar trend | Manual/date range refresh | MVP |
| Average pretest score | `assessment_attempts` filtered by `type = pretest` | KPI + trend | Manual/date range refresh | MVP |
| Average posttest score | `assessment_attempts` filtered by `type = posttest` | KPI + trend | Manual/date range refresh | MVP |
| Common VR mistakes | `vr_session_events`, mistake records, stage results | Ranked list/bar chart | Manual/date range refresh | MVP |
| Device usage distribution | `vr_sessions.device_type` | Donut/bar chart | Manual/date range refresh | MVP |
| Most accessed modules | analytics events and module progress | Ranked list | Manual/date range refresh | Later if event baseline complete |
| Certificate eligibility | production path report/certificate eligibility | KPI + table | Manual/date range refresh | MVP |
| Latest assessment attempts | `assessment_attempts` | Compact table | Poll/manual refresh | MVP |
| Latest VR sessions | `vr_sessions` | Compact table | Poll every 30 seconds | MVP |
| Latest audit logs | `audit_logs` | Compact table | Manual refresh | MVP |
| System health | backend status, queue status, storage, telemetry error rate | Status list | Manual refresh; automated later | Later |

Widget status colors:

- Locked: gray
- Ready: blue
- In Progress: yellow
- Completed: green
- Failed: red
- Remedial: orange

## 6. Users Management

### User Table Columns

Recommended columns:

- ID
- Name
- Email
- Role
- Status
- Class/cohort
- Active module
- Completion percentage
- Pretest latest score
- Posttest latest score
- VR status summary
- Certificate status
- Last login
- Created at

### Filters

- Role
- Status
- Class/cohort
- Module
- Completion status
- Certificate status
- Last login range
- Created date range

### Actions

- View profile
- Create user
- Edit user
- Activate/deactivate user
- Reset password or send reset link
- Assign role
- Assign class/cohort later
- Export selected users

Danger actions:

- Hard delete should be disabled by default.
- Prefer deactivate, archive, or soft delete.
- Role change must be audited.
- Password reset must be audited.

### Profile Detail Page

Tabs:

- Overview
- Learning Progress
- Assessments
- VR Activity
- Certificates
- Audit Trail

Overview fields:

- Identity
- Email
- Role
- Status
- Class/cohort
- Registration date
- Last login
- Device summary

### Learning Progress Tab

Show:

- Module list
- Scene list
- Readiness status
- `next_action`
- `locked_reason`
- Pretest completion/pass
- VR status
- Posttest completion/pass
- Completion percentage

Use canonical readiness values:

- `vr_status`: `not_started`, `in_progress`, `completed`, `failed`
- `next_action`: `take_pretest`, `launch_vr`, `continue_vr`, `take_posttest`, `completed`, or backend-defined compatible values
- Backend is source of truth for unlock and eligibility.

### Assessment Tab

Show:

- Attempts by module and assessment type
- Score
- Passing score
- Passed boolean
- Attempt lifecycle status
- Started/submitted time
- Duration
- Answer review link
- Remediation notes

### VR Activity Tab

Show:

- VR sessions
- Device type
- Scene
- Status
- Duration
- Completion score
- Mistake count
- Hint usage
- Step timeline link

### Certificate Tab

Show:

- Eligibility status
- Certificate number
- Module/program
- Issued date
- Revoked date
- Download link
- Verification code
- Audit events

### Admin Safety Rules

- Instructors must not edit user roles.
- Admins must not elevate themselves.
- Super admin changes must require explicit confirmation.
- Sensitive changes must create audit log entries.
- Exporting user data must require permission and be audited.

## 7. Modules and Scenes Management

### Module Fields

- ID
- Title
- Slug
- Description
- Learning objectives
- Category
- Order
- Status: draft, active, inactive, archived
- Production path flag
- Passing rules
- Pretest assessment relation
- Posttest assessment relation
- Published at
- Updated by
- Created/updated timestamps

### Scene Fields

- ID
- Module
- Title
- Slug
- WebXR path
- Scene type: production path or support module
- Production order
- Device support: laptop, mobile, Quest, Cardboard
- Estimated duration
- Status: draft, active, inactive, archived
- Completion rule
- Prerequisite scene
- Unlock rule
- CPOB/GMP tags
- Published at
- Updated by

### Production Path Ordering

Production scenes should be ordered explicitly. The canonical production path from the API contract includes:

- `hygiene`
- `gowning`
- `weighing`
- `mixing`
- `granulation`
- `drying`
- `compression`
- `coating`
- `primary_packing`
- `secondary_packing`
- `qa_release`

Rules:

- First production scene can be unlocked by baseline module rules.
- Next production scene should unlock only after previous scene posttest is passed.
- Reordering production path must be audited.
- Reordering should warn admins when existing participant progress may be affected.

### Support Module Handling

Support modules are standalone unless configured otherwise. Support module examples include:

- `sop_center`
- `glossary`
- `gmp_basics`
- `equipment_intro`
- `safety_briefing`
- `qa_docs`

Admin should distinguish support modules from production path scenes so reports and unlock rules remain clear.

### Scene Steps

Scene step fields:

- Scene
- Step title
- Instruction
- Order
- Required event
- Expected action
- Mistake rules
- Hint text
- Completion weight
- CPOB/GMP tags

Step management should support:

- Reorder
- Activate/deactivate
- Map expected WebXR events
- Define common mistakes
- Attach hints
- Preview in read-only mode later

### CPOB/GMP Mapping

Modules, scenes, questions, documents, videos, and VR mistakes should support tags:

- CPOB chapter/area
- GMP principle
- SOP reference
- Equipment category
- Cleanroom behavior
- Documentation practice
- QA/QC decision point

These tags make reports more useful for instructors and dissertation analysis.

### Relationship to Flutter and WebXR

Flutter uses backend module/scene/readiness APIs to show learning status and launch VR. WebXR uses backend handoff/session/event endpoints to start sessions and record telemetry. Admin must not define separate unlock logic. Any admin configuration that affects unlock must be saved to backend and consumed by `LearningReadinessService` or a later equivalent backend rule service.

## 8. Question Bank and Assessment Management

### Question Fields

- ID
- Assessment
- Module
- Scene optional
- Assessment type: `pretest` or `posttest`
- Question type: single choice for MVP; multiple choice and scenario later
- Prompt
- Choices/options
- Correct answer
- Explanation
- Difficulty: easy, medium, hard
- Topic/CPOB tag
- Status: draft, active, inactive, archived
- Version
- Author/reviewer
- Created/updated timestamps

### Choices

Choice fields:

- Label
- Text
- Order
- Is correct
- Feedback/explanation optional

Correct answer handling:

- Correct answer must be editable only by permitted roles.
- Correct answer should not be exposed in learner APIs before submission.
- Answer key changes must create a new version or audit entry.

### Assessment Rules

Required assessment fields:

- Module
- Type: `pretest` or `posttest`
- Title
- Description
- Duration
- Passing score
- Max attempts
- Randomization rule
- Question count
- Status

Randomization rules:

- Shuffle question order.
- Shuffle option order if compatible with question type.
- Support fixed required questions plus random pool later.
- Keep attempt snapshot so review remains stable after question edits.

Pass logic:

- Use `passed` boolean plus `passing_score`.
- Do not infer pass/fail from text status.
- Attempt lifecycle status remains separate: `in_progress`, `completed`, `failed`, `abandoned`.

### Import/Export Needs

MVP:

- CSV/XLSX import for question bank.
- CSV/XLSX export for review.
- Validation preview before import.

Later:

- Versioned import templates.
- Bulk tag updates.
- Question quality analytics.

### Validation Rules

- Prompt is required.
- Assessment type must be `pretest` or `posttest`.
- At least two choices for single-choice questions.
- Exactly one correct answer for single-choice questions.
- Passing score must be within valid score range.
- Active questions must belong to an active assessment/module.
- Archived questions cannot be added to new attempts.

## 9. Attempts and Scores

### Attempt Table Columns

- Attempt ID
- User
- Class/cohort
- Module
- Assessment
- Type: pretest/posttest
- Attempt number
- Score
- Passing score
- Passed
- Lifecycle status
- Started at
- Submitted at
- Duration
- Device
- Integrity flags

### Attempt Detail Page

Sections:

- Attempt summary
- User/module context
- Score breakdown
- Answer review
- Correct answer/explanation display for authorized admins
- Timing metadata
- Device/IP/session metadata if available
- Remediation recommendation
- Audit trail

### Answer Review

Show:

- Question prompt
- User answer
- Correct answer
- Explanation
- Topic/CPOB tag
- Difficulty
- Result per question

Access:

- Super admin/admin can view complete answer keys.
- Instructor can view scoped answers if permitted.
- Student-facing answer review must follow learner product rules and may be separate.

### Pass/Fail Rules

- `passed` boolean is authoritative.
- `passing_score` must be shown for context.
- Failed posttest does not unlock the next production scene.
- Failed attempts should link to remediation content if configured.

### Filters

- Date range
- User
- Class/cohort
- Module
- Assessment type
- Passed/failed
- Score range
- Attempt lifecycle status
- Device

### Export Needs

Instructor export:

- Student name
- Class/cohort
- Module
- Pretest score
- Posttest score
- Delta score
- Pass/fail
- Remediation status

Research export:

- Optional anonymized user ID
- Module/scene
- Assessment type
- Score
- Passing score
- Passed
- Duration
- Attempt number
- Device
- Timestamp

## 10. VR Sessions Monitoring

### Active VR Sessions Table

Columns:

- Session ID
- User
- Class/cohort
- Scene
- Device type
- Status
- Progress percentage
- Current step if available
- Mistake count
- Hint count
- Started at
- Last event at
- Duration so far

Actions:

- View live-ish detail
- Mark for review
- Export selected

Refresh:

- MVP: polling every 15-30 seconds.
- Later: WebSocket or server-sent events.

### Completed VR Sessions Table

Columns:

- Session ID
- User
- Scene
- Device type
- Status
- Completion score
- Steps completed
- Mistakes
- Hints used
- Started at
- Ended at
- Duration

### Session Detail Page

Sections:

- Session summary
- User/module/scene context
- Device metadata
- Step timeline
- Mistake timeline
- Hint usage
- Event log preview
- Completion summary
- Remediation recommendation

### Step Timeline

Show each step:

- Step order
- Step title
- Started/completed timestamp if available
- Completion result
- Mistakes
- Hints
- Duration

### Mistake Timeline

Show:

- Timestamp
- Scene step
- Mistake type
- Severity
- Description
- Payload summary
- Remediation tag

### Participant Monitoring Flow

1. Instructor opens VR Sessions.
2. Filters by class/cohort and active status.
3. Selects active session.
4. Reviews current step, duration, mistakes, and hint usage.
5. Adds follow-up/remedial note later if supported.
6. Exports session summary after class.

## 11. VR Event Logs

### Event Fields

- Event ID
- Session ID
- User ID
- Scene ID
- Scene step ID optional
- Event type
- Event source: WebXR, backend, system
- Device type
- Payload summary
- Raw payload guarded by permission
- Created at
- IP/user agent if available

Common event types:

- `vr_launched`
- `vr_scene_entered`
- `vr_step_completed`
- `vr_hotspot_opened`
- `vr_machine_interaction`
- `vr_mistake_recorded`
- `vr_hint_used`
- `vr_scene_completed`
- `early_exit`

### Filters

- Event type
- Date range
- User
- Class/cohort
- Module
- Scene
- Device
- Mistake severity
- Session status

### Payload Display

MVP:

- Show readable payload summary.
- Show raw JSON only to super admin/admin with explicit permission.

Later:

- JSON diff/pretty viewer.
- Payload schema validation status.
- Event sequence visualization.

### Research Usefulness

VR event logs should support:

- Mistake frequency analysis
- Hint usage analysis
- Step duration analysis
- Device comparison
- Pretest/posttest correlation
- Completion funnel analysis
- Research/dissertation export

### Export Strategy

- CSV for operational tables.
- XLSX for instructor reports.
- JSON export for research payloads later.
- Anonymized export option for dissertation datasets.

### Privacy Considerations

- Mask personal identifiers in research exports by default.
- Restrict raw payload access.
- Do not log sensitive tokens.
- Do not expose handoff tokens in admin payload displays.
- Audit exports of VR event logs.

## 12. Content Management

Content types:

- Documents
- Videos
- News
- AI Knowledge Base

### Documents

Fields:

- Title
- Description
- Category
- Module
- Scene optional
- File/storage reference
- Version
- Author/source
- Reviewer
- Tags
- Status: draft, pending_review, published, unpublished, archived
- Visibility: student, instructor, admin, public if allowed
- Published at

Approval flow:

- Draft
- Review
- Approved
- Published
- Archived

Versioning:

- New upload should create a new version.
- Old versions remain available to admins.
- Published version should be clear to Flutter.

Relationship:

- Documents should connect to module and optional scene so learner UI can show contextual material.

### Videos

Fields:

- Title
- Description
- Provider
- URL or storage reference
- Duration
- Thumbnail
- Module
- Scene optional
- Tags
- Status
- Visibility
- Published at

Approval flow:

- Draft
- Review
- Published
- Archived

Rules:

- Validate URL/provider.
- Do not expose unpublished videos to Flutter.
- Keep metadata exportable.

### News

Fields:

- Title
- Summary
- Body or source URL
- Category
- Source
- Thumbnail
- Tags
- Status
- Visibility
- Published at
- Expired at optional

Approval flow:

- Draft
- Review
- Published
- Unpublished/archived

Rules:

- News should support announcement and curated external news.
- Expired news should not dominate learner dashboards.

### AI Knowledge Base

Fields:

- Source title
- Source type: document, URL, manual, module note
- Module optional
- Scene optional
- Source reference
- Version
- Status: draft, approved, indexed, disabled, archived
- Indexed at
- Approved by
- Tags
- Citation metadata

Approval flow:

- Draft
- Review
- Approved
- Indexed
- Enabled/disabled

Rules:

- Only approved sources should be indexed for AI tutor use.
- Re-index action must be permission controlled.
- Disabling a source must be audited.
- AI source exports should show citation/source registry, not raw sensitive content unless permitted.

## 13. Certificates

### Eligibility Rules

Certificate eligibility must be calculated by backend. Admin UI can display and trigger generation, but must not decide eligibility independently.

Baseline eligibility should consider:

- Required production scenes completed
- Required posttests passed
- Certificate not already active unless regenerate is allowed
- User status active
- Backend report/certificate endpoint confirms eligibility

### Certificate Types

MVP:

- Production path certificate

Later:

- Per-module certificate
- Full program certificate
- Instructor-signed certificate
- Research participation certificate if needed

### Certificate Detail Page

Show:

- Certificate number
- User
- Module/program
- Eligibility source
- Required scenes
- Completed scenes
- Assessment summary
- Issued at
- Issued by
- Status: eligible, issued, revoked, expired later
- Verification code
- Download link
- Audit trail

### Generation Action

Rules:

- Generate only if backend eligibility is true.
- Require `certificates.generate` permission.
- Show confirmation before generation.
- Write audit log.

### Revoke/Regenerate Rules

- Revoke requires `certificates.revoke`.
- Revoke reason is required.
- Regenerate should preserve audit trail.
- Hard deletion should not be allowed.

### Export/Download

- PDF certificate download.
- CSV certificate registry.
- Verification code export only for permitted roles.

## 14. Reports and Analytics

Reports must use backend-approved calculations and must be exportable for teaching and dissertation needs.

| Report | Purpose | Fields | Filters | Export format | Role access |
| --- | --- | --- | --- | --- | --- |
| Student report | Show individual learning journey. | User, module, material status, pretest, VR status, posttest, certificate. | User, module, date. | PDF, CSV optional. | super_admin/admin; instructor scoped. |
| Class/instructor report | Monitor class/cohort progress. | Class, student list, completion, scores, mistakes, remedial status. | Class/cohort, module, date, pass/fail. | PDF, XLSX. | super_admin/admin; instructor assigned class. |
| Module report | Evaluate module performance. | Module, active users, completion, average scores, drop-off. | Module, class, date. | PDF, XLSX, CSV. | super_admin/admin; instructor scoped. |
| Scene report | Evaluate VR scene learning. | Scene, sessions, duration, completion, mistakes, hints, device. | Scene, device, class, date. | CSV/XLSX. | super_admin/admin; instructor scoped. |
| Assessment report | Evaluate pretest/posttest outcomes. | Assessment, attempts, average score, pass rate, item difficulty. | Module, type, date, class. | CSV/XLSX/PDF. | super_admin/admin; instructor scoped. |
| VR activity report | Analyze VR interaction. | Session, user/anonymized ID, scene, device, duration, steps, mistakes. | Scene, device, class, date. | CSV/XLSX/JSON later. | super_admin/admin; instructor scoped. |
| Mistake report | Identify common procedural mistakes. | Mistake type, scene, step, severity, frequency, remediation tag. | Scene, class, date, severity. | CSV/XLSX. | super_admin/admin; instructor scoped. |
| Certificate report | Track certificate issuance. | User, certificate no, status, module/program, issued/revoked date. | Status, module, class, date. | PDF/CSV. | super_admin/admin; instructor scoped view. |
| Research/dissertation export | Provide analysis-ready dataset. | Anonymized user ID, scores, delta, VR summaries, device, duration, mistakes. | Cohort, module, scene, device, date. | CSV/XLSX; JSON later. | super_admin/admin with research export permission. |

Research export requirements:

- Anonymization option.
- Stable user pseudonym key.
- Clear data dictionary.
- Export timestamp and filter metadata.
- Audit log for every export.

## 15. Audit Logs

### Actions That Must Be Audited

- Login/logout failures for admin area if available.
- Role/permission changes.
- User creation, deactivation, role assignment, password reset.
- Module create/update/publish/unpublish/reorder.
- Scene create/update/publish/unpublish/reorder.
- Question create/update/archive/import/export.
- Attempt invalidation or score correction.
- VR session review flag changes.
- VR event payload export.
- Document/video/news publish/unpublish/archive.
- AI source approve/index/disable/delete/archive.
- Certificate generate/revoke/regenerate/download if sensitive.
- Report export, especially research exports.
- Settings changes.

### Data Fields

- ID
- Actor user ID
- Actor role
- Action
- Target type
- Target ID
- Before/after summary when safe
- Metadata
- IP address
- User agent
- Created at

### Retention Idea

- Keep audit logs for at least the duration of the research/dissertation period.
- For production, define retention policy with legal/privacy requirements.
- Do not hard delete audit logs through normal admin UI.

### Access Restrictions

- Full audit log access: super admin.
- Limited audit log access: admin with permission.
- No audit log access for instructor by default.
- Export requires explicit `audit_logs.export`.

### Examples

- `user.role_changed`
- `module.published`
- `scene.reordered`
- `question.imported`
- `attempt.invalidated`
- `vr_events.exported`
- `certificate.generated`
- `certificate.revoked`
- `report.research_exported`
- `ai_source.reindexed`

## 16. UI/UX Direction

The admin UI should feel clean, fast, premium, and purpose-built for academic/industrial learning operations. It should avoid decorative marketing layouts and prioritize dense, scannable, trustworthy workflows.

### Layout

- Persistent left sidebar on desktop.
- Collapsible sidebar for smaller screens.
- Top header with page title, search, date range, current user, and quick actions.
- Content area with full-width bands and dense tables.
- Cards only for individual metrics/widgets, not nested card-heavy layouts.

### Sidebar

- Group navigation by purpose:
  - Overview
  - Learning Management
  - Assessment
  - VR Monitoring
  - Content
  - Reports
  - System
- Show only menus allowed by permission.
- Keep active state clear.

### Dashboard Cards

- Compact KPI cards.
- Trend indicator.
- Click-through to detail page.
- Role-scoped numbers.
- Empty state if no data.

### Tables

- Sticky header for long tables.
- Server-side pagination.
- Column sorting where useful.
- Saved filters later.
- Bulk actions only for safe operations.
- Dangerous actions separated and confirmation-gated.

### Filters

- Date range
- Module
- Scene
- Class/cohort
- Role
- Status
- Device
- Pass/fail
- Export current filtered view.

### Badges and Status Colors

Use consistent status color semantics:

- Locked: gray
- Ready: blue
- In Progress: yellow
- Completed: green
- Failed: red
- Remedial: orange

Examples:

- `pretest_required`: gray
- `launch_vr`: blue
- `in_progress`: yellow
- `completed`: green
- `failed`: red
- `remedial_required`: orange

### Empty States

Empty states should:

- Explain what is missing in one sentence.
- Provide one safe action if the role permits it.
- Avoid blaming the user.

### Loading States

- Skeletons for tables and cards.
- Inline loading for row actions.
- Disable repeated action clicks.
- Use timeout/error display for report generation.

### Error States

- Show concise user-facing message.
- Keep detailed error in logs, not UI.
- Provide retry action.
- For permission errors, show "You do not have access to this area."

### Responsive Behavior

- Desktop-first for admin productivity.
- Tablet support for instructor monitoring.
- Mobile should support view-only essentials, not complex CRUD.

### Accessibility Notes

- Keyboard navigable sidebar and tables.
- Sufficient color contrast.
- Status badges must include text, not color only.
- Form fields must have labels.
- Icons require accessible labels or tooltips.

## 17. Security Baseline for Admin

Security requirements:

- Admin area requires authentication.
- Role-based authorization enforced by backend policies/middleware.
- Least privilege by default.
- Admin UI hides unauthorized actions, but backend must enforce authorization.
- Sensitive actions require confirmation.
- Sensitive actions must write audit logs.
- Rate limit login, report generation, export, certificate generation, AI source indexing, and telemetry-heavy endpoints.
- Do not store or display sensitive tokens in logs.
- Do not expose WebXR handoff tokens in admin UI.
- Export access must be permission-controlled and audited.
- Certificate generation/revoke/regenerate requires explicit permission.
- AI knowledge base changes require explicit permission.
- Delete safety rules:
  - Prefer deactivate/archive/soft delete.
  - Hard delete only for super admin and only if explicitly implemented later.
  - Build/deploy files are never deleted by admin workflows.
- Uploaded content must be validated for type, size, and visibility.
- Research export should support anonymization by default.

## 18. Backend/API Dependencies

### Already Likely Available

Based on inspected backend structure and API contract, these capabilities likely exist or have baseline support:

- Auth login/logout/me
- Roles and permissions models/services
- User model and admin user controller
- Modules/training content model
- Scene model and VR scene APIs
- Assessment and assessment attempt models
- Question/question bank models
- Canonical readiness endpoints:
  - `GET /api/v1/modules/{moduleSlug}/readiness`
  - `GET /api/v1/vr/modules/{moduleSlug}/launch-readiness`
  - `GET /api/v1/vr/scenes/{sceneSlug}/readiness`
- WebXR handoff endpoints:
  - `POST /api/v1/auth/webxr/handoff`
  - `POST /api/v1/auth/webxr/exchange`
- WebXR session endpoints:
  - `POST /api/v1/vr/webxr/sessions/start`
  - `GET /api/v1/vr/webxr/sessions/current`
  - `POST /api/v1/vr/webxr/sessions/{id}/events`
  - `POST /api/v1/vr/webxr/sessions/{id}/step-complete`
  - `POST /api/v1/vr/webxr/sessions/{id}/mistakes`
  - `POST /api/v1/vr/webxr/sessions/{id}/finish`
- Production path report:
  - `GET /api/v1/vr/reports/production-path`
- Certificate generation:
  - `POST /api/v1/vr/certificates/production-path/generate`
- AI knowledge source models/controllers
- Audit log model/controller baseline
- Admin reporting controllers baseline

### Needs Verification

Before implementation, verify exact request/response shapes for:

- Admin login/auth guard expected by Next admin.
- Current admin API route prefixes.
- User CRUD and role assignment behavior.
- Module CRUD fields and status behavior.
- Scene CRUD fields, production path ordering, and support module flags.
- Question bank import/export capability.
- Attempt answer review endpoint.
- VR session list/detail endpoints for admin.
- VR event log list/detail endpoint with payload masking.
- Document/video/news publish workflow.
- AI knowledge source indexing endpoints.
- Certificate revoke/regenerate endpoint.
- Audit log filter/export endpoint.
- Instructor class/cohort scoping.

### Needs Implementation Later

Planned backend/admin endpoints or services likely needed:

- `GET /api/v1/admin/dashboard/summary`
- `GET /api/v1/admin/users`
- `GET /api/v1/admin/users/{id}/progress`
- `GET /api/v1/admin/users/{id}/attempts`
- `GET /api/v1/admin/users/{id}/vr-sessions`
- `GET /api/v1/admin/modules`
- `PATCH /api/v1/admin/modules/{id}/publish`
- `POST /api/v1/admin/modules/reorder`
- `GET /api/v1/admin/scenes`
- `POST /api/v1/admin/scenes/reorder`
- `GET /api/v1/admin/question-bank`
- `POST /api/v1/admin/question-bank/import`
- `GET /api/v1/admin/attempts`
- `GET /api/v1/admin/attempts/{id}`
- `GET /api/v1/admin/vr-sessions`
- `GET /api/v1/admin/vr-sessions/{id}`
- `GET /api/v1/admin/vr-event-logs`
- `GET /api/v1/admin/reports/learning-summary`
- `GET /api/v1/admin/reports/vr-sessions`
- `GET /api/v1/admin/reports/assessment-scores`
- `GET /api/v1/admin/reports/research-export`
- `POST /api/v1/admin/certificates/{id}/revoke`
- `POST /api/v1/admin/certificates/{id}/regenerate`
- `GET /api/v1/admin/audit-logs`
- `GET /api/v1/admin/audit-logs/export`

Do not implement these endpoints in Task 02. They should be verified or implemented in later tasks.

## 19. MVP Admin Scope

### MVP Must-Have

- Login/auth guard
- Role/permission-aware navigation
- Basic dashboard
- Users list and user detail
- Modules/scenes read/manage baseline
- Question bank baseline
- Attempts/scores monitoring
- VR sessions read-only monitoring
- Basic VR event log inspection
- Basic reports
- Documents/videos management baseline
- Certificates baseline
- Audit logs baseline

MVP success criteria:

- Admin can understand learner progress from dashboard.
- Instructor/admin can inspect attempts and VR sessions.
- Admin can manage core content needed for learning flow.
- Certificate eligibility remains backend-driven.
- Research/export needs are represented in reports.
- Sensitive actions are permission-controlled and audited.

### Later Scope

- Real-time WebSocket monitoring
- Advanced analytics
- Bulk import
- Advanced AI knowledge curation
- Advanced report builder
- Gamification analytics
- Saved report templates
- Scheduled reports
- Cohort comparison dashboard
- Question quality analytics
- Predictive remediation insights

## 20. Implementation Roadmap

### Task 02A Admin Tech Decision and Skeleton

Scope:

- Confirm Next.js custom admin as MVP direction.
- Align admin auth strategy with Laravel.
- Standardize admin layout, navigation, route protection, API client, and permission loading.

Files likely involved:

- `admin/src/app/admin/layout.tsx`
- `admin/src/components/AdminLayout.tsx`
- `admin/src/components/Sidebar.tsx`
- `admin/src/lib/api.ts`
- Laravel admin auth endpoints only if missing in later implementation task.

Acceptance criteria:

- Admin shell renders.
- Unauthorized users cannot access admin routes.
- Sidebar is role-aware.
- No backend business rule duplication.

Risk:

- Auth/session mismatch between Next admin and Laravel backend.

### Task 02B Admin Dashboard MVP

Scope:

- Build dashboard KPI cards and latest activity tables.
- Connect to backend summary endpoints or safe existing endpoints.

Files likely involved:

- `admin/src/app/admin/page.tsx`
- `admin/src/components/StatCard.tsx`
- `admin/src/components/reports/*`
- `backend/app/Http/Controllers/Admin/DashboardController.php`

Acceptance criteria:

- Dashboard shows active users, active VR sessions, completion rate, assessment summaries, latest attempts, latest VR sessions.
- Metrics are role-scoped.

Risk:

- Dashboard metrics may require new aggregated backend endpoints.

### Task 02C Users and Roles Management

Scope:

- Users list/detail.
- Role assignment rules.
- Instructor scope groundwork.

Files likely involved:

- `admin/src/app/admin/users/*`
- `backend/app/Http/Controllers/Admin/UserController.php`
- `backend/app/Http/Controllers/Admin/*Role*` if present or added later
- `backend/app/Models/User.php`
- `backend/app/Models/Role.php`

Acceptance criteria:

- Admin can view/filter users.
- Super admin can manage roles safely.
- Instructor cannot edit users.

Risk:

- Class/cohort scoping may be incomplete.

### Task 02D Modules/Scenes Management

Scope:

- Module and scene tables.
- Production path order display.
- Support module flag display.
- Publish/unpublish baseline.

Files likely involved:

- `admin/src/app/admin/modules/*`
- `admin/src/app/admin/scenes/*`
- `backend/app/Http/Controllers/Admin/EducationController.php`
- `backend/app/Models/TrainingModule.php`
- `backend/app/Models/Scene.php`

Acceptance criteria:

- Admin can manage module/scene metadata.
- Production path order is visible.
- Unlock implications are clearly warned.

Risk:

- Changing order/status can affect learner readiness and must be audited.

### Task 02E Question Bank Management

Scope:

- Question bank table, forms, validation, import/export planning.
- Pretest/posttest association.

Files likely involved:

- `admin/src/app/admin/question-bank/*`
- `backend/app/Http/Controllers/Admin/QuestionBankController.php`
- `backend/app/Models/QuestionBankItem.php`
- `backend/app/Models/QuestionBankOption.php`
- `backend/app/Models/Assessment.php`

Acceptance criteria:

- Admin can view/filter questions.
- Correct answer access is permission controlled.
- Import validation exists before write.

Risk:

- Changing questions after attempts requires versioning/snapshots.

### Task 02F Attempts/Scores Monitoring

Scope:

- Attempt list/detail.
- Answer review.
- Pass/fail display using `passed` and `passing_score`.

Files likely involved:

- `admin/src/app/admin/attempts/*`
- `backend/app/Http/Controllers/Admin/AssessmentController.php`
- `backend/app/Models/AssessmentAttempt.php`

Acceptance criteria:

- Attempts display canonical pass logic.
- Exports support instructor/research needs.

Risk:

- Answer key exposure must be restricted.

### Task 02G VR Sessions Monitoring

Scope:

- Active/completed session tables.
- Session detail with step, mistake, hint, and event timeline.

Files likely involved:

- `admin/src/app/admin/vr-sessions/*`
- `admin/src/app/admin/vr-event-logs/*`
- `backend/app/Http/Controllers/Admin/MonitoringController.php`
- `backend/app/Models/VrSession.php`
- `backend/app/Models/VrSessionEvent.php`

Acceptance criteria:

- Instructor/admin can monitor sessions.
- Event payload access is permission controlled.
- Polling works for MVP.

Risk:

- Real-time expectations may exceed MVP polling.

### Task 02H Reports and Certificates

Scope:

- Learning, assessment, VR, certificate, and research reports.
- Certificate list/detail/generation baseline.

Files likely involved:

- `admin/src/app/admin/reports/*`
- `admin/src/app/admin/certificates/*`
- `backend/app/Http/Controllers/Admin/ReportingController.php`
- `backend/app/Http/Controllers/Admin/AdvancedReportController.php`
- `backend/app/Models/Certificate.php`

Acceptance criteria:

- Core reports can be filtered/exported.
- Certificate generation uses backend eligibility.
- Research export can anonymize user data.

Risk:

- Official report numbers must be consistent with backend services.

### Task 02I Content Management

Scope:

- Documents, videos, news, and AI knowledge source management.
- Publish/unpublish and approval baseline.

Files likely involved:

- `admin/src/app/admin/documents/*`
- `admin/src/app/admin/videos/*`
- `admin/src/app/admin/news/*`
- `admin/src/app/admin/ai-knowledge-base/*`
- `backend/app/Http/Controllers/Admin/DocumentController.php`
- `backend/app/Http/Controllers/Admin/VideoController.php`
- `backend/app/Http/Controllers/Admin/NewsController.php`
- `backend/app/Http/Controllers/Admin/Ai/*`

Acceptance criteria:

- Admin can manage content metadata.
- Published content is visible to learner APIs only when active.
- AI source indexing is permission controlled.

Risk:

- Content visibility mistakes can expose unpublished material.

### Task 02J Admin Security and Audit Hardening

Scope:

- Review admin authorization, audit coverage, export controls, rate limiting, and delete safety.

Files likely involved:

- `backend/app/Http/Middleware/*`
- `backend/app/Policies/*`
- `backend/app/Http/Controllers/Admin/*`
- `backend/app/Models/AuditLog.php`
- `admin/src/lib/api.ts`
- `admin/src/components/*`

Acceptance criteria:

- Sensitive actions are audited.
- Dangerous actions require confirmation.
- Exports are permission controlled.
- Instructor scope is enforced.

Risk:

- Security gaps may remain if backend policies are incomplete.

## 21. Open Questions

1. Use Filament later for rapid CRUD, or keep all admin screens in the existing custom Next.js admin?
2. Should instructors see only their own class/cohort?
3. Is class/cohort grouping required now for MVP?
4. What reports are required first for dissertation submission and analysis?
5. Should admin UI be bilingual Indonesian/English from MVP?
6. Should deleting content be disabled and replaced by archive/soft delete?
7. Should VR monitoring be real-time now or polling first?
8. Should research export anonymization be mandatory by default?
9. Should certificates be per scene, per module, or full production path only for MVP?
10. Who is allowed to approve AI knowledge sources?

## Key Recommendations

- Use the existing Next.js `admin` app for the premium MVP admin experience.
- Keep Laravel backend as the source of truth for auth, roles, readiness, unlock, scoring, certificate eligibility, and reports.
- Treat Filament as a later optional accelerator for CRUD-heavy internal tools, not the MVP default.
- Implement instructor scoping as soon as class/cohort data is finalized.
- Prioritize dashboard, users, modules/scenes, question bank, attempts/scores, VR sessions, reports, certificates, and audit logs.
- Use polling for VR monitoring in MVP; add WebSocket/SSE later.
- Make archive/soft delete the default safety pattern.
- Audit all sensitive actions and all research exports.

## Recommended Next Task

Recommended next task: Task 02A Admin Tech Decision and Skeleton.

Goal:

- Confirm the custom Next.js admin direction.
- Define auth/session handling between Next admin and Laravel.
- Create or align the protected admin shell, role-aware sidebar, API client pattern, and permission loading.

Do not start feature CRUD until the admin auth and permission foundation is stable.
