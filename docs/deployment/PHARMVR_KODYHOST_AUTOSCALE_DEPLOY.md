# Deploy Backend PharmVR ke KodyHost Cloud Autoscale

Target: backend Laravel (`backend/`) → KodyHost **Cloud Autoscale** (Google Cloud Run + Cloud SQL MySQL 8).
Frontend (aplikasi Flutter, Flutter web, WebXR `xr.pharmvr.cloud`, admin Next.js) **tidak berubah**: semuanya tetap memanggil `https://admin.pharmvr.cloud/api/v1`.

## Cara kerja KodyHost (dicek dari source `ky-dev`)

| Hal | Perilaku KodyHost | Dampak ke PharmVR |
|---|---|---|
| Build | `git clone --depth=1 --branch <branch> https://github.com/<repo>.git` **tanpa token**, lalu `docker build` dari **root repo** kalau ada `Dockerfile` (kalau tidak ada, pakai buildpacks). Timeout **600 detik**. | `Dockerfile` ditaruh di root repo. Repo harus **publik**. Branch harus diisi `master` (default panel `main`). |
| Port | `container_port` (default 8080) | Image listen di 8080. |
| Database | Cloud SQL lewat unix socket. Env diinject otomatis: `DB_HOST=/cloudsql/<instance>`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DATABASE_URL`. Tidak ada akses dari luar. | `config/database.php` memetakan env ini ke Laravel. Data lama diimport dari dalam container (`DB_IMPORT_URL`). |
| Bucket | Hanya inject `KODYHOST_STORAGE_BUCKET` dan `KODYHOST_STORAGE_PREFIX`, **tanpa access key**. | Aplikasi **tidak bisa** menulis ke bucket ini, jadi upload memakai bucket R2 milik sendiri. |
| Domain | Tidak ada fitur custom domain, hanya URL `*.run.app`. | `admin.pharmvr.cloud` diarahkan lewat Cloudflare Worker (`deploy/kodyhost/cloudflare-admin-proxy.js`). |
| Env var | Diisi di panel Deploy dengan format `KEY=VALUE` per baris; baris `#` diabaikan. | Pakai `backend/.env.kodyhost.example`. |

## Paket yang disarankan (Konfigurasi Custom)

| Field | Nilai |
|---|---|
| vCPU / RAM | 1 vCPU / 1 GB |
| Min / Max instance | 0 / 5 (min 1 = tanpa cold start, lebih mahal) |
| Database | MySQL 8, Starter (Shared), 10 GB |
| Object Bucket R2 | **0 (nonaktif)**, karena tidak bisa dipakai aplikasi |

Harga menurut rumus di source: compute Rp195.000 + DB Rp119.000 = **Rp314.000/bln** (tanpa bucket; dengan bucket 25 GB jadi Rp363.000).

## File di repo

| File | Fungsi |
|---|---|
| `Dockerfile` (root) | PHP 8.3 + Apache. Composer `--no-dev`, build Vite, ekstensi minimal (`pdo_mysql gd opcache`) supaya build muat dalam 10 menit |
| `.dockerignore` (root) | Hanya `backend/` yang masuk image; `.env`, `vendor`, upload lokal, dan script VPS tidak ikut |
| `backend/docker/*` | Apache vhost, batas worker (`APACHE_MAX_WORKERS`), `php.ini`, entrypoint |
| `backend/.env.kodyhost.example` | Env var untuk panel |
| `backend/app/Console/Commands/DeployBootstrap.php` | `deploy:bootstrap`: import dump sekali + migrate, dikunci dengan MySQL `GET_LOCK` |
| `deploy/kodyhost/cloudflare-admin-proxy.js` | Worker Cloudflare untuk `admin.pharmvr.cloud` |

## Langkah deploy

### 1. Bucket upload (Cloudflare R2, akun pharmvr.cloud)
1. Cloudflare → R2 → Create bucket `pharmvr-uploads` (private).
2. R2 → Manage API Tokens → buat token **Object Read & Write** khusus bucket itu. Catat Access Key ID, Secret, dan endpoint `https://<account-id>.r2.cloudflarestorage.com`.
3. Pindahkan file upload lama dari VPS:
   ```bash
   export AWS_ACCESS_KEY_ID=<R2_KEY> AWS_SECRET_ACCESS_KEY=<R2_SECRET>
   aws s3 sync /var/www/pharmvr/storage/app/public s3://pharmvr-uploads/ \
     --endpoint-url https://<account-id>.r2.cloudflarestorage.com --region auto
   ```

