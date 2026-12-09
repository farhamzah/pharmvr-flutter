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

## Implemented Auth Login Flow

Task 02B wires the Next.js admin login to the verified Laravel Sanctum API contract.

Implemented files:

- `admin/src/lib/auth.ts`
- `admin/src/components/auth/AdminLoginForm.tsx`
- `admin/src/components/auth/AdminLoginForm.module.css`
- `admin/src/app/auth/login/page.tsx`
- `admin/src/app/(auth)/login/page.tsx`
- `admin/src/components/AdminLayout.tsx`
- `admin/src/components/Header.tsx`
- `admin/src/components/Header.module.css`
- `admin/src/lib/api.ts`

Login behavior:

1. User submits email and password in the Next.js admin login form.
2. The form calls `POST /api/v1/auth/login` with `email`, `password`, and `device_name = pharmvr-admin`.
3. On success, the admin stores `data.token` in localStorage under `pharmvr_admin_token`.
4. The login helper verifies that the returned user role is one of `super_admin`, `admin`, or `instructor`.
5. If role is allowed, the user is redirected to `/admin`.
6. If role is not allowed, the token is cleared and a forbidden error is shown.
7. Empty email/password and backend errors are shown in the form.

Current user loading:

1. Protected admin layout reads `pharmvr_admin_token`.
2. It calls `GET /api/v1/auth/me`.
3. It expects the current user at `data`.
4. It accepts `user.role`, and the helper also tolerates `user.roles` arrays for future compatibility.
5. It allows only `super_admin`, `admin`, and `instructor`.
6. Missing/expired tokens show an unauthorized state and redirect to `/auth/login`.
7. Non-admin roles show a forbidden state.

Logout behavior:

1. Header logout calls `POST /api/v1/auth/logout` when a token exists.
2. The local token is always cleared after the logout attempt.
3. The user is redirected to `/auth/login`.
4. Backend logout failure does not trap the user inside the admin shell.

401 behavior:

- `adminRequest` detects 401 responses.
- It clears `pharmvr_admin_token`.
- It dispatches `pharmvr:admin-unauthorized`.
- The protected layout redirects to `/auth/login`.
- Login routes do not use the protected layout, so this does not create a redirect loop.

Security note:

- localStorage token storage is accepted for MVP speed and simplicity.
- Production hardening should consider httpOnly cookie/session auth or another stronger token storage strategy, paired with CSRF and stricter backend admin policies.
- Client-side route guarding remains UX only. Laravel middleware, policies, and role checks must enforce real access control for all admin endpoints.

## Task 02B Verification Result

Verification date: 2026-06-11

Backend route verification:

- `php artisan route:list --path=api/v1/auth` passed.
- Auth routes found:
  - `POST api/v1/auth/login`
  - `GET|HEAD api/v1/auth/me`
  - `POST api/v1/auth/logout`
  - related forgot/reset/google/webxr auth routes.
- `php artisan test` passed: 65 tests, 393 assertions.

Backend account used:

- `admin@pharmvr.com`
- Role returned by API: `admin`
- Source: existing `AdminUserSeeder` default account.

API auth flow verified against local Laravel server:

1. `POST /api/v1/auth/login` returned `success = true`.
2. `data.token` was present.
3. `data.user.email = admin@pharmvr.com`.
4. `data.user.role = admin`.
5. `GET /api/v1/auth/me` with bearer token returned `success = true`.
6. Current user response path was `data`.
7. `POST /api/v1/auth/logout` returned `success = true`.
8. Reusing the old token after logout returned 401.

Admin route verification:

- `npm.cmd run lint` passed with the existing 8 warnings in analytics/report pages.
- `npm.cmd run build` passed.
- Local admin route `GET /auth/login` returned 200 and rendered the admin login form.
- Local admin route `GET /login` returned 404 after removing the accidental malformed route-group duplicate.
- Local admin route `GET /admin` returned 200 and served the protected admin shell; browser-level localStorage redirect behavior still needs an interactive browser or Playwright dependency to verify end-to-end in the DOM.

Login route decision:

- Official Next.js login route: `/auth/login`.
- The malformed tracked route path `admin/src/app/(auth/)/login/page.tsx` was removed because it built as `/(auth/)/login`, not as a normal route group.
- This makes the login route unambiguous and avoids maintaining two login pages.

Remaining verification limitation:

- Playwright is not installed in the admin project, so the form submission was not browser-automated in this task.
- API-level login/me/logout was verified with the same endpoint contract used by the UI.

## Task 02C Dashboard MVP Contract

Task 02C connects the admin dashboard to a protected Laravel summary endpoint.

Backend endpoint:

- `GET /api/v1/admin/dashboard/summary`
- Middleware: `auth:sanctum` plus `admin.dashboard`
- Allowed roles: `super_admin`, `admin`, `instructor`
- Denied roles receive a JSON 403 response.

Response shape:

```json
{
  "success": true,
  "message": "Admin dashboard summary retrieved.",
  "data": {
    "metrics": {
      "active_users": 1,
      "active_vr_sessions": 0,
      "completion_rate": 0,
      "average_pretest_score": 0,
      "average_posttest_score": 0,
      "certificate_eligible": 0
    },
    "latest_vr_sessions": [],
    "latest_assessment_attempts": [],
    "system_health": {
      "api": "ok",
      "database": "ok",
      "queue": "unknown"
    }
  },
  "meta": {},
  "errors": null
}
```

Admin client behavior:

- `admin/src/lib/dashboard.ts` calls `/admin/dashboard/summary` through the existing bearer-token API client.
- `admin/src/app/admin/page.tsx` renders loading, error, empty, metric, activity-list, and system-health states from the endpoint.
- The dashboard remains read-only and does not calculate official readiness, pass/fail, unlock, or certificate rules in the browser.

MVP metric notes:

- `completion_rate` is the average `user_training_progress.completion_percentage`.
- Pretest and posttest averages use `assessment_attempts.score` filtered by assessment type.
- `certificate_eligible` currently counts issued certificates as a conservative MVP dashboard signal. A later backend report endpoint should replace it with the full official eligibility calculation if the product needs pending-but-not-issued counts.
- `system_health.queue` is reported as `unknown` until a real queue/worker health check is introduced.
- Instructor access is allowed, but instructor-specific cohort/class scoping is not implemented in this MVP endpoint.

## Task 02D Users and Roles MVP Contract

Task 02D adds the first real Users and Roles management flow to the custom Next.js admin panel.

Backend endpoints:

| Purpose | Method and path | Auth | Permission behavior |
| --- | --- | --- | --- |
| User list | `GET /api/v1/admin/users` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| User detail | `GET /api/v1/admin/users/{user}` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Update user role | `PATCH /api/v1/admin/users/{user}/role` | `auth:sanctum` | Only `super_admin` and `admin` can update roles. |

Supported list filters:

- `search`
- `role`
- `status`
- `page`
- `per_page`

Canonical role values:

- `student`
- `instructor`
- `admin`
- `super_admin`

User list response:

```json
{
  "success": true,
  "message": "Users retrieved.",
  "data": [
    {
      "id": 1,
      "name": "Admin PharmVR",
      "email": "admin@pharmvr.com",
      "role": "admin",
      "status": "active",
      "created_at": "2026-06-12T00:00:00.000000Z",
      "last_login_at": null
    }
  ],
  "meta": {
    "current_page": 1,
    "per_page": 15,
    "total": 1,
    "last_page": 1
  },
  "errors": null
}
```

User detail response:

```json
{
  "success": true,
  "message": "User retrieved.",
  "data": {
    "id": 1,
    "name": "Admin PharmVR",
    "email": "admin@pharmvr.com",
    "role": "admin",
    "status": "active",
    "created_at": "2026-06-12T00:00:00.000000Z",
    "updated_at": "2026-06-12T00:00:00.000000Z",
    "last_login_at": null,
    "progress_summary": {
      "completed_modules": 0,
      "completed_scenes": 0,
      "average_posttest_score": 0
    }
  },
  "meta": {},
  "errors": null
}
```

Role update request:

```json
{
  "role": "instructor"
}
```

Role update response:

```json
{
  "success": true,
  "message": "User role updated.",
  "data": {
    "id": 1,
    "name": "Admin PharmVR",
    "email": "admin@pharmvr.com",
    "role": "instructor"
  },
  "meta": {},
  "errors": null
}
```

Admin client behavior:

- `admin/src/lib/users.ts` contains the users API client.
- `admin/src/app/admin/users/page.tsx` renders search, role/status filters, table, pagination, loading, error, and empty states from Laravel.
- `admin/src/app/admin/users/[id]/page.tsx` renders identity, status, progress summary, and role update controls.
- The role update control is visible only for `super_admin` and `admin`; instructors see a read-only notice.

Permission and safety behavior:

- Students and non-admin roles are forbidden by backend middleware before reaching admin user endpoints.
- Instructors can read users but cannot update roles.
- Admins can assign `student`, `instructor`, and `admin`.
- Only super admins can assign `super_admin`.
- Admins cannot change a `super_admin` account.
- The backend blocks demoting the only `super_admin` when that condition can be detected.
- No destructive delete, deactivate, password reset, import, or bulk action is implemented in this task.

Known limitations:

- `last_login_at` is returned as `null` because the current users table does not expose a stable last-login column.
- Instructor class/cohort scoping is not implemented yet; instructor access is read-only but currently global.
- Role changes update the canonical `users.role` field. Existing RBAC pivot roles are not synchronized in this MVP because the current API contract names `users.role` as the final source of truth.
- Audit logging for role changes should be added in a later admin security hardening task.

## Task 02E Modules and Scenes Management MVP Contract

Task 02E adds protected admin management for learning modules and WebXR scene registry metadata.

Backend endpoints:

| Purpose | Method and path | Auth | Permission behavior |
| --- | --- | --- | --- |
| Module list | `GET /api/v1/admin/modules` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Module detail | `GET /api/v1/admin/modules/{module}` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Update module | `PATCH /api/v1/admin/modules/{module}` | `auth:sanctum` | Only `super_admin` and `admin` can update. |
| Scene list | `GET /api/v1/admin/scenes` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Scene detail | `GET /api/v1/admin/scenes/{scene}` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Update scene | `PATCH /api/v1/admin/scenes/{scene}` | `auth:sanctum` | Only `super_admin` and `admin` can update. |

Supported list filters:

- `search`
- `type`
- `status`
- `page`
- `per_page`

Canonical admin status values:

- `active`
- `inactive`

Admin type values:

- `production`
- `support`
- `general`

The type value is derived from canonical scene/module slugs. It is not stored as a dedicated database column in this MVP.

Module update fields:

- `title`
- `description`
- `status`
- `difficulty`
- `estimated_duration`
- `order`
- `scene_slug`

Scene update fields:

- `name` / `title`
- `description`
- `status`
- `difficulty`
- `estimated_duration_minutes`
- `order`
- `module_id`
- `module_slug`

Admin client behavior:

- `admin/src/lib/modules.ts` and `admin/src/lib/scenes.ts` call Laravel through the shared bearer-token API client.
- `/admin/modules` renders live module list, search, type/status filters, pagination, status/type badges, and detail links.
- `/admin/modules/[id]` renders module detail and update controls for `super_admin` and `admin`.
- `/admin/scenes` renders live scene list, search, type/status filters, pagination, status/type badges, module association, and detail links.
- `/admin/scenes/[id]` renders scene detail and update controls for `super_admin` and `admin`.
- Instructors can access the pages but see read-only detail controls.

Model and field limitations:

- `training_modules` does not currently contain dedicated `type`, `order`, `scene_slug`, `learning_objectives`, or `cpob_mapping` columns.
- Module `type`, `order`, `scene_slug`, and `learning_objectives` are derived from the first linked `scenes` record when available.
- Module `cpob_mapping` is returned as an empty array until a canonical data source exists.
- Scene `slug` is read-only in the admin UI because it is used by WebXR and launch/readiness contracts.
- Scene `type` is derived from canonical slug lists and is read-only.
- No create, delete, bulk edit, drag/drop ordering, or visual scene editor is included in this MVP.

## Task 02E Verification Result

Verification date: 2026-06-12

Backend validation:

- `php artisan route:list --path=api/v1/admin` passed.
- `php artisan test` passed: 86 tests, 557 assertions.
- Module and scene routes are parameterized for updates:
  - `GET api/v1/admin/modules`
  - `GET api/v1/admin/modules/{module}`
  - `PATCH api/v1/admin/modules/{module}`
  - `GET api/v1/admin/scenes`
  - `GET api/v1/admin/scenes/{scene}`
  - `PATCH api/v1/admin/scenes/{scene}`
- No unintended `PATCH api/v1/admin/modules` or `PATCH api/v1/admin/scenes` collection route was found.

Admin validation:

- `npm.cmd run lint` passed with the existing analytics/report unused-import warnings.
- `npm.cmd run build` passed.
- The production build includes:
  - `/admin/modules`
  - `/admin/modules/[id]`
  - `/admin/scenes`
  - `/admin/scenes/[id]`

Manual API QA against local Laravel:

- Login verified with `admin@pharmvr.com`.
- `GET /api/v1/admin/modules` returned a success envelope and module data.
- `GET /api/v1/admin/scenes` returned a success envelope and scene data.
- `GET /api/v1/admin/modules/{module}` worked for an existing module.
- `GET /api/v1/admin/scenes/{scene}` worked for an existing scene.
- Safe no-op `PATCH /api/v1/admin/modules/{module}` worked using the existing detail values.
- Safe no-op `PATCH /api/v1/admin/scenes/{scene}` worked using the existing detail values.
- `instructor@pharmvr.com` could read modules and received 403 on module PATCH.
- `student@pharmvr.com` received 403 on module/scene read and PATCH checks.

