# Pemulihan PharmVR setelah kerusakan komputer atau SSD

Cabang `codex/safety-checkpoint-20261202` berisi proyek Git dan checkpoint sumber. Cabang `codex/release-backup-20261202` berisi arsip Wave 1–14 sampai R03-F-R02, termasuk Master Excel terbaru, model, aset, paket dan bagian bukti yang lolos penyaringan. `INVENTORY.json` memetakan jalur asli dan SHA-256 setiap berkas. `SCAN-EXCLUSIONS.json` mencatat berkas terpilih yang kemudian ditahan oleh pemeriksaan.

1. Masuk ke akun GitHub yang berizin dan pasang Git serta Python 3. Di komputer baru, ambil dua cabang ke folder terpisah.

   ```powershell
   git clone --single-branch --branch codex/safety-checkpoint-20261202 https://github.com/farhamzah/pharmvr-flutter.git PharmVR-source
   git clone --single-branch --branch codex/release-backup-20261202 https://github.com/farhamzah/pharmvr-flutter.git PharmVR-archive
   git -C PharmVR-source rev-parse HEAD
   git -C PharmVR-archive rev-parse HEAD
   ```

2. Cocokkan dua SHA dengan catatan pengiriman, lalu pulihkan arsip ke folder yang belum ada. Skrip memeriksa hash setiap bagian dan setiap berkas.

   ```powershell
   python PharmVR-archive/restore.py --dest PharmVR-Wave-1-14-Recovered
   ```

3. Gunakan `PharmVR-source` untuk kode aplikasi. Gunakan `PharmVR-Wave-1-14-Recovered` untuk memilih versi XR, dokumen, atau paket rilis sesuai inventaris. Master terakhir berada di `PharmVR-P1-Wave14-R03-F-R02-20261202/academic/`. Instal dependensi sesuai lockfile target dan buat pengaturan lokal dari contoh yang aman. Ambil akses yang diperlukan dari penyimpanan rahasia resmi. Cadangan ini tidak memuat cadangan basis data VPS atau kredensial.

4. Periksa lokal terlebih dahulu. Private staging, perubahan produksi, dan pengaktifan penilaian tetap terpisah.

## Setelah setiap tahap pengembangan

Saat satu tahap dinyatakan selesai, tambahkan snapshot sumber, model, aset, versi kurikulum/rubrik/assessment, Master bila berubah, manifest, artefak build dan bukti aman ke inventaris. Periksa rahasia dan data pribadi, pertahankan versi lama pada riwayat, lalu verifikasi target tetap privat dan cabang bebas pemicu deployment. Kirim hanya dua cabang cadangan dengan perubahan fast-forward. Cocokkan SHA lokal dan GitHub dan verifikasi pemulihan dari salinan GitHub sebelum menandai tahap tercadangkan. Jangan simpan file `.env` aktif, kredensial, data mahasiswa atau data penelitian sensitif.

## R03-F-R03-02-R02

Pulihkan folder `PharmVR-P1-Wave14-R03-F-R03-02-R02-20261203` melalui inventaris untuk memperoleh sumber, runtime 9017, serta ZIP dan bukti review.

## R03-F-R03-03

Pulihkan folder `PharmVR-P1-Wave14-R03-F-R03-03-20261203` melalui inventaris untuk memperoleh sumber, runtime 9019, serta ZIP dan bukti review.

## R03-F-R03-03-B

Pulihkan folder `PharmVR-P1-Wave14-R03-F-R03-03-B-20261203` melalui inventaris untuk memperoleh sumber, runtime 9023, serta ZIP dan bukti review.

## R03-F-R03-03-C

Pulihkan folder `PharmVR-P1-Wave14-R03-F-R03-03-C-20261203` melalui inventaris untuk memperoleh sumber, runtime 9025, serta ZIP dan bukti review.

## R03-F-R03-03-D

Pulihkan folder `PharmVR-P1-Wave14-R03-F-R03-03-D-20261203` melalui inventaris untuk memperoleh sumber, runtime 9027, serta ZIP dan bukti review.

## R03-F-R03-03-E

Pulihkan folder `PharmVR-P1-Wave14-R03-F-R03-03-E-20261203` melalui inventaris untuk memperoleh sumber, runtime 9029, serta ZIP dan bukti review.

## R03-F-R03-03-F

Pulihkan folder `PharmVR-P1-Wave14-R03-F-R03-03-F-R02-20261203` melalui inventaris untuk memperoleh sumber, runtime 9029, serta ZIP dan bukti review. Tahap F menambahkan bukti audit, koreksi satu CSS dan runtime kandidat final pada 9031.
