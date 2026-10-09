# PHVR-WEB-001A — Student Web authenticated presentation QA

**Status: WEB_OWNER_REVIEW**

- Agent: AGENT-C / STUDENT-WEB
- Repository: `farhamzah/pharmvr-flutter`
- Base: `393805d89098856c6c92f0c9c7075eb2bdadb449`
- Branch: `codex/phvr-web-001a`
- Entry point: `lib/main_web.dart`

## Result

Student Web can now be reviewed as a signed-in desktop workspace without a learner account. The synthetic preview shows the seven primary areas and the Airlock scene, assessment, loading, and error states. A visible banner marks every QA page. The ordinary web build keeps the existing authentication and API providers.

The preview is enabled only with `--dart-define=PHVR_STUDENT_QA_PRESENTATION=true`. The default value is false. QA builds override only the entry point's provider scope, use an `.invalid` identity, reject every Dio request before transport, and disable VR launch and assessment start actions. No real credential or official record is used.

## Visual review

The screenshots are actual Chrome renders of the Flutter Web build. [The manifest](WEB-001A_SCREENSHOT_MANIFEST.csv) records dimensions, sizes, and SHA-256 hashes. [QA evidence](WEB-001A_QA_EVIDENCE.md) lists each route and viewport.

| Baseline login | Current ordinary-build login |
| --- | --- |
| ![Baseline sign-in](screenshots/before-login-1440.png) | ![Current sign-in](screenshots/after-login-1440.png) |

The login comparison is like for like at 1440 × 900. The prior commit did not include an authenticated presentation fixture, so no baseline authenticated screenshots are claimed. The new signed-in [dashboard](screenshots/after-dashboard-1440.png), [journey](screenshots/after-journey-1440.png), [simulation launch](screenshots/after-simulation-launch-1440.png), and [390-pixel fallback](screenshots/after-dashboard-390.png) are owner review evidence.

## ARCH-002 mapping

The web-specific theme follows `PHVR-DESIGN-TOKENS-v1.json` from the ARCH-002 checkpoint in `E:\Flutter\pharmvrpro\.worktrees\phvr-arch-002-resume\docs\architecture\ux`:

| Role | Token value | Student Web use |
| --- | --- | --- |
| Canvas / surface | `#F6F8FA` / `#FFFFFF` | Workspace and cards |
| Ink / muted / border | `#172B3A` / `#465A69` / `#D7E0E7` | Text and separators |
| Primary / hover / subtle | `#006B73` / `#005B63` / `#E5F3F2` | Actions and selection |
| Link / success / warning | `#175CD3` / `#176544` / `#854A0E` | Status and QA banner |
| Type | 36/44, 28/36, 22/30, 18/26, 16/24 | Heading to body scale |
| Shape / target | 8 px controls, 12 px cards, 48 px minimum buttons | Interactive UI |
| Breakpoints | under 600; 600–1023; 1024 and up | Drawer, compact rail, sidebar |

The ARCH-002 source is a proposed checkpoint in another worktree. This adapter remains isolated under `lib/web_student/**` for later contract updates.

## Verification

| Check | Result |
| --- | --- |
| `flutter analyze --no-pub lib/main_web.dart lib/web_student test/web_student` | Passed, no issues |
| `flutter test --no-pub test/web_student` | Passed, 10 tests |
| QA build: `flutter build web --no-pub --no-wasm-dry-run -t lib/main_web.dart --dart-define=PHVR_STUDENT_QA_PRESENTATION=true --output build/qa_web` | Passed |
| Ordinary build: `flutter build web --no-pub --no-wasm-dry-run -t lib/main_web.dart --output build/web` | Passed |
| Chrome screenshots | 29 files: 27 QA captures plus 2 login comparison captures |
| Normal-build QA string scan | Identity, banner, QA token, and QA route strings absent from `build/web/main.dart.js` |
| QA request gate | Widget test confirms Dio rejection; browser request log showed assets only and no API host |

## Remaining integration gaps

- A real signed-in learner session, backend result states, and session expiry timing still need owner or environment testing. The widget tests cover gate behavior and logout routing with an injected auth notifier; the browser protected-link test used no credentials.
- Launch and assessment start are deliberately disabled in synthetic QA. Their live backend handoffs require authorized integration testing.
- The prior authenticated appearance could not be captured without an existing test identity. The before/after comparison therefore covers the ordinary login page only.
- The web host must serve the Flutter index for direct path URLs if path strategy is adopted later. Current `GoRouter` navigation uses hash URLs and direct `/#/...` links were tested.

No shared Dart provider, domain, authentication, scoring, VR, Android, or `pubspec.yaml` source file was changed. No merge or deploy was performed.