Manual UI route smoke QA:

- A clean Next.js dev server was started on `127.0.0.1:3002` because another local process on port 3000 returned 500 for `/auth/login`.
- Route smoke checks returned 200 for:
  - `/auth/login`
  - `/admin`
  - `/admin/modules`
  - `/admin/modules/{id}`
  - `/admin/scenes`
  - `/admin/scenes/{id}`
- Browser automation could not be completed in this session because the in-app browser runtime failed during bootstrap. The UI was therefore verified through build output, live route HTTP checks, and live API contract checks.

Task 02E ready-to-commit status:

- Ready to commit after review.
- Remaining manual visual QA should be done in a browser if the team wants screenshot-level confidence before checkpointing.

## Task 02F Question Bank and Assessment Management MVP Contract

Task 02F adds protected admin management for assessments and question bank items.

Backend endpoints:

| Purpose | Method and path | Auth | Permission behavior |
| --- | --- | --- | --- |
| Assessment list | `GET /api/v1/admin/assessments` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Assessment detail | `GET /api/v1/admin/assessments/{assessment}` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Update assessment | `PATCH /api/v1/admin/assessments/{assessment}` | `auth:sanctum` | Only `super_admin` and `admin` can update. |
| Question list | `GET /api/v1/admin/questions` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Question detail | `GET /api/v1/admin/questions/{question}` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Create question | `POST /api/v1/admin/questions` | `auth:sanctum` | Only `super_admin` and `admin` can create. |
| Update question | `PATCH /api/v1/admin/questions/{question}` | `auth:sanctum` | Only `super_admin` and `admin` can update. |

Supported assessment filters:

- `search`
- `type`
- `module_id`
- `scene_id`
- `status`
- `page`
- `per_page`

Supported question filters:

- `search`
- `assessment_id`
- `module_id`
- `scene_id`
- `type`
- `difficulty`
- `status`
- `page`
- `per_page`

Canonical assessment values:

- Assessment types: `pretest`, `posttest`
- Assessment status: `active`, `inactive`
- Question usage scope: `pretest`, `posttest`, `both`
- Question type exposed to admin: `multiple_choice`

Data source decision:

- Admin assessment endpoints use the canonical `assessments` table.
- Admin question endpoints use `question_bank_items` and `question_bank_options`.
- Legacy `questions` and `options` tables are not used for the Task 02F MVP because current student assessment generation is backed by the question bank models.
- Assessment `scene_id` is derived through the associated module's linked scene.
- Question `assessment_id` is derived from the question module and `usage_scope`; when creating a question, the submitted assessment determines the module and default usage scope.

Admin response safety:

- Admin question endpoints expose `correct_answer` for editorial review.
- Student assessment endpoints must continue hiding correct answers before submission.
- No Task 02F change modifies student assessment randomization, pass/fail calculation, attempt lifecycle, or readiness/unlock logic.

Admin client behavior:

- `admin/src/lib/assessments.ts` and `admin/src/lib/questions.ts` call Laravel through the shared bearer-token API client.
- `/admin/assessments` renders live assessment search, filters, pagination, status/type badges, and detail links.
- `/admin/assessments/[id]` renders detail and update controls for `super_admin` and `admin`; instructors see read-only controls.
- `/admin/questions` renders live question bank search, filters, pagination, correct-answer visibility, and detail links.
- `/admin/questions/[id]` renders editable multiple-choice question details for `super_admin` and `admin`; instructors see read-only controls.
- `/admin/questions/new` creates a multiple-choice question for an existing assessment.

Model and field limitations:

- `question_bank_items` does not currently have a dedicated `assessment_id`; it stores `module_id` and `usage_scope`.
- `question_bank_items` does not currently have dedicated `type`, `topic`, or `tag` columns.
- The admin API returns `type = multiple_choice`, and returns `topic` and `tag` as `null` until canonical columns are introduced.
- Question options are fully replaced when the admin submits an options update.
- Assessment `scene_id` is derived and may be `null` if a module has no linked scene.
- No question delete, assessment create/delete, bulk import/export, rich media question authoring, or visual assessment builder is included in this MVP.

Task 02F verification result:

- Targeted backend test passed: `AdminAssessmentsQuestionsManagementTest`, 11 tests, 58 assertions.
- Full backend test passed: 97 tests, 615 assertions.
- `php artisan route:list --path=api/v1/admin` passed with 35 admin routes.
- Route-list confirmed:
  - `GET api/v1/admin/assessments`
  - `GET api/v1/admin/assessments/{assessment}`
  - `PATCH api/v1/admin/assessments/{assessment}`
  - `GET api/v1/admin/questions`
  - `POST api/v1/admin/questions`
  - `GET api/v1/admin/questions/{question}`
  - `PATCH api/v1/admin/questions/{question}`
- `npm.cmd run lint` passed with the existing 8 analytics/report warnings.
- `npm.cmd run build` passed and included:
  - `/admin/assessments`
  - `/admin/assessments/[id]`
  - `/admin/questions`
  - `/admin/questions/[id]`
  - `/admin/questions/new`
- No Flutter mobile/web files, VRXR files, migrations, build/deploy files, or package files were intentionally changed.

Task 02F manual QA result:

- Verification date: 2026-06-12
- Laravel API base used: `http://127.0.0.1:8000/api/v1`
- Next.js admin route base used: `http://127.0.0.1:3000`
- Admin account used: `admin@pharmvr.com`
- Student account used: `student@pharmvr.com`
- No seeded instructor account was found in the default seeders, so instructor manual API QA was covered by feature tests instead of a live seeded login.

Manual API QA:

- `POST /api/v1/auth/login` succeeded for the admin account.
- `GET /api/v1/admin/assessments` returned 200 with a success envelope.
- `GET /api/v1/admin/assessments/{assessment}` returned 200 for assessment ID 22.
- Safe no-op `PATCH /api/v1/admin/assessments/{assessment}` returned 200.
- Invalid assessment type update returned 422.
- `GET /api/v1/admin/questions` returned 200 with a success envelope.
- `GET /api/v1/admin/questions/{question}` returned 200.
- `POST /api/v1/admin/questions` created a QA demo multiple-choice question.
- Created QA demo question ID: 72.
- Created QA demo question text after update: `QA Demo 02F Verify 20260612034646 updated`.
- `PATCH /api/v1/admin/questions/{question}` returned 200 and updated options plus `correct_answer = B`.
- Invalid question payload returned 422.
- Student account received 403 on `GET /api/v1/admin/assessments`.
- Student account received 403 on `POST /api/v1/admin/questions`.
- Student delivery endpoint `GET /api/v1/modules/{module}/assessments/{type}/start` returned 200 and did not expose `correct_answer` or `is_correct` in the raw response.
- Admin and student logout requests returned 200.

