# PharmVR Production Domain Decision

Status: recommended for Admin MVP release preparation.

Decision date: 2026-06-12.

Related checkpoints:

- Parent 03B commit: `8ad186fe854a34ca82145879cc81725f2108d3b0`
- Nested backend 03B commit: `5c1611ded2bc9481aff82edf0da1e09463119e35`

## Decision Summary

Recommended production layout for the current Admin MVP:

- Admin frontend: `https://admin.pharmvr.cloud`
- Laravel API: `https://admin.pharmvr.cloud/api/v1`
- WebXR frontend: `https://xr.pharmvr.cloud`

This is Option A: same host for admin frontend and backend API path, with reverse proxy routing that sends `/api/*`, `/storage/*`, and any Laravel backend paths to Laravel, while serving the Next.js admin app for admin UI routes.

## Why Option A Is Recommended

Option A fits the current MVP best because:

- The admin API base already works cleanly as `https://admin.pharmvr.cloud/api/v1`.
- Same-host deployment reduces CORS complexity for the admin browser app.
- Future cookie/session auth would be easier to reason about than a cross-domain layout.
- The current MVP uses bearer-token Sanctum auth, so it does not require credentialed cross-origin browser requests.
- The team can still split API to `api.pharmvr.cloud` later if service separation becomes more important than launch simplicity.

The main requirement is clean reverse proxy routing. The proxy must ensure API requests reach Laravel and admin UI requests reach the Next.js server.

## Option Comparison

### Option A - Same Admin Host, API Path

Layout:

- Admin frontend: `https://admin.pharmvr.cloud`
- API: `https://admin.pharmvr.cloud/api/v1`

Pros:

- Simplest CORS posture.
- Simplest `NEXT_PUBLIC_API_BASE_URL`.
- Easier future cookie/session auth if needed.
- Fewer production DNS records and SSL certificates to manage.

Cons:

- Reverse proxy routing must be precise.
- Laravel and Next.js service paths share one host, so service ownership must be documented.
- Backend non-API routes must not shadow admin UI routes.

### Option B - Separate Admin and API Domains

Layout:

- Admin frontend: `https://admin.pharmvr.cloud`
- API: `https://api.pharmvr.cloud/api/v1`

Pros:

- Clear service separation.
- API can scale or move separately.
- Cleaner long-term boundary if multiple frontend clients share one API host.

Cons:

- CORS settings become more sensitive.
- If cookie/session auth is introduced later, `SANCTUM_STATEFUL_DOMAINS`, session domain, CSRF, and credentialed CORS need careful setup.
- More DNS, SSL, and operational moving parts.

## Final Production Env Values

Recommended backend values:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://admin.pharmvr.cloud
WEBXR_BASE_URL=https://xr.pharmvr.cloud
CORS_ALLOWED_ORIGINS=https://admin.pharmvr.cloud,https://xr.pharmvr.cloud
CORS_SUPPORTS_CREDENTIALS=false
```

Recommended admin value:

```env
NEXT_PUBLIC_API_BASE_URL=https://admin.pharmvr.cloud/api/v1
```

Do not put real passwords, tokens, database credentials, or private keys in committed docs.

## CORS Implication

For Option A:

- Admin browser requests to `https://admin.pharmvr.cloud/api/v1` are same-origin when the admin frontend is also served from `https://admin.pharmvr.cloud`.
- `CORS_ALLOWED_ORIGINS` should still include `https://admin.pharmvr.cloud` for safety and future browser clients.
- Include `https://xr.pharmvr.cloud` only if WebXR makes browser requests directly to Laravel.
- Keep `CORS_SUPPORTS_CREDENTIALS=false` for the current bearer-token MVP.
- Never use wildcard CORS in production.

If Option B is chosen later:

- Set `CORS_ALLOWED_ORIGINS=https://admin.pharmvr.cloud,https://xr.pharmvr.cloud`.
- Revisit `CORS_SUPPORTS_CREDENTIALS` only if cookies or credentialed browser requests are required.
- Revisit Sanctum stateful domains if cookie/session auth replaces bearer-token MVP auth.

