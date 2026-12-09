# Tracked Workspace Copy

This is a tracked copy of the workspace-level document.
The original workspace-level file may still exist at `E:\Flutter`.
Keep both synchronized when making major project governance changes.

# PharmVR Product Experience Blueprint

Task 00.6 - Product Experience Blueprint & Multi-Device Interaction Standard

## 1. Executive Summary

PharmVR adalah platform pembelajaran farmasi industri berbasis GMP/CPOB yang menggabungkan pengalaman belajar Flutter, simulasi WebXR/VR, sistem asesmen, dan analitik/admin dalam satu ekosistem. Flutter menjadi pintu utama peserta untuk belajar, mengerjakan pretest/posttest, melihat progres, membuka dokumen/video, berdiskusi dengan AI tutor, dan meluncurkan VR. Laravel backend menjadi sumber kebenaran untuk autentikasi, role, modul, asesmen, progres, unlock VR, tracking, sertifikat, laporan, dan data admin. WebXR/VRXR menjadi ruang praktik interaktif yang merekam aktivitas belajar dan keputusan peserta. Admin panel menjadi pusat pengelolaan konten, monitoring peserta, monitoring VR, laporan, analitik, sertifikat, dan audit.

Blueprint ini menetapkan arah produk sebelum implementasi: MVP harus aman, bersih, cepat, halus, edukatif, dan siap untuk pengumpulan data penelitian/disertasi. Fitur lanjutan seperti AI RAG penuh, news automation, analytics lanjutan, monitoring real-time WebSocket, dan simulasi mesin tingkat lanjut disiapkan sebagai fase setelah fondasi stabil.

## 2. Product Principles

| Prinsip | Standar Produk |
| --- | --- |
| Backend is source of truth | Semua keputusan penting seperti role, eligibility, unlock, nilai, kelulusan, sertifikat, dan laporan diputuskan oleh Laravel backend. |
| Flutter displays learning and progress | Flutter menampilkan materi, asesmen, progres, rekomendasi, dan status yang berasal dari backend. Flutter tidak membuat keputusan kelulusan sendiri. |
| WebXR records interaction and learning activity | WebXR merekam sesi VR, langkah, interaksi hotspot, interaksi mesin, kesalahan, hint, dan completion untuk dikirim ke backend. |
| Admin manages content and reports | Admin panel menjadi tempat resmi untuk mengelola modul, scene, pertanyaan, dokumen, video, berita, laporan, sertifikat, dan audit. |
| AI supports learning | AI tutor membantu menjelaskan materi, memberi ringkasan, dan memberi arahan belajar, tetapi tidak menggantikan dosen, instruktur, atau judgment ahli. |
| Multi-device preserves objectives | Laptop, mobile phone, Cardboard, dan Meta Quest 3 boleh memiliki gaya interaksi berbeda, tetapi tujuan belajar, tracking, dan penilaian tetap konsisten. |

## 3. Target Users and Roles

| Role | Purpose | Main Permissions | Screens/Features Needed |
| --- | --- | --- | --- |
| `student` | Peserta belajar GMP/CPOB, mengikuti modul, asesmen, dan VR. | Melihat modul aktif, membuka materi, menonton video, membuka dokumen, mengerjakan pretest/posttest, meluncurkan VR jika eligible, melihat progres dan sertifikat sendiri. | Dashboard, Modules, VR Training, AI Tutor, Documents, Videos, News, Progress/Reports, Profile. |
| `instructor` | Dosen/instruktur memantau pembelajaran dan memberi arahan. | Melihat peserta dalam kelas/kelompok, melihat nilai, progres, kesalahan umum, laporan pembelajaran, dan memberi rekomendasi remedial. | Instructor Dashboard, Participants, Attempts & Scores, VR Sessions, Reports, Module Review. |
| `admin` | Operator sistem yang mengelola konten, peserta, laporan, dan konfigurasi operasional. | CRUD konten, users terbatas, modules, scenes, question bank, documents, videos, news, certificates, reports, monitoring, audit log read. | Admin Dashboard, Users, Modules, Scenes, Question Bank, Documents, Videos, News, Reports, Certificates, Audit Logs. |
| `super_admin` | Pengelola tertinggi sistem dan keamanan. | Semua permission admin, role & permission management, settings kritis, audit penuh, report access control, system configuration. | Semua menu admin, Roles & Permissions, Settings, System Health, Audit Logs. |

Rekomendasi akhir: gunakan label role internal dalam bahasa Inggris (`student`, `instructor`, `admin`, `super_admin`) agar stabil untuk kode dan API. Label tampilan boleh dilokalkan ke Indonesia, misalnya Mahasiswa, Dosen/Instruktur, Admin, Super Admin.

## 4. Flutter Mobile/Web Information Architecture

### Primary Navigation

