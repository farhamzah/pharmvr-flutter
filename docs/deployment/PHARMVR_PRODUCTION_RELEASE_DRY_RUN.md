# PharmVR Production Release Dry Run

Status: dry-run checklist only. Do not execute production deployment from this document without a reviewed release window, backup, and operator approval.

Related checkpoints:

- Parent 03C commit: `be25a57888a06b73e589313312e296ef6f2fe8f1`
- Production domain decision: Option A
- Admin frontend: `https://admin.pharmvr.cloud`
- Laravel API: `https://admin.pharmvr.cloud/api/v1`
- WebXR frontend: `https://xr.pharmvr.cloud`

## Purpose

This document is the exact command-sequence checklist to rehearse and then execute on the production server. It does not deploy anything by itself and must not contain real passwords, tokens, API keys, private keys, or database credentials.

Use it to confirm:

- the production deployment order,
- which commands belong to the backend and admin app,
- which service-manager actions still need platform-specific names,
- which smoke tests must pass before release is considered successful,
- which rollback steps are available before any migration is run.

## Assumptions

- Production uses the finalized Option A domain layout.
- The Laravel backend and Next.js admin are deployed from the reviewed PharmVR repositories.
- The WebXR site is a separate deployment at `https://xr.pharmvr.cloud` and must not be changed by this admin/backend release.
- Backend/API requests under `https://admin.pharmvr.cloud/api/v1` are routed to Laravel.
- Admin UI routes under `https://admin.pharmvr.cloud/auth/login` and `https://admin.pharmvr.cloud/admin` are routed to Next.js.
- The current Admin MVP uses Laravel Sanctum bearer tokens, not cookie/session SPA auth.
- Real `.env` values are managed only on the server and are never committed.

## Server Directory Placeholders

Use these placeholders in the command examples:

```bash
APP_DIR=/var/www/pharmvrpro
BACKEND_DIR=/var/www/pharmvrpro/backend
ADMIN_DIR=/var/www/pharmvrpro/admin
```

Confirm the real server paths before release. Do not assume these paths are correct until verified on the target server.

## Branch or Tag Assumption

Before release, choose one reviewed source of truth:

- a protected production branch, for example `main`, or
- a signed/annotated release tag, for example `release/admin-mvp-YYYYMMDD`.

Dry-run checks:

```bash
cd $APP_DIR
git status
git branch --show-current
git rev-parse HEAD
git tag --points-at HEAD
```

If the backend is deployed from a nested repository, also check:

```bash
cd $BACKEND_DIR
git status
git branch --show-current
git rev-parse HEAD
git tag --points-at HEAD
```

Go only if the selected branch/tag and commit hashes match the reviewed release notes.

## Environment Dry Run Checklist

Backend production values:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://admin.pharmvr.cloud
WEBXR_BASE_URL=https://xr.pharmvr.cloud
CORS_ALLOWED_ORIGINS=https://admin.pharmvr.cloud,https://xr.pharmvr.cloud
CORS_SUPPORTS_CREDENTIALS=false
```

Admin production value:

```env
NEXT_PUBLIC_API_BASE_URL=https://admin.pharmvr.cloud/api/v1
```

Required checks:

- No production env points to `127.0.0.1`, `localhost`, or a development tunnel.
- Production CORS is not wildcard.
- `APP_KEY` exists and is valid for the production app.
- Production DB connection points to the intended production database.
- A DB backup exists before `php artisan migrate --force`.
- Default/demo passwords are rotated, disabled, or removed.
- A production instructor account exists for live QA.
- No secret values are written into docs, tickets, screenshots, or commit history.

## Backend Release Commands

Dry-run only. Execute during production release only after DB backup and rollback readiness are confirmed.

```bash
cd $BACKEND_DIR
git status
git pull --ff-only
composer install --no-dev --optimize-autoloader
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

Notes:

- Back up the production database before `php artisan migrate --force`.
- Keep rollback ready before migration.
- Run `php artisan route:cache` only if no route closure or route-cache compatibility issue exists.
- If route caching fails, clear route cache and deploy without `route:cache` until the issue is reviewed.
- If a queue worker is active, restart it after code and config changes:

