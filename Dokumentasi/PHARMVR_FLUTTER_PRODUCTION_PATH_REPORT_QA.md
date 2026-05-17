# PharmVR Flutter Production Path Report QA

## Scope

Checklist ini memvalidasi alur Flutter utama untuk Production Path Report dan certificate. QA ini tidak mencakup WebXR scene, Airlock, Hygiene, Gowning, Lobby, atau perubahan backend.

## Web

1. Login sebagai mahasiswa.
2. Buka Dashboard.
3. Klik card Production Path.
4. Pastikan route `/vr/production-path-report` terbuka.
5. Jika progress `0/11` atau belum complete, pastikan tombol certificate disabled dan pesan unlock tampil.
6. Jika progress `11/11`, pastikan certificate eligible.
7. Klik Generate Certificate.
8. Pastikan Certificate ID muncul setelah refresh/report reload.
9. Klik Open Certificate.
10. Pastikan PDF/preview terbuka dari authenticated bytes, bukan dari protected backend URL external.

## Android

1. Login sebagai mahasiswa.
2. Buka Production Path Report dari Dashboard atau Training Progress.
3. Klik Generate Certificate jika eligible.
4. Klik Open Certificate setelah certificate issued.
5. Pastikan Dio authenticated request berjalan ke `/vr/certificates/production-path/download`.
6. Pastikan PDF tersimpan ke temporary directory.
7. Pastikan `open_filex` membuka file lokal.
8. Jika device tidak punya PDF handler, pastikan pesan ramah tampil: `Certificate downloaded, but could not be opened automatically.`
9. Pastikan tidak ada protected backend URL yang dibuka langsung di browser external.

## iOS

1. Login sebagai mahasiswa.
2. Buka Production Path Report.
3. Klik Open Certificate setelah certificate issued.
4. Pastikan PDF tersimpan ke temporary directory.
5. Pastikan file lokal terbuka.
6. Jika gagal terbuka, pastikan pesan ramah tampil.
7. Pastikan tidak ada protected backend URL yang dibuka langsung di browser external.

## Negative Tests

1. Token expired: pastikan pesan `Session expired. Please login again.`
2. Production path belum complete: pastikan pesan `Production path is not completed yet.`
3. Network off/timeout: pastikan pesan `Connection problem. Please try again.`
4. File write gagal: pastikan pesan `Unable to save certificate file. Please try again.`
5. Open file gagal: pastikan pesan `Certificate downloaded, but could not be opened automatically.`

## Notes

- Penyimpanan certificate memakai temporary directory, jadi tidak perlu permission storage tambahan.
- `MANAGE_EXTERNAL_STORAGE` tidak boleh ditambahkan.
- Full regression test lama masih punya debt di luar fitur ini; gunakan test terisolasi `test/features/production_path_report` untuk validasi fitur.