| Menu | Fungsi | Catatan UX |
| --- | --- | --- |
| Home/Dashboard | Ringkasan progres, modul berjalan, nilai terakhir, VR readiness, dan next action. | Harus menjadi halaman pertama setelah login. Tampilkan satu CTA utama yang paling relevan. |
| Modules | Daftar modul GMP/CPOB, materi, pretest, posttest, dan status unlock. | Primary karena alur belajar berawal dari modul. |
| VR Training | Daftar scene VR, status readiness, device check, dan launch WebXR. | Primary karena VR adalah nilai utama produk. |
| AI Tutor | Chat pembelajaran berbasis sumber internal. | Primary jika AI sudah stabil; pada MVP bisa tampil sebagai tab utama dengan batasan jelas. |
| Profile | Identitas, role, preferensi, device, keamanan, dan sertifikat. | Primary untuk mobile; beberapa item detail sebagai sub-page. |

### Sub-Pages or Dashboard Cards

| Item | Posisi Rekomendasi | Alasan |
| --- | --- | --- |
| Documents | Card di Dashboard dan sub-page di module detail; bisa juga menu secondary. | Dokumen harus terkait konteks modul/scene agar tidak terasa sebagai folder kosong. |
| Videos | Card di Dashboard dan sub-page di module detail. | Video edukasi lebih kuat jika muncul pada modul yang relevan. |
| News | Card secondary di Dashboard atau menu secondary. | Berguna untuk informasi industri, tetapi bukan alur inti MVP. |
| Progress/Reports | Card besar di Dashboard dan halaman detail. | Semua progres harus terlihat dalam satu tempat, tetapi tidak harus selalu menjadi bottom nav. |

Rekomendasi navigasi mobile: 5 tab utama `Home`, `Modules`, `VR`, `AI Tutor`, `Profile`. Dokumen, Video, News, dan Progress detail muncul sebagai card di Home/Modules dan dapat dibuka sebagai sub-page.

Rekomendasi web: sidebar kiri dengan `Dashboard`, `Modules`, `VR Training`, `AI Tutor`, `Documents`, `Videos`, `News`, `Progress`, `Profile`.

## 5. Flutter UX Flow

1. Login: user masuk dengan credential aman. Backend mengembalikan profil, role, permission, dan token.
2. Home dashboard: user melihat status belajar, modul aktif, progres, nilai, VR readiness, dan next action.
3. Choose module: user memilih modul GMP/CPOB.
4. Read material: user membaca ringkasan, SOP, prinsip GMP/CPOB, dan tujuan belajar.
5. Watch video: user menonton video edukasi yang terkait modul.
6. Open document: user membuka dokumen industri, SOP, template, atau referensi yang disetujui.
7. Take pretest: user mengerjakan pretest sebelum VR. AI tutor tidak boleh membantu selama tes aktif.
8. Unlock VR: backend mengecek eligibility berdasarkan pretest dan aturan modul.
9. Launch WebXR: Flutter meminta short-lived handoff token dari backend, lalu membuka WebXR.
10. Return from VR: setelah scene selesai atau keluar, Flutter mengambil status VR terbaru dari backend.
11. Take posttest: user mengerjakan posttest jika backend menyatakan eligible.
12. View score: user melihat skor, pembahasan yang diizinkan, status lulus/gagal, dan rekomendasi.
13. Remedial recommendation if failed: user mendapat materi remedial, video/dokumen terkait, dan jadwal ulang jika perlu.
14. Unlock next scene if passed: backend membuka scene atau modul berikutnya jika syarat terpenuhi.
15. Certificate eligibility: jika seluruh syarat terpenuhi, user melihat status eligible dan dapat mengunduh sertifikat.

Standar UX: setiap halaman harus menjawab tiga hal: status user sekarang, alasan status tersebut, dan aksi berikutnya yang paling tepat.

## 6. Assessment UX Standard

| Area | Standar |
| --- | --- |
| Pretest behavior | Pretest mengukur kesiapan awal. Dapat menjadi syarat unlock VR. Batas percobaan, durasi, dan passing rule ditentukan backend. |
| Posttest behavior | Posttest mengukur hasil belajar setelah materi dan VR. Menjadi dasar kelulusan scene/modul dan sertifikat. |
| Question navigation | Tampilkan nomor soal, status terjawab/belum, flag/ragu-ragu, dan tombol next/previous. |
| Progress indicator | Tampilkan progres soal, waktu tersisa jika timed test, dan status auto-save jika tersedia. |
| Submit confirmation | Sebelum submit, tampilkan jumlah soal belum dijawab dan peringatan bahwa jawaban akan dikirim. |
| Result screen | Tampilkan skor, status lulus/gagal, ringkasan kompetensi, rekomendasi remedial, dan next action. |
| Remediation flow | Jika gagal, backend memberi rekomendasi materi/video/dokumen/scene review. User tidak langsung diberi akses next scene. |
| AI restriction during active test | AI tutor, pencarian jawaban, dan bantuan generatif harus dinonaktifkan saat test aktif. AI boleh aktif kembali setelah submit untuk pembelajaran, bukan mengubah nilai. |
| Minimum backend record | attempt id, user id, module id, assessment id, started_at, submitted_at, duration, answers, score, pass/fail, device, IP/session metadata, integrity flags. |