### 2. Dump database VPS
Jalankan di VPS lama:
```bash
mysqldump -u root -p --single-transaction --no-tablespaces --skip-triggers \
  --set-gtid-purged=OFF pharmvr_prod | gzip > pharmvr_prod.sql.gz
```
Taruh file di link **HTTPS sementara yang sulit ditebak**, misalnya presigned URL R2 (`aws s3 presign s3://pharmvr-uploads/_import/pharmvr_prod.sql.gz --expires-in 3600 --endpoint-url ...`).
Dump berisi data pengguna dan hash password: jangan taruh di link publik permanen, dan hapus setelah import selesai.

### 3. Pesan & deploy di KodyHost
1. Pesan Cloud Autoscale dengan konfigurasi di atas. Sumber deploy: **GitHub**, repo `farhamzah/pharmvr-flutter`, branch **`master`**, port **8080**.
2. Isi environment variables dari `backend/.env.kodyhost.example`:
   - `APP_KEY`: salin dari `.env` VPS lama (wajib sama).
   - `GEMINI_API_KEY`: dari VPS lama.
   - `AWS_*`: dari langkah 1.
   - `DB_IMPORT_URL`: link dump dari langkah 2 (hanya untuk deploy pertama).
   - **Jangan** isi `DB_HOST/DB_NAME/DB_USER/DB_PASSWORD`, karena diinject KodyHost.
3. Deploy. Saat container start, `deploy:bootstrap` akan:
   - mengimport dump bila database masih kosong (dilewati kalau tabel `migrations` sudah ada isinya),
   - menjalankan `migrate --force` (`RUN_MIGRATIONS=true`),
   - mengunci dengan MySQL lock supaya instance lain menunggu.
4. Setelah sukses: **hapus `DB_IMPORT_URL`** dari env, deploy ulang, dan hapus file dump dari bucket.

Panel mengganti seluruh daftar env setiap kali deploy dengan env baru, jadi selalu tempel daftar lengkapnya.

### 4. Uji lewat URL `*.run.app`
- `GET /up` → 200
- `GET /api/v1/...` endpoint publik → JSON
- `GET /api/v1/media/<path gambar lama>` → gambar tampil (sync R2 berhasil)

Login admin baru bisa dites setelah langkah 5, karena link dibuat dari `APP_URL`.

### 5. Arahkan `admin.pharmvr.cloud`
1. Cloudflare → Workers & Pages → Create Worker → tempel `deploy/kodyhost/cloudflare-admin-proxy.js`.
2. Variable `ORIGIN_URL` = App URL dari panel KodyHost.
3. Domains & Routes → route `admin.pharmvr.cloud/*`. Record DNS `admin` tetap proxied (awan oranye).
4. Tes login admin, upload gambar berita, dan aplikasi Flutter/WebXR.
5. VPS lama jangan dimatikan dulu. Rollback cukup dengan menghapus route Worker.

## Catatan & batasan

- **Cold start**: min instance 0 → request pertama setelah sepi butuh sekitar 2–5 detik, ditambah `migrate` (sekitar 1 detik kalau tidak ada perubahan).
- **Upload ~32 MB per request** (batas Cloud Run). Form AI Knowledge Source mengizinkan 50 MB, jadi PDF lebih dari ~30 MB akan ditolak.
- **Koneksi DB**: `max instance × APACHE_MAX_WORKERS` (5 × 16 = 80) harus di bawah limit MySQL Shared. Turunkan `APACHE_MAX_WORKERS` kalau muncul `Too many connections`.
- **Tidak ada shell/console** di Cloud Run, jadi command manual (`news:sync`, `ai:embed-knowledge`, `optimize:images`) tidak bisa dijalankan dari panel. Kalau dibutuhkan, buat endpoint admin atau cron eksternal.
- **Queue** `sync`: saat ini tidak ada job queue maupun scheduler terdaftar.
- **Log** ada di log viewer/Cloud Logging (`LOG_CHANNEL=stderr`).
- **VPS lama tetap kompatibel**: semua perubahan aktif hanya lewat env baru (`PUBLIC_DISK_DRIVER`, `APP_FORCE_ROOT_URL`, `DB_IMPORT_URL`, `RUN_MIGRATIONS`). `deploy.sh` tidak perlu diubah.
