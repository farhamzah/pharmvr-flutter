# Klasifikasi bukti

## Acceptance final

- `evidence/web-final.log`, `offline-full.log`, `analyze-final.log` dan `analyzer-comparison.json` adalah hasil gate final.
- `evidence/build-fixture-js.log`, `build-web-js.log`, `build-android.log` adalah build final. `artifact-hashes.json` merekam binary/JS yang dihasilkan.
- `evidence/after/{pages,menu,states,recovery,supplement,par}-evidence.json` adalah enam phase Chrome fixture final. Field `shots[].bundleSha256` harus cocok dengan hash fixture final; setiap screenshot memiliki pasangan AX JSON.
- `evidence/ordinary/production-evidence.json` adalah ordinary release tanpa autentikasi. Hash screenshot harus cocok dengan ordinary JS, bukan fixture JS.
- `evidence/browser-summary.json` menggabungkan hasil final dan memeriksa hash, checks, errors, serta file screenshot.
- `evidence/protected-source-proof.json`, `scoped-security.json`, `production-fixture-exclusion.json`, `final-source-manifest.json`, `changed-files.json` dan `private-origin.json` adalah bukti scope/build/backup.
- `evidence/presentation.patch` adalah patch source dan tes, termasuk tes baru. Reverse apply check berhasil pada source akhir sebelum commit.

## Baseline dan diagnosis

- `evidence/before/pages-evidence.json` dan gambar before merekam accepted UI-004A fixture; source/hash baseline dicatat terpisah. Baseline belum memakai capture-bundle fingerprint baru.
- `analyze-before.txt` adalah analyzer fresh sebelum implementasi; tiga finding pada `analyze-after.log` telah diperbaiki.
- Log first/second/inspect, `web-before-ax-expectation-update.log`, `offline-before-ax-expectation-update.log`, `before/supplement-evidence.json`, dan `inspection*` adalah diagnosis awal. Jangan menggunakannya sebagai final PASS.
- `build-fixture.log`, `build-fixture-final.log`, `build-web.log` merekam build/interupsi/dry run awal; target final adalah JS-only dan tercatat pada nama `*-js.log`.
- `sdk-generated-lock.diff` adalah catatan drift dependency dari toolchain, **bukan patch untuk diterapkan**. `generated-drift-restored.json` mencatat pemulihan file tracked tersebut. Source lockfile tetap accepted baseline; graph lokal yang benar-benar dipakai tercatat pada `dependency-resolution.json`.

Gambar tidak diedit. Viewer hanya menempatkan gambar asli berdampingan. Semua layar authenticated pada fixture menggunakan data sintetis dan banner eksplisit. Tidak ada live learner record atau acceptance Laravel baru.
