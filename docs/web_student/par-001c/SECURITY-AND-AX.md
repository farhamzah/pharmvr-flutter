# Keamanan scope dan aksesibilitas

## Isolasi

- Basis exact `39b19aa…`; branch/worktree mandiri. Semua perubahan tracked source berada di Student Web dan tesnya.
- Tidak mengubah `lib/main_web.dart`, `lib/core`, `lib/features`, `pubspec.yaml`, Android presentation, Laravel, WebXR, VPS atau konfigurasi jaringan.
- QA-008 lengkap dipertahankan: tiga live entrypoint guards, helper guard, global offline transport block, deterministic safety test, tags, wrapper. `protected-source-proof.json` membandingkan Git blob terhadap accepted base.
- Semua eksekusi tes mengecualikan `live_backend`; tidak menggunakan opt-in atau approval live.
- Browser hanya diizinkan GET/HEAD static asset pada origin task. API dan origin lain diblokir sebelum dispatch. Inventory menyimpan method/path/port/status, tanpa credential/token/answer key. Shared Google sign-in/fallback-font startup attempts dicatat sebagai blocked, bukan success.
- Tidak ada credential helper QA, login QA, akses incident user 4, reset/seed/query database, assessment start/submit, sesi VR, restart backend atau revoke token. Git credential helper hanya dipakai in-memory untuk memverifikasi private backup repository; nilainya tidak dicetak/disimpan.
- Ordinary release menggunakan entrypoint asli dan tanpa flag QA. Marker fixture diperiksa pada compiled JS. Build fixture berada di `build/par001c-fixture`, bukan artefak untuk deploy.
- Git origin telah diverifikasi `private=true`. Backup terbatas branch task. Tidak ada main/master merge/push, force push atau deploy.

Ini scoped security preflight, bukan sertifikasi seluruh repository atau API. Perbedaan authority adapter existing pada explicit denial telah diserahkan ke B/F. Lihat `BF-RESUME-CONTRACT-REPRO.md`; perbaikan authority tidak diselundupkan ke perubahan visual.

## Aksesibilitas yang benar-benar diuji

- Flutter widget QA: seluruh halaman yang berubah pada 320/390/768/1024/1440, serta matrix UI-004A 1280; text 200%, teks Indonesia panjang, scroll/reflow dan kontrol >=48 px.
- Chrome AX: menu memiliki nama dan peran tombol, expanded/collapsed state, tujuh tujuan terbaca. Enter/Space membuka, Escape menutup dan mengembalikan focus; pemilihan tujuan menutup drawer.
- Active parent tetap Belajar untuk Journey/Module, Simulasi untuk detail simulasi, Asesmen untuk Intro/Result. Chrome tidak mengekspos flag selected pada generic/button baseline secara memadai. Accessible name sekarang menyertakan **halaman aktif**, sehingga status tidak bergantung warna atau flag tersebut.
- Collapsed sidebar sebelumnya memicu assertion layout pada kontrol yang terlalu sempit. Tujuan dan logout memakai IconButton >=48 px; tombol aktif memiliki focus border navy pada cyan, lainnya cyan pada navy.
- Header tidak memotong title; data profil, scene, resource dan riwayat reflow vertikal. Intro compact menampilkan tindakan hasil/next step sebelum metadata.
- Loading diberi live region. Reduced motion menggunakan ikon statis; transisi page existing menghormati `disableAnimations`. Preferensi reduced motion Chrome dan render fixture didokumentasikan.
- 200% dilakukan melalui Flutter `TextScaler.linear(2)` pada fixture, bukan klaim browser zoom atau assistive technology fisik.
- Tidak ada dialog Web baru. Shared WebXR handoff dialog membutuhkan sesi yang tidak diotorisasi untuk task ini, sehingga tidak diuji. Drawer Escape/focus diuji nyata.

**NVDA/JAWS/VoiceOver/TalkBack, device Quest, live authenticated Laravel dan production performance: NOT TESTED.**

## Reproduksi preview lokal

Preview fixture yang tersedia untuk review: `http://127.0.0.1:5276/#/dashboard`. Banner sintetis wajib terlihat; tidak memerlukan user/password. Preview lama pada 5275 dipertahankan.

Untuk menjalankan ulang setelah server ditutup:

```powershell
Set-Location 'E:\Flutter\pharmvrpro\.worktrees\phvr-par-001c-student-web'
& 'C:\Python313\python.exe' -m http.server 5276 --bind 127.0.0.1 --directory build/par001c-fixture
```

Jangan gunakan preview ini untuk learner resmi. Ordinary release terpisah pada build/par001c-production; pemeriksaan browsernya hanya login kosong dan protected deep link tanpa autentikasi. BE-001 HOLD tetap berlaku.

Browser runner menggunakan dedicated Chrome profile/port 9226 dan static origin 5276; ordinary check menggunakan profile/port 9227 dan static origin 5277. URL source per capture dibuat unik dan service worker dibypass untuk menghindari bundle lama. Hash actual response JS disimpan pada setiap screenshot record final.
