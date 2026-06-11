# Tracked Workspace Copy

This is a tracked copy of the workspace-level document.
The original workspace-level file may still exist at `E:\Flutter`.
Keep both synchronized when making major project governance changes.

# PharmVR API Contract

Task 01 - API Contract & Backend Logic Stabilization

Dokumen ini menetapkan kontrak API backend Laravel PharmVR sebagai source of truth untuk auth, role, modul, scene, asesmen, VR/WebXR, progress, certificate eligibility, dan baseline report. Semua endpoint berada di prefix `/api/v1`.

## 1. Canonical Terminology

| Domain | Canonical Values | Notes |
| --- | --- | --- |
| Roles | `student`, `instructor`, `admin`, `super_admin` | Nilai internal API. Label UI boleh diterjemahkan. |
| Assessment types | `pretest`, `posttest` | Alias legacy `pre_test` dan `post_test` boleh diterima sementara. Response baru harus memakai canonical. |
| Attempt lifecycle status | `in_progress`, `completed`, `failed`, `abandoned` | Jangan gunakan `status = passed` sebagai logika kelulusan. |
| Pass source of truth | `passed: boolean` | Kelulusan dihitung dari `score >= passing_score`. |
| Passing score | `passing_score` | `min_score` hanya boleh menjadi alias backward-compatible jika masih ada data lama. |
| VR status | `not_started`, `in_progress`, `completed`, `failed` | Status untuk response readiness dan progress. |

Production path scene slugs:

```json
[
  "hygiene",
  "gowning",
  "airlock",
  "production_corridor",
  "weighing",
  "granulation",
  "final_mixing",
  "tabletting",
  "coating",
  "blistering",
  "secondary_packing"
]
```

Support module slugs:

```json
[
  "qc_lab",
  "qa_office",
  "warehouse",
  "ppic",
  "purchasing",
  "engineering"
]
```

## 2. Standard Response Envelope

```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "meta": null,
  "errors": null
}
```

Error response:

```json
{
  "success": false,
  "message": "Validation failed.",
  "data": null,
  "meta": null,
  "errors": {
    "field": ["Message"]
  }
}
```

## 3. Auth

### POST `/auth/register`

Purpose: membuat akun baru. Rate limited.

Request:

```json
{
  "name": "Siti Aminah",
  "email": "siti@example.com",
  "password": "secret-password",
  "password_confirmation": "secret-password"
}
```

Response:

```json
{
  "success": true,
  "message": "Registered successfully.",
  "data": {
    "token": "sanctum-token",
    "token_type": "Bearer",
    "user": {
      "id": 1,
      "name": "Siti Aminah",
      "email": "siti@example.com",
      "role": "student",
      "status": "active"
    }
  },
  "meta": null,
  "errors": null
}
```

### POST `/auth/login`

Purpose: login Flutter/mobile/web. Rate limited.

Request:

```json
{
  "email": "siti@example.com",
  "password": "secret-password"
}
```