Tambahan MVP: gunakan autosave jawaban jika realistis. Jika belum, pastikan warning saat keluar dari test jelas dan tidak membingungkan.

## 7. Admin Panel Information Architecture

| Menu | Purpose | Key Table Columns | Key Actions | Required Filters | Export Needs |
| --- | --- | --- | --- | --- | --- |
| Dashboard | Ringkasan kesehatan pembelajaran dan sistem. | Metric, value, trend, period. | View detail, refresh. | Date range, module, role. | PDF/Excel summary later. |
| Users | Kelola peserta, instruktur, admin. | Name, email, role, status, last login, progress, created_at. | Create, edit, activate/deactivate, reset password, view profile. | Role, status, cohort/class, last login. | CSV/XLSX. |
| Roles & Permissions | Kelola akses fitur. | Role, permissions count, users count, updated_at. | Create role, edit permissions, assign role. | Role, permission group. | Audit export only. |
| Modules | Kelola modul pembelajaran. | Title, status, order, scenes count, assessments, updated_at. | Create, edit, publish/unpublish, reorder, preview. | Status, category, updated_by. | CSV. |
| Scenes | Kelola scene VR/WebXR. | Scene name, module, path, status, device support, completion rule. | Create, edit, map steps, publish, preview. | Module, status, device, difficulty. | CSV. |
| Question Bank | Kelola soal pretest/posttest. | Question, module, assessment type, difficulty, status, version. | Create, edit, import, review, archive. | Module, type, difficulty, status. | CSV/XLSX import/export. |
| Attempts & Scores | Pantau hasil tes. | User, module, test type, attempt, score, pass/fail, submitted_at. | View attempt, invalidate if needed, export. | Module, class, score range, pass/fail, date. | CSV/XLSX/PDF. |
| VR Sessions | Pantau sesi VR. | User, scene, device, status, started_at, ended_at, duration. | View session, inspect events, mark review. | Scene, device, status, date, user. | CSV/XLSX. |
| VR Event Logs | Audit interaksi VR. | Session, event, step, payload summary, timestamp, device. | View payload, filter sequence, export. | Event type, scene, user, date, device. | CSV/JSON for research. |
| Documents | Kelola dokumen industri. | Title, category, module, version, status, visibility, updated_at. | Upload, edit metadata, approve, version, archive. | Category, module, status, visibility. | Metadata CSV. |
| Videos | Kelola video edukasi. | Title, provider, module, duration, status, visibility. | Add URL, edit metadata, approve, archive. | Module, provider, status. | Metadata CSV. |
| News | Kelola informasi industri. | Title, category, source, status, publish date. | Create, edit, approve, publish, archive. | Category, status, date. | CSV. |
| AI Knowledge Base | Kelola sumber AI tutor. | Source title, type, module, version, status, indexed_at. | Add source, approve, re-index, disable. | Type, module, status. | Source registry CSV. |
| Reports | Laporan pembelajaran, VR, dan penelitian. | Report name, scope, period, generated_at. | Generate, filter, export, schedule later. | Date, module, class, role, device. | PDF/XLSX/CSV. |
| Certificates | Kelola sertifikat. | User, certificate no, module/program, status, issued_at. | Generate, revoke, download, verify. | Status, date, module, class. | PDF/CSV. |
| Settings | Konfigurasi sistem. | Setting group, key, value summary, updated_by. | Edit safe settings, view config. | Group. | Audit only. |
| Audit Logs | Jejak aksi admin/sistem. | Actor, action, entity, entity_id, timestamp, IP. | View, filter, export. | Actor, action, entity, date. | CSV/JSON. |

Catatan MVP: jangan terlalu luas pada Settings. Batasi hanya konfigurasi yang benar-benar dibutuhkan dan aman diubah dari UI.

## 8. Admin Dashboard Widgets

| Widget | Isi | Tujuan |
| --- | --- | --- |
| Active users | Jumlah user aktif hari ini/minggu ini. | Melihat adopsi platform. |
| Active VR sessions | Sesi VR sedang berjalan atau terbaru. | Monitoring penggunaan VR. |
| Completion rate | Persentase penyelesaian modul/scene. | Mengukur efektivitas pembelajaran. |
| Average pretest/posttest score | Rata-rata nilai sebelum dan sesudah belajar. | Mengukur peningkatan belajar. |
| Common mistakes | Kesalahan paling sering pada tes dan VR. | Dasar remedial dan perbaikan materi. |
| Device usage | Laptop, mobile, Cardboard, Meta Quest 3. | Validasi strategi multi-device. |
| Most accessed modules | Modul paling sering dibuka. | Prioritas konten dan dukungan. |
| Certificate eligibility | Jumlah peserta eligible/belum eligible. | Monitoring kelulusan. |
| System health | API status, storage, queue, indexing AI later. | Menjaga operasional. |
| Recent audit logs | Aksi admin/sistem terbaru. | Deteksi perubahan penting. |

## 9. VR/WebXR Product Flow