```bash
php artisan queue:restart
```

## Database Migration Checklist

Before migration:

- Confirm the release commit hash.
- Confirm the DB backup completed successfully.
- Confirm a restore procedure is available.
- Confirm no long-running import, report, or admin operation is active.
- Confirm maintenance window expectations.

Run during release:

```bash
cd $BACKEND_DIR
php artisan migrate --force
php artisan migrate:status
```

Must verify:

- `2026_06_12_000000_create_cohorts_tables` is `Ran`.
- `cohorts` exists.
- `cohort_user` exists.
- Instructor cohort scoping is not used until the migration has run.

Production caution:

- Avoid `php artisan migrate:rollback` unless data loss has been reviewed and accepted.
- Prefer DB restore from the pre-release backup if a migration causes a serious production issue.

## Admin Release Commands

Dry-run only. Execute during production release only after backend env and API routing are ready.

```bash
cd $ADMIN_DIR
git status
git pull --ff-only
npm ci
npm run build
```

Temporary verification only:

```bash
npm run start -- -p <admin-port>
```

Do not leave a temporary manual process as the real production service.

## Process Manager Checklist

Confirm the actual production service manager before release. Do not assume PM2 or systemd until verified.

PM2 option:

```bash
pm2 status
pm2 restart <admin-service-name>
pm2 logs <admin-service-name> --lines 100
```

systemd option:

```bash
sudo systemctl status <admin-service-name>
sudo systemctl restart <admin-service-name>
sudo systemctl status <admin-service-name>
journalctl -u <admin-service-name> -n 100 --no-pager
```

Backend/PHP service examples:

```bash
sudo systemctl restart <php-fpm-service-name>
sudo systemctl restart <web-server-service-name>
sudo systemctl status <php-fpm-service-name>
sudo systemctl status <web-server-service-name>
```

Required checks:

- Stale Next.js process on port `3000` or the selected admin port is stopped.
- No old Next dev server remains.
- The admin service starts from the fresh production build.
- Laravel logs and Node logs do not show new 500-level failures.
- Queue worker status is known if `QUEUE_CONNECTION` is not `sync`.

## Reverse Proxy Checklist

Do not create or apply proxy config from this document. Use it only as a conceptual checklist.

Required behavior:

- HTTPS is enabled for `admin.pharmvr.cloud`.
- `https://admin.pharmvr.cloud/api/v1/*` reaches Laravel.
- `https://admin.pharmvr.cloud/api/*` reaches Laravel.
- `https://admin.pharmvr.cloud/storage/*` reaches Laravel/public storage if storage URLs are used.
- `https://admin.pharmvr.cloud/auth/login` reaches Next.js.
- `https://admin.pharmvr.cloud/admin` and `/admin/*` reach Next.js.
- Next.js static assets are served correctly.
- Request body size is reasonable for expected admin/API payloads.
- Proxy preserves required headers such as `Host`, `X-Forwarded-Proto`, `X-Forwarded-For`, and authorization headers.
- Old local or dev Next.js processes are not still serving traffic.

Apache/Nginx-specific config should be written only after the actual server stack is confirmed.

## Smoke Test Checklist

Use real request bodies and bearer tokens during production smoke testing. Do not paste credentials or tokens into this document.

Backend API:

- `POST https://admin.pharmvr.cloud/api/v1/auth/login`
- `GET https://admin.pharmvr.cloud/api/v1/auth/me`
- `GET https://admin.pharmvr.cloud/api/v1/admin/dashboard/summary`
- `GET https://admin.pharmvr.cloud/api/v1/admin/cohorts`
- `GET https://admin.pharmvr.cloud/api/v1/admin/reports/student-performance/export.csv`

Admin UI:

- `https://admin.pharmvr.cloud/auth/login`
- `https://admin.pharmvr.cloud/admin`
- `https://admin.pharmvr.cloud/admin/users`
- `https://admin.pharmvr.cloud/admin/reports`
- `https://admin.pharmvr.cloud/admin/cohorts`
- `https://admin.pharmvr.cloud/admin/audit-logs`

WebXR relation:

- `https://xr.pharmvr.cloud` remains a separate deployment.
- Admin/backend release must not break WebXR routing, handoff URLs, or allowed-origin expectations.

