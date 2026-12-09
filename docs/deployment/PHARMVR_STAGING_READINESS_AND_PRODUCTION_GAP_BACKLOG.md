# PharmVR Staging Readiness and Production Gap Backlog

Status: admin/backend MVP is ready for staging/internal demo preparation only. PharmVR is not production-ready until the blockers and validation gaps in this document are closed.

Related checkpoints:

- Parent 03D docs commit: `8a539e27f2dc3dcdc32b81f38126e14fcb83ac82`
- Production domain decision: Option A
- Admin frontend target: `https://admin.pharmvr.cloud`
- API target: `https://admin.pharmvr.cloud/api/v1`
- WebXR target: `https://xr.pharmvr.cloud`

## Purpose

This backlog corrects the release language for PharmVR. The admin/backend MVP has strong local validation and deployment preparation docs, but the full product is not production-ready. The correct current state is staging/internal demo preparation.

This document separates:

- admin/backend MVP readiness,
- full application readiness,
- Flutter mobile/web dirty-file risks,
- VRXR dirty-file risks,
- production hardening gaps,
- dissertation and pilot-readiness gaps.

## Readiness Status Levels

### Local MVP Ready

Definition:

- Feature scope is implemented locally.
- Local automated tests/builds pass for the affected area.
- API/UI contracts are documented.
- Known local warnings and limitations are recorded.

This level does not imply server deployment readiness.

### Staging/Internal Demo Ready

Definition:

- Local MVP checks pass.
- Deployment docs and dry-run checklists exist.
- A staging server or internal demo environment can be prepared.
- Known risks are acceptable for an internal audience.
- No claim is made that the system is ready for real production users.

This is the current target for the admin/backend MVP.

### Pilot-Ready

Definition:

- End-to-end staging has passed across backend, admin, Flutter mobile/web, and WebXR.
- Role-based QA has passed with realistic accounts.
- Content and assessment data have been reviewed.
- Research/pilot protocol, consent, privacy, and data handling are approved.
- Failure and rollback procedures are rehearsed.

This level supports limited classroom/internal trial use, not open production.

### Production-Ready

Definition:

- Production environment has been verified on the real server.
- DNS, SSL, reverse proxy, monitoring, backup/restore, secrets, and credentials are finalized.
- Flutter and VRXR are clean, validated, and aligned with backend contracts.
- Security hardening and operational procedures are in place.
- Production smoke tests and rollback plan are rehearsed.

PharmVR is not currently at this level.

## Current Corrected Status

Current status: staging/internal demo preparation for the admin/backend MVP.

Not production-ready because:

- Production infrastructure has not been verified on a real server.
- Parent repo still has Flutter/assets dirty files outside the admin/backend scope.
- VRXR still has dirty/untracked files outside the admin/backend scope.
- Full end-to-end staging across Flutter, WebXR, backend, and admin has not passed.
- Production security, monitoring, credential rotation, backup/restore, and live role QA are not complete.

## Backend/API Gaps

- Production env has not been verified on a real server.
- DNS, SSL, and reverse proxy are not configured.
- Backup and restore procedure has not been tested.
- Default/demo credentials need rotation, disabling, or documented removal.
- Instructor credential live QA is missing.
- Monitoring and logging policy is not finalized.
- Queue and scheduler behavior are not verified if used.
- Database seed strategy for production is not finalized.
- Migration rollback/restore strategy has not been rehearsed.

## Admin Gaps

- Click-level browser QA is incomplete for all roles.
- Stale Next process issue must be resolved before staging/prod launch.
- Service manager is not confirmed.
- Lint warnings remain in analytics/report files.
- MVP `localStorage` token storage should be reviewed before real production.
- Cohort member assignment still uses numeric user ID.
- No searchable user picker exists yet.

## Flutter Mobile/Web Gaps

- Dirty Flutter files need separate validation.
- `lib/core/router/app_router.dart` deferred/lazy route change needs Flutter analyze/test/build validation.
- `pubspec.lock` SDK/dependency changes need validation against the intended Flutter/Dart toolchain.
- Font/performance changes need visual QA.
- Play Store feature graphic should be reviewed separately.
- Mobile build has not been verified after the dirty Flutter changes.

Current dirty Flutter/assets files outside admin/backend deploy scope:

- `lib/core/router/app_router.dart`
- `lib/core/theme/pharm_text_styles.dart`
- `lib/main.dart`
- `pubspec.lock`
- `pubspec.yaml`
- `web/index.html`
- `assets/playstore/`

## VRXR Gaps

- Current dirty/untracked VRXR files need separate triage.
- VR performance validation is needed.
- Scene flow validation is needed.
- Quest and mobile browser testing are needed.
- WebXR production build and CORS/API handoff validation are needed.
- Vira, lobby, and Production Path QA remain separate from admin/backend readiness.

## Security Gaps

- CORS production domains need exact server values.
- `APP_DEBUG=false` must be verified on the server.
- HTTPS must be enforced.
- Secret management is required.
- Real `.env` files must remain out of git.
- Credential rotation is required.
- Rate limiting and admin brute-force protection need review.
- Audit log retention policy is not finalized.

## Data and Content Gaps

- Real modules, scenes, and question banks need content QA.
- Cohort assignment data needs real institutional mapping.
- Seed vs production import process is not finalized.
- Certificate and report wording need institutional review.