1. Public lobby preview: halaman preview opsional yang menjelaskan scene, device support, dan demo terbatas tanpa data sensitif.
2. Authenticated lobby: user masuk dari Flutter dengan handoff token. WebXR memvalidasi sesi ke backend.
3. Production path: user memilih jalur produksi atau scene yang sudah di-unlock.
4. Support modules: SOP panel, glossary, checklist, dan hint tersedia sesuai aturan scene.
5. Scene entry: user melihat tujuan belajar, estimasi durasi, kontrol device, dan comfort option.
6. Guided steps: user diarahkan melalui langkah GMP/CPOB secara berurutan.
7. Hotspot interaction: user membuka informasi area/objek, membaca penjelasan, dan menyelesaikan checkpoint.
8. Machine interaction: user memeriksa mesin, memahami fungsi, memilih start/stop, dan menjawab prompt IPC jika ada.
9. Task completion: setiap langkah selesai direkam sebagai `vr_step_completed`.
10. Mistake logging: keputusan salah, urutan salah, atau pengabaian SOP direkam sebagai mistake.
11. Hint usage: setiap hint yang dipakai direkam untuk analitik.
12. Scene completion: backend menerima completion summary dan menentukan status final.
13. Exit/back to app: user kembali ke Flutter untuk melihat hasil VR, membuka posttest, atau remedial.

MVP harus fokus pada satu production path yang jelas, bukan banyak scene dangkal.

## 10. Multi-Device Interaction Standard

| Device | Input Method | Movement Method | Hotspot Interaction | Machine Interaction | UI Interaction | Limitations | Recommended UX Behavior | What Must Be Tracked |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Laptop | Mouse, keyboard, trackpad. | WASD optional, click teleport default. | Click hotspot with cursor. | Click inspect/start/stop buttons, drag only if necessary. | Floating panels, keyboard accessible. | Tidak immersive penuh, variasi layar besar. | Gunakan pointer jelas, hover state, shortcut ringan, dan fallback button. | device, viewport, selected hotspot, teleport, machine action, decision prompt, completion. |
| Mobile phone | Touch, gyroscope optional. | Tap-to-teleport or guided path. | Tap hotspot, large target. | Tap inspect/start/stop, simple gestures only. | Bottom sheet/panel besar. | Layar kecil, performa dan panas perangkat. | Kurangi objek berat, pakai tombol besar, hindari teks kecil, simpan state saat orientasi berubah. | device model if available, orientation, touch interaction, hotspot, panel open, machine action, duration. |
| Cardboard | Gaze pointer, single trigger/tap. | Gaze teleport or step-by-step guided movement. | Gaze dwell select with progress ring. | Gaze select on simplified controls. | Minimal VR panels at fixed distance. | Input terbatas, typing buruk, motion sickness lebih tinggi. | Gunakan pilihan sederhana, dwell 1-2 detik, tombol exit jelas, jangan paksa rotasi. | gaze target, dwell select, teleport, hint use, mistake, scene duration, early exit. |
| Meta Quest 3 | Controller ray, hand/controller select. | Teleport ray default, snap turn. | Ray select hotspot. | Ray inspect, grab optional later, start/stop via panel. | World-space panels, controller laser. | Perlu performa tinggi dan UI nyaman. | Prioritaskan smooth FPS, panel 1.5-2.5 m, controller affordance jelas, snap turn 30-45 derajat. | controller input, teleport, snap turn, hotspot, machine interaction, step timing, completion. |

### Interaction Examples

| Interaction | Laptop | Mobile Phone | Cardboard | Meta Quest 3 | Tracking Event |
| --- | --- | --- | --- | --- | --- |
| Hotspot select | Click | Tap | Gaze dwell | Ray select | `vr_hotspot_opened` |
| Checklist select | Checkbox click | Large tap row | Gaze confirm | Ray select checkbox | `vr_step_completed` or checklist payload |
| SOP panel open/close | Button or keyboard | Bottom button | Gaze SOP icon | Wrist/world panel button | `vr_hotspot_opened` with SOP payload |
| Teleport | Click floor marker | Tap floor marker | Gaze teleport marker | Ray teleport | `vr_teleport_used` if implemented, otherwise payload in session events |
| Machine inspect | Click object | Tap object | Gaze object | Ray select object | `vr_machine_interaction` |
| Machine start/stop | Button click | Large action button | Gaze confirm button | Ray select panel | `vr_machine_interaction` |
| IPC decision | Modal choice | Bottom sheet choice | Two/three gaze choices | World panel choice | `vr_decision_submitted` if implemented, otherwise `vr_machine_interaction` payload |
| Quiz/decision prompt | Panel radio | Full-screen prompt | Minimal choices | World-space panel | `vr_step_completed` plus answer payload |

Untuk MVP, gunakan event minimum yang sudah disepakati. Event tambahan seperti `vr_teleport_used` dan `vr_decision_submitted` boleh ditambahkan nanti jika analitik membutuhkan granularitas lebih tinggi.

## 11. Comfort and Motion Sickness Standard

