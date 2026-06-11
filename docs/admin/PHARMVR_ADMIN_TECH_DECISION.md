# PharmVR Admin Tech Decision

Task 02A - Admin Tech Decision and Skeleton

## Decision

Use the existing `E:\Flutter\pharmvrpro\admin` application as the MVP admin panel foundation.

Chosen MVP direction:

- Framework: Next.js App Router
- Language: TypeScript
- UI: React components with CSS Modules and existing design tokens
- Icons: lucide-react
- Charts later: Recharts already exists in dependencies
- Backend authority: Laravel API in `E:\Flutter\pharmvrpro\backend`
- API base configuration: `NEXT_PUBLIC_API_BASE_URL`

## Why Existing Next.js Admin Is Used

The repository already has a working admin area with Next.js, React, TypeScript, CSS Modules, local layout components, report pages, and installed dependencies. The PharmVR admin experience also needs a premium dashboard, instructor-friendly monitoring, VR session visibility, analytics, and dissertation-ready report screens. A custom Next.js admin is a better MVP fit for those interface requirements than introducing a second admin stack immediately.

The Next.js admin must remain a client of the Laravel backend. It should not calculate official readiness, unlock, scoring, certificate eligibility, or report results independently.

## Why Filament Is Not Used for MVP

Laravel Filament remains a strong later option for fast CRUD-heavy internal screens, but it is not used for MVP because:

- The existing `admin` folder already provides a custom Next.js direction.
- MVP needs dashboard/reporting/VR monitoring UX beyond standard CRUD.
- Adding Filament now would add another admin surface before auth, permissions, and data contracts are stabilized.
- The product plan recommends preserving Laravel as source of truth while using the existing custom admin for premium operational UI.

Fallback: if CRUD delivery speed becomes the main bottleneck, Filament can be introduced later for internal back-office resources while the Next.js admin remains the primary dashboard/reporting experience.

## Laravel Source of Truth

Laravel remains authoritative for:

- Auth and current user identity
- Role and permission checks
- Assessment pass logic using `passed` plus `passing_score`
- Canonical readiness and unlock decisions
- VR session and event persistence
- Certificate eligibility and generation
- Audit logging
- Official report calculations

The admin UI only displays, filters, and requests data from Laravel-backed endpoints.

## Environment Configuration

The admin skeleton now uses:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

This is intentionally a public frontend base URL only. No secrets should be placed in `NEXT_PUBLIC_*` variables.

Tracking decision:

- Real env files remain ignored by `admin/.gitignore` through `.env*`.
- `admin/.env.example` is explicitly allowed through `!.env.example`.
- The tracked example contains only the public API base URL and no secrets.

## Verified Laravel Auth Contract

The Next.js admin should use the Laravel API auth contract for MVP token-based access.

API base:

- `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1`

Discovered API routes in `backend/routes/api.php`:

| Purpose | Method and path | Auth | Controller |
| --- | --- | --- | --- |
| Login | `POST /api/v1/auth/login` | Public, throttled | `Api\V1\Auth\AuthController@login` |
| Current user | `GET /api/v1/auth/me` | `auth:sanctum` | `Api\V1\Auth\AuthController@me` |
| Logout | `POST /api/v1/auth/logout` | `auth:sanctum` | `Api\V1\Auth\AuthController@logout` |

Login request shape from `LoginRequest`:

```json
{
  "email": "admin@example.com",
  "password": "password",
  "device_name": "pharmvr-admin"
}
```

