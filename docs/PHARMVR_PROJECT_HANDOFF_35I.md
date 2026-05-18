# PharmVR Project Handoff for Codex Pro - 35I

Last updated: 2026-05-18

This document is a continuity handoff for moving from the old Codex chat to Codex Pro. Do not restart the project from scratch. The immediate next stage is 35I.

## Architecture Summary

PharmVR currently has three main application layers:

- Flutter Android/Web main app
  - Handles login, dashboard, education/module UI, assessment screens, progress cards, and the user entry point into WebXR.
  - Android uses emulator-safe backend and WebXR URLs during local QA.
- WebXR/VRXR app
  - Runs VR scenes, Lobby, Production Path scene routing, WebXR session start/finish, scene store, token bootstrap, and scene progress display.
  - Receives authentication through a one-time `handoff_token` and stores the exchanged access token in `localStorage.pharmvr_token`.
- Laravel backend
  - Owns authentication, assessment, scene progress/unlock, WebXR session persistence, production path report/certificate endpoints, and one-time WebXR handoff tokens.

## Production Path

The full Production Path order is:

1. Hygiene
2. Gowning
3. Airlock
4. Production Corridor
5. Weighing
6. Granulation
7. Final Mixing
8. Tabletting
9. Coating
10. Blistering
11. Secondary Packing

Canonical slug order:

```text
hygiene
-> gowning
-> airlock
-> production_corridor
-> weighing
-> granulation
-> final_mixing
-> tabletting
-> coating
-> blistering
-> secondary_packing
```

## Stage Status 35B to 35H

### 35B-1 - Flutter Dashboard to Lobby

- Flutter Dashboard has a `PharmVR Lobby` card/button.
- Token source: `authProvider.token`, fallback `SecureStorageService.getToken()`.
- Initial MVP opened WebXR with `/lobby?token=...`.

### 35B-2 - WebXR Token Handoff Validation

- WebXR reads token from URL.
- Token is saved to `localStorage.pharmvr_token`.
- URL token is cleaned with `history.replaceState`.
- `apiClient` uses Bearer token from localStorage.
- Lobby can distinguish backend connected, local fallback, and no-token states.

### 35C - Production-Safe One-Time Handoff Token

- Flutter no longer needs to send raw access token in URL for production flow.
- Backend endpoint creates one-time handoff token.
- WebXR exchanges `handoff_token` into a WebXR access token.
- Handoff token is expiring and one-time use; reuse is rejected.
- Legacy `?token=...` dev fallback remains available where needed.

### 35D - Hygiene Pretest Gate Core Flow

- Hygiene VR is locked until Pre-Test Hygiene is completed.
- Gowning is locked until Hygiene VR is completed and Post-Test Hygiene passes with score >= 70.
- Hygiene assessment seed exists.
- Backend and WebXR gate logic were wired.

### 35E - Backend E2E Validation

- Backend E2E gate behavior passed:
  - Fresh user before pretest: Hygiene locked, Gowning locked, `can_launch_vr=false`.
  - Pre-Test Hygiene can be submitted.
  - After pretest: Hygiene VR can launch.
  - Handoff token create/exchange works.
  - Handoff token reuse is rejected.
  - Hygiene WebXR session start/finish works.
  - Before posttest pass: Gowning remains locked.
  - Post-Test Hygiene score >= 70 unlocks Gowning.
  - Post-Test Hygiene score < 70 keeps Gowning locked.

### 35F - WebXR Visual Partial Validation

- WebXR visual handoff and URL cleanup validated.
- Flutter Web full click-through was partial because local Flutter Web server was not reachable in time.
- Backend tests and WebXR build remained green.

### 35G - Android Login, Pretest, WebXR Launch Partial

- Android login works.
- Dashboard opens.
- Fresh user does not bypass Pre-Test Hygiene.
- Pre-Test Hygiene can be completed on Android.
- Pre-Test result appears.
- `Lanjut Simulasi VR` opens WebXR `/scene/hygiene` through secure handoff.
- Android Chrome opens `https://10.0.2.2:3001/scene/hygiene?handoff_token=...`.
- URL is cleaned to `/scene/hygiene`.
- Hygiene scene renders.
- Gap at that point: Hygiene completion and posttest/Gowning UI not fully validated.

### 35H - Android WebXR Hygiene Completion Pass, Dashboard Next-Action Gap

- WebXR Hygiene completion from Android Chrome is now validated.
- A mobile-friendly 3D Hygiene completion panel was added to WebXR.
- Android Chrome advanced Hygiene workflow to `READY`.
- Completion submitted successfully through `sessionManager.completeCurrentScene`.
- Backend confirmed completed session:
  - `vr_sessions.id=61`
  - `scene_slug=hygiene`
  - `session_status=completed`
  - `total_score=100`
  - `completion_type=android_mobile_completion`
  - `source=mobile_touch_overlay`
- WebXR posttest action is Android-safe:
  - It does not open `localhost:3000`.
  - It shows instruction to return to PharmVR and open `/assessment/intro/hygiene/post`.
- Current blocker:
  - After returning to Android Dashboard, Production Path still shows `0 / 11 scenes completed`.
  - Tapping `Mulai` relaunches WebXR Hygiene instead of opening Post-Test Hygiene.

## Important Backend Files

- `backend/app/Http/Controllers/Api/V1/Auth/WebxrHandoffController.php`
- `backend/app/Models/WebxrHandoffToken.php`
- `backend/app/Http/Controllers/Api/V1/Vr/WebxrSessionController.php`
- `backend/app/Http/Controllers/Api/V1/Vr/VrStatusController.php`
- `backend/database/seeders/HygieneAssessmentSeeder.php`
- `backend/tests/Feature/Api/V1/Vr/HygieneGateTest.php`
- `backend/tests/Feature/Api/V1/Vr/WebxrHandoffTest.php`
- `backend/routes/api.php`

## Important Flutter Files

- `lib/features/dashboard/presentation/screens/dashboard_screen.dart`
- `lib/features/assessment/presentation/screens/assessment_result_screen.dart`
- `lib/features/vr_experience/application/secure_webxr_launcher.dart`
- `lib/core/config/network_constants.dart`

## Important WebXR Files

Located in `E:/Flutter/vrxr`:

- `src/services/api/apiClient.ts`
- `src/App.tsx`
- `src/scenes/LobbyScene.tsx`
- `src/scenes/HygieneScene.tsx`
- `src/stores/useSceneStore.ts`
- `src/services/SessionManager.ts`
- `src/components/lobby/LobbyTeleportGate.tsx`

## QA Documentation

Main QA doc:

- `docs/PHARMVR_PRETEST_HYGIENE_GATE_QA.md`

The QA doc includes 35E, 35F, 35G, and 35H validation notes. Read the 35H section before starting 35I.

## Current Blocker for 35I

After Hygiene VR completion, the Android Dashboard next action is wrong:

- Expected:
  - `vr_status=completed` and `post_test_passed=false` should route user to Post-Test Hygiene.
- Actual:
  - Dashboard still shows `Production Path 0 / 11 scenes completed`.
  - Tapping `Mulai` relaunches `/scene/hygiene`.

35I should fix Dashboard/readiness/refresh behavior so Android reaches Post-Test Hygiene and then validates Gowning unlock.