| Rule | Standar |
| --- | --- |
| Teleport as default | Semua device VR menggunakan teleport sebagai default movement. Smooth locomotion hanya optional untuk user mahir. |
| Snap turn 30-45 degrees | Quest/Cardboard harus memakai snap turn, bukan rotasi halus cepat. |
| Avoid camera shake | Jangan gunakan kamera goyang, head bob, atau animasi yang menggerakkan kamera tanpa kontrol user. |
| Avoid forced movement | Hindari mendorong user bergerak otomatis. Jika perlu transisi, gunakan fade singkat. |
| Avoid fast rotation | Rotasi otomatis cepat dilarang. |
| Comfortable UI distance | Panel VR berada sekitar 1.5-2.5 meter dari user, tidak terlalu dekat. |
| Large fonts | Font VR harus besar, kontras, dan mudah dibaca. |
| High contrast | UI penting seperti tombol exit, next, dan warning harus kontras tinggi. |
| Clear exit button | Tombol keluar harus selalu tersedia dan mudah ditemukan. |
| Short scene duration | MVP scene idealnya 5-12 menit, dengan checkpoint dan jeda. |
| Safe mobile/Cardboard behavior | Kurangi gerak bebas, gunakan guided path, minimalkan input kompleks, dan tampilkan instruksi orientasi. |

## 12. UI/UX Design System Direction

### Flutter

| Area | Direction |
| --- | --- |
| Color roles | Primary untuk identitas PharmVR, secondary untuk edukasi/aksi pendukung, neutral untuk background, surface untuk kartu/panel, accent untuk VR readiness. |
| Status colors | Success hijau, warning amber, error merah, info biru, locked neutral/gray. Gunakan warna dengan label teks, jangan mengandalkan warna saja. |
| Typography | Sans-serif modern, heading jelas, body nyaman dibaca, angka progres tegas. Hindari ukuran terlalu kecil pada mobile. |
| Button hierarchy | Primary untuk next action, secondary untuk aksi alternatif, tertiary/text untuk aksi ringan, destructive khusus dengan konfirmasi. |
| Card style | Kartu ringkas untuk modul/progres, radius moderat, shadow halus, tidak terlalu dekoratif. |
| Spacing | Layout lega tetapi padat informasi. Gunakan grouping yang konsisten. |
| Loading state | Skeleton untuk daftar, progress spinner hanya untuk aksi singkat, tampilkan pesan saat sinkronisasi. |
| Empty state | Jelaskan kondisi kosong dan aksi berikutnya, misalnya belum ada modul aktif. |
| Error state | Pesan jelas, retry, dan kode referensi jika perlu. Jangan tampilkan detail token/server sensitif. |
| Success state | Konfirmasi singkat dengan next action. |
| Accessibility | Kontras cukup, target sentuh besar, label screen reader, tidak mengunci orientasi kecuali VR. |
| Responsive | Mobile pakai bottom nav, web pakai sidebar/table lebih luas. |

### Admin Panel

| Area | Direction |
| --- | --- |
| Visual | Bersih, profesional, data-dense, bukan landing page. |
| Tables | Sticky header jika perlu, filter jelas, bulk action terbatas, pagination. |
| Forms | Sectioned forms, validasi inline, preview sebelum publish. |
| Status | Badge status konsisten: draft, review, published, archived, active, inactive. |
| Reports | Filter di atas, summary cards, tabel detail, export jelas. |
| Audit | Tampilan read-only, filter kuat, payload sensitif disamarkan. |

### WebXR UI Panels

| Area | Direction |
| --- | --- |
| Panels | World-space panel sederhana, radius moderat, background gelap/transparan terkendali, kontras tinggi. |
| Buttons | Besar, target mudah dipilih, feedback visual saat hover/gaze/ray. |
| Text | Pendek, tidak padat, gunakan bullet SOP ringkas. |
| Status | Step progress, hint count, mistake feedback edukatif. |
| Responsive XR | Panel laptop/mobile bisa 2D overlay; Quest/Cardboard pakai panel VR nyaman. |

## 13. Backend Source-of-Truth Rules

Keputusan berikut harus ditentukan hanya oleh Laravel backend:

| Domain | Backend Rule |
| --- | --- |
| Auth | Login, logout, refresh, token expiration, revocation. |
| Role | Role dan permission final user. |
| Pretest eligibility | Apakah user boleh mulai pretest, termasuk attempt limit. |
| VR launch eligibility | Apakah user boleh membuka scene VR tertentu. |
| VR completion | Status selesai/tidak selesai berdasarkan event dan completion summary. |
| Posttest eligibility | Apakah user boleh mulai posttest setelah VR/material. |
| Passing/failing | Nilai, passing grade, remediation rule. |
| Scene unlock | Scene/modul berikutnya hanya terbuka berdasarkan aturan backend. |
| Certificate eligibility | Sertifikat hanya eligible jika semua syarat backend terpenuhi. |
| Report calculation | Semua angka laporan resmi dihitung backend atau query/report service yang dipercaya. |

Flutter dan WebXR boleh melakukan validasi UI awal, tetapi tidak boleh menjadi penentu final.

## 14. Minimum Data Model Requirements

