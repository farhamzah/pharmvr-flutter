# Temporary Web QA target isolation

PHVR-CLIENT-QA-006A · PM-authorized disposable override, restored after acceptance.

Actual accepted source had no API-base dart-define. `WEBXR_BASE_URL` controls only WebXR. The local `kIsWeb` branch returned port 8000. Only the following line was temporarily changed in the new checkout:

```diff
--- lib/core/config/network_constants.dart
+++ lib/core/config/network_constants.dart
@@ local Web return URL @@
-      return 'http://127.0.0.1:8000/api/v1';
+      return 'http://127.0.0.1:8001/api/v1';
```

This fenced diff documents the experiment; it is not a permanent product patch. The change was never staged. Authentication, result parsing/validation, route URLs, backend/CORS, Android URL branches and accepted worktrees were preserved. No proxy or API response substitution was used.

## Hashes and restoration

| Artifact | SHA-256 |
|---|---|
| Original configuration file | `2CF1615E2284C0CC0DE741428C28262C919F263151C2213E85A556ED9BAB967B` |
| Temporary configuration file | `CC9470A599ED4A39973D788373BA2C45B193EFA3EB1C266C73B111C49CCCED09` |
| Disposable ordinary Web `main.dart.js` | `6B472F8D4D249CCE4ACEC869085C907C8D202E1EC039531193F54A6C1E053838` |
| Restored configuration file | `2CF1615E2284C0CC0DE741428C28262C919F263151C2213E85A556ED9BAB967B` |

[Machine-readable proof](evidence/client-qa-006a/qa-source.json) records equality. `git diff --exit-code -- lib test pubspec.yaml pubspec.lock web android` passed after restoration. Generated dependency/plugin files were also returned to accepted contents. Only task documentation/evidence remains eligible for commit.

## Target verification before authentication

BE-006 Status-QA reported running/healthy, the exact independent SQLite path, and loopback `127.0.0.1:8001`. Identity matched instance `9fafe6e1-a4f7-4f41-ac7d-8deee183c27c` and backend source `ff543503…`. Read-only metadata established the existing completed result before browser launch. No fixture-preparation or result-creation script was rerun.

Chrome started with a fresh task profile. A browser unauthenticated Intro GET to 8001 returned 401 with readable CORS semantics before login. The runner checks the **actual** outgoing login URL before allowing the request to leave Chrome. Any API request to another origin, or any learning POST, is blocked and fails the guard. All observed login, logout, Intro and result requests used port 8001. Wrong-target and forbidden-write counters stayed zero.

The origin stayed exactly `http://127.0.0.1:5273`; regular OPTIONS responses were 204. No browser certificate/security flags or global TLS exceptions were used. The pre-existing manual preview tab was parked before swapping AGENT-C's port-5273 server; its BE-001 token was preserved.

The QA preview server and isolated Chrome profile were cleaned up after logout. BE-006 and BE-001 were not restarted or stopped. The ignored disposable build remains local for hash provenance only, is not a delivery/deployment artifact, and must not be served as the normal product build. A normal rebuild from the restored source again uses the accepted API configuration.
