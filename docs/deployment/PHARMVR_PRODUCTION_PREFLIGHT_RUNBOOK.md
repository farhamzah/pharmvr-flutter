# PharmVR Production Preflight Runbook

Purpose: final production preflight for the PharmVR Laravel backend and Next.js admin before deployment. This runbook does not deploy anything by itself and must not contain secrets.

Latest preparation checkpoint:

- Deploy checklist commit: `0f22b149223d728600584f080fa8368ff0f436a0`
- Admin MVP QA docs commit: `a5a4ef619641c1388f155665cf24a21aad6b82bc`
- Backend cohort/scoping nested commit: `335106c811dcfa1570a95db70ee97581a2232008`

## Assumptions and Domain Decisions

Current likely domains:

- Backend/API: `https://admin.pharmvr.cloud/api/v1`
- Admin frontend: decision required. It may share `https://admin.pharmvr.cloud` or use a separate admin host.
- WebXR: `https://xr.pharmvr.cloud`

Required decision before launch:

- Confirm whether `admin.pharmvr.cloud` serves the Next.js admin frontend, the Laravel API, or both behind route/proxy rules.
- If admin and API are split, document the exact admin domain and backend domain.
- Flutter/mobile API clients are not browser CORS clients, but browser-based Flutter web/admin clients must be included in CORS origins if they call the API from a browser.

## Backend Env Checklist

Required production values:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://<backend-domain>
APP_KEY=base64:<generated-production-key>
WEBXR_BASE_URL=https://xr.pharmvr.cloud
DB_CONNECTION=mysql
DB_HOST=<production-db-host>
DB_PORT=3306
DB_DATABASE=<production-db-name>
DB_USERNAME=<production-db-user>
DB_PASSWORD=<production-db-password>
SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
FILESYSTEM_DISK=public
CORS_ALLOWED_ORIGINS=https://<admin-domain>,https://xr.pharmvr.cloud
CORS_SUPPORTS_CREDENTIALS=false
```

If browser/cookie Sanctum auth is introduced later, also set:

```env
SANCTUM_STATEFUL_DOMAINS=<admin-domain>,<backend-domain>
SESSION_DOMAIN=<root-domain-if-needed>
SESSION_SECURE_COOKIE=true
```

For the current MVP bearer-token flow, Sanctum uses `Authorization: Bearer <token>` from the Next.js admin.

## Admin Env Checklist

Required production value:

```env
NEXT_PUBLIC_API_BASE_URL=https://<backend-domain>/api/v1
```

Likely value if Laravel API is exposed below `admin.pharmvr.cloud`:

```env
NEXT_PUBLIC_API_BASE_URL=https://admin.pharmvr.cloud/api/v1
```

Rules:

- Do not point production admin to `127.0.0.1`.
- Do not put secrets in `NEXT_PUBLIC_*`.
- Keep real `.env` files untracked.

## CORS Checklist

Backend CORS is env-driven through:

```env
CORS_ALLOWED_ORIGINS=https://<admin-domain>,https://xr.pharmvr.cloud
CORS_SUPPORTS_CREDENTIALS=false
```

Before launch:

- Confirm no production deployment uses wildcard `*`.
- Include the admin frontend browser origin.
- Include Flutter web origin if Flutter web calls the API from a browser.
- Include WebXR origin only if WebXR browser requests call Laravel API directly.
- Do not add mobile app custom schemes to CORS; native mobile requests are not governed by browser CORS.
- Keep `CORS_SUPPORTS_CREDENTIALS=false` for same-origin or pure bearer-token deployments where browser credentials are not required.
- If the admin frontend and API are on different origins and the browser client sends credentialed requests, set `CORS_SUPPORTS_CREDENTIALS=true` together with a restricted `CORS_ALLOWED_ORIGINS` list. Never combine credentialed CORS with wildcard origins.

Local development example:

```env
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://127.0.0.1:3001,http://127.0.0.1:3026
CORS_SUPPORTS_CREDENTIALS=false
```

## Migration Checklist

Before migration:

- Confirm current production commit hash.
- Back up production database.
- Back up storage if local files or certificates are stored on disk.
- Confirm maintenance window if needed.

Run:

```bash
php artisan migrate --force
php artisan migrate:status
```

Must verify:

- `2026_06_12_000000_create_cohorts_tables` is `Ran`.
- `cohorts` table exists.
- `cohort_user` pivot table exists.

Do not use instructor cohort scoping in production until the cohort migration is complete.

## Default and Demo Credential Rotation

Before launch:

- Rotate or remove default seeded credentials.
- Create named production `super_admin` account.
- Create named production `admin` account.
- Create at least one production `instructor` account for live QA.
- Confirm student demo accounts are removed, disabled, or explicitly marked as demo-only.
- Do not publish passwords in docs, tickets, screenshots, or commit history.

Seeders that may create demo/default accounts:

- `AdminUserSeeder`
- `UserSeeder`
- other content/demo seeders depending on the production seed plan

## Instructor Live QA Credential Checklist

Before launch, prepare an instructor account that can be used for live QA:

- Role is `instructor`.
- Account can log in through `POST /api/v1/auth/login`.
- Account is assigned to at least one cohort with `role_in_cohort=instructor`.
- Cohort includes at least one student member.
- Instructor can read scoped student data.
- Instructor cannot mutate cohorts, roles, modules/scenes, assessments/questions, certificates, attempts, or audit logs.
- Instructor with no cohort, if tested, sees empty student-specific data.

## Stale Process Cleanup Checklist

Before starting the final admin build:

- Identify old Node/Next processes.
- Confirm which port the admin service should bind to.
- Stop stale admin processes through the platform's normal service manager.
- Start the admin service from the fresh build only.

Do not run ad hoc kill commands in production unless the process owner and service manager behavior are understood.

Useful local checks:

```powershell
Get-NetTCPConnection -LocalPort <port>
Get-Process -Id <pid>
```

Production should use the platform's service manager, for example PM2 or systemd.

## Service Restart Checklist

Backend:

```bash
composer install --no-dev --optimize-autoloader
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan queue:restart
```

Notes:

- Use `route:cache` only if route caching is compatible with the deployed route set.
- `queue:restart` is useful when `QUEUE_CONNECTION` is not `sync` and a queue worker is running.

Admin:

```bash
npm ci
npm run build
npm run start -- -p <admin-port>
```

If PM2 is used:

```bash
pm2 restart <admin-service-name>
pm2 status
```

If systemd is used:

```bash
sudo systemctl restart <admin-service-name>
sudo systemctl status <admin-service-name>
```

Exact service names are environment-specific and must be confirmed before deployment.

## Smoke Test Checklist

Backend/API:

```bash
curl -i https://<backend-domain>/api/v1/app/settings
curl -i -X POST https://<backend-domain>/api/v1/auth/login
curl -i https://<backend-domain>/api/v1/auth/me
curl -i https://<backend-domain>/api/v1/admin/dashboard/summary
curl -i https://<backend-domain>/api/v1/admin/users
curl -i https://<backend-domain>/api/v1/admin/cohorts
curl -i https://<backend-domain>/api/v1/admin/reports/student-performance/export.csv
```

Use real request bodies and bearer tokens for protected requests.

Admin frontend:

- `https://<admin-domain>/auth/login`
- `https://<admin-domain>/admin`
- `https://<admin-domain>/admin/users`
- `https://<admin-domain>/admin/reports`
- `https://<admin-domain>/admin/cohorts`