Blueprint ini hanya daftar entity dan field penting. Jangan membuat migration dari bagian ini tanpa task implementasi terpisah.

| Entity | Important Fields |
| --- | --- |
| `users` | id, name, email, password hash, role_id, status, cohort/class, last_login_at, created_at. |
| `roles` | id, name, display_name, permissions, created_at, updated_at. |
| `modules` | id, title, slug, description, order, status, objectives, passing_rules, published_at. |
| `scenes` | id, module_id, title, slug/path, device_support, status, estimated_duration, completion_rule, order. |
| `scene_steps` | id, scene_id, title, instruction, order, required_event, expected_action, mistake_rules, hint_text. |
| `assessments` | id, module_id, type(pretest/posttest), title, duration, passing_score, max_attempts, status. |
| `questions` | id, assessment_id or bank_id, module_id, type, prompt, options, correct_answer, explanation, difficulty, status, version. |
| `attempts` | id, user_id, assessment_id, attempt_no, started_at, submitted_at, score, passed, duration, device, integrity_flags. |
| `answers` | id, attempt_id, question_id, selected_answer, is_correct, score, answered_at. |
| `progress` | id, user_id, module_id, scene_id nullable, material_status, pretest_status, vr_status, posttest_status, percent, updated_at. |
| `vr_sessions` | id, user_id, scene_id, handoff_token_id, device_type, status, started_at, ended_at, duration, completion_score. |
| `vr_events` | id, vr_session_id, event_name, step_id nullable, timestamp, payload_json, device, client_version. |
| `mistakes` | id, vr_session_id, scene_step_id, mistake_type, severity, description, timestamp, remediation_tag. |
| `hints` | id, vr_session_id, scene_step_id, hint_key, shown_at, used_count. |
| `documents` | id, title, category, module_id nullable, scene_id nullable, file_url/storage_key, version, status, visibility, approved_by. |
| `videos` | id, title, provider, url, duration, module_id nullable, scene_id nullable, status, visibility. |
| `news` | id, title, category, source, summary, content/url, status, publish_at, visibility. |
| `ai_knowledge_sources` | id, title, type, module_id nullable, source_ref, version, status, indexed_at, approved_by. |
| `certificates` | id, user_id, certificate_no, module/program, issued_at, status, verification_code, revoked_at. |
| `audit_logs` | id, actor_id, action, entity_type, entity_id, before_json, after_json, ip_address, user_agent, created_at. |

## 15. Tracking and Analytics Standard

| Event | Actor | Timestamp | Module/Scene | Device | Payload | Research Usefulness |
| --- | --- | --- | --- | --- | --- | --- |
| `login` | user | required | optional | required | login method, success/fail summary | Aktivitas awal dan retensi. |
| `module_opened` | student/instructor | required | module required | required | source screen | Minat modul dan exposure. |
| `material_completed` | student | required | module required | required | material id, duration | Keterpaparan materi sebelum tes. |
| `video_started` | student | required | module optional | required | video id, provider | Engagement awal video. |
| `video_completed` | student | required | module optional | required | video id, watch duration | Hubungan video dengan hasil belajar. |
| `document_opened` | student/instructor | required | module optional | required | document id, version | Pemanfaatan referensi. |
| `pretest_started` | student | required | module required | required | attempt id | Baseline pengetahuan. |
| `pretest_submitted` | student | required | module required | required | attempt id, score, duration | Analisis pre-learning. |
| `vr_launched` | student | required | scene required | required | handoff id, launcher | Kesiapan dan akses VR. |
| `vr_scene_entered` | student | required | scene required | required | session id | Awal pengalaman VR. |
| `vr_step_completed` | student | required | scene and step required | required | step id, duration, result | Urutan belajar dan keterampilan prosedural. |
| `vr_hotspot_opened` | student | required | scene required | required | hotspot id, context | Objek yang menarik perhatian. |
| `vr_machine_interaction` | student | required | scene required | required | machine id, action, result | Praktik keputusan teknis. |
| `vr_mistake_recorded` | system | required | scene and step required | required | mistake type, severity | Kesalahan umum dan remedial. |
| `vr_hint_used` | student | required | scene and step required | required | hint id, count | Kebutuhan bantuan. |
| `vr_scene_completed` | student/system | required | scene required | required | completion status, duration, score | Penyelesaian simulasi. |
| `posttest_started` | student | required | module required | required | attempt id | Awal evaluasi akhir. |
| `posttest_submitted` | student | required | module required | required | attempt id, score, duration, pass/fail | Efektivitas pembelajaran. |
| `certificate_generated` | system/admin | required | module/program required | optional | certificate no, eligibility source | Bukti kelulusan dan output program. |

Payload harus cukup untuk analitik, tetapi tidak menyimpan data sensitif seperti token mentah, password, atau chat private yang tidak diperlukan.

## 16. AI Tutor Product Rules