Login response shape from `AuthController@login` and `ApiResponse`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin"
    },
    "token": "sanctum-plain-text-token"
  },
  "meta": null,
  "errors": null
}
```

Current user response shape from `AuthController@me`:

```json
{
  "success": true,
  "message": "User profile fetched successfully",
  "data": {
    "id": 1,
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "can_bypass_prerequisites": false,
    "profile": {},
    "preferences": {}
  },
  "meta": null,
  "errors": null
}
```

Logout response shape:

```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": null,
  "meta": null,
  "errors": null
}
```

Token storage key used by the skeleton:

- `pharmvr_admin_token`

The admin skeleton should store `data.token` from login in that key, then send it as `Authorization: Bearer <token>`.

Additional web routes also exist in `backend/routes/web.php`:

- `GET /admin/login`
- `POST /admin/login`
- `POST /admin/logout`

Those routes serve the existing Laravel Blade/session admin flow. They are documented as legacy/current backend admin routes, but the Next.js admin MVP should use the JSON API/Sanctum flow above unless the team intentionally chooses cookie-session auth later.

## Files Created or Changed

Created:

- `admin/.env.example`
- `admin/src/lib/adminNavigation.ts`
- `admin/src/components/ui/StatusBadge.tsx`
- `admin/src/components/ui/MetricCard.tsx`
- `admin/src/components/ui/PageHeader.tsx`
- `admin/src/components/ui/EmptyState.tsx`
- `admin/src/components/ui/LoadingState.tsx`
- `admin/src/components/ui/ErrorState.tsx`
- `admin/src/components/ui/ui.module.css`
- `docs/admin/PHARMVR_ADMIN_TECH_DECISION.md`

Changed:

- `admin/src/lib/api.ts`
- `admin/src/components/AdminLayout.tsx`
- `admin/src/components/AdminLayout.module.css`
- `admin/src/components/Sidebar.tsx`
- `admin/src/components/Sidebar.module.css`
- `admin/src/components/Header.tsx`
- `admin/src/components/Header.module.css`
- `admin/src/app/admin/page.tsx`
- `admin/src/app/admin/page.module.css`

## Skeleton Behavior

Implemented baseline:

- API client with configurable base URL
- Bearer token handling using `pharmvr_admin_token` in localStorage
- JSON request/response baseline
- 401 token clearing and unauthorized event
- Error normalization through `AdminApiError`
- Current admin user loading through `/auth/me`
- Admin role allow-list: `super_admin`, `admin`, `instructor`
- Protected admin shell with loading, unauthorized, and forbidden states
- Role-aware navigation config for the full planned admin menu
- Disabled/coming-soon navigation for pages not implemented yet
- Dashboard placeholder with MVP structure and static placeholder metrics
- Status badge colors aligned to PharmVR readiness semantics

## Known Blockers

- The existing login page is still a static form and does not yet exchange credentials for a Laravel token.
- The admin shell expects a token in localStorage under `pharmvr_admin_token`.
- `/auth/me` has been verified as `GET /api/v1/auth/me` behind `auth:sanctum`; the login UI still needs to store the token from `POST /api/v1/auth/login`.
- Dashboard metrics are static placeholders until admin dashboard/report endpoints are connected.
- Instructor class/cohort scoping is documented but not implemented in this skeleton.
- Many sidebar destinations are intentionally disabled as coming soon because this task does not implement CRUD pages.
- Client-side guard is only a UX boundary; backend role policies and middleware must enforce all admin access.

## Risks

- If Laravel auth uses cookie-only session auth instead of bearer tokens for admin, the API client will need a small adjustment.
- Existing report pages may need endpoint-path alignment with the new `NEXT_PUBLIC_API_BASE_URL` convention.
- Client-side route guarding improves UX but is not security by itself; backend policies must enforce all admin permissions.
- Disabled navigation prevents accidental navigation but does not replace future route-level authorization.

## Fallback Plan

If the custom Next.js admin proves too slow for CRUD implementation:

1. Keep Next.js admin for dashboard, VR monitoring, reports, and research exports.
2. Add Laravel Filament later for CRUD-heavy internal resources.
3. Keep policies, validation, audit logs, and source-of-truth calculations in Laravel.
4. Ensure both admin surfaces use the same roles, permissions, and audit model.

## Next Recommended Task

Task 02B should focus on admin auth wiring before adding broad CRUD:

- Confirm Laravel login endpoint and token/session shape.
- Make the login form submit to Laravel.
- Store `data.token` from `POST /api/v1/auth/login` in `pharmvr_admin_token`.
- Load current admin identity from `GET /api/v1/auth/me`.
- Clear the token on `POST /api/v1/auth/logout` or any 401 response.
- Keep route protection and role-aware navigation connected to real backend identity.
