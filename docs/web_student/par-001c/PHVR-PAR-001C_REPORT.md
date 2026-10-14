# PHVR-PAR-001C — Student Web Premium 2.0

AGENT-C / STUDENT WEB · 14 Oktober 2026 · review PM, bukan acceptance produksi.

## Source dan ownership

- Repository: `farhamzah/pharmvr-flutter`.
- Basis tepat: `39b19aa1cd4e5f3e2aaaeb8e4edda6f7fac6bcbb`.
- Ancestry linear: `c93ba4f` → QA-008 `dcfb6e9` → UI-004A `06db2b0` → `39b19aa` → task ini. Tidak ada cherry-pick atau pemulihan delta dari branch lain.
- Worktree independen: `E:/Flutter/pharmvrpro/.worktrees/phvr-par-001c-student-web`.
- Branch: `codex/phvr-par-001c-student-web`.
- Perubahan hanya presentasi `lib/web_student`, tes `test/web_student`, dan dokumentasi/evidence task ini. Entry point, shared model/provider/auth/API, Android presentation, Laravel, WebXR, logo asli dan QA guard tidak diubah.
- SHA final dan bukti LOCAL=REMOTE dicatat di `DELIVERY.json` pada paket review, setelah backup private berhasil.

## Perbaikan nyata

1. **Beranda:** panel aktivitas utama ringkas menggantikan hero besar. Konteks belajar berada di samping pada desktop dan di bawah pada mobile. Menggunakan Atlas yang sudah diterima; tidak menambah palette atau narasi GMP/klinis.
2. **Prioritas aktivitas:** `continue_vr` tetap terlihat meski posttest historis lulus. Tombol hanya menuju pemeriksaan sesi. Izin Start/Resume, identitas sesi, scene/global session context, dan secure handoff tetap ditentukan kode yang tidak berubah.
3. **Journey/Module:** 13 ruang dan kelompok existing dipertahankan. Unknown mempunyai retry read-only; tidak berubah menjadi Locked. Peninjauan sesi aktif tidak disyaratkan mendapat izin sesi baru.
4. **Intro/Result:** pada compact layout, Lihat Hasil dan langkah tersedia berada sebelum metadata panjang. Skor tersimpan lebih mudah direflow pada mobile, tanpa mengubah nilai, parser, discovery atau otorisasi.
5. **Konsistensi:** Simulasi, Progres, Pengetahuan, Profil, serta kontrol asesmen memakai label Indonesia. Teks materi/checklist yang berasal dari data tidak ditulis ulang menjadi fakta baru. Label pengerjaan lulus tidak mengasumsikan tipe posttest.
6. **Aksesibilitas:** baris scene/materi/profil/riwayat berubah menjadi susunan vertikal pada layar kecil atau text 200%. Judul header tidak dipotong. Focus tombol pada navy memakai cyan/putih; pada tombol aktif cyan memakai border navy. Tujuan aktif mempunyai nama semantik halaman aktif, termasuk sidebar ringkas. Loading diumumkan melalui live region dan menjadi ikon statis saat reduced motion aktif.
7. **State:** list kosong, error, unknown, retry, loading dan result null tetap eksplisit. Tidak ada skor contoh pada ordinary production build.

Tujuh tujuan, route, parent navigation, pre/post URL adapter, result recovery, auth-generation/logout dan seluruh kontrak scoring/evidence dipertahankan. Detail prioritas terdapat pada [gap dan scope](GAP-AND-SCOPE.md).

## Quality gates

Flutter **3.41.4**, Dart **3.11.1**, Windows. Semua tes memakai `--exclude-tags=live_backend`; flag live diwariskan dibersihkan. Tidak menjalankan default live E2E.

| Gate | Hasil |
|---|---|
| Tes baru PAR-001C | 14 lulus |
| Student Web offline | 90 lulus |
| Full offline melalui wrapper QA-008 | 321 lulus, 3 skipped, 0 gagal |
| Analyzer baseline/final | 390/390 diagnostic existing, 0 error, 0 tambahan |
| Ordinary Web JS release | Lulus, `lib/main_web.dart`, tanpa flag QA |
| Fixture Web JS release | Lulus, entry test terpisah dan banner sintetis |
| Android debug regression | Lulus; kompilasi, tanpa klaim device smoke |
| Chrome responsive/keyboard/recovery | Lulus: 129 screenshot final, 91 checks, 6 phase fixture + ordinary unauthenticated; hash bundle cocok |

