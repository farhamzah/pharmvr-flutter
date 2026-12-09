# PharmVR Admin + Backend Deploy Preparation

Status: admin/backend MVP is ready for release/deploy preparation toward staging/internal demo. PharmVR is not production-ready until the remaining production blockers are closed.

Last QA checkpoint:

- Parent final QA docs commit: `a5a4ef619641c1388f155665cf24a21aad6b82bc`
- Backend cohort/scoping nested commit: `335106c811dcfa1570a95db70ee97581a2232008`
- Parent cohort/scoping commit: `320687d4fa639095db94d3b5163d9e8a549e2118`
- Backend validation at QA: 146 tests, 970 assertions.
- Admin route-list at QA: 54 admin routes.
- Cohort migration locally ran: `2026_06_12_000000_create_cohorts_tables`.

This checklist covers only:

- `E:\Flutter\pharmvrpro\backend`
- `E:\Flutter\pharmvrpro\admin`

Flutter mobile/web and `E:\Flutter\VRXR` are outside this deployment scope.

## Backend Environment Checklist

Runtime and dependencies:

- PHP requirement from `backend/composer.json`: `^8.2`.
- Local PHP observed during preparation: PHP 8.2.12.
- Framework: Laravel `^12.0`.
- Auth package: Laravel Sanctum `^4.0`.
- PDF package: `barryvdh/laravel-dompdf`.
- PDF parsing package: `smalot/pdfparser`.
- Install production dependencies with `composer install --no-dev --optimize-autoloader`.

Required production `.env` keys:

- `APP_NAME`
- `APP_ENV=production`
- `APP_DEBUG=false`
- `APP_URL=https://<backend-domain>`
- `APP_KEY=base64:<generated-key>`
- `WEBXR_BASE_URL=https://<webxr-domain>`
- `CORS_ALLOWED_ORIGINS=https://<admin-domain>,https://xr.pharmvr.cloud`
- `CORS_SUPPORTS_CREDENTIALS=false`
- `DB_CONNECTION`
- `DB_HOST`
- `DB_PORT`
- `DB_DATABASE`
- `DB_USERNAME`
- `DB_PASSWORD`
- `SESSION_DRIVER`
- `CACHE_STORE`
- `QUEUE_CONNECTION`
- `FILESYSTEM_DISK`
- `LOG_CHANNEL`
- `LOG_LEVEL`
- `GEMINI_API_KEY` if AI features are enabled.
- Mail keys if password reset or production email is enabled.

APP key:

- `backend/.env.example` leaves `APP_KEY` blank.
- Production must use a generated key from `php artisan key:generate`.
- Do not rotate `APP_KEY` on an existing encrypted production app without a planned key-rotation procedure.

Database:

- Current local `.env.example` expects MySQL by default for deployment examples.
- Required tables include Laravel core tables, Sanctum personal access tokens, queues/cache/sessions, audit logs, certificates, and the Task 02K cohort tables.
- Run `php artisan migrate --force` after backup and before enabling instructor cohort scoping in production.
- Confirm `2026_06_12_000000_create_cohorts_tables` appears as `Ran` after migration.

Sanctum:

- Admin MVP uses token auth through `POST /api/v1/auth/login`.
- Admin UI stores the returned `data.token` in `localStorage` under `pharmvr_admin_token`.
- Protected API calls send `Authorization: Bearer <token>`.
- `config/sanctum.php` default stateful domains are local-first. If production switches to cookie/session SPA auth, set `SANCTUM_STATEFUL_DOMAINS` to the exact admin/backend domains and revisit CSRF/CORS.
- For current bearer-token MVP, confirm `auth:sanctum` protects all admin endpoints.

CORS:

- `config/cors.php` reads comma-separated allowed origins from `CORS_ALLOWED_ORIGINS`.
- `config/cors.php` reads the credentialed-CORS flag from `CORS_SUPPORTS_CREDENTIALS`.
- Before production, set `CORS_ALLOWED_ORIGINS` to expected admin and app origins, for example:
  - `https://admin.<domain>`
  - `https://api.<domain>` if needed
  - mobile/web origins that must call the API
- Keep `CORS_SUPPORTS_CREDENTIALS=false` for same-origin or pure bearer-token MVP deployment unless the browser deployment requires credentialed cross-origin requests.
- If `CORS_SUPPORTS_CREDENTIALS=true`, keep origins restricted and never use wildcard CORS.

Queue, cache, and session:

- `.env.example` uses:
  - `SESSION_DRIVER=database`
  - `CACHE_STORE=database`
  - `QUEUE_CONNECTION=database`
- Ensure `sessions`, `cache`, `jobs`, `job_batches`, and `failed_jobs` tables are migrated.
- Run a queue worker if production features depend on queued jobs:
  - `php artisan queue:work --tries=3`
- If the deployment platform has no worker yet, document that async jobs may not process.

Storage and permissions:

- Ensure the web server user can write to:
  - `backend/storage`
  - `backend/bootstrap/cache`
- Run `php artisan storage:link` if public storage/media URLs are needed.
- Confirm `FILESYSTEM_DISK=public` or the chosen disk matches deployed media/certificate expectations.

