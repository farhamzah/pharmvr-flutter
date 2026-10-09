# Student Web surface audit — PHVR-WEB-001

## Canonicalization

The canonical Student Web surface is Flutter Web in `pharmvr-flutter`. `README.md` names the learner app, `web/` has Flutter's web bootstrap, `lib/main.dart` uses the same GoRouter for mobile and web, and `lib/core/router/app_router.dart` starts the web build at `/` and exposes learner routes. Laravel's `backend/resources/views/admin` is the current admin surface; WebXR is the immersive simulation. There is no supported standalone Student Web repository. This task uses `lib/main_web.dart` as a Flutter Web entry point and does not create another frontend stack.

## Verified Git basis

- Agent: AGENT-C / STUDENT-WEB.
- Canonical repository: `E:/Flutter/pharmvrpro`; origin `https://github.com/farhamzah/pharmvr-flutter.git` (local remote has a username but no token in its URL).
- Isolated checkout: `E:/Flutter/pharmvrpro/.worktrees/phvr-web-001`, branch `codex/phvr-web-001`.
- Exact parent: `060313c6bf10cf6fe212dbcf06d90668da311565`, also confirmed as remote `codex/phvr-android-001` before work.
- `git rev-parse --show-toplevel`, `git remote -v`, and `git status --short --branch` were checked before editing. The new worktree began clean. The existing parent `main` checkout was dirty and was not modified.

## Integration boundary

The new web entry point reuses the shared auth provider, dashboard provider, production journey provider, education provider, assessment repository/readiness provider, production report provider, and secure WebXR handoff. Android `lib/main.dart`, shared routes, theme, providers, APIs, scoring, and VR runtime remain read only. The web route graph is local to `lib/web_student/` and defaults to hash URLs, which the built Flutter Web target supports on static hosting.

The education repository falls back to locally defined content when the API fails. Student Web detects `sourceType == local_fallback` and does not present that data as approved knowledge. The shared journey provider stops fetching after the first scene without a passed post-test and synthesizes locked placeholders for later scenes; Student Web treats that list as a display map, not a new authority. These shared behaviors need contract review before stronger claims about complete per-scene readiness.

## Read-only learning source

`PHVR-LD-001` at WebXR commit `8977e73fc519203e56cd8d8bf147fdfa419be5f4` was read from `docs/learning/PHVR-MASTER-LEARNING-STORYBOARD-v1.md` and its report. Its 13-scene order is a conceptual learner sequence; it is not a navigation or unlock grant. Its content is draft and validation required. No storyboard text is represented as approved teaching content in this UI.
