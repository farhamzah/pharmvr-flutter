# PHVR-CLIENT-QA-006A — Real Laravel saved-result browser acceptance

**WEB_POSITIVE_LARAVEL_BROWSER_OWNER_REVIEW** · AGENT-C / STUDENT WEB · 2026-10-11 (Asia/Jakarta).

Ordinary Student Web opened the real BE-006 saved Hygiene pretest result through **Lihat Hasil**. The UI rendered the backend's completed attempt, score **100/100**, passed **true**, and duration **2 seconds**. Refresh, browser history, result reopening, a new Chrome process with retained authentication, logout protection, and the foreign-account rejection checks passed. No mock API responses or presentation fixture mode were used for browser acceptance.

## Source and isolation

- Accepted Flutter: `f52bddb2b61bad8a8bd98c2d55f8ee0ea5c2db5d`.
- Disposable checkout: `E:/Flutter/pharmvrpro/.worktrees/phvr-client-qa-006a-web-live`.
- Documentation branch: `codex/phvr-client-qa-006a-web-live`.
- Backend source: `ff5435039665bbc5b3e5c768e0ea39ba962a2d2e`.
- Backend: `PHVR-QA-BE-006`, instance `9fafe6e1-a4f7-4f41-ac7d-8deee183c27c`, `http://127.0.0.1:8001/api/v1`.
- Independent SQLite: `E:/PharmVR-QA/PHVR-QA-BE-006/data/phvr_qa_be_006.sqlite`.
- Ordinary entrypoint `lib/main_web.dart`, origin `http://127.0.0.1:5273`.

The only temporary product-source change was the local **Web** return URL in `lib/core/config/network_constants.dart`, from port 8000 to 8001. It was restored byte-for-byte after testing. Android branches of this configuration, authentication, API models, routes, result validation, backend code and CORS were not edited. The accepted checkout stayed clean.

## Gates and evidence

| Gate | Outcome |
|---|---|
| `flutter test --no-pub test/web_student/student_saved_result_test.dart --reporter expanded` | [21 passed](evidence/client-qa-006a/test-result-targeted.txt) |
| `flutter test --no-pub test/web_student --reporter expanded` | [58 passed](evidence/client-qa-006a/test-web-all.txt) |
| `flutter test --no-pub --exclude-tags=live_backend --reporter expanded` | [231 passed](evidence/client-qa-006a/test-full-offline.txt) |
| `flutter analyze --no-pub` | [433 inherited diagnostics](evidence/client-qa-006a/analyzer-current.txt), 0 errors; [0 added / 0 removed](evidence/client-qa-006a/analyzer-comparison.json) against accepted evidence |
| `flutter build web --release --no-pub --no-wasm-dry-run -t lib/main_web.dart` | [PASS](evidence/client-qa-006a/build-web-qa.txt), ordinary JS release with the authorized temporary QA URL |
| Real Chrome acceptance | PASS: ordinary UI owner login, Intro, result, recovery, logout and foreign account |
| Responsive result | PASS: 1440, 1280, 1024, 768, 390 px; actual PNG captures |
| Backend preservation | BE-006 learning hashes unchanged; 0 tokens at completion; BE-001 fully preserved |
| Restoration | Original/restored source SHA-256 identical; product-source Git diff empty |

Dependencies were resolved with `flutter pub get --offline`; generated plugin/lock changes were restored. Analyzer exit 1 denotes existing diagnostics, not a clean whole-repository analyzer claim. No new Android build was performed for this QA-only task. Android/shared regressions passed in the full offline suite; the accepted source's previous debug-build result remains historical evidence, not a new build claim.

See [positive Laravel evidence](PHVR-WEB-POSITIVE-LARAVEL-EVIDENCE.md), [browser recovery](PHVR-WEB-BROWSER-RECOVERY-QA.md), [target isolation and hashes](PHVR-WEB-QA-TARGET-ISOLATION.md), and [security/data preservation](PHVR-CLIENT-QA-006A_SECURITY.md).

## Changed files

Delivery contains these five reports, the QA-only browser runner `docs/web_student/qa_live_006a.mjs`, and reviewed evidence under `docs/web_student/evidence/client-qa-006a/`. The runner is a documentation/reproduction artifact and is not imported by Flutter. No product source or disposable JS build is included in the documentation commit.

## Failures, limits and rollback

The in-app browser connector did not provide Chrome. Actual Chrome **154.0.8037.98**, in `--headless=new` mode with a fresh task profile, supplied all acceptance screenshots and network evidence. They are unmodified browser PNGs. Desktop-window interaction and physical mobile devices are outside this run.

An initial runner waited indefinitely for a JavaScript history-navigation acknowledgment. The browser had navigated; the runner was corrected to use bounded protocol waits and browser history entries, and the affected recovery checks were repeated successfully. One earlier result-body metadata read was canceled by an immediate refresh; it is retained in the evidence as `metadataReadErrors: 1`. Successful fresh reads and screenshots from the repeated cases establish acceptance. The retained network inventory covers the recorded acceptance passes and probes, not an exhaustive trace of the interrupted runner interval. Initial loading screenshots are retained as intermediate states and are not claimed as final result evidence.

BE-006 is deliberately minimal: only Hygiene has readiness data; the other 12 canonical readiness reads return 404 and appear as unknown. The result is synthetic software verification, not human learning or mastery. Live WebXR handoff, production deployment, and broader course/content acceptance were not tested.

The temporary URL has already been rolled back and the local preview/Chrome profile cleaned up. The disposable build remains ignored under this QA checkout, identified by hash, and must not be deployed. Backend environments remain running. To roll back documentation, select accepted commit `f52bddb2…` in another checkout or review a revert of the documentation commit. No learner-data rollback is required.

Private branch backup and exact local/remote commit equality are recorded in the final delivery receipt. No main/master merge, deployment, force push, or database reset occurred.