## Research and Dissertation Gaps

- Instrument validation is not complete.
- Pretest/posttest validity is not complete.
- Usability testing is not complete.
- Ethics, consent, and data privacy procedures are not finalized.
- Pilot protocol is not finalized.

## Go / No-Go Matrix

| Area | Current status | Minimum for staging | Minimum for pilot | Minimum for production | Owner | Priority | Risk |
|---|---|---|---|---|---|---|---|
| Backend/API | Local MVP validated | Deploy to staging with env, migration, auth smoke, and logs checked | Stable staging API with pilot data and backup restore rehearsed | Production env, DNS/SSL/proxy, monitoring, backup/restore, and credential rotation complete | Backend/Admin | P0 | High |
| Admin | Local MVP build/lint passes | Browser smoke for login, dashboard, users, cohorts, reports, audit logs | Role QA with admin, super_admin, instructor, student on realistic data | Service manager confirmed, stale process resolved, token strategy reviewed, browser QA complete | Admin | P0 | High |
| Flutter mobile/web | Dirty files unvalidated | Decide keep/revert and run analyze/test/build | Mobile/web flows validated against staging API | Clean committed release, mobile/web build artifacts validated | Flutter | P0 | High |
| VRXR | Dirty/untracked files unvalidated | Triage dirty files and produce staging build | Quest/browser scene flow and handoff QA pass | Production WebXR build, performance, CORS/handoff verified | VRXR | P0 | High |
| Security | MVP controls documented | Staging secrets/env/CORS verified | Rate-limit, credential, consent, privacy checks drafted | HTTPS, secret management, rotation, audit retention, monitoring finalized | Security/Backend | P0 | High |
| Data/content | Demo/local content exists | Staging seed/import plan chosen | Pilot modules/questions/cohorts reviewed | Production content, certificates, reports institutionally approved | Product/Research | P1 | Medium |
| Research/dissertation | Not ready | Internal demo feedback collection plan | Ethics/consent/pilot protocol approved | Production research data handling and reporting approved | Research | P1 | High |
| Operations | Runbooks exist | Staging dry run completed | Rollback and restore rehearsed | Production runbook executed and monitored | DevOps/Backend | P0 | High |

## Recommended Next Milestones

### Milestone A - Staging Admin/API

Goal: deploy admin/backend MVP to staging or internal demo environment.

Tasks:

- Confirm real staging server paths and service manager.
- Configure staging env without secrets in git.
- Configure DNS/SSL/reverse proxy for the staging host.
- Run backend migrations on staging.
- Run admin login and role-based smoke tests.
- Confirm logs and basic monitoring.

Exit criteria:

- Admin/API works on staging with admin, super_admin, instructor, and student role smoke checks.
- No claim of production readiness.

### Milestone B - Flutter Cleanup Validation

Goal: decide whether to keep or revert the parent Flutter dirty files.

Tasks:

- Validate `app_router.dart` deferred/lazy route behavior.
- Validate `pubspec.lock` SDK/dependency change with the intended Flutter/Dart version.
- Run Flutter analyze/test/build checks.
- Review font/performance visual changes.
- Review Play Store feature graphic separately.

Exit criteria:

- Flutter changes are either safely committed in a Flutter task or reverted with explicit approval.

### Milestone C - VRXR Cleanup Validation

Goal: triage and validate VRXR dirty/untracked files.

Tasks:

- Inspect VRXR dirty files.
- Build WebXR staging artifact.
- Validate scene flow and performance.
- Test Quest/mobile browser behavior.
- Validate CORS/API handoff with staging backend.

Exit criteria:

- VRXR changes are either safely committed in a VRXR task or reverted with explicit approval.

### Milestone D - Integrated End-to-End Staging

Goal: run complete staging flow across backend, admin, Flutter, and WebXR.

Tasks:

- Student login and learning flow.
- Pretest/posttest flow.
- VR/WebXR handoff flow.
- Instructor cohort-scoped review.
- Admin reports and CSV export.
- Certificate/completion checks.

Exit criteria:

- End-to-end staging passes with realistic data and documented issues.

### Milestone E - Pilot Classroom/Internal Trial

Goal: prepare limited real-user pilot.

Tasks:

- Finalize pilot content and cohort assignments.
- Prepare consent/privacy workflow.
- Confirm assessment validity and usability instruments.
- Prepare instructor support material.
- Define data export and analysis procedure.

Exit criteria:

- Pilot protocol is approved and internal trial can run safely.

### Milestone F - Production Hardening

Goal: make PharmVR production-ready.

Tasks:

- Finalize production DNS/SSL/reverse proxy.
- Finalize secrets and credential rotation.
- Add/confirm monitoring, alerting, and log retention.
- Rehearse backup/restore and rollback.
- Review auth token storage and brute-force/rate limiting.
- Finalize audit log retention.
- Run final production smoke and security checks.

Exit criteria:

- Production readiness is explicitly approved after all P0 blockers are closed.

## Recommended Immediate Next Task

Run Milestone B as a separate Flutter task:

- validate or revert the dirty Flutter files,
- keep Play Store assets separate,
- do not mix Flutter cleanup with admin/backend deploy work.

In parallel, prepare Milestone A only for staging/internal demo, not production.