Scheduler and cron:

- `backend/routes/console.php` currently defines only the default `inspire` command.
- No required scheduler task was found for Admin MVP deployment.
- If future scheduled jobs are added, configure cron:
  - `* * * * * php /path/to/backend/artisan schedule:run >> /dev/null 2>&1`

Seed requirements:

- `DatabaseSeeder` calls RBAC, admin users, demo users, content, education, assessments, VR, and AI seeders.
- For an empty production database, seed only with an approved production seed plan.
- If `AdminUserSeeder` is used, rotate all default/demo passwords immediately.
- Prefer creating production admin accounts through a controlled operational process.
- Remove or document QA/demo accounts before launch.

## Admin Environment Checklist

Runtime and dependencies:

- Package manager: npm, with `package-lock.json` present.
- Local Node observed during preparation: `v22.16.0`.
- Local npm observed during preparation: `10.9.2`.
- `package.json` does not pin a Node `engines` field. Choose and document the production Node LTS/runtime version.
- Framework: Next.js `^15.5.12`.
- React: `^19.2.4`.

Required admin `.env` key:

- `NEXT_PUBLIC_API_BASE_URL=https://<backend-domain>/api/v1`

Important admin environment notes:

- `NEXT_PUBLIC_API_BASE_URL` is public frontend configuration, not a secret.
- Do not place secrets in `NEXT_PUBLIC_*`.
- The tracked `admin/.env.example` contains only a safe local API base URL.
- Production must point to the deployed backend API URL, not `127.0.0.1`.

Build and runtime:

- Install dependencies with `npm ci` when using `package-lock.json`.
- Build with `npm.cmd run build` on Windows or `npm run build` on Linux.
- Start with `npm.cmd run start` on Windows or `npm run start -- -p <port>` where appropriate.
- Runtime expectation: standard Next.js Node server unless the deployment platform defines a different adapter.
- Stop stale Next.js processes before starting the fresh build. Previous QA observed a stale local process on port 3000 returning 500 while a fresh dev server returned 200.

Known admin warnings:

- `npm.cmd run lint` passes with 8 existing unused-import warnings in analytics/report pages.
- These warnings are non-blocking for Admin MVP deployment but should be cleaned in a later polish task.

Auth token limitation:

- Admin MVP stores bearer tokens in `localStorage`.
- This is acceptable for MVP speed but is weaker than httpOnly cookie/session auth.
- Production hardening should evaluate httpOnly cookies, stricter token lifetime, CSRF strategy if cookies are used, and device/session revocation policy.

## Safe Deployment Order

1. Announce maintenance window if this is a user-facing deployment.
2. Back up the production database.
3. Back up uploaded files/public storage if media or certificates are stored locally.
4. Confirm current production commit hashes for parent repo and nested backend repo.
5. Pull or deploy the reviewed parent `pharmvrpro` code.
6. Pull or deploy the reviewed nested `backend` repo code if deployed separately.
7. In `backend`, install dependencies:
   - `composer install --no-dev --optimize-autoloader`
8. Confirm `.env` production values:
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - `APP_URL=https://<backend-domain>`
   - valid `APP_KEY`
   - production DB credentials
   - production `WEBXR_BASE_URL`
   - restricted `CORS_ALLOWED_ORIGINS`
   - deliberate `CORS_SUPPORTS_CREDENTIALS`
9. Run backend validation if the environment allows it:
   - `php artisan test`
   - or a smaller production-safe smoke suite if full tests are not appropriate on prod.
10. Put app in maintenance mode if needed:
    - `php artisan down`
11. Run migrations:
    - `php artisan migrate --force`
12. Confirm migration status:
    - `php artisan migrate:status`
13. Clear and rebuild Laravel caches:
    - `php artisan optimize:clear`
    - `php artisan config:cache`
    - `php artisan route:cache`
    - `php artisan view:cache`
14. Ensure storage link exists:
    - `php artisan storage:link`
15. Start or restart queue worker if used:
    - `php artisan queue:restart`
16. In `admin`, install dependencies:
    - `npm ci`
17. Set production admin env:
    - `NEXT_PUBLIC_API_BASE_URL=https://<backend-domain>/api/v1`
18. Build admin:
    - `npm run build`
19. Stop stale admin Node/Next processes.
20. Start the admin service from the fresh build.
21. Bring Laravel app out of maintenance mode:
    - `php artisan up`
22. Restart web/PHP services:
    - PHP-FPM/Apache/Nginx as appropriate.
23. Run production smoke tests below.

## Required Production Smoke Tests

Backend/API:

- `GET https://<backend-domain>/api/v1/app/settings`
- `POST https://<backend-domain>/api/v1/auth/login`
- `GET https://<backend-domain>/api/v1/auth/me`
- `GET https://<backend-domain>/api/v1/admin/dashboard/summary`
- `GET https://<backend-domain>/api/v1/admin/users`
- `GET https://<backend-domain>/api/v1/admin/cohorts`
- `GET https://<backend-domain>/api/v1/admin/reports/student-performance/export.csv`