Expected behavior:

- Admin login succeeds.
- `GET /api/v1/auth/me` returns the current user under `data`.
- Admin and super admin can access global admin resources.
- Instructor sees only scoped student data.
- Student receives 403 on admin endpoints.
- CSV export returns `text/csv; charset=UTF-8`.
- Audit logs remain read-only and sanitized.

## Security Preflight Checklist

Must be true before launch:

- `APP_ENV=production`.
- `APP_DEBUG=false`.
- `APP_URL` is the production backend URL.
- HTTPS is enabled for backend and admin.
- `CORS_ALLOWED_ORIGINS` is restricted to known domains.
- `CORS_SUPPORTS_CREDENTIALS` is set deliberately for the chosen same-origin or cross-origin admin deployment.
- Production does not use wildcard CORS.
- `SANCTUM_STATEFUL_DOMAINS` is set only if browser/cookie auth is used.
- Admin API endpoints are protected by Sanctum and role middleware.
- No `.env` file is committed.
- No secrets are present in docs or logs.
- Database backup exists before migration.
- Default/demo passwords are rotated.
- QA/demo accounts are removed, disabled, or documented.
- Admin, super admin, instructor, and student credentials are available for smoke QA.
- Stale Next process is stopped before launch.
- Queue worker status is known.
- Storage and `bootstrap/cache` permissions are correct.

## Rollback Checklist

Code rollback:

- Redeploy previous parent repo commit.
- Redeploy previous nested backend repo commit if backend is deployed separately.
- Reinstall dependencies only if lockfiles changed.
- Rebuild Laravel caches.
- Rebuild/restart admin from the previous build.
- Restart backend, queue, and admin services.

Database rollback:

- Prefer restoring the pre-deploy database backup.
- Do not run `migrate:rollback` in production unless data loss is accepted.
- Rolling back the cohort migration removes `cohorts` and `cohort_user` data.
- Restore storage/media backup if the failed deployment wrote files.

Post-rollback smoke:

- `GET /api/v1/app/settings`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `GET /api/v1/admin/dashboard/summary`
- Admin `/auth/login`
- Admin `/admin`
- Check Laravel and Node logs for 500s or auth failures.

## Known Non-Blocking Warnings

- Admin lint currently passes with 8 existing unused-import warnings in analytics/report pages.
- Admin token storage remains MVP-level `localStorage`.
- Existing `/api/v1/admin/ai/*` routes predate the Admin MVP sweep and should be reviewed separately if exposed in production.
- Parent Flutter/assets dirty files and VRXR dirty files are outside this backend/admin deployment scope.