Command dan log tepat ada pada [regresi](REGRESSION.md), [indeks evidence](EVIDENCE-INDEX.md), dan [security/AX](SECURITY-AND-AX.md). Daftar 11 file source/test ada di `evidence/changed-files.json`; theme hanya mengalami format, tanpa palette baru. Ini bukan bukti screen reader fisik, perangkat Quest, runtime handoff, live Laravel atau performa produksi.

## Bukti visual dan batas data

Buka [viewer perbandingan](index.html). Screenshot merupakan render Chrome asli, tidak diedit. Baseline memakai build fixture UI-004A yang diterima; after memakai fixture terputus dari backend pada source task ini. Semua identitas/skor contoh ditandai **SYNTHETIC QA PREVIEW**. Nilai tersebut bukan rekaman learner dan bukan acceptance Laravel baru.

Lebar: 1440, 1280, 1024, 768, 390 dan 320 px; text 200%, teks Indonesia panjang, drawer, focus, unknown/locked/available, Start/Resume, mismatch/expired, null/error/loading/retry, serta saved-result open/refresh/Back/Forward. Ordinary release diuji terpisah tanpa login.

BE-001 tetap HOLD; tidak ada permission live BE-006. Tidak membaca credential helper QA, login, registrasi, password reset, assessment start/submit, sesi VR, token issue/revoke, database query/reset/seed, restart backend atau deployment. Tidak ada pemeriksaan ulang isi database saat HOLD; bukti non-mutation adalah guard offline dan request inventory browser.

## Constraints dan collision

- Shared parser aktual menolak required readiness facts yang hilang; Web menampilkan error/retry. Discrepancy existing antara shared dan Web Resume untuk explicit scene denial direproduksi secara offline dan diserahkan ke B/F; lihat [reproduksi kontrak](BF-RESUME-CONTRACT-REPRO.md). Area authority tetap ditahan untuk receipt immutable, kedua adapters tidak diubah. Pertanyaan authority/freshness lintas client dari INT-001 tetap untuk B/F dan memerlukan receipt immutable sebelum perubahan kontrak.
- Pengujian Chrome memblokir shared startup Google sign-in/fallback-font requests sebelum dispatch. Yang diterima hanya static asset localhost; shared startup tidak diedit.
- Cache/service worker baseline dan hash navigation sempat mempertahankan bundle lama. Bukti awal itu tidak diterima; final runner melewati service worker, memakai document URL unik, dan memeriksa heading UI baru.
- Port DevTools umum mengalami attachment/interception lifecycle errors. Skenario tersisa dipindah ke profile dan port task sendiri; request yang dibatalkan navigation dicatat, bukan diizinkan.
- Flutter SDK membuat drift dependency/registrant lokal saat resolusi offline. File tracked di luar scope dipulihkan ke HEAD; dependency graph aktual dicatat. Build/test memakai `--no-pub`.
- Tidak ada dialog Web baru. Escape/focus restoration drawer diuji; dialog handoff shared yang membutuhkan sesi resmi tidak dijalankan. NVDA/JAWS/VoiceOver/TalkBack **NOT TESTED**.
- Penyelesaian konten 13 scene, R14 RISK-RED dan kesiapan 31 Januari 2027 tetap membutuhkan gate lintas tim; UI ini tidak menutup risiko tersebut.

## Rollback dan handoff

Patch source/test terhadap basis disertakan pada `evidence/presentation.patch`. Terapkan hanya pada checkout terpisah dari exact base dengan `git apply --check` terlebih dahulu. Jangan menyalin shared model atau fixture build ke produksi. Untuk rollback, gunakan checkout baru pada `39b19aa…`, atau revert commit task ini setelah review PM. Jangan menghapus QA-008, mereset database atau mengubah checkout B.

Backup hanya branch task di origin private yang telah diverifikasi. Tidak ada merge/main/master push, force push, VPS atau deployment. Berhenti untuk PM/Owner visual review.

PHVR-PAR-001C_READY_FOR_PM_REVIEW