| Area | Rule |
| --- | --- |
| Allowed use cases | Menjelaskan konsep GMP/CPOB, merangkum dokumen, memberi contoh prosedur, memberi rekomendasi materi remedial, menjawab pertanyaan berbasis sumber yang disetujui. |
| Forbidden use cases | Memberi jawaban langsung saat test aktif, menggantikan penilaian dosen, membuat klaim tanpa sumber, memberi instruksi berbahaya, membuka data peserta lain. |
| Exam mode restrictions | Saat pretest/posttest aktif, AI tutor dinonaktifkan atau hanya menampilkan pesan bahwa bantuan tersedia setelah submit. |
| Source citation requirement | Jawaban AI harus menyebut sumber internal atau dokumen rujukan bila memakai RAG. Jika sumber tidak ada, AI harus menyatakan keterbatasan. |
| Fallback | Untuk pertanyaan konseptual penting, kebijakan akademik, atau interpretasi regulasi, arahkan user ke dosen/admin. |
| Recommended data inputs | Modul, tujuan belajar, dokumen approved, SOP, glossary, hasil progress user secara ringkas, pertanyaan user. |
| Recommended outputs | Penjelasan singkat, langkah belajar, ringkasan, rekomendasi remedial, pertanyaan refleksi. |
| Evaluation metrics | Helpful rating, citation coverage, hallucination report, response time, repeat questions, remedial outcome. |

MVP: AI tutor boleh dimulai sebagai fitur terbatas dengan sumber internal yang jelas. RAG penuh dapat masuk fase later.

## 17. Document, Video, and News Content Rules

| Area | Rule |
| --- | --- |
| Categories | SOP, GMP/CPOB concept, production, QC/QA, validation, sanitation, safety, regulatory, case study, research reference, industry update. |
| Metadata | title, category, module, scene, version, author/source, reviewer, status, visibility, publish date, tags. |
| Review/approval flow | Draft -> Review -> Approved/Published -> Archived. Hanya konten approved yang tampil untuk student. |
| Versioning | Dokumen dan knowledge source harus punya version. Perubahan besar membuat versi baru, bukan overwrite diam-diam. |
| Visibility | Public preview, authenticated student, instructor-only, admin-only, atau hidden. Default untuk materi pembelajaran adalah authenticated student. |
| Relationship | Konten harus bisa dikaitkan ke module dan opsional scene agar muncul pada konteks belajar yang benar. |

News automation masuk later scope. MVP cukup input manual atau kurasi sederhana oleh admin.

## 18. Security and Privacy Baseline

| Area | Baseline |
| --- | --- |
| No raw token in URL | Jangan mengirim access token mentah di query URL. |
| Short-lived handoff token for WebXR | Flutter meminta token sementara untuk launch WebXR. Token berlaku singkat, single-purpose, dan bisa direvokasi. |
| Role-based access control | Semua endpoint admin, report, certificate, dan data peserta wajib dicek role/permission. |
| Rate limiting | Login, AI chat, report generation, dan endpoint event VR perlu rate limit. |
| Audit logs | Aksi admin penting, perubahan konten, role, nilai, sertifikat, dan settings direkam. |
| Input validation | Semua input form, event payload, upload, dan filter report divalidasi backend. |
| Secure storage on Flutter | Token disimpan di secure storage yang sesuai platform, bukan plain local storage jika ada opsi lebih aman. |
| Token expiration/revocation | Access token pendek, refresh token terkontrol, logout/revoke tersedia. |
| Report access control | Student hanya melihat data sendiri. Instructor melihat scope kelas/kelompok. Admin/super admin sesuai permission. |
| AI chat rate limiting | Batasi frekuensi, ukuran prompt, dan akses sumber. |
| No sensitive data in logs | Jangan log password, raw token, secret, data pribadi tidak perlu, atau payload chat sensitif. |

## 19. Report Requirements

| Report | Fields | Filters | Export Format | Purpose |
| --- | --- | --- | --- | --- |
| Student progress report | user, module, material status, pretest score, VR completion, posttest score, pass/fail, certificate status. | module, date range. | PDF for student, CSV optional. | Memberi gambaran progres personal. |
| Instructor class report | class/cohort, student list, completion rate, scores, common mistakes, remedial status. | class, module, date, pass/fail. | PDF, XLSX. | Monitoring kelas dan intervensi dosen. |
| Admin operational report | active users, content status, VR sessions, attempts, certificates, system health. | date, module, role, device. | PDF, XLSX, CSV. | Operasional platform. |
| VR learning report | session id, user, scene, device, duration, steps completed, mistakes, hints, completion status. | scene, device, date, user/class. | CSV/XLSX, JSON later. | Analisis interaksi VR. |
| Research/dissertation report | anonymized user id, pretest/posttest, delta score, VR events summary, device, duration, completion, mistake categories. | cohort, module, scene, device, date. | CSV/XLSX. | Pengumpulan data penelitian yang bisa dianalisis statistik. |
| Certificate report | user, module/program, eligibility, certificate no, issued_at, revoked_at. | date, module, status. | PDF certificate, CSV registry. | Bukti kelulusan dan verifikasi. |

Untuk penelitian, siapkan opsi anonymization/pseudonymization agar data bisa dipakai tanpa mengekspos identitas langsung.

