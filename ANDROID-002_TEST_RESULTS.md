# PHVR-ANDROID-002 test results

## Local Flutter suite

`flutter test --no-pub test --exclude-tags live_backend --reporter expanded`: **80 passed, 0 failed**. This includes the existing learner flows, two new server-readiness authority tests, and two new 320×640 / 200% text Login layout tests in light and dark modes. No `live_backend` test was run and no real account was used.

## Analyzer baseline comparison

`flutter analyze --no-pub --machine` on accepted baseline `96b7fbec16f59390b342d077800507271a5347d2`: **435 diagnostics, 0 errors**.

Same command on the task branch after changes: **433 diagnostics, 0 errors**. A normalized diagnostic comparison shows **0 added** and **2 removed**: an unnecessary import and an unused local variable in Profile. Pre-existing warnings and info diagnostics remain; they were outside this UI task and were not mass-edited.

## Emulator and visual QA

The offline synthetic QA gallery built and ran on Android emulator `emulator-5554`. Actual rendered before/after captures cover the priority screens and errors at **1080×2400 / 420 dpi** and **1600×2560 / 320 dpi**; see [the visual QA matrix](ANDROID-002_VISUAL_QA.md). The emulator display setting was restored after capture. Appearance was additionally checked in light and provisional dark modes. A first app build exposed an incorrect `ListTile` argument; it was fixed before the final build, and the final build and tests passed.

## Scope limits

These checks establish local widget behavior and emulator rendering under synthetic data. They do not establish physical Android, authenticated live backend, actual headset launch, or production integration PASS.
