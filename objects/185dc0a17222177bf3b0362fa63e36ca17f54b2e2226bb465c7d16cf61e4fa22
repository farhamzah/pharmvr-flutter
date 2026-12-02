<?php

namespace Database\Seeders;

use App\Enums\AssessmentStatus;
use App\Enums\AssessmentType;
use App\Enums\QuestionUsageScope;
use App\Models\Assessment;
use App\Models\QuestionBankItem;
use App\Models\QuestionBankOption;
use App\Models\TrainingModule;
use Illuminate\Database\Seeder;

class ProductionPathQuestionBankExpansionSeeder extends Seeder
{
    public const MODULE_SLUGS = [
        'gmp_standard_room',
        'hygiene',
        'gowning_airlock',
        'gowning',
        'airlock',
        'production_corridor',
        'raw_material_warehouse',
        'weighing',
        'granulation',
        'final_mixing',
        'tabletting',
        'coating',
        'blistering',
        'secondary_packing',
        'warehouse',
    ];

    private const CONTEXTS = [
        'gmp_standard_room' => [
            'title' => 'GMP Standard Room / Ruang Standar CPOB',
            'description' => 'Foundation ruang CPOB sebelum masuk Production Path.',
            'difficulty' => 'beginner',
            'duration' => 20,
            'activity' => 'pemeriksaan permukaan cleanroom, coved corner, HVAC, pressure cascade, signage, airlock, dan kesiapan peralatan',
            'primary_control' => 'status clean room, pressure cascade, airflow HVAC, dan line clearance',
            'secondary_control' => 'readiness checklist, label status ruang, dan equipment readiness',
            'document' => 'checklist kesiapan ruang dan log status ruangan',
            'risk' => 'akumulasi partikel, kontaminasi silang, dan salah penggunaan ruang',
            'handover' => 'ruangan hanya dipakai setelah status clean dan ready dikonfirmasi',
            'material' => 'area dan peralatan produksi',
        ],
        'hygiene' => [
            'title' => 'Hygiene & Personnel Preparation',
            'description' => 'Persiapan hygiene personel sebelum masuk area produksi.',
            'difficulty' => 'beginner',
            'duration' => 20,
            'activity' => 'hand hygiene, inspeksi personal item, sticky mat, dan perilaku personel sebelum masuk area produksi',
            'primary_control' => 'kebersihan tangan, larangan perhiasan, dan kondisi personel',
            'secondary_control' => 'mirror check, status APD awal, dan checklist kesiapan personel',
            'document' => 'checklist hygiene personel',
            'risk' => 'kontaminasi mikroba dan partikel dari personel',
            'handover' => 'personel boleh lanjut ke gowning setelah hygiene sesuai SOP',
            'material' => 'personel yang akan masuk area produksi',
        ],
        'gowning_airlock' => [
            'title' => 'Gowning & Airlock Procedure',
            'description' => 'Urutan gowning dan kontrol airlock.',
            'difficulty' => 'beginner',
            'duration' => 25,
            'activity' => 'urutan pemakaian APD cleanroom, mirror check, interlock pintu, dan stabilisasi tekanan airlock',
            'primary_control' => 'urutan APD, interlock pintu, pressure stabilization, dan final gowning check',
            'secondary_control' => 'pemisahan area kotor-bersih dan larangan membuka dua pintu airlock bersamaan',
            'document' => 'checklist gowning dan airlock',
            'risk' => 'kontaminasi silang akibat APD tidak lengkap atau pintu airlock dibuka salah',
            'handover' => 'personel boleh masuk koridor produksi setelah APD lengkap dan tekanan stabil',
            'material' => 'APD dan personel',
        ],
        'gowning' => [
            'title' => 'Gowning',
            'description' => 'Pemakaian APD cleanroom sesuai SOP.',
            'difficulty' => 'beginner',
            'duration' => 15,
            'activity' => 'pemakaian hairnet, masker, gown, sarung tangan, dan final gowning check',
            'primary_control' => 'urutan pemakaian APD dan pencegahan sentuhan pada permukaan luar APD',
            'secondary_control' => 'mirror check dan konfirmasi APD lengkap sebelum masuk airlock',
            'document' => 'checklist gowning personel',
            'risk' => 'kontaminasi silang dari APD yang salah urutan atau tidak lengkap',
            'handover' => 'personel boleh lanjut ke airlock setelah APD lengkap dan benar',
            'material' => 'APD cleanroom',
        ],
        'airlock' => [
            'title' => 'Airlock',
            'description' => 'Ruang transisi dengan interlock dan kontrol tekanan.',
            'difficulty' => 'beginner',
            'duration' => 10,
            'activity' => 'menutup pintu luar, mengecek indikator tekanan, menunggu stabilisasi, dan membuka pintu dalam',
            'primary_control' => 'interlock pintu, differential pressure, dan waktu stabilisasi',
            'secondary_control' => 'status aman sebelum pintu dalam dibuka',
            'document' => 'log airlock dan checklist transisi area',
            'risk' => 'gangguan pressure cascade dan masuknya kontaminan dari area sebelumnya',
            'handover' => 'personel boleh masuk area produksi setelah pintu luar tertutup dan tekanan stabil',
            'material' => 'personel dan aliran udara antar area',
        ],
        'production_corridor' => [
            'title' => 'Production Corridor & Material Flow',
            'description' => 'Koridor produksi dan alur material-personel.',
            'difficulty' => 'intermediate',
            'duration' => 25,
            'activity' => 'identifikasi zona, jalur personel, jalur material, signage status area, dan line clearance koridor produksi',
            'primary_control' => 'pemisahan alur personel-material, pressure cascade, dan status line clearance',
            'secondary_control' => 'signage ruangan, emergency exit, dan kontrol akses area',
            'document' => 'checklist koridor produksi dan catatan line clearance',
            'risk' => 'mix-up material, salah jalur personel, dan kontaminasi silang antar area',
            'handover' => 'akses ruang proses hanya dilakukan melalui jalur yang benar dan status area sesuai',
            'material' => 'personel, material, dan dokumen transfer',
        ],
        'raw_material_warehouse' => [
            'title' => 'Raw Material Warehouse / Gudang Bahan Baku',
            'description' => 'Receiving, quarantine, QC sampling, release, dan transfer bahan baku.',
            'difficulty' => 'intermediate',
            'duration' => 25,
            'activity' => 'penerimaan bahan baku, quarantine, QC sampling, status released-rejected, FEFO, stock card, suhu/RH, dan transfer ke weighing',
            'primary_control' => 'status material, FEFO, stock card, suhu/RH, dan segregasi quarantine-released-rejected',
            'secondary_control' => 'verifikasi dokumen penerimaan, label supplier, nomor batch, dan kondisi kemasan',
            'document' => 'stock card, catatan receiving, dan dokumen transfer material',
            'risk' => 'material belum released ikut dipakai, mix-up batch, atau penyimpanan di luar syarat',
            'handover' => 'hanya bahan released yang boleh ditransfer ke weighing',
            'material' => 'bahan baku',
        ],
        'weighing' => [
            'title' => 'Weighing & Dispensing',
            'description' => 'Penimbangan dan dispensing bahan baku.',
            'difficulty' => 'intermediate',
            'duration' => 30,
            'activity' => 'verifikasi identitas bahan, status released, TARE, toleransi bobot, label dispensing, dan dokumentasi real-time',
            'primary_control' => 'identitas bahan, kalibrasi timbangan, toleransi bobot, dan line clearance',
            'secondary_control' => 'double check label, wadah bersih, dan segregasi bahan tertimbang',
            'document' => 'weighing record dan label dispensing',
            'risk' => 'salah bahan, salah bobot, mix-up label, atau batch record tidak akurat',
            'handover' => 'bahan tertimbang boleh masuk granulation setelah bobot, label, dan dokumen sesuai',
            'material' => 'bahan baku yang ditimbang',
        ],
        'granulation' => [
            'title' => 'Granulation Process',
            'description' => 'Proses granulasi tablet non-steril.',
            'difficulty' => 'intermediate',
            'duration' => 35,
            'activity' => 'pencampuran awal, penambahan binder, kontrol waktu, pemeriksaan granul, pengayakan, dan pencatatan batch',
            'primary_control' => 'parameter proses, waktu mixing, endpoint granul, dan status peralatan',
            'secondary_control' => 'kebersihan equipment, urutan penambahan bahan, dan pemeriksaan granul',
            'document' => 'batch manufacturing record granulasi',
            'risk' => 'granul tidak seragam, kadar air tidak sesuai, atau parameter proses tidak terlacak',
            'handover' => 'granul boleh lanjut ke final mixing setelah parameter dan pemeriksaan IPC sesuai',
            'material' => 'massa granul',
        ],
        'final_mixing' => [
            'title' => 'Final Mixing',
            'description' => 'Pencampuran akhir sebelum kompresi tablet.',
            'difficulty' => 'intermediate',
            'duration' => 30,
            'activity' => 'penambahan pelicin, kontrol mixing time, pemeriksaan homogenitas, dan transfer massa tablet',
            'primary_control' => 'waktu mixing, urutan penambahan pelicin, homogenitas, dan pencegahan overmixing',
            'secondary_control' => 'status equipment, label wadah, dan kesiapan transfer ke tabletting',
            'document' => 'batch manufacturing record final mixing',
            'risk' => 'homogenitas tidak tercapai, overmixing, atau massa tablet salah label',
            'handover' => 'massa tablet boleh masuk tabletting setelah homogenitas dan dokumen sesuai',
            'material' => 'massa tablet siap kompresi',
        ],
        'tabletting' => [
            'title' => 'Tabletting',
            'description' => 'Kompresi tablet dan kontrol IPC.',
            'difficulty' => 'intermediate',
            'duration' => 35,
            'activity' => 'setup mesin tablet, pemasangan punch-die, kontrol bobot, kekerasan, ketebalan, friability, dan reject handling',
            'primary_control' => 'parameter kompresi, IPC bobot-kekerasan, line clearance, dan status reject',
            'secondary_control' => 'pemeriksaan mesin, label produk, dan interval sampling IPC',
            'document' => 'batch manufacturing record tabletting dan log IPC',
            'risk' => 'tablet out of specification, mix-up produk, atau reject tidak tersegregasi',
            'handover' => 'tablet inti boleh lanjut coating setelah IPC sesuai dan rekonsiliasi jelas',
            'material' => 'tablet inti',
        ],
        'coating' => [
            'title' => 'Coating',
            'description' => 'Proses salut tablet.',
            'difficulty' => 'intermediate',
            'duration' => 35,
            'activity' => 'setup coating pan, kontrol spray, inlet-outlet temperature, atomization, weight gain, dan inspeksi visual tablet salut',
            'primary_control' => 'parameter spray, suhu inlet-outlet, kecepatan pan, dan target weight gain',
            'secondary_control' => 'kondisi larutan coating, nozzle, dan pemeriksaan visual',
            'document' => 'batch manufacturing record coating dan log parameter coating',
            'risk' => 'tablet belang, over-wet, sticking, atau parameter coating tidak terlacak',
            'handover' => 'tablet salut boleh lanjut blistering setelah visual, weight gain, dan dokumen sesuai',
            'material' => 'tablet salut',
        ],
        'blistering' => [
            'title' => 'Blistering',
            'description' => 'Pengemasan primer tablet.',
            'difficulty' => 'intermediate',
            'duration' => 30,
            'activity' => 'forming, feeding tablet, sealing, coding, leak test, checkweigher, dan segregasi reject kemasan primer',
            'primary_control' => 'line clearance, sealing integrity, coding, checkweigher, dan reject handling',
            'secondary_control' => 'kesesuaian material kemas primer, nomor batch, dan expiry date',
            'document' => 'packaging record blistering dan rekonsiliasi kemasan primer',
            'risk' => 'salah kode, seal bocor, tablet missing, atau reject bercampur produk baik',
            'handover' => 'blister baik boleh lanjut secondary packing setelah inspeksi dan rekonsiliasi sesuai',
            'material' => 'blister tablet',
        ],
        'secondary_packing' => [
            'title' => 'Secondary Packing',
            'description' => 'Pengemasan sekunder dan rekonsiliasi output.',
            'difficulty' => 'intermediate',
            'duration' => 30,
            'activity' => 'cartoning, leaflet, coding, line clearance, kontrol reject, rekonsiliasi output, dan packaging record',
            'primary_control' => 'line clearance, kesesuaian leaflet-karton, coding, dan rekonsiliasi material kemas',
            'secondary_control' => 'segregasi reject, pemeriksaan jumlah, dan status packaging line',
            'document' => 'packaging record secondary packing dan rekonsiliasi material',
            'risk' => 'mix-up label, salah leaflet, salah kode, atau rekonsiliasi tidak sesuai',
            'handover' => 'karton selesai boleh masuk staging produk jadi setelah rekonsiliasi dan QA check sesuai',
            'material' => 'karton produk jadi',
        ],
        'warehouse' => [
            'title' => 'Finished Goods Staging / Transfer Produk Jadi',
            'description' => 'Staging produk jadi setelah secondary packing.',
            'difficulty' => 'intermediate',
            'duration' => 20,
            'activity' => 'penerimaan karton selesai, verifikasi QA hold-released, update stock card, FEFO/FIFO, dan dispatch readiness',
            'primary_control' => 'status QA, segregasi hold-released, stock card, FEFO/FIFO, dan kesiapan dispatch',
            'secondary_control' => 'kondisi karton, label produk jadi, dan area staging',
            'document' => 'stock card finished goods dan catatan transfer produk jadi',
            'risk' => 'produk hold terkirim, mix-up batch, stock card tidak akurat, atau FEFO/FIFO tidak diterapkan',
            'handover' => 'produk jadi boleh dispatch setelah QA release dan stock card sesuai',
            'material' => 'produk jadi',
        ],
    ];