Response:

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "sanctum-token",
    "token_type": "Bearer",
    "user": {
      "id": 1,
      "name": "Siti Aminah",
      "email": "siti@example.com",
      "role": "student",
      "status": "active"
    }
  },
  "meta": null,
  "errors": null
}
```

### GET `/auth/me`

Auth: `auth:sanctum`

Response:

```json
{
  "success": true,
  "message": "Success",
  "data": {
    "id": 1,
    "name": "Siti Aminah",
    "email": "siti@example.com",
    "role": "student",
    "permissions": [],
    "profile": {},
    "preferences": {}
  },
  "meta": null,
  "errors": null
}
```

### POST `/auth/logout`

Auth: `auth:sanctum`

Response:

```json
{
  "success": true,
  "message": "Logged out.",
  "data": null,
  "meta": null,
  "errors": null
}
```

## 4. WebXR Handoff

### POST `/auth/webxr/handoff`

Auth: `auth:sanctum`

Purpose: Flutter meminta token sementara untuk membuka WebXR. Jangan mengirim raw access token di URL. Handoff token bersifat singkat dan single-use.

Request:

```json
{
  "target_path": "/scene/hygiene"
}
```

Response:

```json
{
  "success": true,
  "message": "WebXR handoff token created.",
  "data": {
    "handoff_token": "short-lived-random-token",
    "expires_at": "2026-06-11T10:00:00.000000Z",
    "webxr_url": "https://xr.pharmvr.cloud/scene/hygiene?handoff_token=short-lived-random-token"
  },
  "meta": null,
  "errors": null
}
```

### POST `/auth/webxr/exchange`

Purpose: WebXR menukar handoff token menjadi Sanctum bearer token untuk sesi WebXR.

Request:

```json
{
  "handoff_token": "short-lived-random-token"
}
```

Response:

```json
{
  "success": true,
  "message": "WebXR handoff token exchanged.",
  "data": {
    "token": "webxr-sanctum-token",
    "token_type": "Bearer",
    "user": {
      "id": 1,
      "name": "Siti Aminah",
      "email": "siti@example.com",
      "role": "student"
    }
  },
  "meta": null,
  "errors": null
}
```

## 5. Roles

Final role source of truth is `users.role` plus optional RBAC role/permission records.

Recommended admin endpoint for later task:

```http
GET /api/v1/admin/roles
```

Response shape:

```json
{
  "success": true,
  "data": [
    {
      "name": "student",
      "label": "Student",
      "permissions": []
    },
    {
      "name": "instructor",
      "label": "Instructor",
      "permissions": ["view-monitoring"]
    },
    {
      "name": "admin",
      "label": "Administrator",
      "permissions": ["manage-users", "manage-content"]
    },
    {
      "name": "super_admin",
      "label": "Super Administrator",
      "permissions": ["*"]
    }
  ]
}
```

Current blocker: public role listing is not needed for MVP student flow. Admin role management should be handled in the admin implementation task.

## 6. Modules

### GET `/education/modules`

Auth: `auth:sanctum`

Purpose: daftar modul pembelajaran untuk Flutter.

Response:

```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "id": 1,
      "slug": "hygiene",
      "title": "Hygiene",
      "description": "Pembelajaran hygiene personal dan pencegahan kontaminasi.",
      "difficulty": "beginner",
      "estimated_duration": 10,
      "is_active": true,
      "progress": {
        "completion_percentage": 0,
        "status": "in_progress"
      }
    }
  ],
  "meta": null,
  "errors": null
}
```

### GET `/education/modules/{slug}`

Auth: `auth:sanctum`

Purpose: detail modul, materi, asesmen, dan journey ringkas.

Response:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "slug": "hygiene",
    "title": "Hygiene",
    "description": "Pembelajaran hygiene personal.",
    "pretest": {
      "id": 10,
      "type": "pretest",
      "passing_score": 0
    },
    "posttest": {
      "id": 11,
      "type": "posttest",
      "passing_score": 70
    }
  }
}
```

## 7. Scenes

### GET `/vr/scenes`

Purpose: daftar scene untuk Flutter/WebXR. Bearer token optional; jika ada token, response menyertakan progress user.

Response:

```json
{
  "success": true,
  "message": "Scenes retrieved successfully.",
  "data": [
    {
      "id": 1,
      "slug": "hygiene",
      "canonical_slug": "hygiene",
      "title": "Hygiene",
      "order": 2,
      "priority": "P0",
      "difficulty": "beginner",
      "estimated_minutes": 10,
      "steps_count": 2,
      "is_locked": false,
      "module": {
        "id": 1,
        "slug": "hygiene",
        "title": "Hygiene"
      },
      "progress": {
        "latest_status": "completed",
        "latest_progress_percentage": 100,
        "completed": true
      }
    }
  ]
}
```

### GET `/vr/scenes/{slug}`

Purpose: detail scene.

### GET `/vr/scenes/{slug}/steps`

