# PharmVR Next Action - 35I

Last updated: 2026-05-18

## Goal

Fix the Android Dashboard next-action after Hygiene VR completion so the student can continue:

```text
Hygiene VR completed
-> Post-Test Hygiene
-> score >= 70
-> Gowning unlocked
```

Do not start visual/scene redesign. Keep changes focused on readiness, routing, refresh, and small UI polish.

## Main Problem

After live Android WebXR Hygiene completion, backend recorded Hygiene session as completed, but Android Dashboard still:

- shows Production Path progress as `0 / 11`,
- does not surface Post-Test Hygiene,
- relaunches WebXR Hygiene when `Mulai` is tapped.

## 35I Task List

### 1. Audit Dashboard Next-Action

Audit these Flutter files first:

- `lib/features/dashboard/presentation/screens/dashboard_screen.dart`
- `lib/features/vr_experience/application/secure_webxr_launcher.dart`
- `lib/features/assessment/presentation/screens/assessment_result_screen.dart`
- any dashboard provider/service used for Production Path readiness
- any API service that calls `/api/v1/vr/modules/hygiene/launch-readiness`

Find where the Production Path `Mulai` button decides whether to open:

- Pre-Test Hygiene,
- WebXR Hygiene,
- Post-Test Hygiene,
- Gowning/next scene.

### 2. Implement Required Next-Action Matrix

Production Path entry for Hygiene must use this matrix:

| State | Expected action |
| --- | --- |
| `pre_test_completed=false` | Open Pre-Test Hygiene. |
| `pre_test_completed=true` and `vr_status!=completed` | Launch WebXR Hygiene through secure handoff. |
| `vr_status=completed` and `post_test_passed=false` | Open Post-Test Hygiene. |
| `post_test_passed=true` | Show/open Gowning as available next step. |

Do not allow the Dashboard to relaunch Hygiene once backend says Hygiene VR is completed and the posttest is still pending.

### 3. Add Refresh on App Resume

After returning from Android Chrome/WebXR to the Flutter app, refresh readiness/progress.

Recommended behavior:

- On app resume, reload Hygiene launch readiness and production path progress.
- On Dashboard rebuild/focus, do not rely only on stale cached readiness.
- After WebXR completion, Android app should show:
  - `Hygiene VR selesai - Post-Test diperlukan`, or similar.

### 4. Verify Readiness Endpoint Is Sufficient

Audit endpoint:

- `GET /api/v1/vr/modules/hygiene/launch-readiness`

Confirm it exposes enough fields for the matrix:

- `pre_test_completed`
- `post_test_passed`
- `can_launch_vr`
- `vr_status`
- `next_action`
- any scene/progress field needed to know Hygiene VR is completed

If `vr_status` or `next_action` is missing/incorrect, add a minimal backend fix without changing assessment logic broadly.

### 5. Progress and Status UI

Dashboard should tell the user where they are:

- Before pretest: `Mulai Pre-Test Hygiene`
- After pretest, before VR: `Lanjut Simulasi VR`
- After VR completion, before posttest: `Lanjut Post-Test Hygiene`
- After posttest pass: `Gowning terbuka`

Keep text short for Android width.

### 6. Audit Legacy `/api/v1/edukasi/5` 404

Bug found in 35H:

- Tapping a current module/detail card opens `Detail Modul`.
- App calls `GET /api/v1/edukasi/5`.
- Backend returns 404.
- UI remains stuck loading.

35I should audit why this legacy endpoint is still used and either:

- route the card to the correct module/progress endpoint,
- hide/disable the broken detail action,
- or show a friendly error.

Keep this fix small; do not redesign Education module.

### 7. Small Android Card Polish

Known UI issue:

- `PharmVR Lobby` wraps awkwardly as `PharmV R Lobby`.
- Subtitle is too tall on narrow Android screens.

Small polish only:

- shorten subtitle,
- adjust card layout/constraints,
- avoid large text wrapping.

### 8. Update QA Doc

Update:

- `docs/PHARMVR_PRETEST_HYGIENE_GATE_QA.md`

Add a section:

```text
35I Android Post-Hygiene Next-Action Validation
```

Record:

- device,
- API URL,
- WebXR URL,
- readiness response after Hygiene completion,
- Dashboard next action,
- Post-Test route,
- posttest pass result,
- Gowning unlock result,
- posttest fail result if tested,
- bug fixes.

### 9. Checks to Run

Backend:

```bash
php artisan test --filter=HygieneGate
php artisan test --filter=Vr
```

WebXR:

```bash
npm.cmd run build
```

Flutter:

```bash
flutter analyze lib/features/assessment lib/features/dashboard lib/features/vr_experience
```

If Flutter analyze still exits 1 from old warnings/info, report it honestly and separate old warnings from fatal compile errors.

## Acceptance Criteria for 35I

- Android Dashboard no longer relaunches Hygiene after Hygiene VR completion.
- Android Dashboard opens Post-Test Hygiene when `vr_status=completed` and `post_test_passed=false`.
- Post-Test Hygiene pass score >= 70 unlocks Gowning.
- Gowning unlocked is visible in Android UI.
- Gowning unlocked is visible in WebXR/Lobby backend scene state.
- Post-Test fail keeps Gowning locked.
- Readiness/progress refreshes after returning from WebXR.
- Legacy `/api/v1/edukasi/5` 404 is resolved or safely handled.
- QA doc is updated.