Admin frontend:

- `GET https://<admin-domain>/auth/login`
- `GET https://<admin-domain>/admin`
- `GET https://<admin-domain>/admin/users`
- `GET https://<admin-domain>/admin/reports`
- `GET https://<admin-domain>/admin/cohorts`

Smoke behavior expectations:

- Login succeeds for an approved production admin account.
- `GET /api/v1/auth/me` returns the authenticated admin at `data`.
- Admin dashboard returns 200 with the success envelope.
- Student account receives 403 on admin endpoints.
- Instructor account can read allowed resources and sees cohort-scoped student data.
- CSV export returns `text/csv; charset=UTF-8`.
- Browser can load `/auth/login`, redirect into `/admin` after login, and load Users, Reports, and Cohorts pages.

## Security Preflight

Must pass before production launch:

- `APP_DEBUG=false`.
- `APP_ENV=production`.
- HTTPS enabled for backend and admin.
- `CORS_ALLOWED_ORIGINS` restricted to expected domains; do not use wildcard CORS in production.
- `CORS_SUPPORTS_CREDENTIALS` reviewed for the chosen admin/API origin layout.
- Admin API endpoints protected by `auth:sanctum` and admin role middleware.
- No public admin dashboard/users/cohorts/reports endpoints.
- Database backup completed and restore path tested or documented.
- Cohort migration ready and included in deploy.
- Default/demo passwords rotated.
- QA/demo accounts removed, disabled, or documented.
- Production instructor credentials available for live QA.
- Stale Next.js process stopped before launch.
- Production `NEXT_PUBLIC_API_BASE_URL` points to HTTPS backend API.
- `.env` files and secrets are not committed or exposed.
- `storage` and `bootstrap/cache` permissions are correct.
- Queue worker status is known.

## Rollback Checklist

App rollback:

- Identify previous known-good parent commit.
- Identify previous known-good nested backend commit if backend is deployed as its own repo.
- Redeploy previous code bundle or run the platform's rollback command.
- Reinstall dependencies only if lockfiles changed between versions.
- Rebuild Laravel caches:
  - `php artisan optimize:clear`
  - `php artisan config:cache`
  - `php artisan route:cache`
  - `php artisan view:cache`
- Rebuild/restart admin from the previous build.
- Restart PHP/web/Node services.

Database rollback:

- Preferred: restore the pre-deploy database backup when a migration has destructive or hard-to-reverse effects.
- For this phase, the new cohort migration creates `cohorts` and `cohort_user`; rolling it back would remove cohort data.
- Do not run `migrate:rollback` in production unless data loss has been accepted and a backup exists.
- If restoring DB, also restore any matching storage/media snapshot if the app created files during the failed deploy.

Post-rollback smoke:

- `GET /api/v1/app/settings`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `GET /api/v1/admin/dashboard/summary`
- Admin `/auth/login`
- Admin `/admin`
- Check logs for new 500s or auth failures.

## Known Blockers and Risks

Deployment blockers to resolve before production:

- Production `CORS_ALLOWED_ORIGINS` must be set to the final admin/WebXR/browser client domains.
- Production `CORS_SUPPORTS_CREDENTIALS` must be chosen based on whether the admin and API are same-origin or cross-origin.
- Production default/demo passwords must be rotated.
- Production instructor credentials must be available for live QA.
- Stale Next.js processes must be stopped before launch.
- Cohort migration must run before instructor scoping is used.
- Production `NEXT_PUBLIC_API_BASE_URL` must not point to local `127.0.0.1`.

Known non-blocking scope risks:

- Parent repo still has pre-existing unrelated Flutter/assets dirty files outside deploy scope.
- `E:\Flutter\VRXR` still has pre-existing dirty/untracked files outside deploy scope.
- Local QA records may exist in the development database; do not copy dev DB to production.
- Admin token storage is MVP-level `localStorage` until a later auth hardening task changes it.
- Existing lint warnings in analytics/report pages remain non-blocking.
- Existing `/api/v1/admin/ai/*` admin AI routes predate this MVP sweep and should be reviewed separately if included in the same production surface.

## Deployment Checklist Summary

Before deploy:

- Confirm commits and release branch.
- Back up DB and storage.
- Confirm production `.env`.
- Rotate or create production admin credentials.
- Set restricted `CORS_ALLOWED_ORIGINS`.
- Confirm HTTPS and domains.

During deploy:

- Install backend Composer dependencies.
- Run migrations.
- Build Laravel caches.
- Install admin npm dependencies.
- Build admin.
- Restart backend, queue, and admin services.

After deploy:

- Run API smoke tests.
- Run admin browser smoke tests.
- Verify admin, super admin, instructor, and student roles.
- Verify CSV export.
- Verify audit logs remain sanitized.
- Monitor logs.

## Recommended Next Task

Task 03B should be a production environment preflight/fix task:

- Confirm production CORS and domain values.
- Prepare production `.env` templates/checklist without secrets.
- Confirm service manager commands for backend, queue worker, and admin Next server.
- Create the final release runbook for the target VPS/platform.