Purpose: daftar step scene.

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "slug": "handwash_sequence",
      "title": "Urutan Cuci Tangan",
      "description": "Ikuti urutan hand hygiene yang benar.",
      "order": 1,
      "is_required": true,
      "interaction_type": "sequence",
      "max_score": 50,
      "mistake_penalty": 10
    }
  ]
}
```

## 8. Assessment List and Intro

### GET `/assessments/{moduleSlug}/{type}`

Auth: `auth:sanctum`

Accepted type: `pretest`, `posttest`, `pre_test`, `post_test`.

Response:

```json
{
  "id": 10,
  "type": "pretest",
  "title": "Pre-Test Hygiene",
  "description": "Verifikasi awal sebelum memasuki scene Hygiene.",
  "total_questions": 5,
  "estimated_duration": "10 menit",
  "passing_score": 0,
  "module_summary": {
    "slug": "hygiene",
    "title": "Hygiene"
  },
  "attempt_info": {
    "has_previous_attempt": false,
    "latest_score": null,
    "highest_score": 0,
    "status": "not_started",
    "has_passed": false,
    "vr_completed": false
  },
  "is_eligible": true,
  "can_start": true
}
```

## 9. Start Assessment Attempt

### POST `/assessments/{assessment}/start`

Auth: `auth:sanctum`

Rules:

- Pretest can start when the module is available.
- Posttest can start only after backend records VR completion for that module/scene.
- Attempt starts with `status = in_progress`.

Response:

```json
{
  "success": true,
  "message": "Assessment attempt started.",
  "data": {
    "id": 100,
    "assessment_id": 10,
    "title": "Pre-Test Hygiene",
    "type": "pretest",
    "total_questions": 5,
    "started_at": "2026-06-11T10:00:00+00:00",
    "status": "in_progress"
  }
}
```

Alternative question-bank delivery endpoint:

```http
GET /api/v1/modules/{module:slug}/assessments/{type}/start
```

This endpoint returns randomized questions and options without exposing `is_correct`.

## 10. Submit Assessment Attempt

### POST `/assessment-attempts/{attempt}/submit`

Auth: `auth:sanctum`

Rate limited.

Request:

```json
{
  "answers": [
    {
      "question_id": 1,
      "option_id": 4
    }
  ]
}
```

Rules:

- Backend calculates score.
- Backend sets `passed = score >= passing_score`.
- `status` describes lifecycle only: `completed` when passed, `failed` when submitted but not passed.
- Failed posttest does not unlock next production scene.

Response:

```json
{
  "id": 100,
  "assessment_id": 10,
  "assessment_type": "pretest",
  "score": 80,
  "percentage": "80%",
  "passed": true,
  "status": "completed",
  "summary": {
    "total_questions": 5,
    "correct_count": 4,
    "incorrect_count": 1,
    "passing_score": 70,
    "time_taken_seconds": 240
  },
  "recommendation": {
    "action": "Lanjut Simulasi VR",
    "route": "/vr-launch"
  }
}
```

## 11. Canonical Module/Scene Readiness

### GET `/modules/{moduleSlug}/readiness`

Auth: `auth:sanctum`

Purpose: shape readiness umum untuk Flutter dan WebXR.

### GET `/vr/modules/{moduleSlug}/launch-readiness`

Auth: `auth:sanctum`

Purpose: backward-compatible VR launch readiness endpoint. Uses the same canonical backend service.

### GET `/vr/scenes/{sceneSlug}/readiness`

Auth: `auth:sanctum`

Purpose: readiness by scene slug.

Canonical response:

```json
{
  "success": true,
  "message": "Success",
  "data": {
    "module_slug": "hygiene",
    "scene_slug": "hygiene",
    "pretest_completed": true,
    "pretest_passed": true,
    "vr_status": "not_started",
    "vr_completed": false,
    "posttest_completed": false,
    "posttest_passed": false,
    "can_launch_vr": true,
    "eligible_to_launch": true,
    "can_take_posttest": false,
    "is_completed": false,
    "is_unlocked": true,
    "next_action": "launch_vr",
    "locked_reason": null,
    "previous_scene_slug": null,
    "next_scene_slug": "gowning"
  },
  "meta": null,
  "errors": null
}
```

Compatibility fields currently also returned:

```json
{
  "pre_test_completed": true,
  "pre_test_passed": true,
  "post_test_completed": false,
  "post_test_passed": false,
  "post_test_status": "locked",
  "scene_unlocked": true,
  "blocking_reasons": [],
  "recommended_next_action": "Luncurkan Pelatihan VR",
  "recommended_next_route": "/vr/launch/hygiene"
}
```

Common `locked_reason` codes:

| Code | Meaning |
| --- | --- |
| `pretest_required` | User must complete pretest before VR launch. |
| `previous_scene_posttest_required` | User must pass the previous production scene posttest before this scene unlocks. |

Readiness rules:

- Backend decides all eligibility.
- Hygiene starts unlocked.
- Pretest completion unlocks VR for the current scene/module.
- VR completion unlocks posttest.
- Posttest pass unlocks the next production scene.
- Failed posttest does not unlock the next production scene.
- Support modules are standalone unless configured otherwise.

## 12. VR Launch Readiness

VR launch readiness is the same canonical readiness response. `can_launch_vr` means the learning rules allow launch. Device-specific checks are separate compatibility fields such as `quest3_paired` and `quest3_connected` and must not override backend learning eligibility for laptop/mobile/WebXR.

Recommended client behavior:

| `next_action` | Client behavior |
| --- | --- |
| `take_pretest` | Open pretest intro. |
| `launch_vr` | Create WebXR handoff and open scene/lobby. |
| `continue_vr` | Resume current session if supported. |
| `take_posttest` | Open posttest intro. |
| `retake_posttest` | Show remedial recommendation, then allow posttest retry if policy allows. |
| `completed` | Show progress/certificate status. |
| `locked` | Show `locked_reason`. |

## 13. WebXR Session Endpoints

All WebXR session endpoints require `auth:sanctum` after handoff exchange.

### POST `/vr/webxr/sessions/start`

Request:

```json
{
  "scene_slug": "hygiene",
  "device_info": {
    "device_type": "laptop",
    "browser": "Chrome",
    "supports_webxr": true
  }
}
```

Behavior:

- Backend validates scene exists and is active.
- Backend checks unlock and readiness.
- Previous active session may be interrupted only after readiness allows the new launch.

Response:

```json
{
  "success": true,
  "message": "WebXR session started.",
  "data": {
    "session_id": 200,
    "session_status": "playing",
    "scene": {
      "slug": "hygiene",
      "title": "Hygiene"
    },
    "steps": [
      {
        "id": 1,
        "slug": "handwash_sequence",
        "title": "Urutan Cuci Tangan",
        "order": 1,
        "is_required": true,
        "max_score": 50
      }
    ],
    "started_at": "2026-06-11 10:00:00"
  }
}
```

### GET `/vr/webxr/sessions/current`

Response:

```json
{
  "success": true,
  "data": {
    "session_id": 200,
    "scene": {
      "slug": "hygiene",
      "title": "Hygiene"
    },
    "status": "playing",
    "progress": 25,
    "current_step": "handwash_sequence",
    "started_at": "2026-06-11 10:00:00"
  }
}
```

### POST `/vr/webxr/sessions/{id}/events`

Request:

```json
{
  "event_type": "vr_hotspot_opened",
  "event_category": "telemetry",
  "timestamp": "2026-06-11T10:01:00Z",
  "payload": {
    "hotspot_id": "sop_panel",
    "device": "laptop"
  }
}
```

### POST `/vr/webxr/sessions/{id}/step-complete`

Request:

```json
{
  "step_slug": "handwash_sequence",
  "score": 90,
  "time_seconds": 120,
  "mistakes_count": 1,
  "metadata": {
    "device": "cardboard",
    "input": "gaze_dwell"
  }
}
```

### POST `/vr/webxr/sessions/{id}/mistakes`

Request:

```json
{
  "mistake_type": "wrong_sequence",
  "step_slug": "handwash_sequence",
  "timestamp": "2026-06-11T10:02:00Z",
  "description": "User skipped drying step.",
  "severity": "warning",
  "penalty_points": 10
}
```

### POST `/vr/webxr/sessions/{id}/finish`

Request:

```json
{
  "total_score": 86,
  "duration_seconds": 480,
  "steps_completed": 2,
  "total_steps": 2,
  "total_mistakes": 1,
  "completion_summary": {
    "device": "meta_quest_3",
    "comfort_mode": "teleport"
  }
}
```

Response:

```json
{
  "success": true,
  "message": "Session completed.",
  "data": {
    "session_id": 200,
    "status": "completed",
    "total_score": 86,
    "rank": "B",
    "duration_seconds": 480,
    "total_mistakes": 1,
    "next_scene": {
      "slug": "gowning",
      "title": "Gowning",
      "is_locked": true
    }
  }
}
```

## 14. Progress Summary

### GET `/analytics/user/progress`

Auth: `auth:sanctum`

Purpose: summary progres user untuk dashboard Flutter.

Recommended response shape:

```json
{
  "success": true,
  "data": {
    "overall_percentage": 18,
    "modules_completed": 1,
    "modules_total": 11,
    "active_module": {
      "slug": "gowning",
      "title": "Gowning",
      "next_action": "take_pretest"
    },
    "production_path": [
      {
        "module_slug": "hygiene",
        "scene_slug": "hygiene",
        "pretest_passed": true,
        "vr_status": "completed",
        "posttest_passed": true,
        "is_completed": true
      }
    ]
  }
}
```

Current note: existing analytics endpoints may return richer gamification fields. The canonical readiness fields above should be used when deciding next action.

## 15. Certificate Eligibility

### GET `/vr/reports/production-path`

Auth: `auth:sanctum`

Purpose: report baseline and eligibility source for certificate.

Recommended response:

```json
{
  "success": true,
  "data": {
    "eligible": false,
    "required_scenes": 11,
    "completed_scenes": 1,
    "posttests_passed": 1,
    "missing": ["gowning", "airlock"],
    "certificate": null
  }
}
```

### POST `/vr/certificates/production-path/generate`

Auth: `auth:sanctum`

Purpose: generate certificate only if backend eligibility is true.

## 16. Report Baseline

Recommended admin/instructor report endpoints for next admin task:

```http
GET /api/v1/admin/reports/learning-summary
GET /api/v1/admin/reports/vr-sessions
GET /api/v1/admin/reports/assessment-scores
GET /api/v1/admin/reports/research-export
```

Baseline filters:

```json
{
  "date_from": "2026-06-01",
  "date_to": "2026-06-30",
  "module_slug": "hygiene",
  "scene_slug": "hygiene",
  "role": "student",
  "device": "meta_quest_3",
  "cohort": "A"
}
```

Research export row shape:

```json
{
  "anonymous_user_id": "u_001",
  "module_slug": "hygiene",
  "scene_slug": "hygiene",
  "device": "laptop",
  "pretest_score": 60,
  "posttest_score": 85,
  "score_delta": 25,
  "vr_duration_seconds": 480,
  "vr_completed": true,
  "mistake_count": 2,
  "hint_count": 1
}
```

## 17. Security Rules

- No raw access token in URL.
- WebXR uses short-lived handoff token then exchange.
- Protected routes use `auth:sanctum`.
- Login, register, assessment submit, WebXR telemetry, and AI/chat endpoints are rate limited.
- Admin/instructor endpoints must use role/permission middleware.
- Request payloads must be validated.
- Do not log passwords, raw tokens, handoff tokens, secrets, or sensitive chat content.
- Student report access is limited to own data.
- Instructor report access must be scoped to assigned class/cohort when that data model is finalized.
- Admin/super admin report access follows permission policy.

## 18. Implementation Status

| Area | Status |
| --- | --- |
| Canonical readiness shape | Implemented via backend service and `/modules/{slug}/readiness`, `/vr/modules/{slug}/launch-readiness`, `/vr/scenes/{slug}/readiness`. |
| Assessment terminology | Backend enum already uses `pretest` and `posttest`; legacy route aliases remain accepted. |
| Passing logic | Implemented with `passed` boolean and `passing_score`. |
| Production unlock | Implemented for backend readiness and scene unlock: `hygiene` starts unlocked; next production scene requires previous scene posttest passed. |
| WebXR baseline endpoints | Present and stabilized with readiness check on session start. |
| Seeder alignment | Canonical role records are added non-destructively; production path module/assessment seeders already exist. |
| Report endpoints | Existing production path report endpoint is present; detailed admin/research report endpoints should be completed in a later admin/report task. |

## 19. Known Pending Items

- Full admin report endpoints and research export need a dedicated implementation task.
- Existing Flutter models still read legacy `pre_test_*` fields; backend now returns both canonical and compatibility fields.
- Existing WebXR still reads `pre_test_completed` in a few places; backend now returns both canonical and compatibility fields.
- CORS is currently broad (`allowed_origins: *`) and should be tightened for production deployment.
- Sanctum expiration is configured globally; token lifetime policy should be reviewed before production.