## 20. MVP Scope vs Later Scope

### MVP Must-Have

| Area | Scope |
| --- | --- |
| Auth | Login/logout, role dasar, token aman. |
| Dashboard | Ringkasan progres, next action, status modul/VR. |
| Modules | Modul, materi, status belajar. |
| Pretest/posttest | Alur tes, scoring backend, result screen, remedial dasar. |
| VR launch/readiness | Eligibility backend, device readiness, handoff token, launch WebXR. |
| Production path progress | Minimal satu production path yang bermakna dan terukur. |
| VR tracking | Session, step, hotspot, machine interaction, mistake, hint, completion. |
| Admin users/modules/questions/reports | CRUD inti untuk user, modul, soal, dan laporan dasar. |
| Certificate baseline | Eligibility dan generate/download sertifikat dasar. |

### Later Scope

| Area | Scope |
| --- | --- |
| Full AI tutor RAG | Indexing dokumen, citation kuat, evaluasi kualitas jawaban. |
| Industry news automation | Integrasi sumber berita/kurasi otomatis dengan approval. |
| Advanced analytics | Cohort analysis, learning gain, mistake clustering, dashboard riset lanjutan. |
| Real-time WebSocket monitoring | Live VR session monitoring dan admin alerts. |
| Gamification expansion | Badges, leaderboard terbatas, streak, achievement. |
| Advanced machine simulation | Simulasi parameter mesin lebih kompleks, physics/logic lebih detail. |

Prinsip MVP: lebih baik satu alur produksi yang lengkap, aman, dan terukur daripada banyak fitur setengah matang.

## 21. Recommended Task Roadmap After This Blueprint

1. Task 01 API Contract & Backend Logic Stabilization
   - Tetapkan endpoint, response shape, auth, eligibility, progress, assessment, VR session, dan report contract.
2. Task 02 Admin Panel Information Architecture Implementation Plan
   - Turunkan menu admin menjadi screen, table, form, permission, dan prioritas MVP.
3. Task 03 Flutter UX Flow Alignment
   - Selaraskan dashboard, modules, assessment, VR launch, progress, dan profile dengan backend contract.
4. Task 04 WebXR Multi-Device Interaction Adapter
   - Buat standar input laptop, mobile, Cardboard, Quest 3, dan event tracking.
5. Task 05 VR Tracking and Report Alignment
   - Pastikan event WebXR masuk backend dan muncul dalam laporan admin/riset.
6. Task 06 AI Tutor RAG Internal Document Plan
   - Rancang sumber knowledge, citation, restrictions, dan evaluasi AI.

## 22. Open Questions for User

| Question | Why It Matters |
| --- | --- |
| Admin panel: Filament Laravel atau custom? | Menentukan kecepatan implementasi, tampilan, permission, dan maintainability. |
| Which production scenes are MVP? | MVP harus fokus pada scene yang paling bernilai untuk GMP/CPOB dan disertasi. |
| Which role labels should appear in Indonesian? | Role internal bisa Inggris, tetapi UI perlu label yang sesuai pengguna. |
| Should lobby public preview be enabled? | Preview publik berguna untuk promosi, tetapi perlu batas keamanan. |
| Should AI chat be available before login? | AI sebelum login meningkatkan akses, tetapi menambah risiko biaya, rate limit, dan konten. |
| Which reports are required for dissertation first? | Laporan riset perlu diprioritaskan agar tracking data sejak awal benar. |
| Apa passing grade pretest/posttest per modul? | Menentukan unlock dan certificate eligibility. |
| Apakah sertifikat per modul atau per seluruh program? | Menentukan model certificate dan laporan. |
| Apakah kelas/cohort wajib sejak MVP? | Penting untuk instructor report dan penelitian. |
| Apakah mode offline Flutter diperlukan? | Berdampak besar pada storage, sync, dan keamanan data. |

## Key Blueprint Decisions

- Laravel backend menjadi satu-satunya sumber kebenaran untuk auth, role, eligibility, unlock, scoring, completion, sertifikat, dan laporan.
- Flutter menjadi pengalaman belajar utama dengan navigasi mobile sederhana: Home, Modules, VR, AI Tutor, Profile.
- Dokumen, video, news, dan progress muncul kontekstual sebagai card/sub-page, bukan semuanya dipaksa menjadi menu utama mobile.
- WebXR harus mendukung laptop, mobile phone, Cardboard, dan Meta Quest 3 dengan interaksi berbeda tetapi tujuan belajar dan tracking tetap sama.
- MVP fokus pada alur belajar lengkap: materi -> pretest -> VR -> posttest -> progres/sertifikat.
- Admin panel wajib memprioritaskan users, modules, scenes, question bank, attempts, VR sessions/events, reports, certificates, dan audit logs.
- AI tutor dibatasi sebagai pendukung belajar, tidak aktif selama tes, dan harus berbasis sumber yang disetujui untuk fase RAG.
- Data penelitian/disertasi harus disiapkan sejak awal melalui event tracking, report export, dan opsi anonymization.