Route safety decision:

- Task 02F did not add DELETE routes for assessments or questions.
- Task 02F did not add bulk update routes for assessments or questions.
- Task 02F assessment/question routes are inside the authenticated `admin.dashboard` middleware group.
- Existing unrelated `admin/ai/*` DELETE routes are present from earlier AI admin functionality and are not part of Task 02F.

Manual admin UI route smoke QA:

- `/auth/login` returned 200.
- `/admin` returned 200.
- `/admin/assessments` returned 200.
- `/admin/assessments/22` returned 200.
- `/admin/questions` returned 200.
- `/admin/questions/72` returned 200.
- `/admin/questions/new` returned 200.
- Browser-level interaction and visual QA could not be completed because the in-app browser runtime failed to start in this session.
- Route smoke, build output, and API QA confirm the pages are routable and connected to the expected backend contracts.

Question option replacement behavior:

- When admin submits an options update for a question, the backend replaces the question's option set and marks the submitted `correct_answer` key as correct.
- The Task 02F UI always sends the full option set with the selected correct answer during question update.

Task 02F ready-to-commit status:

- Ready to commit after review.
- The QA demo question ID 72 remains in the local database and can be removed later if the team wants a pristine demo dataset.

## Task 02G Attempts and Scores Monitoring MVP Contract

Task 02G adds read-only admin monitoring for assessment attempts, answer review, and score summary metrics.

Backend endpoints:

| Purpose | Method and path | Auth | Permission behavior |
| --- | --- | --- | --- |
| Attempt list | `GET /api/v1/admin/attempts` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Attempt detail | `GET /api/v1/admin/attempts/{attempt}` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Scores summary | `GET /api/v1/admin/scores/summary` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |

Supported attempt filters:

- `search`
- `user_id`
- `module_id`
- `scene_id`
- `assessment_id`
- `type`
- `status`
- `passed`
- `date_from`
- `date_to`
- `page`
- `per_page`

Supported scores summary filters:

- `module_id`
- `scene_id`
- `assessment_id`
- `type`
- `status`
- `date_from`
- `date_to`

Canonical values:

- Assessment types: `pretest`, `posttest`
- Attempt lifecycle status: `in_progress`, `completed`, `failed`, `abandoned`
- Pass result: `passed` boolean plus `passing_score`

Read-only safety decision:

- Task 02G does not add PATCH, POST, DELETE, regrade, override, or lifecycle mutation endpoints.
- Admin UI does not calculate pass/fail itself; it displays Laravel's `passed`, `score`, and `passing_score`.
- Admin answer detail exposes `correct_answer` and `is_correct` for review.
- Student-facing assessment delivery remains separate and must continue hiding correct answers before submission.

Admin client behavior:

- `admin/src/lib/attempts.ts` calls Laravel through the shared bearer-token API client.
- `/admin/attempts` renders live attempt search, filters, pagination, score summary cards, pass/status badges, and detail links.
- `/admin/attempts/[id]` renders read-only attempt metadata and answer review.
- Scores summary is included on `/admin/attempts` for MVP instead of a separate `/admin/scores` page.
- Instructors can access the pages but see read-only context notices.

Model and field limitations:

- The current `assessment_attempts` table does not expose attempt number, duration seconds, device type, integrity flags, IP address, browser, class/cohort scope, or manual review notes.
- Scene values are derived from the assessment module's linked scene, so `scene_id` may be `null` when a module has no linked scene.
- `abandoned` is accepted as a canonical filter value, but the current database enum only contains `in_progress`, `completed`, and `failed` unless a later migration extends it.
- Instructor access is read-only but still global until class/cohort scoping is implemented.
- No score override, retake approval, export, bulk action, or audit timeline is included in this MVP.

Task 02G validation result:

- Targeted backend test passed: `AdminAttemptsScoresMonitoringTest`, 11 tests, 77 assertions.
- Full backend test passed: 108 tests, 692 assertions.
- `php artisan route:list --path=api/v1/admin` passed with 38 admin routes.
- Route-list confirmed only read endpoints for Task 02G:
  - `GET api/v1/admin/attempts`
  - `GET api/v1/admin/attempts/{attempt}`
  - `GET api/v1/admin/scores/summary`
- No Task 02G `POST`, `PATCH`, `DELETE`, regrade, score override, or status mutation route exists for attempts or scores.
- Admin lint passed with the existing analytics/report unused-import warnings.
- Admin build passed and included:
  - `/admin/attempts`
  - `/admin/attempts/[id]`

Task 02G manual QA result:

- Verification date: 2026-06-12
- Laravel API base used: `http://127.0.0.1:8000/api/v1`
- Admin route smoke base used: `http://127.0.0.1:3017`
- Admin account used: `admin@pharmvr.com`
- Student account used: `student@pharmvr.com`
- No seeded `instructor@pharmvr.com` login was available, so instructor live QA is covered by feature tests.
- `POST /api/v1/auth/login` succeeded for the admin account.
- `GET /api/v1/admin/attempts` returned a success envelope with 52 live attempts.
- `GET /api/v1/admin/scores/summary` returned a success envelope with 52 total attempts.
- `GET /api/v1/admin/attempts/35` returned a success envelope and 5 answer rows.
- Attempt detail exposed admin review fields `correct_answer` and `is_correct`.
- Filters returned 200 for `status`, `type`, and `passed`.
- Resource filters returned 200 for available `user_id`, `module_id`, and `assessment_id`; the selected live row had no `scene_id`.
- Student account received 403 for `GET /api/v1/admin/attempts`.
- Student account received 403 for `GET /api/v1/admin/scores/summary`.
- Attempt snapshot stayed unchanged after list/detail/summary requests: count 52 and latest `updated_at` remained `2026-05-21 02:05:14`.
- Source and route checks confirm no edit, delete, regrade, override, save, POST, or PATCH path exists in the Task 02G admin attempts UI/client.
- Fresh Next.js dev route smoke passed for:
  - `/auth/login`
  - `/admin`
  - `/admin/attempts`
  - `/admin/attempts/35`
- Browser-level click/form QA could not be completed because no browser automation tool was available in this session. Build output, route smoke, API QA, and source checks were used instead.

Task 02G ready-to-commit status:

- Ready to commit after review.

## Task 02H Reports and Export MVP Contract

Task 02H adds read-only admin reporting for learning outcomes and student performance, plus CSV export for student performance records.

Backend endpoints:

| Purpose | Method and path | Auth | Permission behavior |
| --- | --- | --- | --- |
| Learning outcomes summary | `GET /api/v1/admin/reports/learning-outcomes` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Student performance list | `GET /api/v1/admin/reports/student-performance` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can read. |
| Student performance CSV | `GET /api/v1/admin/reports/student-performance/export.csv` | `auth:sanctum` | `super_admin`, `admin`, and `instructor` can export. |