    public function run(): void
    {
        foreach (self::MODULE_SLUGS as $slug) {
            $context = self::CONTEXTS[$slug];

            $module = TrainingModule::firstOrCreate(
                ['slug' => $slug],
                [
                    'title' => $context['title'],
                    'description' => $context['description'],
                    'difficulty' => $context['difficulty'],
                    'estimated_duration' => $context['duration'],
                    'is_active' => true,
                ]
            );

            $this->ensureAssessment($module, $context, AssessmentType::PRETEST);
            $this->ensureAssessment($module, $context, AssessmentType::POSTTEST);

            foreach ($this->questionsFor($context, QuestionUsageScope::PRETEST) as $question) {
                $this->seedQuestion($module, $question);
            }

            foreach ($this->questionsFor($context, QuestionUsageScope::POSTTEST) as $question) {
                $this->seedQuestion($module, $question);
            }
        }
    }

    private function ensureAssessment(TrainingModule $module, array $context, AssessmentType $type): void
    {
        $isPretest = $type === AssessmentType::PRETEST;

        Assessment::updateOrCreate(
            ['module_id' => $module->id, 'type' => $type->value],
            [
                'title' => ($isPretest ? 'Pre-Test ' : 'Post-Test ').$context['title'],
                'description' => $isPretest
                    ? 'Cek pemahaman awal sebelum menjalankan modul '.$context['title'].'.'
                    : 'Evaluasi pemahaman setelah menyelesaikan modul '.$context['title'].'.',
                'passing_score' => $isPretest ? 0 : 70,
                'number_of_questions_to_take' => 10,
                'randomize_questions' => true,
                'randomize_options' => true,
                'time_limit_minutes' => 15,
                'status' => AssessmentStatus::ACTIVE->value,
                'created_by' => 1,
            ]
        );
    }

