# PharmVR Current Status

Last updated: 2026-05-18

## Current Validation Table

| Area | Status | Notes |
| --- | --- | --- |
| Backend handoff token | PASS | One-time `handoff_token` create/exchange works; reuse is rejected. |
| Backend HygieneGate | PASS | `php artisan test --filter=HygieneGate` passed in the latest scoped run. |
| Backend Vr tests | PASS | `php artisan test --filter=Vr` passed in the latest scoped run. |
| WebXR build | PASS | `npm.cmd run build` completed successfully after WebXR Hygiene mobile completion work. |
| Android login | PASS | Android emulator login and Dashboard render validated. |
| Android pretest gate | PASS | Fresh user is routed to Pre-Test Hygiene instead of bypassing into VR. |
| Android WebXR launch | PASS | After pretest, Android opens WebXR Hygiene via secure `handoff_token`. |
| Android WebXR Hygiene completion | PASS | Android Chrome completed Hygiene through the mobile 3D panel; backend recorded completed session. |
| Android Dashboard post-Hygiene next-action | FAIL/GAP | Dashboard still relaunches Hygiene instead of opening Post-Test Hygiene. |
| Android Posttest UI pass/fail | NOT COMPLETED | Blocked by Dashboard next-action gap; backend pass/fail rules already passed earlier. |
| Gowning unlock visible in Android UI | NOT COMPLETED | Backend unlock rule passed, but Android UI visibility is not validated after live posttest. |
| Flutter analyze | WARNING/PARTIAL | `flutter analyze` exits 1 due old warnings/info; no fatal compile error identified in the scoped pass. |

## Latest Known Working Flow

```text
Android login
-> Dashboard
-> Production Path
-> Pre-Test Hygiene
-> Pre-Test result
-> Lanjut Simulasi VR
-> WebXR Hygiene via handoff_token
-> URL cleanup
-> Hygiene scene render
-> Mobile 3D Hygiene panel
-> Hygiene completion
-> Backend session completed
```

## Latest Known Broken Flow

```text
Hygiene completed
-> return to Android Dashboard
-> Production Path still shows 0 / 11
-> tapping Mulai relaunches WebXR Hygiene
-> Post-Test Hygiene UI is not reached
```

## Environment Used in Latest Android Pass

- Android device: Emulator `Medium_Phone_API_35`, `emulator-5554`.
- Android API base URL: `http://10.0.2.2:8000/api/v1`.
- Android WebXR base URL: `https://10.0.2.2:3001`.
- WebXR backend mode: `VITE_USE_BACKEND=true`.
- WebXR main app return URL: currently `VITE_MAIN_APP_BASE_URL=http://localhost:3000`, which is not Android-emulator safe.

## Important Caveats

- Android Chrome still needs manual proceed for local HTTPS on `https://10.0.2.2:3001` unless the local certificate is trusted.
- The WebXR posttest button intentionally avoids opening unsafe `localhost:3000` on Android and shows manual return instructions.
- Dashboard current module/detail card still calls legacy `GET /api/v1/edukasi/5` and gets 404.
- Dashboard card text wrapping is cramped on narrow Android screens.