## Sanctum and Auth Implication

Current MVP auth:

- `POST /api/v1/auth/login` returns `data.token`.
- Admin stores the token in localStorage under `pharmvr_admin_token`.
- Admin sends `Authorization: Bearer <token>` to Laravel.
- Admin API remains protected by `auth:sanctum` plus role middleware.

For Option A:

- No special cross-domain Sanctum setup is required for bearer-token MVP.
- `SANCTUM_STATEFUL_DOMAINS` can remain local-first unless the team switches to browser cookie/session auth.

If cookie/session auth is introduced later:

- Set `SANCTUM_STATEFUL_DOMAINS=admin.pharmvr.cloud`.
- Set secure session cookie flags.
- Revisit CSRF and `CORS_SUPPORTS_CREDENTIALS`.

## WebXR Allowed Origin Implication

WebXR domain:

- `https://xr.pharmvr.cloud`

Use:

- Keep `WEBXR_BASE_URL=https://xr.pharmvr.cloud`.
- Include `https://xr.pharmvr.cloud` in `CORS_ALLOWED_ORIGINS` only if WebXR calls Laravel from browser JavaScript.
- If WebXR only receives handoff URLs or tokens through navigation and does not call Laravel API directly, its CORS entry is conservative but not harmful.

## Flutter and Mobile Implication

Flutter mobile:

- Native mobile HTTP requests are not governed by browser CORS.
- Do not add mobile app custom schemes to `CORS_ALLOWED_ORIGINS`.
- The Flutter mobile API base should point to the production backend API host/path chosen for deployment.

Flutter web, if used:

- Flutter web is browser-based and must be included in `CORS_ALLOWED_ORIGINS` if it calls Laravel directly from a different origin.

## Local Development Implication

Local backend example:

```env
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://127.0.0.1:3001,http://127.0.0.1:3026
CORS_SUPPORTS_CREDENTIALS=false
```

Local admin example:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Local WebXR examples may use `127.0.0.1:3001` or another dev port and should be added only to local env files.

## Reverse Proxy Requirements

For Option A, route requests by path:

- `/api/*` -> Laravel backend public entrypoint.
- `/storage/*` -> Laravel public storage/media handling.
- `/sanctum/*` -> Laravel if cookie/session auth is ever introduced.
- `/auth/login`, `/admin`, `/admin/*` -> Next.js admin app.
- Static Next.js assets -> Next.js admin app.

Avoid routing the Next.js `/admin/*` UI paths into Laravel's legacy Blade admin routes unless the team intentionally switches surfaces.

## Risks

- A misconfigured reverse proxy can send `/api/v1/*` to Next.js or `/admin/*` to Laravel, causing false 404/500 failures.
- If admin and API are later split across domains, CORS and auth settings must be revisited.
- Keeping bearer tokens in localStorage is MVP-level security; production hardening should evaluate httpOnly cookies or stricter token/session controls.
- Default seeded accounts and QA accounts must be rotated, disabled, or documented before launch.
- `CORS_SUPPORTS_CREDENTIALS=false` is correct for the recommended bearer-token posture, but should be revisited if the browser client requires credentialed requests.

## Final Recommendation

Use Option A for the Admin MVP release:

- `APP_URL=https://admin.pharmvr.cloud`
- `NEXT_PUBLIC_API_BASE_URL=https://admin.pharmvr.cloud/api/v1`
- `CORS_ALLOWED_ORIGINS=https://admin.pharmvr.cloud,https://xr.pharmvr.cloud`
- `CORS_SUPPORTS_CREDENTIALS=false`
- `WEBXR_BASE_URL=https://xr.pharmvr.cloud`

Proceed to production deployment only after DNS, SSL, reverse proxy routing, production env values, migration backup, credential rotation, and live role smoke tests are complete.
