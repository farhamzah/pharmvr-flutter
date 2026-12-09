# PHVR-UI-003B — Native visual quality

Source checkpoint: `173e04ade7cbac0d1f92ba12cd9225b61183a281`.
Base: `0e1906f4ca18b287e77e843b4a0c4fec97b124ac`.
Status: **owner visual review pending**.

The independent PM review was supplied as an explicit clarification in this chat, not as a local file. Its five mandatory corrections are the scope below. DES-002A remains the visual foundation; the original UI-003A archive supplies unchanged before captures.

| PM correction | Native change | Evidence |
|---|---|---|
| Home too plain | Original headset/capsule vector artwork and restrained navy/teal depth; existing single backend activity retained | `01-home-390-id.png`, `09-home-tablet-768.png`, `10-home-tablet-900.png` |
| Remove ATLAS branding | PHARMVR / RUANG BELAJAR and pharmaceutical/VR learning headline; exact original logo retained | Home and Journey headers |
| Journey hierarchy/density | Shorter heading; 24px group separation; 18px row vertical padding; compact ordinal blocks; sentence-case status/icon hierarchy | `02-journey-390-id.png`, `08-journey-tablet-768.png`, `15-journey-later-scenes.png`, `15b-journey-final-scenes.png` |
| Result/action wording | Lihat hasil pretest opens Intro; Intro retains Lihat Hasil; completed renders Selesai | `04-scene-detail.png`, `05a-saved-result-entry.png`, `05-result.png` |
| Encoding defect | Separately recorded as CONTENT-ENCODING-01; source text unchanged | Result and materials still show original synthetic-title mojibake |

## Material deviations from DES-002A / accepted pilot

- The new illustration is original, code-authored, conceptual PharmVR artwork, not a render or photograph of any training scene. No unapproved external asset is introduced. It is noninteractive, excluded from accessibility semantics, contains no activity recommendation and has no animation.
- Home includes a 96 logical-pixel decorative area. The hero becomes taller, so explanatory modes and records move lower. The single next action remains visible on the ordinary 390x844 capture; at 200% fonts it is reachable by scrolling.
- New gradient/decorative color values are centralized in `LearnerTheme`. The DES-002A neutral canvas, navy/teal/cyan roles and Sora/Manrope typography remain the foundation.
- Journey removes the repeated second line explaining unavailable readiness from every unknown row. The explicit **Status belum diketahui** label and question icon remain. Locked has a different text/icon/color; no readiness or gating rule changed.
- The native bottom sheet includes the bottom safe inset. At 200% fonts, the sheet scrolls to expose both VR-readiness and pretest-result actions; Android Back dismisses the sheet.
- Existing assessment intro/result styling remains outside the Home/Journey visual pilot except the requested result-status localization and scene-entry label. The synthetic content encoding issue is intentionally visible and documented.

## Adaptive and accessibility observations

Actual emulator framebuffer captures cover 390x844, 768x1024 and 900x1200 at density 160. The task AVD is API 35, software SwiftShader, headless; screenshots are of the ordinary app, not a gallery. Pixel 7 emulation overlays were disabled in this disposable AVD to obtain comparable viewport/system insets. App SafeArea and the Android navigation area remain visible.

Five destinations remain available as bottom navigation, compact rail, or expanded rail. Actual 200% Android font-scale captures cover Home, Journey statuses, and the scene sheet/action area. Existing widget stress tests also cover Indonesian Home/Journey at 390 and 900 logical pixels. No runtime overflow or clipped control exception was recorded. Screenshot framing may show part of a scrollable item at the viewport edge; the continuation/action capture shows the reachable content.

Original logo files were not edited, cropped, recolored or replaced. The native header uses the accepted `BoxFit.contain` rendering. Exact hashes are in [original-logo-hashes.json](qa-evidence/phvr-ui-003b/original-logo-hashes.json).

Full TalkBack traversal and physical-device ergonomics remain outside this emulator review. Final visual quality is a PM/Owner decision.

## Screenshot index

All after captures are in `qa-evidence/phvr-ui-003b/`. The ZIP contains unmodified before/after originals, native-size labelled comparison montages, DES-002A reference originals and an image hash/dimension manifest. Montages add label/canvas space only; screenshot pixels are not cropped, retouched or regenerated.

| After file | Scope |
|---|---|
| `00-login.png` | Empty ordinary sign-in, original logo |
| `01-home-390-id.png` | Authenticated Indonesian Home |
| `02-journey-390-id.png` | Journey with In Progress / Locked / Unknown |
| `04-scene-detail.png` | Native modal and clarified pretest action |
| `05a-saved-result-entry.png` | Actual Intro and Lihat Hasil |
| `05-result.png` | Existing backend result; Selesai, 100%, 18 seconds |
| `06-return-journey.png` | Ordinary result return navigation |
| `06-empty-search.png` | No matching rooms |
| `07-offline-error.png` | Safe offline state with Retry |
| `08-journey-tablet-768.png` | 768x1024 Journey |
| `09-home-tablet-768.png` | 768x1024 Home |
| `10-home-tablet-900.png` | 900x1200 Home |
| `11-home-font200.png` / `11b-home-font200-action.png` | Large-font Home and reachable CTA |
| `12-journey-font200.png` / `12b-journey-font200-status.png` | Large-font Journey and distinct statuses |
| `12c-scene-sheet-font200.png` / `12d-scene-sheet-font200-actions.png` | Large-font native modal and actions |
| `15-journey-later-scenes.png` / `15b-journey-final-scenes.png` | Remaining canonical groups through scene 13 |
| `17-retry-recovered.png` | Successful ordinary Retry recovery |