Supported report filters:

- `search`
- `user_id`
- `module_id`
- `scene_id`
- `assessment_id`
- `type`
- `status`
- `passed`
- `date_from`
- `date_to`
- `page`
- `per_page`

CSV export decision:

- CSV content type is `text/csv`.
- CSV header is `user_id,user_name,user_email,module_title,scene_slug,assessment_title,assessment_type,attempt_id,score,passing_score,passed,status,started_at,completed_at`.
- CSV export uses the same report filters as the student performance list except pagination.
- The admin frontend downloads CSV through an authenticated bearer-token fetch because direct links cannot attach the Sanctum token.

Read-only and privacy safety:

- Task 02H does not add POST, PATCH, DELETE, regrade, score override, retake approval, or lifecycle mutation endpoints.
- Report GET requests do not mutate assessment attempt records.
- JSON reports and CSV exports do not expose `correct_answer` or `is_correct`.
- Admin report UI has no edit, delete, regrade, override, or bulk mutation controls.
- Instructors can access reports as read-only users, but role scoping remains global until class/cohort ownership is implemented.

Admin client behavior:

- `admin/src/lib/reports.ts` calls the Laravel report endpoints through the shared bearer-token API contract.
- `/admin/reports` now renders live learning outcome summary cards, filters, module/type breakdowns, student performance table, pagination, CSV export, status/pass/type badges, loading/error/empty states, and instructor read-only notice.
- `/admin/reports` is the MVP live report surface; deeper legacy report pages remain separate static/placeholder pages until they receive dedicated endpoints.

Model and field limitations:

- Reports are based on `assessment_attempts` and related assessment/module/scene data only.
- Scene values are derived from the assessment module's linked scene, so `scene_id` and `scene_slug` can be null.
- No cohort, class, instructor ownership, institution, or tenant filter exists yet.
- No PDF, DOCX, XLSX, scheduled email, anonymized export, audit export, or visual chart export is included.
- No VR interaction score, time-on-task, breach count, AI usage cost, or certificate status is included in this MVP report contract.

Task 02H validation result:

- Targeted backend test passed: `AdminReportsExportTest`, 9 tests, 68 assertions.
- Full backend test passed: 117 tests, 760 assertions.
- `php artisan route:list --path=api/v1/admin` passed with 41 admin routes.
- Route-list confirmed the three Task 02H routes:
  - `GET api/v1/admin/reports/learning-outcomes`
  - `GET api/v1/admin/reports/student-performance`
  - `GET api/v1/admin/reports/student-performance/export.csv`
- Admin lint passed with the existing analytics/report unused-import warnings.
- Admin build passed and included `/admin/reports`.

Task 02H manual QA result:

- Verification date: 2026-06-12
- Laravel API base used: `http://127.0.0.1:8000/api/v1`
- Admin route smoke base used: `http://127.0.0.1:3017`
- Admin account used: `admin@pharmvr.com`
- Student account used: `student@pharmvr.com`
- No seeded instructor login account was found, so instructor live QA remains covered by feature tests.
- `POST /api/v1/auth/login` succeeded for the admin account.
- `GET /api/v1/admin/reports/learning-outcomes` returned a success envelope.
- `GET /api/v1/admin/reports/student-performance` returned a success envelope with 15 records on the first page.
- `GET /api/v1/admin/reports/student-performance/export.csv` returned HTTP 200 with `text/csv; charset=UTF-8`.
- CSV header matched `user_id,user_name,user_email,module_title,scene_slug,assessment_title,assessment_type,attempt_id,score,passing_score,passed,status,started_at,completed_at`.
- Report filters returned success for `status`, `type`, `passed`, `user_id`, `module_id`, `assessment_id`, and `date_from`/`date_to`.
- `scene_id` live filter QA was skipped because the local attempt data did not include any attempt row with a non-null `scene_id`.
- Student account received 403 for learning outcomes, student performance, and CSV export endpoints.
- Report JSON and CSV did not contain `password`, `token`, `remember_token`, `correct_answer`, or `is_correct`.
- Attempt snapshot stayed unchanged after report/export requests: count 52 and latest `updated_at` remained `2026-05-21 02:05:14`.
- Route-list confirmed no Task 02H `POST`, `PATCH`, `DELETE`, regrade, score override, scheduled export, or email report route under `/api/v1/admin/reports`.
- Source checks confirmed the Task 02H admin reports UI/client has no edit, delete, regrade, override, `POST`, `PATCH`, or `DELETE` control/path.
- Fresh Next.js dev route smoke passed for:
  - `/auth/login`
  - `/admin`
  - `/admin/reports`
- Browser-level click/form QA could not be completed because no browser automation tool was available in this session. Build output, route smoke, API QA, and source checks were used instead.

Task 02H ready-to-commit status:

- Ready to commit after review.

## Task 02I Certificate and Completion Management MVP Contract

Task 02I adds read-only admin visibility for production path completion and certificate eligibility. Laravel remains the source of truth for module readiness, completion, and certificate eligibility.

Backend endpoints added:

- `GET /api/v1/admin/completions`
- `GET /api/v1/admin/completions/{user}`
- `GET /api/v1/admin/certificates`
- `GET /api/v1/admin/certificates/eligibility`

Permissions:

- All Task 02I routes are protected by `auth:sanctum` and the existing `admin.dashboard` middleware.
- `super_admin`, `admin`, and `instructor` can read completion and certificate data.
- Student users receive 403.
- Instructors are treated as read-only users in the admin UI.

Completion and eligibility rules:

- Completion rows are calculated from required production-path modules.
- Module completion uses the canonical readiness contract through `LearningReadinessService`.
- A required module is complete only when required pretest, VR, and posttest gates are complete/passed.
- Certificate eligibility requires all required production-path modules to be complete.
- Existing `Certificate` records are listed as status records only.
- Admin responses intentionally return `download_url: null`; Task 02I does not add arbitrary-user admin PDF download.

Supported filters:

- `search`
- `user_id`
- `module_id` for completion and eligibility
- `scene_id` for completion and eligibility
- `status` for completion status or certificate status
- `eligible`
- `issued`
- `date_from`
- `date_to`
- `page`
- `per_page`

Read-only and privacy safety:

- Task 02I does not add POST, PATCH, DELETE, issue, revoke, regenerate, or download endpoints.
- Completion, certificate, and eligibility GET requests do not mutate assessment attempts, VR sessions, or certificate records.
- Admin certificate/completion JSON does not expose `password`, `token`, `remember_token`, `correct_answer`, or `is_correct`.
- The admin UI has no issue, revoke, delete, regenerate, score override, or certificate download controls.

Admin client behavior:

- `admin/src/lib/completions.ts` calls the completion list and learner completion detail endpoints.
- `admin/src/lib/certificates.ts` calls issued certificate and certificate eligibility endpoints.
- `/admin/completions` renders live completion rows with filters, summary metrics, pagination, and detail links.
- `/admin/completions/[id]` renders live learner completion detail and per-module readiness status.
- `/admin/certificates` renders issued certificates and certificate eligibility rows from the backend.
- Sidebar navigation now exposes `Completions` and enables `Certificates`.

Model and field limitations:

- Task 02I uses existing `TrainingModule`, `Scene`, `Assessment`, `AssessmentAttempt`, `VrSession`, `UserTrainingProgress`, and `Certificate` data.
- No migration was added.
- No fake PDF or fake certificate generation was added.
- Certificate issue/download remains handled by the existing student-facing production-path certificate flow.
- Completion scoping is global until class/cohort/instructor ownership is implemented.

Task 02I validation result:

- Targeted backend test passed: `AdminCompletionCertificateManagementTest`, 10 tests, 85 assertions.
- Full backend test passed: 127 tests, 845 assertions.
- `php artisan route:list --path=api/v1/admin` passed with 45 admin routes.
- Route-list confirmed the four Task 02I routes:
  - `GET api/v1/admin/completions`
  - `GET api/v1/admin/completions/{user}`
  - `GET api/v1/admin/certificates`
  - `GET api/v1/admin/certificates/eligibility`
- Admin lint passed with the existing analytics/report unused-import warnings.
- Admin build passed and included `/admin/completions`, `/admin/completions/[id]`, and `/admin/certificates`.

Task 02I manual QA result:

- Verification date: 2026-06-12
- Laravel API base used: `http://127.0.0.1:8000/api/v1`
- Admin route smoke base used: `http://127.0.0.1:3018`
- Admin account used: `admin@pharmvr.com`
- `POST /api/v1/auth/login` succeeded for the admin account.
- `GET /api/v1/admin/completions` returned a success envelope with 14 matching completion rows.
- `GET /api/v1/admin/completions/{user}` returned a success envelope for user id 76.
- `GET /api/v1/admin/certificates` returned a success envelope with 1 certificate record.
- `GET /api/v1/admin/certificates/eligibility` returned a success envelope with 14 eligibility rows.
- Completion/certificate filters returned success for `search`, `user_id`, `module_id`, `scene_id`, `status`, `eligible`, `issued`, and `date_from`/`date_to`.
- A seeded student-role factory account authenticated with the factory password and received 403 on `/api/v1/admin/completions`.
- The seeded `student@pharmvr.com` non-admin demo account also received 403 on `/api/v1/admin/completions`.
- A live instructor login could not be verified because no known seeded instructor password was available; instructor read access remains covered by feature tests.
- Completion, completion detail, certificate, and eligibility JSON did not contain `password`, `token`, or `remember_token`.
- Read-only snapshot stayed unchanged after Task 02I GET requests:
  - users: 35, latest update `2026-06-11T19:02:13.000000Z`
  - attempts: 52, latest update `2026-05-21T02:05:14.000000Z`
  - progress: 22, latest update `2026-05-18T14:23:47.000000Z`
  - certificates: 1, latest update `2026-05-18T14:38:10.000000Z`
- Eligibility QA confirmed `certificate_eligible` is calculated from required production-path completion logic, not from raw issued certificate count. The sample row had `eligible=false`, `certificate_issued=false`, `completed_required_modules=0`, and `total_required_modules=11`.
- Route-list confirmed no Task 02I `POST`, `PATCH`, `DELETE`, issue, revoke, fake PDF generation, arbitrary-user certificate download, progress mutation, attempt mutation, or completion mutation route.
- Source checks confirmed the Task 02I admin UI/client has no issue, revoke, delete, regenerate, fake-download, `POST`, `PATCH`, or `DELETE` control/path.
- Fresh Next.js dev route smoke passed for:
  - `/auth/login`
  - `/admin/completions`
  - `/admin/completions/76`
  - `/admin/certificates`
- A pre-existing/stale Next.js process on port 3000 returned 500 for `/admin/completions/76`; a fresh dev server on port 3018 returned 200 for the same route, and production build also passed.
- Browser-level click/form QA could not be completed because the browser automation tool was not available in this session. Build output, route smoke, API QA, and source checks were used instead.

Task 02I ready-to-commit status:

- Ready to commit after review.

## Task 02J - Admin Security Hardening and Audit Log MVP

Task 02J adds a read-only admin audit log surface backed by the existing Laravel `audit_logs` table.

Backend API endpoints:

- `GET /api/v1/admin/audit-logs`
- `GET /api/v1/admin/audit-logs/{auditLog}`

Supported query filters:

- `search`
- `actor_id`
- `action`
- `target_type`
- `target_id`
- `date_from`
- `date_to`
- `page`
- `per_page`

Logged high-risk admin actions:

- `user.role.updated`
- `module.updated`
- `scene.updated`
- `assessment.updated`
- `question.created`
- `question.updated`

Security and permissions:

- Audit log list/detail access is limited to `super_admin` and `admin`.
- `instructor` and `student` receive 403 on audit log list/detail.
- No Task 02J POST, PATCH, DELETE, clear, purge, export, or mutation route is added.
- The admin UI exposes audit logs as read-only and has no delete/clear/export control.
- Existing `AuditLog`, `Auditable`, and `UserObserver` paths now sanitize audit snapshots before storing or returning them.

Sanitization contract:

- Audit snapshots remove sensitive keys such as `password`, `password_confirmation`, `token`, `access_token`, `refresh_token`, `remember_token`, `authorization`, `bearer`, `secret`, `correct_answer`, and `is_correct`.
- Question audit snapshots store safe metadata and option counts only; they do not store option correctness or correct-answer values.
- Audit log API responses map existing storage fields to admin-facing fields:
  - `user_id` -> `actor_id`
  - `model_type` -> `target_type`
  - `model_id` -> `target_id`
  - `old_values` -> `before_changes`
  - `new_values` -> `after_changes`

Admin client behavior:

- `admin/src/lib/auditLogs.ts` calls the audit log list/detail endpoints.
- `/admin/audit-logs` renders live audit rows with search, action, target type, date filters, and pagination.
- `/admin/audit-logs/[id]` renders read-only event metadata and sanitized before/after snapshots.
- Sidebar navigation now points `Audit Logs` to `/admin/audit-logs`.

Model and field limitations:

- No migration was added because the existing `audit_logs` table already stores actor, action, target, before/after snapshots, IP address, user agent, and timestamps.
- `target_label` is derived from sanitized snapshot fields where possible.
- Audit retention/purge policy is not implemented in Task 02J.
- Login/logout/report-export audit events remain optional future hardening; Task 02J focuses on high-risk admin mutations.

Task 02J validation result:

- Targeted backend test passed: `AdminAuditLogManagementTest`, 5 tests, 60 assertions.
- Full backend test passed: 132 tests, 905 assertions.
- `php artisan route:list --path=api/v1/admin` passed with 47 admin routes.
- Route-list confirmed the two Task 02J routes:
  - `GET api/v1/admin/audit-logs`
  - `GET api/v1/admin/audit-logs/{auditLog}`
- Route-list confirmed no Task 02J POST, PATCH, DELETE, clear, or purge route.
- Admin lint passed with the existing analytics/report unused-import warnings.
- Admin build passed and included `/admin/audit-logs` and `/admin/audit-logs/[id]`.

Task 02J manual QA result:

- Verification date: 2026-06-12
- Laravel API base used: `http://127.0.0.1:8000/api/v1`
- Admin route smoke base used: `http://127.0.0.1:3022`
- Seeded accounts used:
  - `admin@pharmvr.com`
  - `superadmin@pharmvr.com`
- QA local-only accounts created/updated for permission checks:
  - `qa_student_02j@pharmvr.test`
  - `qa_instructor_02j@pharmvr.test`
- `POST /api/v1/auth/login` succeeded for admin, super_admin, QA student, and QA instructor accounts.
- `GET /api/v1/admin/audit-logs` returned a success envelope for admin and super_admin.
- `GET /api/v1/admin/audit-logs/{auditLog}` returned a success envelope for admin and super_admin.
- QA student received 403 on audit log list/detail.
- QA instructor received 403 on audit log list/detail.
- Audit log filters returned success for `search`, `action`, `target_type`, `date_from`, and `per_page`.
- Manual safe audit action verification created/read logs for:
  - `user.role.updated`
  - `module.updated`
  - `scene.updated`
  - `assessment.updated`
  - `question.created`
  - `question.updated`
- Manual QA used no-op/reversible metadata updates where possible; one QA demo question was created for create/update audit verification.
- Audit details for the manual logs had `before_changes` and `after_changes` snapshots where expected.
- Sanitizer checks confirmed audit log JSON did not expose `password`, `token`, `remember_token`, bearer token text, `secret`, `correct_answer`, `is_correct`, raw Authorization header values, option correctness, or full option answer text for question audit logs.
- Source checks confirmed the audit UI/client has no delete, clear, purge, export, POST, PATCH, or DELETE path/control.
- Next.js route smoke passed for:
  - `/auth/login`
  - `/admin/audit-logs`
  - `/admin/audit-logs/{id}`
- The sidebar route points `Audit Logs` to `/admin/audit-logs`.
- Audit log list renders action and target type badges after Task 02J-Verify tiny UI fix.
- Browser-level click/form QA could not be completed because browser automation was not available in this session. Build output, route smoke, API QA, and source checks were used instead.

Task 02J ready-to-commit status:

- Ready to commit after review.

## Task 02K - Instructor Cohort and Class Scoping MVP

Task 02K adds the first canonical cohort/class ownership model for admin scoping. No pre-existing backend table for class, cohort, enrollment, or instructor membership was found, so a minimal Laravel migration creates:

- `cohorts`: name, optional code, optional description, status, timestamps.
- `cohort_user`: cohort membership pivot with `role_in_cohort` values `student` and `instructor`.

New backend endpoints:

| Area | Endpoint | Access | Notes |
| --- | --- | --- | --- |
| Cohort list | `GET /api/v1/admin/cohorts` | `super_admin`, `admin`, `instructor` | Instructor sees only assigned cohorts. |
| Cohort create | `POST /api/v1/admin/cohorts` | `super_admin`, `admin` | Instructor/student forbidden. |
| Cohort detail | `GET /api/v1/admin/cohorts/{cohort}` | `super_admin`, `admin`, assigned `instructor` | Instructor cannot read unassigned cohort. |
| Cohort update | `PATCH /api/v1/admin/cohorts/{cohort}` | `super_admin`, `admin` | Audited. |
| Cohort members | `GET /api/v1/admin/cohorts/{cohort}/members` | `super_admin`, `admin`, assigned `instructor` | Instructor read-only. |
| Add member | `POST /api/v1/admin/cohorts/{cohort}/members` | `super_admin`, `admin` | Member role must match user role. |
| Remove member | `DELETE /api/v1/admin/cohorts/{cohort}/members/{user}` | `super_admin`, `admin` | Audited. |

Instructor scoping behavior:

- `super_admin` and `admin` keep global visibility.
- `instructor` can read only cohorts where they are a member with `role_in_cohort=instructor`.
- `instructor` student-specific data is limited to students in their assigned cohorts.
- `instructor` with no cohort receives empty student-specific lists instead of global data.
- Direct detail endpoints return 403 when an instructor requests a student, attempt, completion, or cohort outside assigned scope.
- Student-facing assessment/readiness endpoints are not changed by this admin scoping work.

Scoped admin data areas:

- Users list/detail.
- Attempts list/detail and scores summary.
- Learning outcomes report.
- Student performance JSON report.
- Student performance CSV export.
- Completions list/detail.
- Certificates list.
- Certificate eligibility list.
- Dashboard metrics/latest student-specific rows.

Admin frontend additions:

- `Cohorts / Classes` sidebar item under Learning.
- `/admin/cohorts` list page with search/status filters and admin/super_admin create controls.
- `/admin/cohorts/{id}` detail page with metadata update, member add/remove, and instructor read-only behavior.

Task 02K validation target:

- Targeted backend test: `AdminCohortInstructorScopingTest`.
- Full backend test: `php artisan test`.
- Admin route list: `php artisan route:list --path=api/v1/admin`.
- Admin frontend: `npm.cmd run lint` and `npm.cmd run build`.

Task 02K verification result:

- Verification date: 2026-06-12.
- Migration status: `2026_06_12_000000_create_cohorts_tables` is present and ran locally in batch 7.
- Schema check confirmed both `cohorts` and `cohort_user` exist.
- `php artisan route:list --path=api/v1/admin/cohorts` confirmed exactly the seven MVP cohort routes and no cohort delete route.
- `php artisan route:list --path=api/v1/admin` passed with 54 admin routes.
- Targeted backend test passed: `AdminCohortInstructorScopingTest`, 14 tests, 65 assertions.
- Full backend test passed: 146 tests, 970 assertions.
- Admin lint passed with the existing analytics/report unused-import warnings.
- Admin build passed with `/admin/cohorts` and `/admin/cohorts/[id]` generated.

Task 02K manual API QA result:

- HTTP API base used: `http://127.0.0.1:8000/api/v1`.
- QA local-only accounts used:
  - `qa_02k_admin@pharmvr.test`
  - `qa_02k_super@pharmvr.test`
  - `qa_02k_instructor@pharmvr.test`
  - `qa_02k_instructor_empty@pharmvr.test`
  - `qa_02k_student_assigned@pharmvr.test`
  - `qa02k.outside.http.020440@pharmvr.test`