    private function questionsFor(array $context, QuestionUsageScope $scope): array
    {
        return $scope === QuestionUsageScope::PRETEST
            ? $this->pretestQuestions($context)
            : $this->posttestQuestions($context);
    }

    private function pretestQuestions(array $context): array
    {
        $title = $context['title'];

        return [
            $this->question(
                "Apa tujuan utama mempelajari {$title} sebelum simulasi dimulai?",
                QuestionUsageScope::PRETEST,
                "Memahami {$context['activity']} agar keputusan saat simulasi sesuai CPOB.",
                [
                    'Menghafal lokasi tombol tanpa memahami risiko proses.',
                    'Mempercepat simulasi dengan melewati tahapan verifikasi.',
                    'Mengganti kebutuhan dokumentasi karena sudah ada simulasi VR.',
                ],
                "Pre-test mengukur kesiapan konsep sebelum praktik {$title}.",
                'basic'
            ),
            $this->question(
                "Kontrol awal apa yang paling penting pada modul {$title}?",
                QuestionUsageScope::PRETEST,
                "Memastikan {$context['primary_control']} sudah sesuai sebelum aktivitas dilanjutkan.",
                [
                    'Memilih jalur tercepat walaupun status area belum jelas.',
                    'Menunggu instruksi tanpa memeriksa status kritis.',
                    'Mengabaikan checklist jika operator pernah mencoba modul ini.',
                ],
                "Kontrol awal mencegah proses dimulai dalam kondisi tidak siap.",
                'basic'
            ),
            $this->question(
                "Dokumen atau catatan apa yang harus dipahami sebelum masuk ke {$title}?",
                QuestionUsageScope::PRETEST,
                "{$context['document']} sebagai bukti bahwa proses dan status telah diverifikasi.",
                [
                    'Catatan informal di luar sistem karena lebih cepat.',
                    'Dokumen modul lain yang tidak terkait dengan aktivitas ini.',
                    'Foto pribadi operator tanpa hubungan dengan batch atau status area.',
                ],
                "Dokumentasi membuat aktivitas dapat ditelusuri dan diaudit.",
                'basic'
            ),
            $this->question(
                "Risiko utama jika prosedur {$title} dilewati adalah...",
                QuestionUsageScope::PRETEST,
                "{$context['risk']} yang dapat menurunkan mutu dan kepatuhan proses.",
                [
                    'Tampilan aplikasi menjadi lebih lambat dari biasanya.',
                    'Nilai post-test otomatis menjadi nol tanpa penilaian.',
                    'Durasi training menjadi lebih panjang tetapi mutu tetap sama.',
                ],
                "Setiap modul punya risiko mutu yang harus dikenali sejak awal.",
                'medium'
            ),
            $this->question(
                "Prinsip CPOB mana yang paling tepat untuk {$title}?",
                QuestionUsageScope::PRETEST,
                'Setiap aktivitas harus mengikuti SOP, diverifikasi, dan dicatat real-time.',
                [
                    'Aktivitas boleh dilanjutkan selama hasil akhirnya terlihat baik.',
                    'Dokumentasi dapat ditunda sampai seluruh modul selesai.',
                    'Keputusan mutu dapat dibuat berdasarkan kebiasaan operator saja.',
                ],
                "CPOB menekankan SOP, verifikasi, dan dokumentasi yang dapat ditelusuri.",
                'basic'
            ),
            $this->question(
                "Jika {$context['secondary_control']} belum jelas sebelum {$title}, apa respons awal yang tepat?",
                QuestionUsageScope::PRETEST,
                'Berhenti, verifikasi status, dan eskalasi ke instruktur atau QA bila perlu.',
                [
                    'Tetap lanjut agar alur Production Path tidak tertunda.',
                    'Mengubah data agar status terlihat sesuai.',
                    'Meminta peserta lain menyelesaikan modul tanpa verifikasi.',
                ],
                "Ketidakjelasan status harus diselesaikan sebelum aktivitas kritis dilanjutkan.",
                'medium'
            ),
            $this->question(
                "Data minimal apa yang perlu dicatat pada {$context['document']}?",
                QuestionUsageScope::PRETEST,
                'Identitas aktivitas, status hasil pemeriksaan, waktu, dan penanggung jawab.',
                [
                    'Hanya nama peserta karena detail proses sudah terlihat di VR.',
                    'Hanya durasi pengerjaan tanpa hasil pemeriksaan.',
                    'Hanya catatan bebas tanpa status dan waktu.',
                ],
                "Catatan yang lengkap membantu traceability dan review mutu.",
                'medium'
            ),
            $this->question(
                "Apa arti label atau status yang terkait dengan {$context['material']} pada {$title}?",
                QuestionUsageScope::PRETEST,
                'Menunjukkan apakah objek/area boleh digunakan, harus ditahan, atau perlu verifikasi lanjutan.',
                [
                    'Hanya dekorasi visual agar scene terlihat realistis.',
                    'Penanda warna yang tidak mempengaruhi keputusan proses.',
                    'Kode acak yang boleh diabaikan jika target waktu hampir habis.',
                ],
                "Status label adalah dasar keputusan lanjut, hold, atau eskalasi.",
                'medium'
            ),
            $this->question(
                "Kapan peserta boleh melanjutkan dari {$title} ke tahap berikutnya?",
                QuestionUsageScope::PRETEST,
                "Saat {$context['handover']} dan catatan sudah lengkap.",
                [
                    'Saat semua objek di scene sudah terlihat meskipun belum diverifikasi.',
                    'Saat peserta menekan tombol lanjut tanpa melihat hasil pemeriksaan.',
                    'Saat instruktur tidak sedang melihat layar peserta.',
                ],
                "Handover harus berdasarkan status proses, bukan sekadar selesai bergerak di scene.",
                'basic'
            ),
            $this->question(
                "Mengapa dokumentasi real-time penting pada {$title}?",
                QuestionUsageScope::PRETEST,
                'Agar kejadian, keputusan, dan hasil pemeriksaan tercatat sesuai waktu sebenarnya.',
                [
                    'Agar peserta tidak perlu memahami alasan setiap keputusan.',
                    'Agar semua kesalahan otomatis dianggap benar oleh sistem.',
                    'Agar dokumen dapat dibuat setelah lupa detail proses.',
                ],
                "Dokumentasi real-time mengurangi risiko data hilang atau bias ingatan.",
                'medium'
            ),
            $this->question(
                "Apa urutan berpikir yang benar sebelum mengambil keputusan di {$title}?",
                QuestionUsageScope::PRETEST,
                'Periksa status, cocokkan dengan SOP, catat hasil, lalu putuskan lanjut atau eskalasi.',
                [
                    'Lanjut dulu, catat belakangan, lalu cari SOP jika ada audit.',
                    'Ikuti teman yang paling cepat menyelesaikan modul.',
                    'Abaikan status jika target simulasi hampir selesai.',
                ],
                "Urutan keputusan yang benar menjaga keselamatan proses dan integritas data.",
                'medium'
            ),
            $this->question(
                "Indikator kesiapan apa yang perlu dicari pada {$title}?",
                QuestionUsageScope::PRETEST,
                "{$context['primary_control']} serta {$context['secondary_control']} sudah sesuai.",
                [
                    'Area terlihat kosong walaupun status belum diperiksa.',
                    'Peserta sudah mengenali bentuk ruangan.',
                    'Timer simulasi masih tersisa banyak.',
                ],
                "Kesiapan ditentukan oleh kontrol kritis, bukan tampilan area saja.",
                'medium'
            ),
            $this->question(
                "Apa tindakan awal bila peserta menemukan kondisi tidak sesuai pada {$title}?",
                QuestionUsageScope::PRETEST,
                'Tahan proses, dokumentasikan temuan, dan minta konfirmasi sesuai jalur eskalasi.',
                [
                    'Menyembunyikan temuan agar post-test tetap cepat selesai.',
                    'Melanjutkan proses karena kondisi belum tentu berdampak.',
                    'Menghapus catatan agar tidak mempengaruhi nilai akhir.',
                ],
                "Ketidaksesuaian harus dikendalikan dan dapat ditelusuri.",
                'medium'
            ),
            $this->question(
                "Mengapa {$context['material']} tidak boleh diproses tanpa status yang jelas pada {$title}?",
                QuestionUsageScope::PRETEST,
                'Karena status menentukan kelayakan penggunaan dan mencegah mix-up atau kontaminasi.',
                [
                    'Karena sistem VR hanya menerima objek dengan warna tertentu.',
                    'Karena semua status akan otomatis benar setelah modul selesai.',
                    'Karena status hanya dibutuhkan untuk laporan visual.',
                ],
                "Status jelas melindungi mutu produk dan keputusan proses.",
                'medium'
            ),
            $this->question(
                "Apa hubungan {$title} dengan alur Production Path berikutnya?",
                QuestionUsageScope::PRETEST,
                'Output modul ini menjadi prasyarat aman dan terdokumentasi untuk tahap selanjutnya.',
                [
                    'Modul ini berdiri sendiri dan tidak mempengaruhi proses berikutnya.',
                    'Tahap berikutnya boleh dimulai walaupun modul ini gagal.',
                    'Hubungannya hanya pada tampilan dashboard, bukan mutu proses.',
                ],
                "Production Path bersifat berantai sehingga kegagalan satu tahap mempengaruhi tahap berikutnya.",
                'medium'
            ),
        ];
    }

