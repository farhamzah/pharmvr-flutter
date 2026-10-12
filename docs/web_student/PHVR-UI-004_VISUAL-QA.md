# PHVR-UI-004 — Visual and runtime QA

Open `evidence/ui-004/index.html` or the portable ZIP's `index.html` for original screenshots and paired comparisons. PNGs are unmodified Chrome captures, not generated mockups. Chrome ran headless with an isolated local profile at explicit viewport dimensions.

## Real ordinary Web evidence

Origin `http://127.0.0.1:5273`, ordinary entrypoint `lib/main_web.dart`, actual Laravel BE-001 port 8000 and its disposable synthetic Web account. Before and after coverage: Dashboard, Journey, Module, Assessment Intro, saved-result null state at **1440 / 1280 / 1024 / 768 / 390** pixels.

The new shell retains seven destinations; `/journey` and `/module/*` highlight Belajar, assessment routes highlight Asesmen. Dashboard uses the original conceptual brand illustration; it is not claimed as a real Hygiene photograph. The sidebar's initial selected-background defect was found in screenshots, fixed, and recaptured.

Real runtime checks include module→pretest Intro, Assessments list→Intro, refresh, Back/Forward, protected saved URL, explicit logout and protected route after logout. Intro shows the actual one-question response; no attempt is started. Null discovery shows an explicit empty state. Request inventories are separate from synthetic evidence.

The real backend supplies some English synthetic titles/descriptions and a malformed encoded separator in its module title. These are preserved and reported as backend-owned QA text, not rewritten into invented content. Student Web-owned scoped labels are Indonesian. Destinations outside the implementation scope retain their existing page-body copy.

## Deterministic evidence

`fixture-browser/` uses the test-only entrypoint and a visible SYNTHETIC QA banner. Saved-result score 100, attempt 3 and duration 18 seconds are deterministic contract values, not a live Laravel result. The shared accepted parser/provider validates this transport fixture. Loading/error and 200% text use the same presentation components; they are explicitly not API-acceptance results.

BE-006 was not used: its status helper returned unhealthy at the start. It was not restarted or modified. This package does not replace QA-006A's historical positive Laravel evidence.

## Accessibility and remaining limits

- Widget coverage: all five widths with 100% and 200% text; long Indonesian hero/action; responsive drawer; 48px controls; focused borders; reduced-motion transition handling.
- Actual mobile drawer pointer interaction and desktop keyboard capture are retained separately.
- In Chrome AX inspection, the shell's mobile menu tooltip was not exposed although its visual control was present. The runner used screenshot-grounded coordinates to check the drawer. This is an unresolved screen-reader/AX acceptance gap, not a full accessibility PASS.
- Browser 200% text images are labelled deterministic fixtures. No claim that browser page magnification alone is a text-size test.
- Android debug compilation passed; no new Android device screenshots/smoke are claimed. Accepted UI-003B is a visual reference, not reimplemented Android work.

Final overall status remains PARTIAL because of QA preservation and the accessibility limitation. PM/Owner visual approval is pending.
