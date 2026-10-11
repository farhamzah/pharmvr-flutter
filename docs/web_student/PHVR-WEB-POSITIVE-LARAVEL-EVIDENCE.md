# Positive Laravel browser evidence

PHVR-CLIENT-QA-006A · Ordinary Student Web · Real BE-006 transport.

The owner signed in through the ordinary UI using the BE-006 `web` DPAPI selector. The successful learner-facing path was **Dashboard → View assessments → Hygiene / Pre-test details → Lihat Hasil**. The result's **Kembali ke Journey** control returned to the Hygiene module; its completed-pretest **Pre-test details** control also reopened the Intro and result. No deep-link workaround was needed for the positive navigation entry.

## Actual authenticated values

GET `/api/v1/assessments/hygiene/pretest` returned 200, one available question, `can_start: false`, `is_eligible: true`, and a final `latest_completed_result`. The existing adapter retained the learner URL `#/assessments/hygiene/pre` and canonical backend type `pretest`.

The ID below was **observed from that response**, then used by the accepted shared result provider. No ID was hardcoded in Flutter or used to create another attempt.

| Field | Real response / rendered value |
|---|---|
| Discovered attempt | 1, completed, ordinal 1 |
| Authorized result GET | `/api/v1/assessment-attempts/1/result` → 200 |
| Assessment / module / type | 1 / `hygiene` / `pretest` |
| Final status | `completed` → Selesai |
| Backend score | 100 → 100 / 100 |
| Backend pass result | `true` → Lulus |
| Duration | 2 seconds → 2 detik |
| Integrity | `captured_complete`, `immutable_attempt_snapshot`, snapshot version 1 |

The Intro had no answer-key fields detected. Result metadata was recorded through a whitelist; no answers or snapshot bodies were saved. UI copy scopes this result to its assessment attempt and directs subsequent availability to Journey. The module still showed **VR Session Not Started** and post-test not passed.

## Unmodified Chrome screenshots

| Evidence | Screenshot |
|---|---|
| 01 — empty login | [Login](evidence/client-qa-006a/browser/01-login-1440.png) |
| 02 — completed pretest navigation | [Assessments list](evidence/client-qa-006a/browser/02c-assessments-ready-1440.png), [Hygiene module](evidence/client-qa-006a/browser/02d-completed-pretest-module-1440.png) |
| 03 — real Intro | [Intro with count 1](evidence/client-qa-006a/browser/03-assessment-intro-ready-1440.png) |
| 04 — Lihat Hasil | [Control after return](evidence/client-qa-006a/browser/04-lihat-hasil-after-return-1440.png) |
| 05 — real result | [Result](evidence/client-qa-006a/browser/05-real-laravel-result-1440.png) |
| 06 — score/duration | [100 / 100 and 2 detik](evidence/client-qa-006a/browser/06-score-duration-1440.png) |
| 07 — refresh | [Result after refresh](evidence/client-qa-006a/browser/07-result-after-refresh-1440.png) |
| 08 — new browser process | [Cold-restored result](evidence/client-qa-006a/browser/08-result-after-browser-restart-1440.png) |
| 09 — explicit logout | [Owner logout](evidence/client-qa-006a/browser/09-owner-logout-1440.png) |
| 10 — protected route after logout | [Login gate](evidence/client-qa-006a/browser/10-protected-result-after-logout-1440.png) |
| 11 — foreign account | [Intro with no saved result](evidence/client-qa-006a/browser/11b-foreign-intro-ready-1440.png), [empty saved route](evidence/client-qa-006a/browser/11a-foreign-empty-saved-result-1440.png) |

Responsive results: [1440](evidence/client-qa-006a/browser/06-score-duration-1440.png), [1280](evidence/client-qa-006a/browser/06-result-responsive-1280.png), [1024](evidence/client-qa-006a/browser/06-result-responsive-1024.png), [768](evidence/client-qa-006a/browser/06-result-responsive-768.png), [390](evidence/client-qa-006a/browser/06-result-responsive-390.png). Score, status, duration and return controls remain readable. Mobile uses the existing collapsed shell and wrapping content. These are viewport reviews, not physical-device certification.

The [request inventory](evidence/client-qa-006a/backend-request-inventory.json) contains only method, path, port and status. [Grouped counts](evidence/client-qa-006a/backend-request-summary.json) are provided for review. The 113 retained records all target port 8001; the only POSTs are two logins and two logouts. 404s comprise missing scene data and the explicit foreign-owner rejection. Successful CORS preflights returned 204. Response metadata is separate in the phase JSON files; credentials and headers are excluded.

Automated Flutter tests still contain deterministic fixtures. Those test logs are regression evidence only. Every browser screenshot linked here used the real BE-006 Laravel server, with no response substitution.