    private function posttestQuestions(array $context): array
    {
        $title = $context['title'];

        return [
            $this->question(
                "Setelah menyelesaikan {$title}, peserta menemukan status {$context['material']} belum sesuai. Apa tindakan terbaik?",
                QuestionUsageScope::POSTTEST,
                'Menahan proses, mencatat temuan, dan meminta verifikasi QA/instruktur sebelum lanjut.',
                [
                    'Melanjutkan proses karena simulasi hampir selesai.',
                    'Mengganti status secara manual tanpa bukti verifikasi.',
                    'Mengabaikan temuan selama tidak terlihat pada dashboard.',
                ],
                "Post-test menguji keputusan setelah peserta menghadapi kondisi tidak sesuai.",
                'medium'
            ),
            $this->question(
                "Catatan {$context['document']} pada {$title} ternyata belum lengkap. Apa yang harus dilakukan?",
                QuestionUsageScope::POSTTEST,
                'Lengkapi berdasarkan data aktual, beri keterangan koreksi bila perlu, dan jangan membuat data fiktif.',
                [
                    'Mengisi data perkiraan agar laporan terlihat rapi.',
                    'Menghapus catatan lama dan membuat versi baru tanpa jejak.',
                    'Membiarkan kosong karena proses fisik sudah selesai.',
                ],
                "Integritas data menuntut koreksi yang transparan dan berbasis fakta.",
                'medium'
            ),
            $this->question(
                "Jika parameter atau kontrol {$context['primary_control']} keluar dari batas pada {$title}, kapan proses boleh dilanjutkan?",
                QuestionUsageScope::POSTTEST,
                'Setelah penyebab diperiksa, status kembali sesuai, dan keputusan mutu terdokumentasi.',
                [
                    'Segera setelah alarm atau indikator tidak diperhatikan lagi.',
                    'Setelah peserta menyelesaikan pertanyaan post-test.',
                    'Saat operator paling senior mengatakan lanjut tanpa catatan.',
                ],
                "Parameter kritis harus kembali terkendali sebelum proses berlanjut.",
                'advanced'
            ),
            $this->question(
                "Skenario mana yang paling menunjukkan risiko mix-up pada {$title}?",
                QuestionUsageScope::POSTTEST,
                "{$context['material']} tidak jelas status atau labelnya tetapi tetap dipindahkan ke tahap berikutnya.",
                [
                    'Peserta membaca SOP sebelum menjalankan aktivitas.',
                    'Instruktur meminta peserta mengulang pemeriksaan kritis.',
                    'Catatan proses dibuat tepat setelah pemeriksaan selesai.',
                ],
                "Mix-up sering terjadi saat status, label, atau identitas tidak dikendalikan.",
                'advanced'
            ),
            $this->question(
                "Apa keputusan yang benar bila hasil {$title} masih berstatus hold?",
                QuestionUsageScope::POSTTEST,
                'Tidak digunakan atau ditransfer sampai ada keputusan release yang sah.',
                [
                    'Tetap digunakan selama jumlahnya sesuai kebutuhan.',
                    'Dipindahkan ke tahap berikutnya agar tidak menghambat target.',
                    'Diganti labelnya menjadi released jika area sedang kosong.',
                ],
                "Status hold berarti proses menunggu keputusan mutu.",
                'medium'
            ),
            $this->question(
                "Apa informasi paling penting saat handover hasil {$title} ke tahap berikutnya?",
                QuestionUsageScope::POSTTEST,
                'Status hasil, identitas batch/area, catatan pemeriksaan, dan deviasi bila ada.',
                [
                    'Nama peserta dan waktu login aplikasi saja.',
                    'Jumlah klik yang dilakukan selama simulasi.',
                    'Screenshot scene tanpa keterangan status proses.',
                ],
                "Handover harus cukup jelas untuk melanjutkan proses tanpa kehilangan traceability.",
                'medium'
            ),
            $this->question(
                "Jika peserta melewati {$context['secondary_control']} tetapi hasil akhir terlihat baik, bagaimana penilaiannya?",
                QuestionUsageScope::POSTTEST,
                'Tetap tidak sesuai karena kontrol proses wajib dipenuhi, bukan hanya hasil akhir.',
                [
                    'Tetap benar karena hasil visual tampak baik.',
                    'Benar jika peserta menyelesaikan modul lebih cepat.',
                    'Tidak perlu dinilai karena kontrol sekunder bukan bagian SOP.',
                ],
                "CPOB menilai proses dan bukti, bukan hanya output visual.",
                'advanced'
            ),
            $this->question(
                "Manakah contoh jawaban post-test yang paling sesuai untuk {$title}?",
                QuestionUsageScope::POSTTEST,
                "Saya memverifikasi {$context['primary_control']}, mencatat hasil, lalu memastikan {$context['handover']}.",
                [
                    'Saya melanjutkan semua langkah karena sistem tidak menampilkan error.',
                    'Saya fokus menyelesaikan scene tanpa melihat dokumen.',
                    'Saya menunggu peserta lain karena kontrol mutu bukan tanggung jawab saya.',
                ],
                "Jawaban yang baik menghubungkan kontrol, dokumentasi, dan keputusan lanjut.",
                'medium'
            ),
            $this->question(
                "Pada akhir {$title}, apa bukti bahwa aktivitas sudah siap ditutup?",
                QuestionUsageScope::POSTTEST,
                "{$context['document']} lengkap dan {$context['handover']}.",
                [
                    'Semua tombol sudah pernah ditekan minimal satu kali.',
                    'Peserta merasa sudah memahami modul tanpa bukti catatan.',
                    'Timer simulasi mencapai nol.',
                ],
                "Penutupan aktivitas perlu bukti status dan catatan yang lengkap.",
                'medium'
            ),
            $this->question(
                "Apa langkah CAPA awal bila terjadi deviasi pada {$title}?",
                QuestionUsageScope::POSTTEST,
                'Amankan kondisi, catat deviasi, identifikasi dampak awal, dan eskalasi sesuai SOP.',
                [
                    'Langsung menyalahkan operator agar masalah cepat selesai.',
                    'Menghapus data deviasi karena terjadi di simulasi.',
                    'Melanjutkan proses sampai ada keluhan dari tahap berikutnya.',
                ],
                "CAPA dimulai dari kontrol kondisi dan pencatatan fakta.",
                'advanced'
            ),
            $this->question(
                "Mengapa hasil {$title} perlu direkonsiliasi atau dicocokkan dengan catatan?",
                QuestionUsageScope::POSTTEST,
                'Untuk memastikan jumlah, status, dan identitas sesuai sehingga traceability terjaga.',
                [
                    'Untuk menambah durasi training tanpa pengaruh mutu.',
                    'Untuk mengganti pemeriksaan fisik yang belum dilakukan.',
                    'Untuk membuat tampilan laporan lebih panjang.',
                ],
                "Rekonsiliasi membantu mendeteksi kehilangan, mix-up, atau perbedaan data.",
                'medium'
            ),
            $this->question(
                "Siapa yang boleh memutuskan penggunaan {$context['material']} bila ada temuan mutu pada {$title}?",
                QuestionUsageScope::POSTTEST,
                'Personel berwenang seperti QA/instruktur sesuai SOP, berdasarkan bukti yang terdokumentasi.',
                [
                    'Peserta yang paling cepat menyelesaikan simulasi.',
                    'Siapa pun yang berada paling dekat dengan area tersebut.',
                    'Aplikasi secara otomatis tanpa data pemeriksaan.',
                ],
                "Keputusan mutu harus dibuat oleh peran berwenang dan berbasis bukti.",
                'medium'
            ),
            $this->question(
                "Apa respons yang benar jika ada indikasi {$context['risk']} setelah {$title}?",
                QuestionUsageScope::POSTTEST,
                'Segera kendalikan area/material terdampak, dokumentasikan, dan eskalasi untuk penilaian dampak.',
                [
                    'Membersihkan tampilan scene lalu langsung lanjut.',
                    'Mengulang post-test sampai mendapatkan nilai tinggi.',
                    'Menunda catatan sampai seluruh Production Path selesai.',
                ],
                "Indikasi risiko mutu harus dikendalikan sebelum berdampak ke tahap berikutnya.",
                'advanced'
            ),
            $this->question(
                "Apa contoh traceability yang baik dari hasil {$title}?",
                QuestionUsageScope::POSTTEST,
                'Setiap status dan keputusan dapat ditelusuri ke catatan, waktu, identitas aktivitas, dan penanggung jawab.',
                [
                    'Keputusan hanya berdasarkan ingatan peserta setelah training.',
                    'Status dicatat tanpa waktu dan tanpa identitas aktivitas.',
                    'Catatan dibuat sama untuk semua modul agar cepat.',
                ],
                "Traceability memastikan keputusan dapat diuji ulang saat audit atau investigasi.",
                'advanced'
            ),
            $this->question(
                "Pelajaran utama dari {$title} yang harus dibawa ke modul berikutnya adalah...",
                QuestionUsageScope::POSTTEST,
                'Setiap tahap hanya aman dilanjutkan jika kontrol kritis, status, dan dokumentasi sudah sesuai.',
                [
                    'Tahap berikutnya selalu bisa memperbaiki kesalahan tahap sebelumnya.',
                    'Dokumentasi hanya penting saat ada audit eksternal.',
                    'Kecepatan menyelesaikan modul lebih penting daripada status mutu.',
                ],
                "Production Path menuntut konsistensi kontrol dari awal sampai akhir.",
                'medium'
            ),
        ];
    }

