# Native evidence index

**All learner data are synthetic offline fixtures. No authenticated backend acceptance.**

“Before” and “after” identify source revisions, not capture chronology; some baseline frames were recaptured later to align stabilized Android insets. Original PNG bytes are unchanged; dimensions, SHA-256 and exact fixture APK hashes are in [screenshot-manifest.json](screenshot-manifest.json). Source/build details are in [provenance.json](provenance.json) and [emulator.json](emulator.json).

## Direct before / after

| Screen / case | Before | Final candidate |
|---|---|---|
| 01-home-390 | [PNG](before/01-home-390.png) | [PNG](after/01-home-390.png) |
| 02-journey-390 | [PNG](before/02-journey-390.png) | [PNG](after/02-journey-390.png) |
| 03-vr-390 | [PNG](before/03-vr-390.png) | [PNG](after/03-vr-390.png) |
| 04-progress-390 | [PNG](before/04-progress-390.png) | [PNG](after/04-progress-390.png) |
| 05-profile-390 | [PNG](before/05-profile-390.png) | [PNG](after/05-profile-390.png) |
| 06-intro-390 | [PNG](before/06-intro-390.png) | [PNG](after/06-intro-390.png) |
| 07-saved-result-390 | [PNG](before/07-saved-result-390.png) | [PNG](after/07-saved-result-390.png) |
| 08-intro-font200 | [PNG](before/08-intro-font200.png) | [PNG](after/08-intro-font200.png) |
| 09-vr-empty-390 | [PNG](before/09-vr-empty-390.png) | [PNG](after/09-vr-empty-390.png) |
| 10-home-700 | [PNG](before/10-home-700.png) | [PNG](after/10-home-700.png) |
| 11-vr-700 | [PNG](before/11-vr-700.png) | [PNG](after/11-vr-700.png) |
| 12-home-tablet768 | [PNG](before/12-home-tablet768.png) | [PNG](after/12-home-tablet768.png) |
| 13-journey-tablet768 | [PNG](before/13-journey-tablet768.png) | [PNG](after/13-journey-tablet768.png) |
| 14-home-long-font200 | [PNG](before/14-home-long-font200.png) | [PNG](after/14-home-long-font200.png) |
| 15-home-action-font200 | [PNG](before/15-home-action-font200.png) | [PNG](after/15-home-action-font200.png) |
| 16-journey-font200 | [PNG](before/16-journey-font200.png) | [PNG](after/16-journey-font200.png) |
| 17-home-loading | [PNG](before/17-home-loading.png) | [PNG](after/17-home-loading.png) |
| 18-home-error | [PNG](before/18-home-error.png) | [PNG](after/18-home-error.png) |
| 18b-home-retry | [PNG](before/18b-home-retry.png) | [PNG](after/18b-home-retry.png) |
| 19-home-empty | [PNG](before/19-home-empty.png) | [PNG](after/19-home-empty.png) |
| 20-journey-no-match | [PNG](before/20-journey-no-match.png) | [PNG](after/20-journey-no-match.png) |
| 21-search-cleared-focus | Additional interaction evidence | [PNG](after/21-search-cleared-focus.png) |
| 22-scene-detail | Additional interaction evidence | [PNG](after/22-scene-detail.png) |
| 23-intro-from-journey | Additional interaction evidence | [PNG](after/23-intro-from-journey.png) |
| 24-result-from-journey | Additional interaction evidence | [PNG](after/24-result-from-journey.png) |
| 25-return-journey | Additional interaction evidence | [PNG](after/25-return-journey.png) |

## Labelled derived comparisons

These canvases paste the original screenshots at native resolution and add labels outside them. They are comparison artifacts, not new captures.

- [01-home-390](comparisons/01-home-390.png)
- [08-intro-font200](comparisons/08-intro-font200.png)
- [09-vr-empty-390](comparisons/09-vr-empty-390.png)
- [11-vr-700](comparisons/11-vr-700.png)
- [20-journey-no-match](comparisons/20-journey-no-match.png)

## Interpretation and deviations

- Home: the existing contextual action precedes decorative art. Original navy/teal tokens, typography and artwork provenance remain. At 200% with a deliberately long title, scrolling is necessary; the CTA remains readable and reachable (15).
- Journey: group composition and independent statuses are retained. Clear-search adds a labelled 48 dp target, keyboard focus and an immediate return to results (20–21). Numbers remain sequence, not permissions.
- 700 dp boundary: all five tabs keep the same rail; the baseline VR screen switched to bottom navigation. 768 dp Home/Journey also remain usable.
- Intro: metadata stacks on narrow/large text screens; the disabled missing-recommendation action is named. Saved result discovery and score/duration are unchanged.
- Error and Retry (18/18b): the fixture deliberately stays in error after Retry; this demonstrates stable feedback. Offline tests separately cover recovery after a successful synthetic reload.
- Loading (17) is actual native skeleton rendering; empty (19) is an explicit empty fixture. No data was inferred from absent readiness.
- Native modal (22), Journey → Intro (23), saved result (24), and return to Journey (25) use ordinary product taps/routes, with memory-only result reads.
- QA OFFLINE is a test-only overlay, not production branding. The initial boot warning (below) is a real limitation, not a screen PASS. Capture insets/time/system chrome are Android-owned. Some raw frames have a thin edge outline; originals are deliberately not retouched.
- VIS-001 is the interaction/visual reference, not evidence of API/device/SOP readiness. No 13-scene live completion or mastery is claimed. Physical Android/Quest and authenticated QA remain NOT TESTED/HOLD.

## Boot limitation

[Actual initial System UI warning](before/00-system-ui-anr.png). The task recovered the disposable emulator with normal 2048 MB RAM; it did not change OS security settings or another device.
