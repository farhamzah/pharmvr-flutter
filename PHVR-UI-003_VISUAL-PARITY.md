# Native visual parity and material deviations

Task: PHVR-UI-003 | AGENT-B / ANDROID + SHARED FLUTTER | 2026-10-11

Repository: `farhamzah/pharmvr-flutter` (authenticated origin verified PRIVATE).

Isolated branch: `codex/phvr-ui-003-android-pilot`.

Worktree: `E:/Flutter/pharmvrpro/.worktrees/phvr-ui-003-android-pilot`.

Base: `f52bddb2b61bad8a8bd98c2d55f8ee0ea5c2db5d`.

Previous Android acceptance / merge-base: `b6e60a82c9d9044ae0dd13e04840a26764a72721`.

Source checkpoint: `e03a211ed81ce1f7adb89176c8ee0733459e9098`.

Reference: `PHVR-DES-002A_OWNER-REVIEW.zip`. This comparison uses the supplied rendered design captures and actual ordinary-app emulator captures, not a widget gallery or copied HTML fixture.

| Element | Native implementation / evidence | Material difference or reason |
|---|---|---|
| Brand | Exact original `Pharmvrlogo2.png`, contained without recoloring/cropping | Uses the logo with its original wordmark; original intrinsic whitespace remains |
| Palette | Neutral F4F6F3, navy 082B36 hero, teal actions, cyan accent, four quiet group tints | Android dark mode retains the pre-existing provisional theme; no new dark design is claimed |
| Typography | Exact Sora / Manrope font files | Flutter/native rasterization and Android system bars differ from browser capture; headings 24 dp, contextual titles 18 dp |
| Home hero | Navy card, cyan top rule/button, dynamic ordinal and server-derived action | Prototype fixture Hygiene is replaced by the current provider value; authenticated QA legitimately returns Hygiene. No hardcoded assignment |
| Account status | Actual authenticated welcome and training record | The prototype's disconnected-account chip is omitted for a signed-in user |
| Learning modes | Four explanatory controls, 2 columns on phone, 4 on wide content | These switch explanatory copy only. They are not completion steps or activity gates |
| Learning records | Separate pretest / VR / posttest plus real backend module summary | Backend-supplied 0 of 3 is displayed for this QA account; no invented 13-module completion denominator or mastery |
| Journey | Canonical13 grouped 01–04,05–06,07–10,11–13; native search and sheet | Real In Progress / Locked / Unknown replace uniform prototype fixture statuses; unknown rows add a brief explanation and are taller |
| Sheet | Native modal, current outcome facts, server-authorized action, saved pretest entry | No unvalidated scientific objective or invented mode recommendation from prototype fixtures. Extra factual/return content takes more vertical space |
| Navigation | Five destinations; bottom bar / compact rail / expanded rail | Android navigation icons and standard selection indicator differ from HTML. Pilot nav styling is limited to Home/Journey; other screens retain their accepted presentation |
| Spacing | 16 dp phone content padding, existing responsive page padding, card/row rounding | Slightly denser than some prototype margins, preserving native usable width and long text. Header 72 dp plus Android status bar |
| Tablet | 768×1024 and 900×1200 ordinary emulator viewports | Native tablet uses the actual five-destination rail and system safe areas. No browser framing is reproduced |
| Large font | Actual Android font scale 2.0; scrollable content and full-width stacked records | Large type reflows headings/labels and hides the decorative hero ordinal. More scrolling is intentional |
| Empty/loading/error | Native skeleton, empty search, offline retry | Live async states replace prototype demonstration states; raw server errors are never shown |
| Content | Canonical room names retain their official English names; controls/explanations follow Indonesian selection | Existing synthetic module titles/assessment labels remain supplied by backend and may contain encoding defects |

## Side-by-side review sources

- Phone Home: [DES-002A](qa-evidence/phvr-ui-003/design-home-390.jpg) / [native](qa-evidence/phvr-ui-003/01-home-390-id.png)
- Phone Journey: [DES-002A](qa-evidence/phvr-ui-003/design-journey-390.jpg) / [native](qa-evidence/phvr-ui-003/02-journey-390-id.png)
- Tablet Home: [DES-002A 768](qa-evidence/phvr-ui-003/design-home-768.jpg) / [native 768](qa-evidence/phvr-ui-003/09-home-tablet-768.png)
- Tablet Journey: [DES-002A 768](qa-evidence/phvr-ui-003/design-journey-768.jpg) / [native 768](qa-evidence/phvr-ui-003/08-journey-tablet-768.png)

## Accessibility checks

All measured pilot text/color combinations exceed 4.5:1; see `contrast.json` (lowest tested pair 5.94:1). Contrast checks are calculated from theme tokens, not a claim of full app accessibility certification. Real 200% Android text scale and widget stress tests show wrapping without RenderFlex overflow. CTA and saved-result sheet controls are tested at minimum 48 dp. Original logo has a PharmVR semantics label; selected explanatory mode exposes a live text explanation. Reduced-motion users receive no custom entrance/continuous animation. TalkBack traversal and physical-device ergonomics still require owner/device review.

These deviations are explicit implementation decisions within the limited pilot. Final aesthetic acceptance belongs to the owner.
