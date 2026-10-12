# UI-004A accessibility and visual QA

## Actual browser evidence

Actual Chrome on Windows, isolated QA profile, local fixture release served at `http://127.0.0.1:5275`. These are unmodified Chrome PNG captures. They are not mockup images and are not new authenticated Laravel acceptance.

Dashboard, Journey, module, Intro and saved result were rendered at **1440, 1280, 1024, 768 and 390 px**, 1000 px viewport height. Additional evidence covers 320 px, 200% Flutter text scaling, drawer/focus, null/error/retry/loading, browser history/refresh, readiness Unknown/Locked/Available and Start/Resume/wrong/expired/desktop scenarios. No session launch, assessment submission or learner mutation occurred.

`browser/*-evidence.json` records conditions and actual checks. `browser/*.ax.json` records Chrome accessibility trees beside screenshots. Only static response path, port and status are recorded; no request headers, tokens, credentials or answer keys.

## Mobile AX correction

Root cause: modal semantics from the nested Navigator could suppress shell controls painted before it. A scoped semantic container around route content separates that boundary while retaining modal drawer semantics. Menu expanded state and IconButton role/action are merged into a single accessible node.

| Check | Evidence/result |
|---|---|
| Opener name and role | Chrome: button `Buka navigasi`, expanded=false |
| Drawer state | Chrome: button `Tutup navigasi`, expanded=true |
| Seven named destinations | Beranda, Belajar, Simulasi, Asesmen, Progres, Pengetahuan, Profil in AX tree |
| Enter and Space | Actual Chrome keyboard opens drawer |
| Escape | Closes drawer and restores focused opener in Chrome |
| Destination activation | Asesmen changes hash route and closes drawer |
| Control size | Widget test verifies at least 48 px |
| Nested-route semantics | Offline regression covers actual ShellRoute/Navigator structure |
| 200% text / 320 px | Layout regression and browser screenshots, including scrollable drawer |
| Reduced motion | Existing Student Web transition regression retained |

Native screen-reader interaction was not performed. **Full assistive-technology PASS is not claimed.** Chrome AX exposes the needed nodes, state and focus; actual NVDA/JAWS or mobile AT remains a subsequent manual acceptance step.

## Visual observations

Original PharmVR logo, accepted Atlas colors and bundled fonts are retained. Premium Dashboard uses one primary learning workspace action and separate factual pretest/VR/posttest records. Journey preserves the canonical 13-scene order and groups it for orientation. The module and assessment panels use desktop columns that stack at narrow widths or enlarged text.

The 320 px/200% review prompted a final drawer spacing correction so `Pengetahuan` fits more naturally, and narrower heading typography. Text scaling is still 200%; it is not clamped. Long content and large result values can wrap and require vertical scrolling. Screenshots expose those conditions.

The mobile Intro shows the fixture's 1 question, 5-minute estimate, prior status and `Lihat Hasil`; the saved result shows fixture score 100 and duration 18 seconds. **These are synthetic transport values**, not the historical BE-006 result of 2 seconds.

## Comparisons

The gallery includes UI-004 before/after historical screenshots, comparable UI-004 deterministic result screenshots, and current UI-004A captures. Historical Laravel Dashboard/Journey states differ from current fixtures, so their comparison demonstrates composition only. Data/eligibility equivalence is established by offline regressions, not those images.

No new API authentication, cold authenticated browser restoration, WebXR runtime handoff or Android device smoke is claimed by this task.