    private function question(
        string $text,
        QuestionUsageScope $scope,
        string $correctAnswer,
        array $distractors,
        string $explanation,
        string $difficulty
    ): array {
        return [
            'text' => $text,
            'scope' => $scope,
            'difficulty' => $difficulty,
            'explanation' => $explanation,
            'options' => [
                ['text' => $correctAnswer, 'is_correct' => true],
                ['text' => $distractors[0], 'is_correct' => false],
                ['text' => $distractors[1], 'is_correct' => false],
                ['text' => $distractors[2], 'is_correct' => false],
            ],
        ];
    }

    private function seedQuestion(TrainingModule $module, array $questionData): void
    {
        $question = QuestionBankItem::updateOrCreate(
            [
                'module_id' => $module->id,
                'question_text' => $questionData['text'],
            ],
            [
                'usage_scope' => $questionData['scope']->value,
                'difficulty' => $questionData['difficulty'],
                'explanation' => $questionData['explanation'],
                'is_active' => true,
                'created_by' => 1,
            ]
        );

        $question->options()->delete();

        foreach ($questionData['options'] as $index => $option) {
            QuestionBankOption::create([
                'question_bank_item_id' => $question->id,
                'option_key' => chr(65 + $index),
                'option_text' => $option['text'],
                'is_correct' => $option['is_correct'],
                'sort_order' => $index + 1,
            ]);
        }
    }
}