- Admin, super_admin, student, and instructor login returned 200 through real HTTP requests.
- Admin cohort API checks passed:
  - `GET /api/v1/admin/cohorts` returned 200.
  - `POST /api/v1/admin/cohorts` returned 201 for a QA cohort.
  - `GET /api/v1/admin/cohorts/{cohort}` returned 200.
  - `PATCH /api/v1/admin/cohorts/{cohort}` returned 200.
  - `GET /api/v1/admin/cohorts/{cohort}/members` returned 200.
  - `POST /api/v1/admin/cohorts/{cohort}/members` added instructor and student members.
  - `DELETE /api/v1/admin/cohorts/{cohort}/members/{user}` removed a temporary QA member.
- Student received 403 on cohort endpoints.
- Instructor received 403 on cohort create, update, and membership mutation.
- Instructor assigned to a cohort could read assigned student data.
- Fresh unassigned student checks confirmed:
  - user search total 0 for instructor and detail returned 403.
  - attempts total 0 for instructor.
  - learning outcomes total 0 for instructor.
  - student performance total 0 for instructor.
  - CSV export returned 200 but did not include the unassigned student's email.
  - completions total 0 and completion detail returned 403.
  - certificates total 0 and eligibility total 0.
- Instructor with no cohort returned empty/zero student-specific data, including dashboard active users 0.
- Admin and super_admin retained global visibility for the fresh unassigned student.
- Student-facing regression checks passed:
  - `GET /api/v1/modules/{moduleSlug}/readiness` returned 200.
  - `GET /api/v1/modules/{moduleSlug}/assessments/pretest/start` returned 200.
- Audit behavior confirmed records for:
  - `cohort.created`
  - `cohort.updated`
  - `cohort.member.added`
  - `cohort.member.removed`

Task 02K manual admin UI QA result:

- Production Next route smoke used `http://127.0.0.1:3023`.
- `/auth/login` returned 200.
- `/admin/cohorts` returned 200.
- `/admin/cohorts/{id}` returned 200.
- Build output confirmed both cohort pages are present.
- Source/navigation check confirmed the sidebar includes `Cohorts / Classes`.
- Browser click-level QA was not performed in this run; API QA, build, and route smoke were used for verification.

Task 02K ready-to-commit status:

- Ready to commit after review.

Task 02K known limitations:

- Cohort membership uses manual user ID assignment in the MVP UI; searchable member picker can be added later.
- Cohort model is intentionally minimal and does not yet include semester, institution, import/export, archived history, or tenant scoping.
- Existing records are not automatically assigned to cohorts; instructor visibility depends on explicit membership rows.

## Task 02L - Final Admin MVP QA Sweep

Task 02L performs the final QA sweep for the current Admin MVP phase after cohort/class scoping.

Validation date: 2026-06-12.

Backend validation:

- `php artisan test` passed: 146 tests, 970 assertions.
- `php artisan route:list --path=api/v1/admin` passed with 54 routes.
- `php artisan migrate:status` confirmed `2026_06_12_000000_create_cohorts_tables` is `Ran`.
- Route-list confirmed the MVP admin groups exist for dashboard, users, modules, scenes, assessments, questions, attempts, reports, completions, certificates, audit logs, and cohorts.
- Route-list confirmed no MVP audit delete/clear route, certificate issue/revoke/delete route, attempts override/regrade route, module/scene delete route, question bulk delete/import route, or cohort bulk mutation route.
- Existing `/api/v1/admin/ai/*` resource routes remain pre-existing and outside the current Admin MVP QA scope.

Admin validation:

- `npm.cmd run lint` passed with 8 existing unused-import warnings in analytics/report pages.
- `npm.cmd run build` passed.
- Build output included all current Admin MVP pages and detail routes.

HTTP API smoke result:

- `admin@pharmvr.com` authenticated successfully and returned role `admin`.
- `superadmin@pharmvr.com` authenticated successfully and returned role `super_admin`.
- `student@pharmvr.com` authenticated successfully and was blocked from admin endpoints with 403.
- Admin received 200 for dashboard, users, modules, scenes, assessments, questions, attempts, reports, completions, certificates, audit logs, and cohorts.
- Super admin received 200 for representative protected resources: users, audit logs, and cohorts.
- Student-facing regression checks returned 200 for readiness and pretest assessment start.
- A live instructor password was not available during the final HTTP smoke; instructor access and cohort scoping remain covered by `AdminCohortInstructorScopingTest`.

Route smoke result:

- A stale Next.js process on port 3000 returned 500 for several dynamic routes.
- A fresh Next.js dev server on port 3026 returned 200 for:
  - `/auth/login`
  - `/admin`
  - `/admin/users`
  - `/admin/modules`
  - `/admin/scenes`
  - `/admin/assessments`
  - `/admin/questions`
  - `/admin/questions/new`
  - `/admin/attempts`
  - `/admin/reports`
  - `/admin/completions`
  - `/admin/certificates`
  - `/admin/audit-logs`
  - `/admin/cohorts`
  - representative detail routes for users, modules, scenes, assessments, questions, attempts, completions, audit logs, and cohorts.

Security and export checks:

- Representative admin JSON responses did not expose `password`, `remember_token`, bearer token text, or raw authorization header values.
- Student-facing readiness and assessment delivery did not expose `correct_answer` or `is_correct`.
- Audit log responses remained sanitized.
- `GET /api/v1/admin/reports/student-performance/export.csv` returned 200 with `text/csv; charset=UTF-8`.
- CSV header observed: `user_id,user_name,user_email,module_title,scene_slug,assessment_title,assessment_type,attempt_id,score,passing_score,passed,status,started_at,completed_at`.
- CSV export did not expose sensitive credential or token fields.

Task 02L final status:

- Final Admin MVP QA is passed for release/deploy preparation.
- Remaining release preparation should focus on environment configuration, running migrations on target infrastructure, clearing stale Next.js server processes before launch, and production auth/token hardening decisions.

## Known Blockers

- Admin reporting, completion, and certificate screens are connected to read-only MVP endpoints and now use instructor cohort scoping for student-specific data.
- `/auth/me` has been verified as `GET /api/v1/auth/me` behind `auth:sanctum`.
- Admin login stores `data.token` from `POST /api/v1/auth/login`; API login was verified against a running backend.
- Cohort membership management is implemented as a minimal MVP and still needs a richer searchable member picker.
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

Recommended next task after Task 02L:

- Prepare Admin MVP release/deploy checklist.
- Run migrations on the target environment, including `2026_06_12_000000_create_cohorts_tables`.
- Configure production `NEXT_PUBLIC_API_BASE_URL`.
- Clear stale local/production Next.js server processes before launch and start from the latest build.
- Run a browser click-through QA pass with real admin, super admin, instructor, and student accounts.
- Add searchable cohort member selection and optional CSV import/export for cohort membership.
- Add user create/deactivate/password reset only after audit and safety rules are finalized.
- Keep route protection and role-aware navigation connected to real backend identity.
