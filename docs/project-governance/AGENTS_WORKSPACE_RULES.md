# Tracked Workspace Copy

This is a tracked copy of the workspace-level document.
The original workspace-level file may still exist at `E:\Flutter`.
Keep both synchronized when making major project governance changes.

# Agent Workspace Rules

Dokumen ini berlaku untuk seluruh pekerjaan lokal di workspace `E:\Flutter`.

## Struktur Kerja Lokal

- `pharmvrpro/lib` adalah area Flutter utama.
- `pharmvrpro/backend` adalah area Laravel backend.
- `pharmvrpro/admin` adalah area Admin.
- `VRXR/src` adalah area WebXR.

## Batas Perubahan

- Task Flutter hanya boleh mengubah area Flutter, terutama `pharmvrpro/lib`, kecuali user secara eksplisit meminta perubahan lintas area.
- Task Flutter tidak boleh mengubah `pharmvrpro/backend`.
- Task Backend hanya boleh mengubah `pharmvrpro/backend`.
- Task Backend tidak boleh mengubah Flutter kecuali kontrak API yang dibutuhkan jelas dan disebutkan dalam task.
- Task Admin hanya boleh mengubah `pharmvrpro/admin`, kecuali user meminta integrasi lintas area.
- Task VRXR hanya boleh mengubah `VRXR`, terutama `VRXR/src`.
- Task VRXR tidak boleh mengubah `pharmvrpro`.
- Jangan menghapus file atau folder build/deploy tanpa izin eksplisit dari user. Ini termasuk, tetapi tidak terbatas pada, `build`, `dist`, file deploy script, konfigurasi deploy, dan artifact release.

## Kewajiban Sebelum Mengubah

- Identifikasi area task: Flutter, Backend, Admin, VRXR, atau lintas area.
- Baca file yang relevan di area tersebut sebelum mengedit.
- Jika task lintas area, sebutkan alasan perubahan lintas area dan kontrak yang terdampak.
- Jika perlu menyentuh file build/deploy, minta izin dulu.

## Format Laporan Wajib

Setiap task harus ditutup dengan ringkasan berikut:

- Files changed: daftar file yang dibuat/diubah/dihapus.
- Build/test result: perintah build/test/cek yang dijalankan dan hasilnya. Jika tidak dijalankan, tulis alasannya.
- Risk: risiko teknis atau perilaku yang tersisa.
- Rollback note: cara mengembalikan perubahan dengan aman.

## Catatan Operasional

- Jangan mencampur perubahan antar area hanya karena file terlihat berkaitan.
- Jangan merapikan, memformat, atau refactor file di luar scope task.
- Jangan mengubah file konfigurasi environment, secret, credential, atau deploy tanpa instruksi eksplisit.
- Jika ada perubahan user yang sudah ada, pertahankan dan bekerja di atas perubahan tersebut.