Role checks:

- Admin login succeeds.
- Super admin login succeeds.
- Instructor login succeeds.
- Instructor sees only cohort-scoped student data.
- Student cannot access admin API endpoints.
- Student readiness endpoint still works.
- Student assessment delivery still works.
- CSV export returns `text/csv; charset=UTF-8`.
- Audit logs remain read-only and sanitized.

## Rollback Dry Run Commands

Prepare rollback before migration or service restart.

Code rollback by previous release tag:

```bash
cd $APP_DIR
git status
git fetch --tags
git checkout <previous-release-tag>
```

Code rollback by revert commit:

```bash
cd $APP_DIR
git status
git revert <release-commit-or-range>
```

Nested backend rollback, if backend is deployed separately:

```bash
cd $BACKEND_DIR
git status
git checkout <previous-backend-release-tag>
```

Backend cache rebuild after rollback:

```bash
cd $BACKEND_DIR
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan queue:restart
```

Admin build rollback:

```bash
cd $ADMIN_DIR
git status
git checkout <previous-admin-release-tag>
npm ci
npm run build
```

Restart services after rollback:

```bash
sudo systemctl restart <php-fpm-service-name>
sudo systemctl restart <web-server-service-name>
sudo systemctl restart <admin-service-name>
```

or, if PM2 is the selected manager:

```bash
pm2 restart <admin-service-name>
```

Database rollback strategy:

- Prefer restoring the pre-release DB backup if migration causes a serious issue.
- Avoid migration rollback in production unless it is proven safe and data loss is accepted.
- If restoring DB, restore matching storage/media backup if files were created or changed during the failed release.

Post-rollback smoke:

- `POST https://admin.pharmvr.cloud/api/v1/auth/login`
- `GET https://admin.pharmvr.cloud/api/v1/auth/me`
- `GET https://admin.pharmvr.cloud/api/v1/admin/dashboard/summary`
- `https://admin.pharmvr.cloud/auth/login`
- `https://admin.pharmvr.cloud/admin`
- Check Laravel and Node logs for new 500s, auth failures, or proxy routing errors.

## Go / No-Go Checklist

Go only if all are true:

- DNS for `admin.pharmvr.cloud` is correct.
- HTTPS certificate for `admin.pharmvr.cloud` is valid.
- Reverse proxy routes `/api/*` to Laravel and `/admin/*` to Next.js.
- Production env has no local URLs.
- Production CORS is not wildcard.
- `APP_DEBUG=false`.
- `APP_ENV=production`.
- `APP_KEY` exists.
- DB backup exists and restore path is known.
- Default/demo passwords are rotated, disabled, or removed.
- Instructor credentials are available for live QA.
- Cohort migration is ready to run or already `Ran`.
- Stale Next.js process is stopped.
- Rollback code tag/commit is known.
- Service manager commands are confirmed.

No-go if any are true:

- Production env contains `127.0.0.1` or `localhost`.
- Production CORS is wildcard.
- `APP_DEBUG=true`.
- DB backup is missing.
- Default/demo credentials are still active and undocumented.
- Admin or super admin cannot log in during smoke.
- Student can access admin endpoints.
- WebXR route/domain is affected by the admin/backend deploy.
- Rollback path is unknown.

## Production Risks

- Reverse proxy misrouting can send `/api/v1/*` to Next.js or `/admin/*` to Laravel.
- Admin MVP token storage uses `localStorage`; future hardening should evaluate httpOnly cookies or stricter token/session controls.
- The cohort migration must run before instructor scoping is relied on.
- Demo/default users and passwords must be rotated or removed before launch.
- A stale Next.js process can serve an old build even when the new build succeeds.
- Admin and backend repos may be deployed separately, so release commit tracking must include both.
- WebXR is out of scope for this release but shares production domain planning through `WEBXR_BASE_URL` and CORS.

## Recommended Next Task

After this dry run is reviewed, create a docs-only checkpoint commit for `PHARMVR_PRODUCTION_RELEASE_DRY_RUN.md`, then prepare a server-specific release plan with actual service names, real server paths, and confirmed backup/restore procedures. Keep secrets out of the repository.
