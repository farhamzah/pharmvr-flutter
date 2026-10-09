# PHVR-WEB-002 — Accessibility and responsive QA

| Check | Result |
| --- | --- |
| Seven destinations, desktop sidebar | Retained; Journey/Module select Learn; Simulation/Assessment select their parent |
| 768 px tablet rail and labeled drawer | [Rendered layout](screenshots/web-002/tablet-dashboard-768.png); drawer widget test passed |
| 390 px mobile drawer | [Rendered drawer](screenshots/web-002/mobile-drawer-390.png); widget test passed |
| 200% text at 390 px | Shell and Journey widget tests passed without layout exceptions |
| Keyboard focus | Filled, outlined, and text buttons resolve to a 3 px ARCH blue focus border; widget test passed |
| Control size | Button themes resolve to at least 48 px high; widget test passed |
| Reduced motion | Page transition builder returns the page without animation when `MediaQuery.disableAnimations` is true; widget test passed |
| Contrast and type | ARCH-002 light tokens retained: ink `#172B3A`, muted `#465A69`, primary `#006B73`, border `#D7E0E7`, 16/24 body |

This was a focused presentation QA pass, not a complete assistive-technology certification. Screen-reader traversal, physical keyboard navigation in a deployed browser, and live backend error copy remain for owner acceptance testing.
