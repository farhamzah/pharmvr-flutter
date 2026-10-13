# Regresi dan reproduksi

Jalankan dari worktree `phvr-par-001c-student-web` menggunakan Flutter `E:/Project IT/flutter/bin/flutter.bat`. Bersihkan `PHVR_LIVE_TESTS`, `PHVR_LIVE_APPROVAL`, `DART_DEFINES`, `PHVR_STUDENT_QA_PRESENTATION` sebelum gate. Baca `test/flutter_test_config.dart`, `test/support/live_backend_guard.dart`, tiga live entrypoints, deterministic safety test, `dart_test.yaml`, dan `scripts/Test-Offline.ps1` terlebih dahulu.

| Command | Bukti relatif `evidence/` |
|---|---|
| `flutter --version` | `toolchain.txt` |
| `flutter pub get --offline` | `pub-offline.txt`, `dependency-resolution.json` |
| `flutter analyze --no-pub` pada source baseline | `analyze-before.txt` |
| `flutter test --no-pub --exclude-tags=live_backend test/web_student/student_par001c_test.dart --reporter expanded` | `par-final.log`: 14 lulus |
| `flutter test --no-pub --exclude-tags=live_backend test/web_student --reporter expanded` | `web-final.log`: 90 lulus |
| `scripts/Test-Offline.ps1` → `flutter test --no-pub --exclude-tags=live_backend --concurrency=2 --reporter expanded` | `offline-full.log`: 321 lulus, 3 skipped |
| `flutter analyze --no-pub` final | `analyze-final.log`, `analyzer-comparison.json`: 390 existing, 0 baru |
| `flutter build web --release --no-pub --no-web-resources-cdn --no-wasm-dry-run -t lib/main_web.dart --output build/par001c-production` | `build-web-js.log` |
| `flutter build web --release --no-pub --no-web-resources-cdn --no-wasm-dry-run -t test/web_student/premium_visual_fixture.dart --dart-define=PHVR_STUDENT_QA_PRESENTATION=true --output build/par001c-fixture` | `build-fixture-js.log` |
| `flutter build apk --debug --no-pub` | `build-android.log` |
| `node docs/web_student/par-001c/browser.mjs <phase>` | `after/*-evidence.json`; phases pages/menu/states/recovery/supplement/par |

JS release adalah target gate. Wasm dry run awal mengeluarkan unsupported `dart:html/js_util` dari dependency existing; build final melewati dry run yang tidak terkait. Tidak ada klaim Wasm support.

Regresi existing mencakup 13 readiness independen, null vs false, pretest selesai dengan skor rendah, posttest pass terpisah, zero vs missing, latest failed vs historical pass, authorized result discovery, 401/404/409/timeout, identity change, stale response setelah logout, canonical URL pre/post, valid Resume saat Start false, mismatch/expired context, tanpa session replacement, desktop tanpa Quest connection, dan exclusion fixture default.

Tes baru memeriksa prioritas peninjauan sesi meski historical pass, posisi primary action, unknown retry tanpa grant, empty/error/loading selesai, tujuh halaman tambahan pada lima lebar/200%, reduced motion announcement, serta teks panjang dan control >=48 px. Tes layout UI-004A tetap mencakup Dashboard/Journey/Module pada enam lebar dan dua skala.

Kegagalan awal dicatat: test harness mengubah jumlah Riverpod overrides pada container yang sama dan semantics handle dilepas terlalu lambat; diperbaiki dengan unmount dan inspeksi widget semantics. Tiga diagnostic baru diperbaiki sebelum analyzer final. Tidak ada false PASS untuk run awal.

Tidak menjalankan live E2E, login atau submission. Android build merupakan regresi kompilasi; tidak ada klaim native device smoke baru.

Chrome kemudian menemukan active-parent AX state yang tidak terekspos. Penanda semantik halaman aktif dan collapsed IconButton diperbaiki; test expectation lama diperbarui untuk label yang lebih informatif. Focus border tombol aktif diuji terpisah. Satu dari 14 tes baru adalah reproduksi discrepancy authority existing untuk B/F, bukan acceptance predicate yang bermasalah.
