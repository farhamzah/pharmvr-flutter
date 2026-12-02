import {freezeStoryboard, type SceneStoryboard} from './storyboardContract';

/** Drafts for review, deliberately NOT imported by App or scene runtime. */
export const STORYBOARD_REGISTRY = freezeStoryboard<readonly SceneStoryboard[]>([
  {
    "sceneId": "hygiene",
    "sceneTitle": "Hygiene",
    "learningPurpose": "Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari onboarding dan aplikasi mahasiswa, tujuan scene ini adalah Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
    "learningObjectives": [
      "Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
      "Mengartikulasikan alasan keputusan: Jika urutan terlewat, ulang bagian yang perlu dipelajari; jangan menganggap melihat demonstrasi sebagai melakukan prosedur.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari onboarding dan aplikasi mahasiswa; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/HygieneScene.tsx",
    "equipment": [
      "Wastafel/keran sensor",
      "dispenser sabun",
      "pengering",
      "sanitizer",
      "stasiun APD/quiz"
    ],
    "learningSteps": [
      {
        "stepId": "hygiene.ld.01",
        "sequence": 1,
        "title": "Tujuan dan briefing",
        "learnerGoal": "Tujuan dan briefing dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "ObjectivePanel",
        "expectedAction": "Baca tujuan dan sebutkan kesiapan yang akan dibawa ke Gowning.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa ObjectivePanel dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melompati bagian urutan handwashing yang ditampilkan.",
          "Menganggap inspeksi keran sama dengan melakukan handwashing.",
          "Menyatakan siap sebelum cek kesiapan dilakukan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "hygiene.ld.02",
        "sequence": 2,
        "title": "Temukan stasiun",
        "learnerGoal": "Temukan stasiun dengan alasan yang dapat dijelaskan",
        "type": "MOVE",
        "target": "hygiene.handwash_sink.main",
        "expectedAction": "Dekati wastafel sampai affordance tersedia; bedakan discovery dari penyelesaian tugas.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa hygiene.handwash_sink.main dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melompati bagian urutan handwashing yang ditampilkan.",
          "Menganggap inspeksi keran sama dengan melakukan handwashing.",
          "Menyatakan siap sebelum cek kesiapan dilakukan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "hygiene.ld.03",
        "sequence": 3,
        "title": "Kenali keran",
        "learnerGoal": "Kenali keran dengan alasan yang dapat dijelaskan",
        "type": "INSPECT",
        "target": "sensor_faucet",
        "expectedAction": "Masuk Focus, pilih inspeksi keran, putar bila perlu dan kembali tanpa menyelesaikan prosedur.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa sensor_faucet dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melompati bagian urutan handwashing yang ditampilkan.",
          "Menganggap inspeksi keran sama dengan melakukan handwashing.",
          "Menyatakan siap sebelum cek kesiapan dilakukan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "hygiene.ld.04",
        "sequence": 4,
        "title": "Model ahli",
        "learnerGoal": "Model ahli dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "demonstrasi urutan",
        "expectedAction": "Amati demonstrasi yang kelak disetujui dosen dan jelaskan alasan urutan sebelum menirukan.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa demonstrasi urutan dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melompati bagian urutan handwashing yang ditampilkan.",
          "Menganggap inspeksi keran sama dengan melakukan handwashing.",
          "Menyatakan siap sebelum cek kesiapan dilakukan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "hygiene.ld.05",
        "sequence": 5,
        "title": "Lakukan urutan",
        "learnerGoal": "Lakukan urutan dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "SinkInteractives / HandRubbingGame",
        "expectedAction": "Lakukan langkah yang ditampilkan source hingga sanitizer; evidence hanya dari applySanitizer yang sah.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa SinkInteractives / HandRubbingGame dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melompati bagian urutan handwashing yang ditampilkan.",
          "Menganggap inspeksi keran sama dengan melakukan handwashing.",
          "Menyatakan siap sebelum cek kesiapan dilakukan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "hygiene",
            "slug": "handwash_sequence",
            "source": {
              "path": "src/stores/useHygieneStore.ts",
              "symbol": "applySanitizer: ()"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "hygiene.ld.06",
        "sequence": 6,
        "title": "Kenali urutan keliru",
        "learnerGoal": "Kenali urutan keliru dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "kasus urutan",
        "expectedAction": "Bandingkan contoh urutan yang dosen validasi; tunjukkan langkah terlewat dan rencana koreksi.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa kasus urutan dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melompati bagian urutan handwashing yang ditampilkan.",
          "Menganggap inspeksi keran sama dengan melakukan handwashing.",
          "Menyatakan siap sebelum cek kesiapan dilakukan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "hygiene.ld.07",
        "sequence": 7,
        "title": "Cek kesiapan",
        "learnerGoal": "Cek kesiapan dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "ApdCheckAndQuiz",
        "expectedAction": "Lakukan cek APD lalu jawab quiz existing; catat bahwa evidence cek APD bukan sertifikat penguasaan.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa ApdCheckAndQuiz dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melompati bagian urutan handwashing yang ditampilkan.",
          "Menganggap inspeksi keran sama dengan melakukan handwashing.",
          "Menyatakan siap sebelum cek kesiapan dilakukan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "hygiene",
            "slug": "hygiene_check",
            "source": {
              "path": "src/stores/useHygieneStore.ts",
              "symbol": "completeApdCheck: ()"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "hygiene.ld.08",
        "sequence": 8,
        "title": "Debrief sebelum gowning",
        "learnerGoal": "Debrief sebelum gowning dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "refleksi personal",
        "expectedAction": "Sebutkan langkah yang mudah terlewat dan tindakan sebelum memasuki Gowning.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa refleksi personal dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melompati bagian urutan handwashing yang ditampilkan.",
          "Menganggap inspeksi keran sama dengan melakukan handwashing.",
          "Menyatakan siap sebelum cek kesiapan dilakukan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan dan melaksanakan persiapan kebersihan personal sebelum gowning, serta mengenali kesalahan urutan tanpa menyamakan klik dengan kompetensi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Jika urutan terlewat, ulang bagian yang perlu dipelajari; jangan menganggap melihat demonstrasi sebagai melakukan prosedur."
    ],
    "commonErrors": [
      "Melompati bagian urutan handwashing yang ditampilkan.",
      "Menganggap inspeksi keran sama dengan melakukan handwashing.",
      "Menyatakan siap sebelum cek kesiapan dilakukan."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Kenali keran' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Apa yang akan Anda periksa kembali sebelum berpindah ke Gowning?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Apa yang akan Anda periksa kembali sebelum berpindah ke Gowning?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "hygiene",
        "slug": "handwash_sequence",
        "source": {
          "path": "src/stores/useHygieneStore.ts",
          "symbol": "applySanitizer: ()"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "hygiene",
        "slug": "hygiene_check",
        "source": {
          "path": "src/stores/useHygieneStore.ts",
          "symbol": "completeApdCheck: ()"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: HygieneScene.canComplete: currentStep === READY; handleComplete tetap meminta hasil verified backend."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "gowning",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/HygieneScene.tsx",
        "symbol": "HygieneScene"
      },
      "supportingSources": [
        {
          "path": "src/stores/useHygieneStore.ts",
          "symbol": "useHygieneStore"
        },
        {
          "path": "src/stores/useHygieneStore.ts",
          "symbol": "applySanitizer: ()"
        },
        {
          "path": "src/stores/useHygieneStore.ts",
          "symbol": "completeApdCheck: ()"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/HygieneScene.tsx",
      "equipment": [
        "Wastafel/keran sensor",
        "dispenser sabun",
        "pengering",
        "sanitizer",
        "stasiun APD/quiz"
      ],
      "interaction": "SinkInteractives, HandRubbingGame, ApdCheckAndQuiz; Focus pada wastafel; inspeksi keran sensor read-only.",
      "smartObjects": "hygiene.handwash_sink.main; pilotObjects.hygieneSinkDescriptor",
      "proximity": "ProximityTracker/SmartObjectObserver pada sink",
      "focus": "FocusInteractionEngine pada sink; WORLD → FOCUS → WORLD",
      "inspection": "sensor_faucet melalui ComponentInspectionEngine/InspectionStage",
      "procedureStore": "src/stores/useHygieneStore.ts",
      "uiPrompts": "SinkInteractives, HandRubbingGame, ApdCheckAndQuiz; Focus pada wastafel; inspeksi keran sensor read-only.",
      "machineStates": "ENTRY → WET_HANDS → APPLY_SOAP → RUB_HANDS → RINSE → DRY → SANITIZE → APD_CHECK → QUIZ → READY",
      "audio": "HygieneVIRA memberi presentasi teks; tidak ditemukan audio mesin/air khusus dalam subtree Hygiene yang ditelusuri.",
      "localCompletion": "HygieneScene.canComplete: currentStep === READY; handleComplete tetap meminta hasil verified backend.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "Urutan gerak, bagian tangan dan timer adalah implementasi lama, belum bukti SOP tervalidasi.",
        "hygiene_check dicatat sebelum quiz lulus: penyelesaian aktivitas APD berbeda dari hasil quiz.",
        "Belum ada expert demonstration tervalidasi, fading adaptif, atau rubrik mastery."
      ]
    }
  },
  {
    "sceneId": "gowning",
    "sceneTitle": "Gowning",
    "learningPurpose": "Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Hygiene, tujuan scene ini adalah Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock.",
    "learningObjectives": [
      "Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock.",
      "Mengartikulasikan alasan keputusan: Urutan salah menerima feedback existing; kasus kontaminasi baru adalah draft, belum evaluasi resmi.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Hygiene; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/GowningScene.tsx",
    "equipment": [
      "Bangku pergantian alas kaki",
      "PPEPickup",
      "stasiun hand hygiene",
      "cermin",
      "ProductionDoor"
    ],
    "learningSteps": [
      {
        "stepId": "gowning.ld.01",
        "sequence": 1,
        "title": "Briefing persiapan",
        "learnerGoal": "Briefing persiapan dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "ViraGowningGuide",
        "expectedAction": "Baca kebutuhan transisi dari Hygiene dan identifikasi pakaian latihan.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa ViraGowningGuide dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih item PPE di luar urutan latihan.",
          "Melewatkan hand hygiene atau mirror/self-check.",
          "Mengabaikan kontak yang pada kasus tervalidasi dinyatakan berisiko.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "gowning.ld.02",
        "sequence": 2,
        "title": "Persiapan awal",
        "learnerGoal": "Persiapan awal dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "bangku dan hand hygiene",
        "expectedAction": "Lakukan pergantian alas kaki dan urutan hand hygiene existing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa bangku dan hand hygiene dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih item PPE di luar urutan latihan.",
          "Melewatkan hand hygiene atau mirror/self-check.",
          "Mengabaikan kontak yang pada kasus tervalidasi dinyatakan berisiko.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "gowning.ld.03",
        "sequence": 3,
        "title": "Contoh ahli dan risiko",
        "learnerGoal": "Contoh ahli dan risiko dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "model berpakaian",
        "expectedAction": "Amati contoh tervalidasi serta alasan mencegah kontak yang tidak sesuai.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa model berpakaian dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih item PPE di luar urutan latihan.",
          "Melewatkan hand hygiene atau mirror/self-check.",
          "Mengabaikan kontak yang pada kasus tervalidasi dinyatakan berisiko.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "gowning.ld.04",
        "sequence": 4,
        "title": "Pakaian berurutan",
        "learnerGoal": "Pakaian berurutan dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "PPEPickup",
        "expectedAction": "Kenakan hairnet, mask, gown, gloves sesuai urutan latihan existing; jangan ubah SOP melalui draft ini.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa PPEPickup dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih item PPE di luar urutan latihan.",
          "Melewatkan hand hygiene atau mirror/self-check.",
          "Mengabaikan kontak yang pada kasus tervalidasi dinyatakan berisiko.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "gowning",
            "slug": "wear_hairnet",
            "source": {
              "path": "src/stores/useGowningStore.ts",
              "symbol": "wearItem: (item) =>"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "gowning",
            "slug": "wear_mask",
            "source": {
              "path": "src/stores/useGowningStore.ts",
              "symbol": "wearItem: (item) =>"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "gowning",
            "slug": "wear_gown",
            "source": {
              "path": "src/stores/useGowningStore.ts",
              "symbol": "wearItem: (item) =>"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "gowning",
            "slug": "wear_gloves",
            "source": {
              "path": "src/stores/useGowningStore.ts",
              "symbol": "wearItem: (item) =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "gowning.ld.05",
        "sequence": 5,
        "title": "Kesalahan kontaminasi",
        "learnerGoal": "Kesalahan kontaminasi dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "kasus kontak",
        "expectedAction": "Jelaskan koreksi jika suatu bagian tersentuh tidak semestinya; kasus dan jawaban harus disetujui dosen.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa kasus kontak dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih item PPE di luar urutan latihan.",
          "Melewatkan hand hygiene atau mirror/self-check.",
          "Mengabaikan kontak yang pada kasus tervalidasi dinyatakan berisiko.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "gowning.ld.06",
        "sequence": 6,
        "title": "Mirror dan readiness",
        "learnerGoal": "Mirror dan readiness dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "mirror / quiz",
        "expectedAction": "Lakukan self-check dan quiz melalui UI existing sebelum pintu berikutnya.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa mirror / quiz dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih item PPE di luar urutan latihan.",
          "Melewatkan hand hygiene atau mirror/self-check.",
          "Mengabaikan kontak yang pada kasus tervalidasi dinyatakan berisiko.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "gowning",
            "slug": "final_gowning_check",
            "source": {
              "path": "src/stores/useGowningStore.ts",
              "symbol": "passQuiz: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "gowning.ld.07",
        "sequence": 7,
        "title": "Alasan siap berpindah",
        "learnerGoal": "Alasan siap berpindah dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Uraikan bukti kesiapan diri dan apa yang masih perlu diperiksa.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih item PPE di luar urutan latihan.",
          "Melewatkan hand hygiene atau mirror/self-check.",
          "Mengabaikan kontak yang pada kasus tervalidasi dinyatakan berisiko.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Mengidentifikasi komponen pakaian, mengikuti urutan latihan, dan mengartikulasikan risiko kontaminasi sebelum airlock.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Urutan salah menerima feedback existing; kasus kontaminasi baru adalah draft, belum evaluasi resmi."
    ],
    "commonErrors": [
      "Memilih item PPE di luar urutan latihan.",
      "Melewatkan hand hygiene atau mirror/self-check.",
      "Mengabaikan kontak yang pada kasus tervalidasi dinyatakan berisiko."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Contoh ahli dan risiko' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Mengapa self-check diperlukan setelah seluruh item tampak sudah terpasang?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Mengapa self-check diperlukan setelah seluruh item tampak sudah terpasang?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "gowning",
        "slug": "wear_hairnet",
        "source": {
          "path": "src/stores/useGowningStore.ts",
          "symbol": "wearItem: (item) =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "gowning",
        "slug": "wear_mask",
        "source": {
          "path": "src/stores/useGowningStore.ts",
          "symbol": "wearItem: (item) =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "gowning",
        "slug": "wear_gown",
        "source": {
          "path": "src/stores/useGowningStore.ts",
          "symbol": "wearItem: (item) =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "gowning",
        "slug": "wear_gloves",
        "source": {
          "path": "src/stores/useGowningStore.ts",
          "symbol": "wearItem: (item) =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "gowning",
        "slug": "final_gowning_check",
        "source": {
          "path": "src/stores/useGowningStore.ts",
          "symbol": "passQuiz: () =>"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: GowningScene.canComplete: PASSED. passQuiz di store bukan pengganti rubrik; evidence final mensyaratkan item lengkap."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "airlock",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/GowningScene.tsx",
        "symbol": "GowningScene"
      },
      "supportingSources": [
        {
          "path": "src/stores/useGowningStore.ts",
          "symbol": "useGowningStore"
        },
        {
          "path": "src/stores/useGowningStore.ts",
          "symbol": "wearItem: (item) =>"
        },
        {
          "path": "src/stores/useGowningStore.ts",
          "symbol": "passQuiz: () =>"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/GowningScene.tsx",
      "equipment": [
        "Bangku pergantian alas kaki",
        "PPEPickup",
        "stasiun hand hygiene",
        "cermin",
        "ProductionDoor"
      ],
      "interaction": "PPEPickup/wearItem, urutan hand hygiene, mirror check, quiz, pintu; ViraGowningGuide.",
      "smartObjects": "Tidak ditemukan integrasi SmartObjectRegistry pada implementasi canonical ini; hotspot legacy bukan registry.",
      "proximity": "Discovery/interaksi legacy scene-specific; tidak ditemukan ProximityTracker engine canonical.",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "src/stores/useGowningStore.ts",
      "uiPrompts": "PPEPickup/wearItem, urutan hand hygiene, mirror check, quiz, pintu; ViraGowningGuide.",
      "machineStates": "ENTERED → SHOE_CHANGE → HAND_HYGIENE → PPE_HAIR → PPE_MASK → PPE_GOWN → PPE_GLOVES → MIRROR_CHECK → QUIZ → PASSED",
      "audio": "ViraGowningGuide memuat speech bubble teks; tidak ditemukan audio khusus di subtree Gowning.",
      "localCompletion": "GowningScene.canComplete: PASSED. passQuiz di store bukan pengganti rubrik; evidence final mensyaratkan item lengkap.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "Urutan PPE existing perlu validasi SOP, tidak ditetapkan ulang oleh storyboard.",
        "passQuiz lokal dapat mengubah PASSED; kelengkapan evidence dan hasil backend tetap berbeda.",
        "Tidak ada inspeksi komponen engine untuk pakaian; identifikasi PPE bukan Component Inspection."
      ]
    }
  },
  {
    "sceneId": "airlock",
    "sceneTitle": "Airlock",
    "learningPurpose": "Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Gowning, tujuan scene ini adalah Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor.",
    "learningObjectives": [
      "Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor.",
      "Mengartikulasikan alasan keputusan: Status belum siap berarti menunggu/memeriksa ulang, bukan mengarang angka tekanan yang dianggap aman.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Gowning; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/AirlockScene.tsx",
    "equipment": [
      "Pintu luar",
      "Pintu dalam",
      "indikator tekanan",
      "RulesBoard",
      "ChecklistPanel"
    ],
    "learningSteps": [
      {
        "stepId": "airlock.ld.01",
        "sequence": 1,
        "title": "Tujuan transisi",
        "learnerGoal": "Tujuan transisi dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "RulesBoard",
        "expectedAction": "Baca disiplin transisi dan bedakan status simulasi dari parameter industri tervalidasi.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa RulesBoard dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba membuka pintu dalam ketika pintu luar masih terbuka.",
          "Melanjutkan sebelum status stabil/READY.",
          "Membaca nilai pressure tanpa memeriksa status dan konteks.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "airlock.ld.02",
        "sequence": 2,
        "title": "Tutup pintu luar",
        "learnerGoal": "Tutup pintu luar dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "outer door",
        "expectedAction": "Masuk dan tutup pintu luar lewat closeDoorIn.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa outer door dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba membuka pintu dalam ketika pintu luar masih terbuka.",
          "Melanjutkan sebelum status stabil/READY.",
          "Membaca nilai pressure tanpa memeriksa status dan konteks.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "airlock",
            "slug": "close_outer_door",
            "source": {
              "path": "src/stores/useAirlockStore.ts",
              "symbol": "closeDoorIn: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "airlock.ld.03",
        "sequence": 3,
        "title": "Tunggu stabilisasi",
        "learnerGoal": "Tunggu stabilisasi dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "indikator / timer",
        "expectedAction": "Amati transisi finishStabilization; jangan menafsirkan timer latihan sebagai durasi SOP.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa indikator / timer dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba membuka pintu dalam ketika pintu luar masih terbuka.",
          "Melanjutkan sebelum status stabil/READY.",
          "Membaca nilai pressure tanpa memeriksa status dan konteks.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "airlock",
            "slug": "wait_stabilization",
            "source": {
              "path": "src/stores/useAirlockStore.ts",
              "symbol": "finishStabilization: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "airlock.ld.04",
        "sequence": 4,
        "title": "Periksa indikator",
        "learnerGoal": "Periksa indikator dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "PressureDisplayPanel",
        "expectedAction": "Gunakan aksi inspectPressure yang eksplisit setelah status mengizinkan.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa PressureDisplayPanel dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba membuka pintu dalam ketika pintu luar masih terbuka.",
          "Melanjutkan sebelum status stabil/READY.",
          "Membaca nilai pressure tanpa memeriksa status dan konteks.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "airlock",
            "slug": "check_pressure",
            "source": {
              "path": "src/scenes/AirlockScene.tsx",
              "symbol": "const inspectPressure"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "airlock.ld.05",
        "sequence": 5,
        "title": "Pintu tidak siap",
        "learnerGoal": "Pintu tidak siap dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "door interlock",
        "expectedAction": "Coba keputusan melalui aturan existing: pintu dalam tetap tertahan bila pintu luar terbuka atau phase belum READY.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa door interlock dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba membuka pintu dalam ketika pintu luar masih terbuka.",
          "Melanjutkan sebelum status stabil/READY.",
          "Membaca nilai pressure tanpa memeriksa status dan konteks.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "airlock.ld.06",
        "sequence": 6,
        "title": "Keluar ke koridor",
        "learnerGoal": "Keluar ke koridor dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "inner door",
        "expectedAction": "Selesaikan checklist/quiz lalu buka pintu dalam saat diizinkan.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa inner door dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba membuka pintu dalam ketika pintu luar masih terbuka.",
          "Melanjutkan sebelum status stabil/READY.",
          "Membaca nilai pressure tanpa memeriksa status dan konteks.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "airlock",
            "slug": "open_inner_door",
            "source": {
              "path": "src/stores/useAirlockStore.ts",
              "symbol": "openDoorOut: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "airlock.ld.07",
        "sequence": 7,
        "title": "Makna interlock",
        "learnerGoal": "Makna interlock dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Jelaskan perbedaan pintu dapat diklik, pintu boleh dibuka, dan izin transisi backend.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba membuka pintu dalam ketika pintu luar masih terbuka.",
          "Melanjutkan sebelum status stabil/READY.",
          "Membaca nilai pressure tanpa memeriksa status dan konteks.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menerapkan disiplin pintu dan menginterpretasikan indikator status simulasi sebelum masuk koridor.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Status belum siap berarti menunggu/memeriksa ulang, bukan mengarang angka tekanan yang dianggap aman."
    ],
    "commonErrors": [
      "Mencoba membuka pintu dalam ketika pintu luar masih terbuka.",
      "Melanjutkan sebelum status stabil/READY.",
      "Membaca nilai pressure tanpa memeriksa status dan konteks."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Tunggu stabilisasi' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Apa yang Anda lakukan jika pintu luar belum tertutup tetapi ingin membuka pintu dalam?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Apa yang Anda lakukan jika pintu luar belum tertutup tetapi ingin membuka pintu dalam?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "airlock",
        "slug": "close_outer_door",
        "source": {
          "path": "src/stores/useAirlockStore.ts",
          "symbol": "closeDoorIn: () =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "airlock",
        "slug": "check_pressure",
        "source": {
          "path": "src/scenes/AirlockScene.tsx",
          "symbol": "const inspectPressure"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "airlock",
        "slug": "wait_stabilization",
        "source": {
          "path": "src/stores/useAirlockStore.ts",
          "symbol": "finishStabilization: () =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "airlock",
        "slug": "open_inner_door",
        "source": {
          "path": "src/stores/useAirlockStore.ts",
          "symbol": "openDoorOut: () =>"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: AirlockScene.canComplete READY atau EXITING; backend tetap menuntut seluruh evidence snapshot termasuk open_inner_door."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "production_corridor",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/AirlockScene.tsx",
        "symbol": "AirlockScene"
      },
      "supportingSources": [
        {
          "path": "src/stores/useAirlockStore.ts",
          "symbol": "useAirlockStore"
        },
        {
          "path": "src/stores/useAirlockStore.ts",
          "symbol": "closeDoorIn: () =>"
        },
        {
          "path": "src/scenes/AirlockScene.tsx",
          "symbol": "const inspectPressure"
        },
        {
          "path": "src/stores/useAirlockStore.ts",
          "symbol": "finishStabilization: () =>"
        },
        {
          "path": "src/stores/useAirlockStore.ts",
          "symbol": "openDoorOut: () =>"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/AirlockScene.tsx",
      "equipment": [
        "Pintu luar",
        "Pintu dalam",
        "indikator tekanan",
        "RulesBoard",
        "ChecklistPanel"
      ],
      "interaction": "closeDoorIn, finishStabilization, inspectPressure, checklist/quiz, openDoorOut; pressure Smart Object read-only.",
      "smartObjects": "airlock.pressure_indicator.main; read-only, availableActions=[]",
      "proximity": "ProximityTracker indicator read-only",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "src/stores/useAirlockStore.ts",
      "uiPrompts": "closeDoorIn, finishStabilization, inspectPressure, checklist/quiz, openDoorOut; pressure Smart Object read-only.",
      "machineStates": "IDLE → ENTERING → STABILIZING → CHECKLIST → QUIZ → READY → EXITING",
      "audio": "airlockAudio.playAirlockSound memanggil /audio/airlock_*.mp3; public/audio tidak tersedia di checkpoint: placeholder gagal diam-diam, bukan audio selesai.",
      "localCompletion": "AirlockScene.canComplete READY atau EXITING; backend tetap menuntut seluruh evidence snapshot termasuk open_inner_door.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "Angka pressure/target di store adalah LEGACY_FIXTURE, bukan batas industri.",
        "Local canComplete READY lebih longgar daripada kumpulan evidence; jangan gunakan boolean UI sebagai official completion.",
        "Audio files belum ada; read-only proximity indicator tidak melakukan check_pressure."
      ]
    }
  },
  {
    "sceneId": "production_corridor",
    "sceneTitle": "Production Corridor",
    "learningPurpose": "Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Airlock, tujuan scene ini adalah Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi.",
    "learningObjectives": [
      "Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi.",
      "Mengartikulasikan alasan keputusan: Pilih rute berdasar tujuan aktivitas dan zonasi yang divalidasi, bukan warna petunjuk sebagai kunci jawaban.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Airlock; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/ProductionCorridorScene.tsx",
    "equipment": [
      "Koridor dan pintu area",
      "penanda zona",
      "checkpoint lintasan",
      "panel line clearance",
      "emergency exit hotspot"
    ],
    "learningSteps": [
      {
        "stepId": "production_corridor.ld.01",
        "sequence": 1,
        "title": "Briefing zona",
        "learnerGoal": "Briefing zona dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "Vira briefing / room_class",
        "expectedAction": "Baca penjelasan zonasi pada hotspot room_class.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa Vira briefing / room_class dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewati checkpoint personel di luar urutan.",
          "Menganggap berada dekat panel sama dengan memeriksa clearance.",
          "Tidak dapat menjelaskan tujuan rute yang dipilih.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "production_corridor",
            "slug": "identify_zones",
            "source": {
              "path": "src/scenes/ProductionCorridorScene.tsx",
              "symbol": "const handleOpenHotspot"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "production_corridor.ld.02",
        "sequence": 2,
        "title": "Jalur personel",
        "learnerGoal": "Jalur personel dengan alasan yang dapat dijelaskan",
        "type": "MOVE",
        "target": "ordered checkpoints",
        "expectedAction": "Lewati checkpoint secara berurutan; satu hotspot/proximity saja tidak menyelesaikan jalur.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa ordered checkpoints dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewati checkpoint personel di luar urutan.",
          "Menganggap berada dekat panel sama dengan memeriksa clearance.",
          "Tidak dapat menjelaskan tujuan rute yang dipilih.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "production_corridor",
            "slug": "follow_personnel_path",
            "source": {
              "path": "src/services/corridorActivity.ts",
              "symbol": "observePosition(x: number, z: number)"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "production_corridor.ld.03",
        "sequence": 3,
        "title": "Line clearance",
        "learnerGoal": "Line clearance dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "inspection acknowledgement",
        "expectedAction": "Lakukan aksi pemeriksaan clearance eksplisit, bukan sekadar berdiri di koridor.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa inspection acknowledgement dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewati checkpoint personel di luar urutan.",
          "Menganggap berada dekat panel sama dengan memeriksa clearance.",
          "Tidak dapat menjelaskan tujuan rute yang dipilih.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "production_corridor",
            "slug": "check_line_clearance",
            "source": {
              "path": "src/services/corridorActivity.ts",
              "symbol": "acknowledgeLineClearance()"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "production_corridor.ld.04",
        "sequence": 4,
        "title": "Temukan jalur keluar",
        "learnerGoal": "Temukan jalur keluar dengan alasan yang dapat dijelaskan",
        "type": "MOVE",
        "target": "emergency exit",
        "expectedAction": "Temukan dan lakukan aksi hotspot exit yang dipetakan existing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa emergency exit dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewati checkpoint personel di luar urutan.",
          "Menganggap berada dekat panel sama dengan memeriksa clearance.",
          "Tidak dapat menjelaskan tujuan rute yang dipilih.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "production_corridor",
            "slug": "find_emergency_exit",
            "source": {
              "path": "src/scenes/ProductionCorridorScene.tsx",
              "symbol": "const completeStep"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "production_corridor.ld.05",
        "sequence": 5,
        "title": "Pilih tujuan material",
        "learnerGoal": "Pilih tujuan material dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "peta perjalanan",
        "expectedAction": "Jelaskan mengapa perjalanan berikutnya menuju gudang bahan baku sebelum penimbangan.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa peta perjalanan dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewati checkpoint personel di luar urutan.",
          "Menganggap berada dekat panel sama dengan memeriksa clearance.",
          "Tidak dapat menjelaskan tujuan rute yang dipilih.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "production_corridor.ld.06",
        "sequence": 6,
        "title": "Alur dan risiko",
        "learnerGoal": "Alur dan risiko dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Bandingkan jalur yang Anda ambil dengan rencana; jangan memakai jumlah klik sebagai alasan sudah kompeten.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewati checkpoint personel di luar urutan.",
          "Menganggap berada dekat panel sama dengan memeriksa clearance.",
          "Tidak dapat menjelaskan tujuan rute yang dipilih.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan alur personel, zonasi, clearance, dan orientasi evakuasi dengan urutan produksi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Pilih rute berdasar tujuan aktivitas dan zonasi yang divalidasi, bukan warna petunjuk sebagai kunci jawaban."
    ],
    "commonErrors": [
      "Melewati checkpoint personel di luar urutan.",
      "Menganggap berada dekat panel sama dengan memeriksa clearance.",
      "Tidak dapat menjelaskan tujuan rute yang dipilih."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Line clearance' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Bagaimana Anda membedakan jalur personel, perpindahan bahan, dan jalur keluar?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Bagaimana Anda membedakan jalur personel, perpindahan bahan, dan jalur keluar?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "production_corridor",
        "slug": "identify_zones",
        "source": {
          "path": "src/scenes/ProductionCorridorScene.tsx",
          "symbol": "const handleOpenHotspot"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "production_corridor",
        "slug": "follow_personnel_path",
        "source": {
          "path": "src/services/corridorActivity.ts",
          "symbol": "observePosition(x: number, z: number)"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "production_corridor",
        "slug": "check_line_clearance",
        "source": {
          "path": "src/services/corridorActivity.ts",
          "symbol": "acknowledgeLineClearance()"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "production_corridor",
        "slug": "find_emergency_exit",
        "source": {
          "path": "src/scenes/ProductionCorridorScene.tsx",
          "symbol": "const completeStep"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: canFinishScene: briefing + minimum hotspot count + reflection; required backend evidence juga harus lengkap."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "raw_material_warehouse",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/ProductionCorridorScene.tsx",
        "symbol": "ProductionCorridorScene"
      },
      "supportingSources": [
        {
          "path": "src/scenes/ProductionCorridorScene.tsx",
          "symbol": "const handleOpenHotspot"
        },
        {
          "path": "src/services/corridorActivity.ts",
          "symbol": "observePosition(x: number, z: number)"
        },
        {
          "path": "src/services/corridorActivity.ts",
          "symbol": "acknowledgeLineClearance()"
        },
        {
          "path": "src/scenes/ProductionCorridorScene.tsx",
          "symbol": "const completeStep"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/ProductionCorridorScene.tsx",
      "equipment": [
        "Koridor dan pintu area",
        "penanda zona",
        "checkpoint lintasan",
        "panel line clearance",
        "emergency exit hotspot"
      ],
      "interaction": "Hotspot fasilitas, ordered camera-position checkpoints, explicit line-clearance action, refleksi; bukan Focus/Inspection engine.",
      "smartObjects": "Tidak ditemukan integrasi SmartObjectRegistry pada implementasi canonical ini; hotspot legacy bukan registry.",
      "proximity": "Ordered corridorActivity.observePosition, khusus scene; bukan Smart Object engine",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "React local state + src/services/corridorActivity.ts",
      "uiPrompts": "Hotspot fasilitas, ordered camera-position checkpoints, explicit line-clearance action, refleksi; bukan Focus/Inspection engine.",
      "machineStates": "briefingCompleted / visitedHotspots / ordered personnel path / reflectionCompleted",
      "audio": "Panel VIRA/briefing teks; tidak ditemukan audio scene khusus di subtree corridor yang ditelusuri.",
      "localCompletion": "canFinishScene: briefing + minimum hotspot count + reflection; required backend evidence juga harus lengkap.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "Hitungan hotspot bukan mastery navigasi/zona.",
        "Mobile guided shortcut dan jawaban refleksi otomatis ditemukan; tidak boleh diinterpretasikan praktik independen.",
        "handleWeighingDoor membuka posttest setelah success, bukan langsung route Weighing; metadata nextScene adalah raw_material_warehouse."
      ]
    }
  },
  {
    "sceneId": "raw_material_warehouse",
    "sceneTitle": "Raw Material Warehouse",
    "learningPurpose": "Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Production Corridor, tujuan scene ini adalah Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan.",
    "learningObjectives": [
      "Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan.",
      "Mengartikulasikan alasan keputusan: Tahan keputusan penggunaan bila identitas/status tidak konsisten; kewenangan release nyata tidak diberikan oleh scene.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Production Corridor; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/RawMaterialWarehouseScene.tsx",
    "equipment": [
      "Area receiving",
      "quarantine",
      "QC sampling",
      "released/reject-hold",
      "rak FEFO",
      "stock card",
      "monitor suhu/RH"
    ],
    "learningSteps": [
      {
        "stepId": "raw_material_warehouse.ld.01",
        "sequence": 1,
        "title": "Orientasi gudang",
        "learnerGoal": "Orientasi gudang dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "briefing",
        "expectedAction": "Mulai briefing gudang bahan baku.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa briefing dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan berdasarkan nama saja tanpa identitas/status.",
          "Menganggap released menghapus kebutuhan pemeriksaan masa berlaku.",
          "Memindahkan bahan tanpa catatan status/handoff yang konsisten.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "raw_material_warehouse",
            "slug": "raw-material-briefing",
            "source": {
              "path": "src/scenes/RawMaterialWarehouseScene.tsx",
              "symbol": "const handleBriefing"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "raw_material_warehouse.ld.02",
        "sequence": 2,
        "title": "Terima dan segregasi",
        "learnerGoal": "Terima dan segregasi dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "receiving / quarantine",
        "expectedAction": "Lakukan receiving lalu quarantine melalui kontrol proses existing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa receiving / quarantine dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan berdasarkan nama saja tanpa identitas/status.",
          "Menganggap released menghapus kebutuhan pemeriksaan masa berlaku.",
          "Memindahkan bahan tanpa catatan status/handoff yang konsisten.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "raw_material_warehouse",
            "slug": "raw-material-receiving",
            "source": {
              "path": "src/scenes/RawMaterialWarehouseScene.tsx",
              "symbol": "const handleProcessAction"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "raw_material_warehouse",
            "slug": "raw-material-quarantine",
            "source": {
              "path": "src/scenes/RawMaterialWarehouseScene.tsx",
              "symbol": "const handleProcessAction"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "raw_material_warehouse.ld.03",
        "sequence": 3,
        "title": "Status dan QC",
        "learnerGoal": "Status dan QC dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "QC / released / reject-hold",
        "expectedAction": "Periksa identitas/status; gunakan aksi sampling/release simulasi atau konfirmasi hold sesuai kasus yang tervalidasi.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa QC / released / reject-hold dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan berdasarkan nama saja tanpa identitas/status.",
          "Menganggap released menghapus kebutuhan pemeriksaan masa berlaku.",
          "Memindahkan bahan tanpa catatan status/handoff yang konsisten.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "raw_material_warehouse",
            "slug": "raw-material-qc-sampling",
            "source": {
              "path": "src/scenes/RawMaterialWarehouseScene.tsx",
              "symbol": "const handleProcessAction"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "raw_material_warehouse",
            "slug": "raw-material-release",
            "source": {
              "path": "src/scenes/RawMaterialWarehouseScene.tsx",
              "symbol": "const handleProcessAction"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "raw_material_warehouse",
            "slug": "raw-material-reject-hold",
            "source": {
              "path": "src/scenes/RawMaterialWarehouseScene.tsx",
              "symbol": "const handleChecklist"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "raw_material_warehouse.ld.04",
        "sequence": 4,
        "title": "Kondisi penyimpanan",
        "learnerGoal": "Kondisi penyimpanan dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "FEFO / stock card / suhu-RH",
        "expectedAction": "Periksa tiga aspek dan dokumentasikan hasil pada kontrol existing; nilai fixture bukan batas CPOB.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa FEFO / stock card / suhu-RH dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan berdasarkan nama saja tanpa identitas/status.",
          "Menganggap released menghapus kebutuhan pemeriksaan masa berlaku.",
          "Memindahkan bahan tanpa catatan status/handoff yang konsisten.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "raw_material_warehouse",
            "slug": "raw-material-fefo",
            "source": {
              "path": "src/scenes/RawMaterialWarehouseScene.tsx",
              "symbol": "const handleChecklist"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "raw_material_warehouse",
            "slug": "raw-material-stock-card",
            "source": {
              "path": "src/scenes/RawMaterialWarehouseScene.tsx",
              "symbol": "const handleChecklist"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "raw_material_warehouse",
            "slug": "raw-material-temp-rh",
            "source": {
              "path": "src/scenes/RawMaterialWarehouseScene.tsx",
              "symbol": "const handleChecklist"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "raw_material_warehouse.ld.05",
        "sequence": 5,
        "title": "Bahan kedaluwarsa",
        "learnerGoal": "Bahan kedaluwarsa dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "kasus expiry",
        "expectedAction": "Bandingkan status released dengan masa berlaku pada kasus dosen; jangan menganggap released otomatis layak dipakai selamanya.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa kasus expiry dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan berdasarkan nama saja tanpa identitas/status.",
          "Menganggap released menghapus kebutuhan pemeriksaan masa berlaku.",
          "Memindahkan bahan tanpa catatan status/handoff yang konsisten.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "raw_material_warehouse.ld.06",
        "sequence": 6,
        "title": "Handoff ke timbang",
        "learnerGoal": "Handoff ke timbang dengan alasan yang dapat dijelaskan",
        "type": "DOCUMENT",
        "target": "transfer-weighing",
        "expectedAction": "Konfirmasi transfer existing; rancangan berikutnya membawa identitas/status/referensi dokumen yang sama ke Weighing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa transfer-weighing dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan berdasarkan nama saja tanpa identitas/status.",
          "Menganggap released menghapus kebutuhan pemeriksaan masa berlaku.",
          "Memindahkan bahan tanpa catatan status/handoff yang konsisten.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "raw_material_warehouse",
            "slug": "raw-material-transfer-weighing",
            "source": {
              "path": "src/scenes/RawMaterialWarehouseScene.tsx",
              "symbol": "const handleProcessAction"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "raw_material_warehouse.ld.07",
        "sequence": 7,
        "title": "Alasan pemilihan bahan",
        "learnerGoal": "Alasan pemilihan bahan dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Jelaskan bukti status yang digunakan dan keputusan ketika bukti tidak lengkap.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan berdasarkan nama saja tanpa identitas/status.",
          "Menganggap released menghapus kebutuhan pemeriksaan masa berlaku.",
          "Memindahkan bahan tanpa catatan status/handoff yang konsisten.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Membedakan identitas dan status bahan, menyiapkan keputusan penggunaan/penahanan serta jejak dokumen menuju penimbangan.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Tahan keputusan penggunaan bila identitas/status tidak konsisten; kewenangan release nyata tidak diberikan oleh scene."
    ],
    "commonErrors": [
      "Memilih bahan berdasarkan nama saja tanpa identitas/status.",
      "Menganggap released menghapus kebutuhan pemeriksaan masa berlaku.",
      "Memindahkan bahan tanpa catatan status/handoff yang konsisten."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Status dan QC' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Informasi apa yang harus tetap sama ketika bahan berpindah ke ruang timbang?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Informasi apa yang harus tetap sama ketika bahan berpindah ke ruang timbang?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "raw_material_warehouse",
        "slug": "raw-material-briefing",
        "source": {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleBriefing"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "raw_material_warehouse",
        "slug": "raw-material-receiving",
        "source": {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleProcessAction"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "raw_material_warehouse",
        "slug": "raw-material-quarantine",
        "source": {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleProcessAction"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "raw_material_warehouse",
        "slug": "raw-material-qc-sampling",
        "source": {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleProcessAction"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "raw_material_warehouse",
        "slug": "raw-material-release",
        "source": {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleProcessAction"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "raw_material_warehouse",
        "slug": "raw-material-reject-hold",
        "source": {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleChecklist"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "raw_material_warehouse",
        "slug": "raw-material-fefo",
        "source": {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleChecklist"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "raw_material_warehouse",
        "slug": "raw-material-stock-card",
        "source": {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleChecklist"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "raw_material_warehouse",
        "slug": "raw-material-temp-rh",
        "source": {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleChecklist"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "raw_material_warehouse",
        "slug": "raw-material-transfer-weighing",
        "source": {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleProcessAction"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: completionReady: checklist lengkap + 3 jawaban mini-review + TRANSFER_READY; reviewComplete menghitung jawaban, tidak seluruh kebenaran."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "weighing",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/RawMaterialWarehouseScene.tsx",
        "symbol": "RawMaterialWarehouseScene"
      },
      "supportingSources": [
        {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleBriefing"
        },
        {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleProcessAction"
        },
        {
          "path": "src/scenes/RawMaterialWarehouseScene.tsx",
          "symbol": "const handleChecklist"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/RawMaterialWarehouseScene.tsx",
      "equipment": [
        "Area receiving",
        "quarantine",
        "QC sampling",
        "released/reject-hold",
        "rak FEFO",
        "stock card",
        "monitor suhu/RH"
      ],
      "interaction": "handleProcessAction, checklist eksplisit, knowledge hotspots dan mini-review; UI status bukan pembebasan batch nyata.",
      "smartObjects": "Tidak ditemukan integrasi SmartObjectRegistry pada implementasi canonical ini; hotspot legacy bukan registry.",
      "proximity": "Discovery/interaksi legacy scene-specific; tidak ditemukan ProximityTracker engine canonical.",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "React local warehouseState/checklistDone/selectedAnswers",
      "uiPrompts": "handleProcessAction, checklist eksplisit, knowledge hotspots dan mini-review; UI status bukan pembebasan batch nyata.",
      "machineStates": "RECEIVING / QUARANTINE / QC_SAMPLED / RELEASED / TRANSFER_READY / COMPLETED / WARNING",
      "audio": "Tidak ditemukan integrasi audio mesin/ruang khusus pada scene dan props yang diaudit.",
      "localCompletion": "completionReady: checklist lengkap + 3 jawaban mini-review + TRANSFER_READY; reviewComplete menghitung jawaban, tidak seluruh kebenaran.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "reviewComplete menghitung jumlah soal terjawab; salah tidak menghapus partisipasi. Completion bukan mastery.",
        "Expiry/status/temperatur/RH/FEFO tampil sebagai skenario; validasi konten diperlukan.",
        "Belum ada material/batch handoff immutable lintas scene."
      ]
    }
  },
  {
    "sceneId": "weighing",
    "sceneTitle": "Weighing",
    "learningPurpose": "Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Raw Material Warehouse, tujuan scene ini adalah Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar.",
    "learningObjectives": [
      "Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar.",
      "Mengartikulasikan alasan keputusan: Pilih menunda submit saat identitas/hasil belum cocok; jangan menambahkan batas numerik baru.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Raw Material Warehouse; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/WeighingRoomScene.tsx",
    "equipment": [
      "PrecisionScale",
      "weigh boat",
      "scoop",
      "material staging",
      "BatchRecordMonitor",
      "weighing table"
    ],
    "learningSteps": [
      {
        "stepId": "weighing.ld.01",
        "sequence": 1,
        "title": "Baca batch record",
        "learnerGoal": "Baca batch record dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "BatchRecordMonitor",
        "expectedAction": "Buka dokumen existing sebelum memilih bahan.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa BatchRecordMonitor dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan yang statusnya tidak sesuai.",
          "Menimbang sebelum tare/wadah siap.",
          "Submit record tanpa mencocokkan hasil dan dokumen.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "weighing",
            "slug": "check_batch_record",
            "source": {
              "path": "src/components/weighing/ui/WeighingUI.tsx",
              "symbol": "export const BatchRecordMonitor"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "weighing.ld.02",
        "sequence": 2,
        "title": "Pilih bahan",
        "learnerGoal": "Pilih bahan dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "material staging",
        "expectedAction": "Bandingkan identitas dan status pilihan dengan dokumen; jangan pilih bahan hanya berdasarkan warna.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa material staging dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan yang statusnya tidak sesuai.",
          "Menimbang sebelum tare/wadah siap.",
          "Submit record tanpa mencocokkan hasil dan dokumen.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "weighing",
            "slug": "select_material",
            "source": {
              "path": "src/scenes/WeighingRoomScene.tsx",
              "symbol": "if (selectedMaterial) {"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "weighing.ld.03",
        "sequence": 3,
        "title": "Siapkan dan tare",
        "learnerGoal": "Siapkan dan tare dengan alasan yang dapat dijelaskan",
        "type": "OPERATE",
        "target": "PrecisionScale",
        "expectedAction": "Nyalakan, tempatkan wadah, lalu tare melalui kontrol existing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa PrecisionScale dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan yang statusnya tidak sesuai.",
          "Menimbang sebelum tare/wadah siap.",
          "Submit record tanpa mencocokkan hasil dan dokumen.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "weighing",
            "slug": "tare_scale",
            "source": {
              "path": "src/scenes/WeighingRoomScene.tsx",
              "symbol": "if (isTared) {"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "weighing.ld.04",
        "sequence": 4,
        "title": "Timbang dan koreksi",
        "learnerGoal": "Timbang dan koreksi dengan alasan yang dapat dijelaskan",
        "type": "OPERATE",
        "target": "scoop / scale",
        "expectedAction": "Tambah/kurangi bahan hingga kondisi latihan terpenuhi; nilai toleransi adalah fixture.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa scoop / scale dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan yang statusnya tidak sesuai.",
          "Menimbang sebelum tare/wadah siap.",
          "Submit record tanpa mencocokkan hasil dan dokumen.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "weighing",
            "slug": "weigh_material",
            "source": {
              "path": "src/scenes/WeighingRoomScene.tsx",
              "symbol": "if (weighingStatus === 'PASS')"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "weighing.ld.05",
        "sequence": 5,
        "title": "Rekam hasil",
        "learnerGoal": "Rekam hasil dengan alasan yang dapat dijelaskan",
        "type": "DOCUMENT",
        "target": "batch record",
        "expectedAction": "Submit hasil lewat aksi dokumen existing, bukan melalui kunjungan hotspot.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa batch record dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan yang statusnya tidak sesuai.",
          "Menimbang sebelum tare/wadah siap.",
          "Submit record tanpa mencocokkan hasil dan dokumen.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "weighing",
            "slug": "submit_record",
            "source": {
              "path": "src/scenes/WeighingRoomScene.tsx",
              "symbol": "if (batchRecordSubmitted) {"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "weighing.ld.06",
        "sequence": 6,
        "title": "Selisih dan traceability",
        "learnerGoal": "Selisih dan traceability dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Jelaskan tindakan bila hasil/dokumen tidak cocok sebelum mengirim bahan ke Granulation.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memilih bahan yang statusnya tidak sesuai.",
          "Menimbang sebelum tare/wadah siap.",
          "Submit record tanpa mencocokkan hasil dan dokumen.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memilih bahan berdasarkan dokumen/status, melakukan tare dan penimbangan, serta merekam hasil tanpa menganggap toleransi fixture sebagai standar.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Pilih menunda submit saat identitas/hasil belum cocok; jangan menambahkan batas numerik baru."
    ],
    "commonErrors": [
      "Memilih bahan yang statusnya tidak sesuai.",
      "Menimbang sebelum tare/wadah siap.",
      "Submit record tanpa mencocokkan hasil dan dokumen."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Siapkan dan tare' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Mengapa tare dan identitas bahan perlu dicatat terpisah dari hasil akhir?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Mengapa tare dan identitas bahan perlu dicatat terpisah dari hasil akhir?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "weighing",
        "slug": "check_batch_record",
        "source": {
          "path": "src/components/weighing/ui/WeighingUI.tsx",
          "symbol": "export const BatchRecordMonitor"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "weighing",
        "slug": "select_material",
        "source": {
          "path": "src/scenes/WeighingRoomScene.tsx",
          "symbol": "if (selectedMaterial) {"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "weighing",
        "slug": "tare_scale",
        "source": {
          "path": "src/scenes/WeighingRoomScene.tsx",
          "symbol": "if (isTared) {"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "weighing",
        "slug": "weigh_material",
        "source": {
          "path": "src/scenes/WeighingRoomScene.tsx",
          "symbol": "if (weighingStatus === 'PASS')"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "weighing",
        "slug": "submit_record",
        "source": {
          "path": "src/scenes/WeighingRoomScene.tsx",
          "symbol": "if (batchRecordSubmitted) {"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: canFinishScene: briefing + materialIdentityChecked + weighingCompleted + batchRecordSubmitted + reflection."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "granulation",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/WeighingRoomScene.tsx",
        "symbol": "WeighingRoomScene"
      },
      "supportingSources": [
        {
          "path": "src/stores/useWeighingStore.ts",
          "symbol": "useWeighingStore"
        },
        {
          "path": "src/components/weighing/ui/WeighingUI.tsx",
          "symbol": "export const BatchRecordMonitor"
        },
        {
          "path": "src/scenes/WeighingRoomScene.tsx",
          "symbol": "if (selectedMaterial) {"
        },
        {
          "path": "src/scenes/WeighingRoomScene.tsx",
          "symbol": "if (isTared) {"
        },
        {
          "path": "src/scenes/WeighingRoomScene.tsx",
          "symbol": "if (weighingStatus === 'PASS')"
        },
        {
          "path": "src/scenes/WeighingRoomScene.tsx",
          "symbol": "if (batchRecordSubmitted) {"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/WeighingRoomScene.tsx",
      "equipment": [
        "PrecisionScale",
        "weigh boat",
        "scoop",
        "material staging",
        "BatchRecordMonitor",
        "weighing table"
      ],
      "interaction": "Buka BMR, pilih bahan, power/boat/tare/scoop/add/remove/submit; HandTrackingManager dan mobile actions.",
      "smartObjects": "Tidak ditemukan integrasi SmartObjectRegistry pada implementasi canonical ini; hotspot legacy bukan registry.",
      "proximity": "Discovery/interaksi legacy scene-specific; tidak ditemukan ProximityTracker engine canonical.",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "src/stores/useWeighingStore.ts",
      "uiPrompts": "Buka BMR, pilih bahan, power/boat/tare/scoop/add/remove/submit; HandTrackingManager dan mobile actions.",
      "machineStates": "intro → setup → material_selection → tare → weighing → submit → quiz → completed; WAITING / NEED_TARE / WEIGHING / UNDER / PASS / OVER / ERROR",
      "audio": "Tidak ditemukan audio timbangan khusus dalam scene/subtree yang diaudit; VIRA presentasi bukan bukti voice tersedia.",
      "localCompletion": "canFinishScene: briefing + materialIdentityChecked + weighingCompleted + batchRecordSubmitted + reflection.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "TargetWeight/tolerance, material names/codes/status adalah LEGACY_FIXTURE.",
        "Mobile shortcut mengubah store dan mengisi jawaban refleksi; belum setara pengambilan keputusan independen.",
        "HAND tracking source tersedia tetapi keberhasilan perangkat fisik belum diuji di LD."
      ]
    }
  },
  {
    "sceneId": "granulation",
    "sceneTitle": "Granulation",
    "learningPurpose": "Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Weighing, tujuan scene ini adalah Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses.",
    "learningObjectives": [
      "Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses.",
      "Mengartikulasikan alasan keputusan: Kasus hasil proses belum sesuai memerlukan alasan dan tindak lanjut; jangan mengasumsikan timer selesai berarti mutu terpenuhi.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Weighing; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/GranulationRoomScene.tsx",
    "equipment": [
      "HighShearGranulator",
      "FluidBedDryer",
      "SievingMachine",
      "binder station",
      "LOD/IPC/BMR panel"
    ],
    "learningSteps": [
      {
        "stepId": "granulation.ld.01",
        "sequence": 1,
        "title": "Line clearance",
        "learnerGoal": "Line clearance dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "process panel",
        "expectedAction": "Lakukan pemeriksaan clearance explicit.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa process panel dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menjalankan alat sebelum clearance/input siap.",
          "Menganggap timer selesai berarti hasil proses memenuhi kriteria.",
          "Menyerahkan granula tanpa catatan pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "granulation",
            "slug": "line_clearance",
            "source": {
              "path": "src/scenes/GranulationRoomScene.tsx",
              "symbol": "const handleProcessLineClearance"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "granulation.ld.02",
        "sequence": 2,
        "title": "Cocokkan input",
        "learnerGoal": "Cocokkan input dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "material / binder",
        "expectedAction": "Periksa kesiapan material sesuai panel existing sebelum menjalankan proses.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa material / binder dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menjalankan alat sebelum clearance/input siap.",
          "Menganggap timer selesai berarti hasil proses memenuhi kriteria.",
          "Menyerahkan granula tanpa catatan pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "granulation.ld.03",
        "sequence": 3,
        "title": "HSG dan wet sieve",
        "learnerGoal": "HSG dan wet sieve dengan alasan yang dapat dijelaskan",
        "type": "OPERATE",
        "target": "HighShearGranulator",
        "expectedAction": "Jalankan rangkaian existing sampai aksi wet sieve yang memetakan hsg_process.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa HighShearGranulator dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menjalankan alat sebelum clearance/input siap.",
          "Menganggap timer selesai berarti hasil proses memenuhi kriteria.",
          "Menyerahkan granula tanpa catatan pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "granulation",
            "slug": "hsg_process",
            "source": {
              "path": "src/scenes/GranulationRoomScene.tsx",
              "symbol": "const handleProcessWetSieve"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "granulation.ld.04",
        "sequence": 4,
        "title": "Pengeringan dan pemeriksaan",
        "learnerGoal": "Pengeringan dan pemeriksaan dengan alasan yang dapat dijelaskan",
        "type": "OPERATE",
        "target": "FluidBedDryer / LOD",
        "expectedAction": "Jalankan FBD dan lakukan CheckLod; evidence tidak berarti hasil LOD tervalidasi.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa FluidBedDryer / LOD dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menjalankan alat sebelum clearance/input siap.",
          "Menganggap timer selesai berarti hasil proses memenuhi kriteria.",
          "Menyerahkan granula tanpa catatan pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "granulation",
            "slug": "fbd_drying",
            "source": {
              "path": "src/scenes/GranulationRoomScene.tsx",
              "symbol": "const handleProcessCheckLod"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "granulation.ld.05",
        "sequence": 5,
        "title": "Catat hasil",
        "learnerGoal": "Catat hasil dengan alasan yang dapat dijelaskan",
        "type": "DOCUMENT",
        "target": "IPC/BMR",
        "expectedAction": "Selesaikan dry sieve dan submit catatan IPC/BMR.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa IPC/BMR dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menjalankan alat sebelum clearance/input siap.",
          "Menganggap timer selesai berarti hasil proses memenuhi kriteria.",
          "Menyerahkan granula tanpa catatan pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "granulation",
            "slug": "record_granulation",
            "source": {
              "path": "src/scenes/GranulationRoomScene.tsx",
              "symbol": "const handleProcessIpcBmr"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "granulation.ld.06",
        "sequence": 6,
        "title": "Hasil belum siap",
        "learnerGoal": "Hasil belum siap dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "kasus hasil proses",
        "expectedAction": "Bandingkan hasil dengan kriteria dosen yang kelak disetujui; pilih lanjut/koreksi/tahan beserta alasan.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa kasus hasil proses dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menjalankan alat sebelum clearance/input siap.",
          "Menganggap timer selesai berarti hasil proses memenuhi kriteria.",
          "Menyerahkan granula tanpa catatan pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "granulation.ld.07",
        "sequence": 7,
        "title": "Handoff granula",
        "learnerGoal": "Handoff granula dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Nyatakan status granula dan catatan yang harus ikut ke Final Mixing.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menjalankan alat sebelum clearance/input siap.",
          "Menganggap timer selesai berarti hasil proses memenuhi kriteria.",
          "Menyerahkan granula tanpa catatan pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan bahan ditimbang, operasi granulasi/pengeringan, keputusan pemeriksaan hasil, dan catatan proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Kasus hasil proses belum sesuai memerlukan alasan dan tindak lanjut; jangan mengasumsikan timer selesai berarti mutu terpenuhi."
    ],
    "commonErrors": [
      "Menjalankan alat sebelum clearance/input siap.",
      "Menganggap timer selesai berarti hasil proses memenuhi kriteria.",
      "Menyerahkan granula tanpa catatan pemeriksaan."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'HSG dan wet sieve' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Catatan apa yang dibutuhkan operator Final Mixing dari proses ini?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Catatan apa yang dibutuhkan operator Final Mixing dari proses ini?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "granulation",
        "slug": "line_clearance",
        "source": {
          "path": "src/scenes/GranulationRoomScene.tsx",
          "symbol": "const handleProcessLineClearance"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "granulation",
        "slug": "hsg_process",
        "source": {
          "path": "src/scenes/GranulationRoomScene.tsx",
          "symbol": "const handleProcessWetSieve"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "granulation",
        "slug": "fbd_drying",
        "source": {
          "path": "src/scenes/GranulationRoomScene.tsx",
          "symbol": "const handleProcessCheckLod"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "granulation",
        "slug": "record_granulation",
        "source": {
          "path": "src/scenes/GranulationRoomScene.tsx",
          "symbol": "const handleProcessIpcBmr"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: canFinishScene: briefing + step completed/workflowCompleted + reflection; official completion tetap backend."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "final_mixing",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/GranulationRoomScene.tsx",
        "symbol": "GranulationRoomScene"
      },
      "supportingSources": [
        {
          "path": "src/stores/useGranulationStore.ts",
          "symbol": "useGranulationStore"
        },
        {
          "path": "src/scenes/GranulationRoomScene.tsx",
          "symbol": "const handleProcessLineClearance"
        },
        {
          "path": "src/scenes/GranulationRoomScene.tsx",
          "symbol": "const handleProcessWetSieve"
        },
        {
          "path": "src/scenes/GranulationRoomScene.tsx",
          "symbol": "const handleProcessCheckLod"
        },
        {
          "path": "src/scenes/GranulationRoomScene.tsx",
          "symbol": "const handleProcessIpcBmr"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/GranulationRoomScene.tsx",
      "equipment": [
        "HighShearGranulator",
        "FluidBedDryer",
        "SievingMachine",
        "binder station",
        "LOD/IPC/BMR panel"
      ],
      "interaction": "Panel proses berurutan, hotspot alat, mesin HSG/FBD/sieve dan pemeriksaan LOD/IPC/BMR.",
      "smartObjects": "Tidak ditemukan integrasi SmartObjectRegistry pada implementasi canonical ini; hotspot legacy bukan registry.",
      "proximity": "Discovery/interaksi legacy scene-specific; tidak ditemukan ProximityTracker engine canonical.",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "src/stores/useGranulationStore.ts + local workflow state",
      "uiPrompts": "Panel proses berurutan, hotspot alat, mesin HSG/FBD/sieve dan pemeriksaan LOD/IPC/BMR.",
      "machineStates": "Workflow line-clearance → material/HSG setup → binder/HSG → wet sieve → FBD → LOD → dry sieve → IPC/BMR; store gates canProceedTo",
      "audio": "ProceduralGranulationAudio pada scene: ambience/HSG/FBD dan cue; implementasi audio prosedural, bukan rekaman mesin tervalidasi.",
      "localCompletion": "canFinishScene: briefing + step completed/workflowCompleted + reflection; official completion tetap backend.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "Scene monolitik ~2.6k baris; framework apprenticeship belum operasional seragam.",
        "Nilai proses/LOD dan respon QC adalah fixture, belum rubrik akademik.",
        "Mobile shortcut/refleksi otomatis ditemukan."
      ]
    }
  },
  {
    "sceneId": "final_mixing",
    "sceneTitle": "Final Mixing",
    "learningPurpose": "Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Granulation, tujuan scene ini adalah Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting.",
    "learningObjectives": [
      "Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting.",
      "Mengartikulasikan alasan keputusan: Jangan memulai mixing sebelum verifikasi input dan readiness alat; jangan menganggap loop selesai sebagai bukti homogenitas tervalidasi.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Granulation; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/FinalMixingRoomScene.tsx",
    "equipment": [
      "IBCBlender",
      "granule/excipient containers",
      "safety guard/clamp",
      "BMR panel",
      "transfer-out area"
    ],
    "learningSteps": [
      {
        "stepId": "final_mixing.ld.01",
        "sequence": 1,
        "title": "Verifikasi bahan",
        "learnerGoal": "Verifikasi bahan dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "material controls",
        "expectedAction": "Verifikasi bahan existing satu per satu dengan dokumen.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa material controls dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memuat input sebelum verifikasi.",
          "Mencoba operasi sebelum clamp/guard siap.",
          "Menyamakan mixing selesai dengan bukti homogenitas tanpa pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "final_mixing",
            "slug": "check_material",
            "source": {
              "path": "src/stores/useMixingStore.ts",
              "symbol": "verifyMaterial: (id) =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "final_mixing.ld.02",
        "sequence": 2,
        "title": "Muat granula",
        "learnerGoal": "Muat granula dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "blender load control",
        "expectedAction": "Lakukan load granules eksplisit.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa blender load control dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memuat input sebelum verifikasi.",
          "Mencoba operasi sebelum clamp/guard siap.",
          "Menyamakan mixing selesai dengan bukti homogenitas tanpa pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "final_mixing",
            "slug": "load_granules",
            "source": {
              "path": "src/stores/useMixingStore.ts",
              "symbol": "loadGranules: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "final_mixing.ld.03",
        "sequence": 3,
        "title": "Tambahkan eksipien",
        "learnerGoal": "Tambahkan eksipien dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "addExcipient",
        "expectedAction": "Lakukan penambahan melalui kontrol existing; daftar bahan bukan resep yang disetujui oleh LD.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa addExcipient dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memuat input sebelum verifikasi.",
          "Mencoba operasi sebelum clamp/guard siap.",
          "Menyamakan mixing selesai dengan bukti homogenitas tanpa pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "final_mixing",
            "slug": "add_lubricant",
            "source": {
              "path": "src/stores/useMixingStore.ts",
              "symbol": "addExcipient: (type) =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "final_mixing.ld.04",
        "sequence": 4,
        "title": "Kesiapan dan mixing",
        "learnerGoal": "Kesiapan dan mixing dengan alasan yang dapat dijelaskan",
        "type": "OPERATE",
        "target": "IBCBlender / guard / clamp",
        "expectedAction": "Penuhi kesiapan, jalankan mixing dan amati status/timer existing sampai aktivitas mixed.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa IBCBlender / guard / clamp dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memuat input sebelum verifikasi.",
          "Mencoba operasi sebelum clamp/guard siap.",
          "Menyamakan mixing selesai dengan bukti homogenitas tanpa pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "final_mixing",
            "slug": "run_mixing",
            "source": {
              "path": "src/stores/useMixingStore.ts",
              "symbol": "const recorded = activity.mark('mixed'"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "final_mixing.ld.05",
        "sequence": 5,
        "title": "Catatan dan transfer",
        "learnerGoal": "Catatan dan transfer dengan alasan yang dapat dijelaskan",
        "type": "DOCUMENT",
        "target": "recordData / transfer out",
        "expectedAction": "Submit record eksplisit, lalu siapkan handoff final blend.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa recordData / transfer out dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memuat input sebelum verifikasi.",
          "Mencoba operasi sebelum clamp/guard siap.",
          "Menyamakan mixing selesai dengan bukti homogenitas tanpa pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "final_mixing",
            "slug": "record_mixing",
            "source": {
              "path": "src/stores/useMixingStore.ts",
              "symbol": "recordData: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "final_mixing.ld.06",
        "sequence": 6,
        "title": "Kesiapan kompresi",
        "learnerGoal": "Kesiapan kompresi dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Sebutkan identitas, status, dan catatan blend yang harus dibawa ke Tabletting.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memuat input sebelum verifikasi.",
          "Mencoba operasi sebelum clamp/guard siap.",
          "Menyamakan mixing selesai dengan bukti homogenitas tanpa pemeriksaan.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi input, menjalankan mixing dengan urutan yang terkontrol, lalu mendokumentasikan final blend untuk Tabletting.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Jangan memulai mixing sebelum verifikasi input dan readiness alat; jangan menganggap loop selesai sebagai bukti homogenitas tervalidasi."
    ],
    "commonErrors": [
      "Memuat input sebelum verifikasi.",
      "Mencoba operasi sebelum clamp/guard siap.",
      "Menyamakan mixing selesai dengan bukti homogenitas tanpa pemeriksaan."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Tambahkan eksipien' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Apa beda menyelesaikan mixing dan menyatakan final blend layak untuk proses berikutnya?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Apa beda menyelesaikan mixing dan menyatakan final blend layak untuk proses berikutnya?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "final_mixing",
        "slug": "check_material",
        "source": {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "verifyMaterial: (id) =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "final_mixing",
        "slug": "load_granules",
        "source": {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "loadGranules: () =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "final_mixing",
        "slug": "add_lubricant",
        "source": {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "addExcipient: (type) =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "final_mixing",
        "slug": "run_mixing",
        "source": {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "const recorded = activity.mark('mixed'"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "final_mixing",
        "slug": "record_mixing",
        "source": {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "recordData: () =>"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: mixingCompleted + transferOutCompleted + ipcBmrCompleted, briefing dan reflection."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "tabletting",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/FinalMixingRoomScene.tsx",
        "symbol": "FinalMixingRoomScene"
      },
      "supportingSources": [
        {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "useMixingStore"
        },
        {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "verifyMaterial: (id) =>"
        },
        {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "loadGranules: () =>"
        },
        {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "addExcipient: (type) =>"
        },
        {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "const recorded = activity.mark('mixed'"
        },
        {
          "path": "src/stores/useMixingStore.ts",
          "symbol": "recordData: () =>"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/FinalMixingRoomScene.tsx",
      "equipment": [
        "IBCBlender",
        "granule/excipient containers",
        "safety guard/clamp",
        "BMR panel",
        "transfer-out area"
      ],
      "interaction": "verifyMaterial, loadGranules, addExcipient, clamp/guard, start/stop/timer, recordData; IndustrialInstructor contextual text.",
      "smartObjects": "Tidak ditemukan integrasi SmartObjectRegistry pada implementasi canonical ini; hotspot legacy bukan registry.",
      "proximity": "IndustrialInstructor distance-based narration legacy",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "src/stores/useMixingStore.ts",
      "uiPrompts": "verifyMaterial, loadGranules, addExcipient, clamp/guard, start/stop/timer, recordData; IndustrialInstructor contextual text.",
      "machineStates": "IDLE / RUNNING / COMPLETED / ERROR; CHECK_MATERIAL → LOAD_GRANULES → ADD_MG_STEARATE → ADD_AEROSIL → LOCK_SAFETY → START_MIXING → RECORD_BMR → TRANSFER_OUT",
      "audio": "MixingMachine.createFinalMixerAudio: state-aware motor/rumble; audio source ada, bukan verifikasi pendengaran/perangkat LD.",
      "localCompletion": "mixingCompleted + transferOutCompleted + ipcBmrCompleted, briefing dan reflection.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "Daftar eksipien/formulasi/timing adalah content validation item.",
        "Instruktur proximity teks legacy berbeda dari SmartObject engine.",
        "recordData berbeda dari generic workflow completion; preserve lima dedicated actions."
      ]
    }
  },
  {
    "sceneId": "tabletting",
    "sceneTitle": "Tabletting",
    "learningPurpose": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Final Mixing, tujuan scene ini adalah Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
    "learningObjectives": [
      "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
      "Mengartikulasikan alasan keputusan: Pilih STOP sebelum membuka akses; tidak membuat skenario scored baru. QC/IPC memerlukan konten dan rubrik disetujui.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Final Mixing; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/TablettingRoomScene.tsx",
    "equipment": [
      "Final Blend bin/closed transfer/receiver",
      "Hopper/Feed",
      "Turret",
      "upper/lower punches",
      "pre/main compression",
      "ejection/take-off/discharge",
      "deduster",
      "metal detector ACCEPT/REJECT",
      "guard",
      "HMI/stack light"
    ],
    "learningSteps": [
      {
        "stepId": "tabletting.ld.01",
        "sequence": 1,
        "title": "Terima final blend",
        "learnerGoal": "Terima final blend dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "transfer / receiver / hopper",
        "expectedAction": "Telusuri closed transfer visual dari blend ke hopper; ini bukan evidence tersendiri.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa transfer / receiver / hopper dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba START saat guard terbuka.",
          "Mencoba membuka guard saat RUNNING.",
          "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
          "Menganggap inspeksi komponen menyelesaikan IPC/BMR.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "tabletting.ld.02",
        "sequence": 2,
        "title": "Kenali mesin aman",
        "learnerGoal": "Kenali mesin aman dengan alasan yang dapat dijelaskan",
        "type": "INSPECT",
        "target": "guard / 11 components",
        "expectedAction": "Saat OFF buka guard jika perlu, pilih Anatomy secara sadar dan inspeksi komponen; kembali tanpa mengubah mesin.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa guard / 11 components dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba START saat guard terbuka.",
          "Mencoba membuka guard saat RUNNING.",
          "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
          "Menganggap inspeksi komponen menyelesaikan IPC/BMR.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "tabletting.ld.03",
        "sequence": 3,
        "title": "Setup mesin",
        "learnerGoal": "Setup mesin dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "tooling / parameters",
        "expectedAction": "Periksa setup existing, gunakan handleSetCompressionParams; nilai adalah PARAMETER SIMULASI.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa tooling / parameters dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba START saat guard terbuka.",
          "Mencoba membuka guard saat RUNNING.",
          "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
          "Menganggap inspeksi komponen menyelesaikan IPC/BMR.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "tabletting",
            "slug": "machine_setup",
            "source": {
              "path": "src/scenes/TablettingRoomScene.tsx",
              "symbol": "const handleSetCompressionParams"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "tabletting.ld.04",
        "sequence": 4,
        "title": "Mulai dengan guard tertutup",
        "learnerGoal": "Mulai dengan guard tertutup dengan alasan yang dapat dijelaskan",
        "type": "OPERATE",
        "target": "HMI START",
        "expectedAction": "START melalui handleStartPress; guard terbuka menahan START. Dengarkan cue sebagai feedback, bukan nilai.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa HMI START dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba START saat guard terbuka.",
          "Mencoba membuka guard saat RUNNING.",
          "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
          "Menganggap inspeksi komponen menyelesaikan IPC/BMR.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "tabletting",
            "slug": "compression",
            "source": {
              "path": "src/scenes/TablettingRoomScene.tsx",
              "symbol": "const handleStartPress"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "tabletting.ld.05",
        "sequence": 5,
        "title": "Urutan mekanik",
        "learnerGoal": "Urutan mekanik dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "Turret / punches / compression",
        "expectedAction": "Ikuti feed → turret → pre-compression → main compression → lower-punch ejection → take-off → discharge.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa Turret / punches / compression dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba START saat guard terbuka.",
          "Mencoba membuka guard saat RUNNING.",
          "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
          "Menganggap inspeksi komponen menyelesaikan IPC/BMR.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "tabletting.ld.06",
        "sequence": 6,
        "title": "Keluaran downstream",
        "learnerGoal": "Keluaran downstream dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "Deduster / Metal Detector",
        "expectedAction": "Amati aliran representatif ke deduster dan ACCEPT; jalur REJECT tersedia sebagai konsep untuk skenario kelak.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa Deduster / Metal Detector dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba START saat guard terbuka.",
          "Mencoba membuka guard saat RUNNING.",
          "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
          "Menganggap inspeksi komponen menyelesaikan IPC/BMR.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "tabletting.ld.07",
        "sequence": 7,
        "title": "Pemeriksaan IPC",
        "learnerGoal": "Pemeriksaan IPC dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "IPC panel",
        "expectedAction": "Lakukan check eksplisit lewat handleCompleteIpc; hasil fixture bukan sertifikat mutu.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa IPC panel dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba START saat guard terbuka.",
          "Mencoba membuka guard saat RUNNING.",
          "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
          "Menganggap inspeksi komponen menyelesaikan IPC/BMR.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "tabletting",
            "slug": "ipc_check",
            "source": {
              "path": "src/scenes/TablettingRoomScene.tsx",
              "symbol": "const handleCompleteIpc"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "tabletting.ld.08",
        "sequence": 8,
        "title": "Catat Tabletting",
        "learnerGoal": "Catat Tabletting dengan alasan yang dapat dijelaskan",
        "type": "DOCUMENT",
        "target": "BMR",
        "expectedAction": "Submit catatan lewat handleCompleteBmr.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa BMR dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba START saat guard terbuka.",
          "Mencoba membuka guard saat RUNNING.",
          "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
          "Menganggap inspeksi komponen menyelesaikan IPC/BMR.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "tabletting",
            "slug": "record_tabletting",
            "source": {
              "path": "src/scenes/TablettingRoomScene.tsx",
              "symbol": "const handleCompleteBmr"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "tabletting.ld.09",
        "sequence": 9,
        "title": "Risiko akses guard",
        "learnerGoal": "Risiko akses guard dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "HMI / guard",
        "expectedAction": "Bandingkan START saat guard terbuka dan usaha membuka ketika RUNNING, menggunakan interlock existing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa HMI / guard dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba START saat guard terbuka.",
          "Mencoba membuka guard saat RUNNING.",
          "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
          "Menganggap inspeksi komponen menyelesaikan IPC/BMR.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "tabletting.ld.10",
        "sequence": 10,
        "title": "Hubungkan mutu dan keputusan",
        "learnerGoal": "Hubungkan mutu dan keputusan dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Jelaskan mengapa keluaran tablet/ACCEPT visual belum cukup untuk menetapkan mutu atau mastery.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Mencoba START saat guard terbuka.",
          "Mencoba membuka guard saat RUNNING.",
          "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
          "Menganggap inspeksi komponen menyelesaikan IPC/BMR.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menjelaskan jalur kompresi tablet, mengoperasikan model interlock/HMI, menghubungkan pemeriksaan IPC dengan catatan dan keluaran proses.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Pilih STOP sebelum membuka akses; tidak membuat skenario scored baru. QC/IPC memerlukan konten dan rubrik disetujui."
    ],
    "commonErrors": [
      "Mencoba START saat guard terbuka.",
      "Mencoba membuka guard saat RUNNING.",
      "Menyamakan aliran ACCEPT/keluaran visual dengan keputusan mutu.",
      "Menganggap inspeksi komponen menyelesaikan IPC/BMR."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Setup mesin' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Bagaimana Anda membedakan proses tampak berjalan, evidence diterima, dan mutu produk telah dinilai?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Bagaimana Anda membedakan proses tampak berjalan, evidence diterima, dan mutu produk telah dinilai?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "tabletting",
        "slug": "machine_setup",
        "source": {
          "path": "src/scenes/TablettingRoomScene.tsx",
          "symbol": "const handleSetCompressionParams"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "tabletting",
        "slug": "compression",
        "source": {
          "path": "src/scenes/TablettingRoomScene.tsx",
          "symbol": "const handleStartPress"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "tabletting",
        "slug": "ipc_check",
        "source": {
          "path": "src/scenes/TablettingRoomScene.tsx",
          "symbol": "const handleCompleteIpc"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "tabletting",
        "slug": "record_tabletting",
        "source": {
          "path": "src/scenes/TablettingRoomScene.tsx",
          "symbol": "const handleCompleteBmr"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: briefing + workflow/bmr + ipcChecked + batchRecordCompleted + reflection; isVerifiedCompletion backend mandatory."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "coating",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/TablettingRoomScene.tsx",
        "symbol": "TablettingRoomScene"
      },
      "supportingSources": [
        {
          "path": "src/stores/useTablettingStore.ts",
          "symbol": "useTablettingStore"
        },
        {
          "path": "src/scenes/TablettingRoomScene.tsx",
          "symbol": "const handleSetCompressionParams"
        },
        {
          "path": "src/scenes/TablettingRoomScene.tsx",
          "symbol": "const handleStartPress"
        },
        {
          "path": "src/scenes/TablettingRoomScene.tsx",
          "symbol": "const handleCompleteIpc"
        },
        {
          "path": "src/scenes/TablettingRoomScene.tsx",
          "symbol": "const handleCompleteBmr"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/TablettingRoomScene.tsx",
      "equipment": [
        "Final Blend bin/closed transfer/receiver",
        "Hopper/Feed",
        "Turret",
        "upper/lower punches",
        "pre/main compression",
        "ejection/take-off/discharge",
        "deduster",
        "metal detector ACCEPT/REJECT",
        "guard",
        "HMI/stack light"
      ],
      "interaction": "Hero GLB machine, CCW process, guard interlock, HMI, Anatomy, 11 ComponentRegistry targets, proximity/occlusion, read-only inspection.",
      "smartObjects": "Tablet Press + downstreamDescriptor Deduster/Metal Detector; component registries read-only",
      "proximity": "TablettingHotspotLayer dan Smart Object bridge, distance/context/occlusion",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "11 source-supported TABLETTING_COMPONENTS melalui engine existing",
      "procedureStore": "src/stores/useTablettingStore.ts",
      "uiPrompts": "Hero GLB machine, CCW process, guard interlock, HMI, Anatomy, 11 ComponentRegistry targets, proximity/occlusion, read-only inspection.",
      "machineStates": "MachineStatus OFF / READY / RUNNING / WARNING (STOP action, not a STOPPED enum); guard CLOSED / OPENING / OPEN / CLOSING; independent WORLD / INSPECTION context",
      "audio": "TablettingAudioScene → TablettingSpatialAudio + SimulationAudioPlayback: local recorded layers + synthesis; gesture unlock, mute/volume, spatial state sync. Recorded lathe layer is a proxy, not authentic tablet-press recording claim.",
      "localCompletion": "briefing + workflow/bmr + ipcChecked + batchRecordCompleted + reflection; isVerifiedCompletion backend mandatory.",
      "visualMaturity": "GOLDEN_CANDIDATE_V0_9; TECHNICALLY_ACCEPTED; VISUALLY_NOT_FINAL (status Owner/PM, bukan penilaian visual baru LD).",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "GOLDEN_CANDIDATE_V0_9 / TECHNICALLY_ACCEPTED / VISUALLY_NOT_FINAL; no new visual acceptance here.",
        "11 descriptors names/source geometry exist; shortFunction/learningFocus null, validation required.",
        "Guard is educational, not certified safety; Reject is future scenario, no scored contamination.",
        "Mobile reflection shortcut remains; audio/device quality still requires physical/Owner review."
      ]
    }
  },
  {
    "sceneId": "coating",
    "sceneTitle": "Coating",
    "learningPurpose": "Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Tabletting, tujuan scene ini adalah Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging.",
    "learningObjectives": [
      "Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging.",
      "Mengartikulasikan alasan keputusan: Hasil tidak sesuai pada kasus kelak memerlukan review/koreksi; jangan mengarang batas weight gain atau suhu.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Tabletting; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/CoatingRoomScene.tsx",
    "equipment": [
      "TabletCoatingMachine",
      "SolutionTank",
      "PumpStation/solution line",
      "production bins",
      "QC table",
      "BmrSopStation"
    ],
    "learningSteps": [
      {
        "stepId": "coating.ld.01",
        "sequence": 1,
        "title": "Verifikasi input",
        "learnerGoal": "Verifikasi input dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "material / clearance",
        "expectedAction": "Periksa tablet input dan kesiapan area/alat melalui kontrol existing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa material / clearance dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memulai tanpa preparation atau loading eksplisit.",
          "Menganggap mesin selesai otomatis berarti QC dilakukan.",
          "Menggunakan hasil fixture sebagai batas industri tanpa sumber.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "coating.ld.02",
        "sequence": 2,
        "title": "Siapkan larutan",
        "learnerGoal": "Siapkan larutan dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "SolutionTank / prepareSolution",
        "expectedAction": "Lakukan aksi preparation eksplisit.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa SolutionTank / prepareSolution dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memulai tanpa preparation atau loading eksplisit.",
          "Menganggap mesin selesai otomatis berarti QC dilakukan.",
          "Menggunakan hasil fixture sebagai batas industri tanpa sumber.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "coating",
            "slug": "prepare_solution",
            "source": {
              "path": "src/stores/useCoatingStore.ts",
              "symbol": "prepareSolution: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "coating.ld.03",
        "sequence": 3,
        "title": "Muat tablet",
        "learnerGoal": "Muat tablet dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "loadTablets",
        "expectedAction": "Lakukan loading tablet eksplisit, bukan sekadar berpindah fase.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa loadTablets dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memulai tanpa preparation atau loading eksplisit.",
          "Menganggap mesin selesai otomatis berarti QC dilakukan.",
          "Menggunakan hasil fixture sebagai batas industri tanpa sumber.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "coating",
            "slug": "load_tablets",
            "source": {
              "path": "src/stores/useCoatingStore.ts",
              "symbol": "loadTablets: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "coating.ld.04",
        "sequence": 4,
        "title": "Jalankan coating",
        "learnerGoal": "Jalankan coating dengan alasan yang dapat dijelaskan",
        "type": "OPERATE",
        "target": "startAll / pan / spray",
        "expectedAction": "Lakukan operasi existing dan amati pengeringan/status.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa startAll / pan / spray dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memulai tanpa preparation atau loading eksplisit.",
          "Menganggap mesin selesai otomatis berarti QC dilakukan.",
          "Menggunakan hasil fixture sebagai batas industri tanpa sumber.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "coating",
            "slug": "run_coating",
            "source": {
              "path": "src/stores/useCoatingStore.ts",
              "symbol": "startAll: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "coating.ld.05",
        "sequence": 5,
        "title": "Periksa hasil",
        "learnerGoal": "Periksa hasil dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "performQC",
        "expectedAction": "Lakukan QC check eksplisit, tidak otomatis saat mesin selesai.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa performQC dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memulai tanpa preparation atau loading eksplisit.",
          "Menganggap mesin selesai otomatis berarti QC dilakukan.",
          "Menggunakan hasil fixture sebagai batas industri tanpa sumber.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "coating",
            "slug": "coating_qc",
            "source": {
              "path": "src/stores/useCoatingStore.ts",
              "symbol": "performQC: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "coating.ld.06",
        "sequence": 6,
        "title": "Catat dan handoff",
        "learnerGoal": "Catat dan handoff dengan alasan yang dapat dijelaskan",
        "type": "DOCUMENT",
        "target": "BmrSopStation",
        "expectedAction": "Gunakan dokumentasi existing; rancangan handoff mempertahankan identitas tablet ke Blistering.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa BmrSopStation dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memulai tanpa preparation atau loading eksplisit.",
          "Menganggap mesin selesai otomatis berarti QC dilakukan.",
          "Menggunakan hasil fixture sebagai batas industri tanpa sumber.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "coating.ld.07",
        "sequence": 7,
        "title": "Makna QC",
        "learnerGoal": "Makna QC dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Jelaskan mengapa animasi selesai dan angka QC fixture tidak otomatis menyatakan produk layak.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Memulai tanpa preparation atau loading eksplisit.",
          "Menganggap mesin selesai otomatis berarti QC dilakukan.",
          "Menggunakan hasil fixture sebagai batas industri tanpa sumber.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menyiapkan tablet dan larutan, menjalankan coating, memeriksa hasil, serta menjelaskan konsekuensi keputusan sebelum packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Hasil tidak sesuai pada kasus kelak memerlukan review/koreksi; jangan mengarang batas weight gain atau suhu."
    ],
    "commonErrors": [
      "Memulai tanpa preparation atau loading eksplisit.",
      "Menganggap mesin selesai otomatis berarti QC dilakukan.",
      "Menggunakan hasil fixture sebagai batas industri tanpa sumber."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Muat tablet' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Informasi hasil coating apa yang perlu diketahui bagian packaging?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Informasi hasil coating apa yang perlu diketahui bagian packaging?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "coating",
        "slug": "prepare_solution",
        "source": {
          "path": "src/stores/useCoatingStore.ts",
          "symbol": "prepareSolution: () =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "coating",
        "slug": "load_tablets",
        "source": {
          "path": "src/stores/useCoatingStore.ts",
          "symbol": "loadTablets: () =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "coating",
        "slug": "run_coating",
        "source": {
          "path": "src/stores/useCoatingStore.ts",
          "symbol": "startAll: () =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "coating",
        "slug": "coating_qc",
        "source": {
          "path": "src/stores/useCoatingStore.ts",
          "symbol": "performQC: () =>"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: briefing + qcPerformed + qcSamplingChecked + documentationCompleted + reflection."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "blistering",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/CoatingRoomScene.tsx",
        "symbol": "CoatingRoomScene"
      },
      "supportingSources": [
        {
          "path": "src/stores/useCoatingStore.ts",
          "symbol": "useCoatingStore"
        },
        {
          "path": "src/stores/useCoatingStore.ts",
          "symbol": "prepareSolution: () =>"
        },
        {
          "path": "src/stores/useCoatingStore.ts",
          "symbol": "loadTablets: () =>"
        },
        {
          "path": "src/stores/useCoatingStore.ts",
          "symbol": "startAll: () =>"
        },
        {
          "path": "src/stores/useCoatingStore.ts",
          "symbol": "performQC: () =>"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/CoatingRoomScene.tsx",
      "equipment": [
        "TabletCoatingMachine",
        "SolutionTank",
        "PumpStation/solution line",
        "production bins",
        "QC table",
        "BmrSopStation"
      ],
      "interaction": "prepareSolution, explicit loadTablets, startAll, performQC, drying/preheat controls, BMR and hotspots.",
      "smartObjects": "Tidak ditemukan integrasi SmartObjectRegistry pada implementasi canonical ini; hotspot legacy bukan registry.",
      "proximity": "Discovery/interaksi legacy scene-specific; tidak ditemukan ProximityTracker engine canonical.",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "src/stores/useCoatingStore.ts",
      "uiPrompts": "prepareSolution, explicit loadTablets, startAll, performQC, drying/preheat controls, BMR and hotspots.",
      "machineStates": "OFF / PREHEATING / RUNNING / DRYING / READY / WARNING; idle → clearance → material → preheat → coating → drying → QC",
      "audio": "CoatingMachines.createCoatingAudio: procedural pan/air/spray layers synchronized with state; not device audio acceptance.",
      "localCompletion": "briefing + qcPerformed + qcSamplingChecked + documentationCompleted + reflection.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "QC appearance/weightGain/uniformity fixed outputs require validation, not measured industrial quality.",
        "Mobile guided shortcuts and automatic correct reflection; current limited independent decision evidence.",
        "No inspection engine target, despite learning hotspots."
      ]
    }
  },
  {
    "sceneId": "blistering",
    "sceneTitle": "Blistering",
    "learningPurpose": "Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Coating, tujuan scene ini adalah Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging.",
    "learningObjectives": [
      "Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging.",
      "Mengartikulasikan alasan keputusan: Bedakan hasil sampel dan catatan tindakan test; pembuktian integritas kemasan ilmiah memerlukan metode tervalidasi.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Coating; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/BlisteringRoomScene.tsx",
    "equipment": [
      "BlisterPackingMachine",
      "film/foil supply",
      "coated-tablet bin",
      "IPC table",
      "defect samples",
      "reject/accept zones",
      "BMR station"
    ],
    "learningSteps": [
      {
        "stepId": "blistering.ld.01",
        "sequence": 1,
        "title": "Setup identitas kemas",
        "learnerGoal": "Setup identitas kemas dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "film / foil checklist",
        "expectedAction": "Periksa kode film/foil dan line clearance existing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa film / foil checklist dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewatkan verifikasi film/foil.",
          "Menganggap sampel dilihat berarti leak test dilakukan.",
          "Menyelesaikan workflow tanpa submit packaging record.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "blistering",
            "slug": "film_foil_setup",
            "source": {
              "path": "src/stores/useBlisterStore.ts",
              "symbol": "toggleChecklist: (key) =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "blistering.ld.02",
        "sequence": 2,
        "title": "Jalankan blister",
        "learnerGoal": "Jalankan blister dengan alasan yang dapat dijelaskan",
        "type": "OPERATE",
        "target": "machine control",
        "expectedAction": "Mulai mesin melalui status RUNNING yang sah.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa machine control dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewatkan verifikasi film/foil.",
          "Menganggap sampel dilihat berarti leak test dilakukan.",
          "Menyelesaikan workflow tanpa submit packaging record.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "blistering",
            "slug": "run_blistering",
            "source": {
              "path": "src/stores/useBlisterStore.ts",
              "symbol": "setStatus: (status) =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "blistering.ld.03",
        "sequence": 3,
        "title": "Inspeksi sampel",
        "learnerGoal": "Inspeksi sampel dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "defect samples / bins",
        "expectedAction": "Pilih sampel dan tentukan disposition melalui kontrol existing; alasan kasus perlu review dosen.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa defect samples / bins dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewatkan verifikasi film/foil.",
          "Menganggap sampel dilihat berarti leak test dilakukan.",
          "Menyelesaikan workflow tanpa submit packaging record.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "blistering.ld.04",
        "sequence": 4,
        "title": "Lakukan leak test",
        "learnerGoal": "Lakukan leak test dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "sample / test control",
        "expectedAction": "Tempatkan sampel dan jalankan performLeakTest eksplisit; tidak menciptakan limit baru.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa sample / test control dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewatkan verifikasi film/foil.",
          "Menganggap sampel dilihat berarti leak test dilakukan.",
          "Menyelesaikan workflow tanpa submit packaging record.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "blistering",
            "slug": "leak_test",
            "source": {
              "path": "src/stores/useBlisterStore.ts",
              "symbol": "performLeakTest: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "blistering.ld.05",
        "sequence": 5,
        "title": "Submit packaging record",
        "learnerGoal": "Submit packaging record dengan alasan yang dapat dijelaskan",
        "type": "DOCUMENT",
        "target": "BMR",
        "expectedAction": "Submit record dengan tindakan leak test tercatat.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa BMR dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewatkan verifikasi film/foil.",
          "Menganggap sampel dilihat berarti leak test dilakukan.",
          "Menyelesaikan workflow tanpa submit packaging record.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "blistering",
            "slug": "record_blistering",
            "source": {
              "path": "src/stores/useBlisterStore.ts",
              "symbol": "submitPackagingRecord: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "blistering.ld.06",
        "sequence": 6,
        "title": "Serah ke kemasan sekunder",
        "learnerGoal": "Serah ke kemasan sekunder dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Jelaskan identitas/status/sampel/catatan yang harus ikut ke Secondary Packing.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Melewatkan verifikasi film/foil.",
          "Menganggap sampel dilihat berarti leak test dilakukan.",
          "Menyelesaikan workflow tanpa submit packaging record.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menghubungkan identitas material kemas, operasi blister, inspeksi sampel/leak test, dan catatan packaging.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Bedakan hasil sampel dan catatan tindakan test; pembuktian integritas kemasan ilmiah memerlukan metode tervalidasi."
    ],
    "commonErrors": [
      "Melewatkan verifikasi film/foil.",
      "Menganggap sampel dilihat berarti leak test dilakukan.",
      "Menyelesaikan workflow tanpa submit packaging record."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Inspeksi sampel' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Mengapa catatan leak test tidak boleh diganti hanya dengan status mesin selesai?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Mengapa catatan leak test tidak boleh diganti hanya dengan status mesin selesai?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "blistering",
        "slug": "film_foil_setup",
        "source": {
          "path": "src/stores/useBlisterStore.ts",
          "symbol": "toggleChecklist: (key) =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "blistering",
        "slug": "run_blistering",
        "source": {
          "path": "src/stores/useBlisterStore.ts",
          "symbol": "setStatus: (status) =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "blistering",
        "slug": "leak_test",
        "source": {
          "path": "src/stores/useBlisterStore.ts",
          "symbol": "performLeakTest: () =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "blistering",
        "slug": "record_blistering",
        "source": {
          "path": "src/stores/useBlisterStore.ts",
          "symbol": "submitPackagingRecord: () =>"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: workflowCompleted (reflection phase atau langkah/output/IPC) + briefing + reflection; finish backend tetap required."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "secondary_packing",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/BlisteringRoomScene.tsx",
        "symbol": "BlisteringRoomScene"
      },
      "supportingSources": [
        {
          "path": "src/stores/useBlisterStore.ts",
          "symbol": "useBlisterStore"
        },
        {
          "path": "src/stores/useBlisterStore.ts",
          "symbol": "toggleChecklist: (key) =>"
        },
        {
          "path": "src/stores/useBlisterStore.ts",
          "symbol": "setStatus: (status) =>"
        },
        {
          "path": "src/stores/useBlisterStore.ts",
          "symbol": "performLeakTest: () =>"
        },
        {
          "path": "src/stores/useBlisterStore.ts",
          "symbol": "submitPackagingRecord: () =>"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/BlisteringRoomScene.tsx",
      "equipment": [
        "BlisterPackingMachine",
        "film/foil supply",
        "coated-tablet bin",
        "IPC table",
        "defect samples",
        "reject/accept zones",
        "BMR station"
      ],
      "interaction": "Checklist film/foil, run, grab/drop sample, placeLeakTestSample/performLeakTest, submitPackagingRecord.",
      "smartObjects": "Tidak ditemukan integrasi SmartObjectRegistry pada implementasi canonical ini; hotspot legacy bukan registry.",
      "proximity": "Discovery/interaksi legacy scene-specific; tidak ditemukan ProximityTracker engine canonical.",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "src/stores/useBlisterStore.ts",
      "uiPrompts": "Checklist film/foil, run, grab/drop sample, placeLeakTestSample/performLeakTest, submitPackagingRecord.",
      "machineStates": "IDLE / STARTING / RUNNING / STOPPING / ERROR; apprentice phase + currentStep; leakTestPerformed / inspectedSample / packagingRecord",
      "audio": "Tidak ditemukan audio mesin blister khusus dalam subtree/source yang diaudit.",
      "localCompletion": "workflowCompleted (reflection phase atau langkah/output/IPC) + briefing + reflection; finish backend tetap required.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "SealingTemp/speed/batch string dan defect samples adalah LEGACY_FIXTURE.",
        "Leak test membuktikan aksi melakukan/check, tidak memiliki acceptance limit numerik tervalidasi.",
        "Phase apprenticeship names tidak membuktikan seluruh modeling/fading terjadi; mobile auto-reflection."
      ]
    }
  },
  {
    "sceneId": "secondary_packing",
    "sceneTitle": "Secondary Packing",
    "learningPurpose": "Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Blistering, tujuan scene ini adalah Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi.",
    "learningObjectives": [
      "Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi.",
      "Mengartikulasikan alasan keputusan: Jangan menyimpulkan inspeksi benar hanya karena hotspot telah dibuka; serah terima memerlukan alasan dan catatan.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Blistering; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/components/packing/SecondaryPackingScene.tsx",
    "equipment": [
      "SecondaryCartonerMachine",
      "carton/leaflet supply",
      "vision/coding station",
      "checkweigher",
      "reject lane",
      "documentation station"
    ],
    "learningSteps": [
      {
        "stepId": "secondary_packing.ld.01",
        "sequence": 1,
        "title": "Setup cartoning",
        "learnerGoal": "Setup cartoning dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "setup confirmation",
        "expectedAction": "Konfirmasi komponen/peralatan packing yang ada, tidak menyamakan RUNNING dengan setup.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa setup confirmation dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menganggap membuka hotspot membuktikan pemeriksaan mandiri yang benar.",
          "Memilih reject reason tanpa mencocokkan identitas/coding kasus.",
          "Menyamakan summary packing dengan status produk released.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "secondary_packing",
            "slug": "cartoning_setup",
            "source": {
              "path": "src/stores/useSecondaryPackingStore.ts",
              "symbol": "confirmCartoningSetup: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "secondary_packing.ld.02",
        "sequence": 2,
        "title": "Cek coding dan vision",
        "learnerGoal": "Cek coding dan vision dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "coding / vision hotspots",
        "expectedAction": "Buka pemeriksaan pasangan hotspot existing; terima sebagai aktivitas melihat, bukan bukti menguasai inspeksi kode.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa coding / vision hotspots dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menganggap membuka hotspot membuktikan pemeriksaan mandiri yang benar.",
          "Memilih reject reason tanpa mencocokkan identitas/coding kasus.",
          "Menyamakan summary packing dengan status produk released.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "secondary_packing",
            "slug": "vision_check",
            "source": {
              "path": "src/stores/useSecondaryPackingStore.ts",
              "symbol": "visitHotspot: (id) =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "secondary_packing.ld.03",
        "sequence": 3,
        "title": "Cek weigher dan reject",
        "learnerGoal": "Cek weigher dan reject dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "weigher / reject hotspots",
        "expectedAction": "Gunakan pasangan inspection hotspot existing; bukan Component Inspection Engine.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa weigher / reject hotspots dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menganggap membuka hotspot membuktikan pemeriksaan mandiri yang benar.",
          "Memilih reject reason tanpa mencocokkan identitas/coding kasus.",
          "Menyamakan summary packing dengan status produk released.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "secondary_packing",
            "slug": "checkweigher",
            "source": {
              "path": "src/stores/useSecondaryPackingStore.ts",
              "symbol": "visitHotspot: (id) =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "secondary_packing.ld.04",
        "sequence": 4,
        "title": "Identifikasi carton keliru",
        "learnerGoal": "Identifikasi carton keliru dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "carton select / reason",
        "expectedAction": "Pilih carton dan alasan reject pada kasus existing; alasan/fixture masih perlu validasi.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa carton select / reason dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menganggap membuka hotspot membuktikan pemeriksaan mandiri yang benar.",
          "Memilih reject reason tanpa mencocokkan identitas/coding kasus.",
          "Menyamakan summary packing dengan status produk released.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "secondary_packing.ld.05",
        "sequence": 5,
        "title": "Dokumentasi akhir",
        "learnerGoal": "Dokumentasi akhir dengan alasan yang dapat dijelaskan",
        "type": "DOCUMENT",
        "target": "record / summary",
        "expectedAction": "Lakukan dokumentasi dan finishTraining existing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa record / summary dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menganggap membuka hotspot membuktikan pemeriksaan mandiri yang benar.",
          "Memilih reject reason tanpa mencocokkan identitas/coding kasus.",
          "Menyamakan summary packing dengan status produk released.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "secondary_packing",
            "slug": "final_pack",
            "source": {
              "path": "src/stores/useSecondaryPackingStore.ts",
              "symbol": "finishTraining: () =>"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "secondary_packing.ld.06",
        "sequence": 6,
        "title": "Rekonsiliasi handoff",
        "learnerGoal": "Rekonsiliasi handoff dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "catatan packaging",
        "expectedAction": "Bandingkan identitas dan catatan keluaran, reject dan serah terima; kasus rekonsiliasi terkontrol diusulkan, bukan instrumen baru.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa catatan packaging dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menganggap membuka hotspot membuktikan pemeriksaan mandiri yang benar.",
          "Memilih reject reason tanpa mencocokkan identitas/coding kasus.",
          "Menyamakan summary packing dengan status produk released.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "secondary_packing.ld.07",
        "sequence": 7,
        "title": "Produk selesai vs released",
        "learnerGoal": "Produk selesai vs released dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "debrief",
        "expectedAction": "Jelaskan mengapa akhir packing tidak otomatis memberi status QA released.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menganggap membuka hotspot membuktikan pemeriksaan mandiri yang benar.",
          "Memilih reject reason tanpa mencocokkan identitas/coding kasus.",
          "Menyamakan summary packing dengan status produk released.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Memverifikasi carton/leaflet/coding, memeriksa jalur reject dan rekonsiliasi catatan sebelum handoff produk jadi.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Jangan menyimpulkan inspeksi benar hanya karena hotspot telah dibuka; serah terima memerlukan alasan dan catatan."
    ],
    "commonErrors": [
      "Menganggap membuka hotspot membuktikan pemeriksaan mandiri yang benar.",
      "Memilih reject reason tanpa mencocokkan identitas/coding kasus.",
      "Menyamakan summary packing dengan status produk released."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Cek weigher dan reject' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Apa beda output yang sudah dikemas, output diterima oleh mesin, dan produk yang boleh dirilis?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Apa beda output yang sudah dikemas, output diterima oleh mesin, dan produk yang boleh dirilis?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "secondary_packing",
        "slug": "cartoning_setup",
        "source": {
          "path": "src/stores/useSecondaryPackingStore.ts",
          "symbol": "confirmCartoningSetup: () =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "secondary_packing",
        "slug": "vision_check",
        "source": {
          "path": "src/stores/useSecondaryPackingStore.ts",
          "symbol": "visitHotspot: (id) =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "secondary_packing",
        "slug": "checkweigher",
        "source": {
          "path": "src/stores/useSecondaryPackingStore.ts",
          "symbol": "visitHotspot: (id) =>"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "secondary_packing",
        "slug": "final_pack",
        "source": {
          "path": "src/stores/useSecondaryPackingStore.ts",
          "symbol": "finishTraining: () =>"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: canFinishScene: briefing + workflowCompleted + reflection; workflow FINISHED/SUMMARY saja bukan mastery."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": "warehouse",
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/components/packing/SecondaryPackingScene.tsx",
        "symbol": "SecondaryPackingScene"
      },
      "supportingSources": [
        {
          "path": "src/stores/useSecondaryPackingStore.ts",
          "symbol": "useSecondaryPackingStore"
        },
        {
          "path": "src/stores/useSecondaryPackingStore.ts",
          "symbol": "confirmCartoningSetup: () =>"
        },
        {
          "path": "src/stores/useSecondaryPackingStore.ts",
          "symbol": "visitHotspot: (id) =>"
        },
        {
          "path": "src/stores/useSecondaryPackingStore.ts",
          "symbol": "finishTraining: () =>"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/components/packing/SecondaryPackingScene.tsx",
      "equipment": [
        "SecondaryCartonerMachine",
        "carton/leaflet supply",
        "vision/coding station",
        "checkweigher",
        "reject lane",
        "documentation station"
      ],
      "interaction": "Explicit confirmCartoningSetup; visitHotspot untuk coding/vision dan weigher/reject; carton select/reason; completeDocumentation/finishTraining.",
      "smartObjects": "Tidak ditemukan integrasi SmartObjectRegistry pada implementasi canonical ini; hotspot legacy bukan registry.",
      "proximity": "Discovery/interaksi legacy scene-specific; tidak ditemukan ProximityTracker engine canonical.",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "src/stores/useSecondaryPackingStore.ts",
      "uiPrompts": "Explicit confirmCartoningSetup; visitHotspot untuk coding/vision dan weigher/reject; carton select/reason; completeDocumentation/finishTraining.",
      "machineStates": "IDLE / RUNNING / ERROR / FINISHED; LOBBY → LINE_CLEARANCE → PRODUCTION → REJECT_ACTION → DOCUMENTATION → SUMMARY",
      "audio": "Tidak ditemukan audio cartoner khusus dalam subtree packing yang diaudit.",
      "localCompletion": "canFinishScene: briefing + workflowCompleted + reflection; workflow FINISHED/SUMMARY saja bukan mastery.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "src/scenes/SecondaryPackingRoomScene.tsx hanya wrapper; audit utama pada komponen packing.",
        "vision_check/checkweigher dipetakan dari kunjungan pasangan hotspot, bukan uji diskriminasi kesalahan mandiri.",
        "Mobile shortcut memiliki finalScore minimum 100 dan auto-reflection; ini state client, BUKAN official score. Perlu koreksi tampilan/learning parity pada task terpisah.",
        "Rekonsiliasi bukan hanya total animasi; rubrik dan kasus belum divalidasi."
      ]
    }
  },
  {
    "sceneId": "warehouse",
    "sceneTitle": "Finished Goods Warehouse",
    "learningPurpose": "Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata.",
    "entryCondition": "Produksi: Auth/readiness backend dan session sah; pretest COMPLETE tidak wajib lulus untuk prasyarat VR modul terkait. Untuk scene setelah Hygiene, backend masih memeriksa posttest PASSED module sebelumnya. Next action backend menentukan akses; LD registry tidak membuka route.",
    "entryBriefing": "Draft briefing: dari Secondary Packing, tujuan scene ini adalah Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata.",
    "learningObjectives": [
      "Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata.",
      "Mengartikulasikan alasan keputusan: Produk terkemas belum otomatis released; bila status belum jelas, tindak lanjut ditentukan SOP dan otoritas yang divalidasi.",
      "Membedakan aksi latihan, accepted evidence, hasil assessment, dan mastery."
    ],
    "prerequisites": [
      "Readiness backend: scene unlocked, pretest COMPLETE modul terkait, resume/launch sesuai status sesi; bukan passingScore lokal.",
      "Handoff konseptual dari Secondary Packing; belum material/batch binding baru."
    ],
    "environment": "Room/environment dan equipment existing; source src/scenes/WarehouseRoomScene.tsx",
    "equipment": [
      "FinishedGoodsArchitecture/Props",
      "receiving/quarantine/released/reject staging",
      "stock card",
      "FEFO/storage monitors",
      "dispatch area"
    ],
    "learningSteps": [
      {
        "stepId": "warehouse.ld.01",
        "sequence": 1,
        "title": "Briefing penyimpanan akhir",
        "learnerGoal": "Briefing penyimpanan akhir dengan alasan yang dapat dijelaskan",
        "type": "OBSERVE",
        "target": "briefing",
        "expectedAction": "Mulai briefing warehouse kanonis.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa briefing dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menyamakan produk terkemas dengan QA released.",
          "Mempersiapkan dispatch sebelum status/dokumen siap.",
          "Menganggap jawaban mini-review terkirim berarti jawaban benar.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-briefing",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleBriefing"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "warehouse.ld.02",
        "sequence": 2,
        "title": "Verifikasi batch/area/status",
        "learnerGoal": "Verifikasi batch/area/status dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "checklist",
        "expectedAction": "Periksa line clearance, identitas dan label status dengan kontrol existing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa checklist dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menyamakan produk terkemas dengan QA released.",
          "Mempersiapkan dispatch sebelum status/dokumen siap.",
          "Menganggap jawaban mini-review terkirim berarti jawaban benar.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-checklist-line-clearance",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleChecklist"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-checklist-batch-identity",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleChecklist"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-checklist-status-label",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleChecklist"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "warehouse.ld.03",
        "sequence": 3,
        "title": "Receiving dan segregasi",
        "learnerGoal": "Receiving dan segregasi dengan alasan yang dapat dijelaskan",
        "type": "INTERACT",
        "target": "receiving / quarantine",
        "expectedAction": "Lakukan receiving lalu quarantine dalam model status existing.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa receiving / quarantine dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menyamakan produk terkemas dengan QA released.",
          "Mempersiapkan dispatch sebelum status/dokumen siap.",
          "Menganggap jawaban mini-review terkirim berarti jawaban benar.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-receiving",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleProcessAction"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-quarantine",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleProcessAction"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "warehouse.ld.04",
        "sequence": 4,
        "title": "Kondisi/status release",
        "learnerGoal": "Kondisi/status release dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "storage / QA release",
        "expectedAction": "Periksa kondisi dan lakukan keputusan release simulasi sesuai prasyarat existing; otorisasi nyata tetap di luar scene.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa storage / QA release dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menyamakan produk terkemas dengan QA released.",
          "Mempersiapkan dispatch sebelum status/dokumen siap.",
          "Menganggap jawaban mini-review terkirim berarti jawaban benar.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-checklist-storage-condition",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleChecklist"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-release",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleProcessAction"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "warehouse.ld.05",
        "sequence": 5,
        "title": "FEFO dan dispatch",
        "learnerGoal": "FEFO dan dispatch dengan alasan yang dapat dijelaskan",
        "type": "DOCUMENT",
        "target": "checklist / prepare_dispatch",
        "expectedAction": "Periksa FEFO/stock card dan dispatch checklist lalu prepare_dispatch saat model mengizinkan.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa checklist / prepare_dispatch dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menyamakan produk terkemas dengan QA released.",
          "Mempersiapkan dispatch sebelum status/dokumen siap.",
          "Menganggap jawaban mini-review terkirim berarti jawaban benar.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-checklist-fefo",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleChecklist"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-checklist-dispatch",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleChecklist"
            }
          },
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-dispatch",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleProcessAction"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "warehouse.ld.06",
        "sequence": 6,
        "title": "Mini-review status",
        "learnerGoal": "Mini-review status dengan alasan yang dapat dijelaskan",
        "type": "DECIDE",
        "target": "review options",
        "expectedAction": "Jawab mini-review; bedakan evidence partisipasi dan jawaban benar lokal.",
        "implementation": "EXISTING_ACTION",
        "expertRationale": "Draft alasan desain: Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa review options dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menyamakan produk terkemas dengan QA released.",
          "Mempersiapkan dispatch sebelum status/dokumen siap.",
          "Menganggap jawaban mini-review terkirim berarti jawaban benar.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "EXISTING_REFERENCE",
            "sceneId": "warehouse",
            "slug": "warehouse-mini-review",
            "source": {
              "path": "src/scenes/WarehouseRoomScene.tsx",
              "symbol": "const handleAnswerReview"
            }
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      },
      {
        "stepId": "warehouse.ld.07",
        "sequence": 7,
        "title": "Tutup perjalanan",
        "learnerGoal": "Tutup perjalanan dengan alasan yang dapat dijelaskan",
        "type": "REFLECT",
        "target": "cross-scene debrief",
        "expectedAction": "Jelaskan bagaimana status dan dokumentasi batch dipertahankan dari bahan baku hingga dispatch.",
        "implementation": "PROPOSED_LEARNING_DESIGN",
        "expertRationale": "Draft alasan desain: Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata. Alasan SOP rinci harus ditautkan ke sumber yang disetujui dosen.",
        "hint": "Periksa cross-scene debrief dan jelaskan informasi yang Anda gunakan sebelum bertindak.",
        "coaching": "Tanyakan alasan tindakan; arahkan kembali ke sumber/objek yang relevan tanpa memberi jawaban assessment.",
        "errorStates": [
          "Menyamakan produk terkemas dengan QA released.",
          "Mempersiapkan dispatch sebelum status/dokumen siap.",
          "Menganggap jawaban mini-review terkirim berarti jawaban benar.",
          "Menganggap tampilan/telemetry/inspeksi sebagai official completion atau mastery."
        ],
        "feedback": "Tampilkan status aksi yang benar-benar terjadi dan alasan blok existing; feedback ilmiah baru menunggu validasi, tidak memberi nilai otomatis.",
        "evidenceCandidate": [
          {
            "kind": "NONE",
            "rationale": "Tidak ada pemetaan official evidence baru. Aktivitas/desain ini tidak otomatis dicatat sebagai required step."
          }
        ],
        "assessmentCandidate": {
          "status": "REVIEW_ONLY",
          "competency": "Menafsirkan status produk jadi, segregasi, penyimpanan dan kesiapan dispatch tanpa mengambil alih kewenangan QA nyata.",
          "questionId": null
        },
        "devicePresentation": {
          "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
          "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
          "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
          "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
        }
      }
    ],
    "decisionPoints": [
      "Produk terkemas belum otomatis released; bila status belum jelas, tindak lanjut ditentukan SOP dan otoritas yang divalidasi."
    ],
    "commonErrors": [
      "Menyamakan produk terkemas dengan QA released.",
      "Mempersiapkan dispatch sebelum status/dokumen siap.",
      "Menganggap jawaban mini-review terkirim berarti jawaban benar."
    ],
    "expertModeling": "USUL: dosen memperagakan keputusan 'Receiving dan segregasi' sambil menyebut data yang diperiksa, pilihan, dan alasan; rekaman/script belum tervalidasi.",
    "coaching": "USUL: tanya 'Di titik mana Anda harus menahan dispatch, dan bukti apa yang masih kurang?' ketika learner perlu menjelaskan keputusan; jangan beri jawaban pre/posttest.",
    "scaffolding": "USUL: pecah tugas menjadi langkah di registry; tampilkan target relevan dan checklist sumber, tanpa auto-complete.",
    "fading": "USUL: pada PRACTICE kurangi prompt setelah learner dapat menjelaskan tindakan; CHALLENGE menyembunyikan petunjuk jawaban tetapi mempertahankan instruksi aksesibilitas. Tidak mengubah retake atau instrumen.",
    "reflectionPrompts": [
      "Di titik mana Anda harus menahan dispatch, dan bukti apa yang masih kurang?",
      "Apa yang terjadi, apa dasar keputusan Anda, dan apa yang akan Anda perbaiki?"
    ],
    "evidenceOpportunities": [
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-briefing",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleBriefing"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-checklist-line-clearance",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleChecklist"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-checklist-batch-identity",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleChecklist"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-checklist-status-label",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleChecklist"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-checklist-storage-condition",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleChecklist"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-checklist-fefo",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleChecklist"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-checklist-dispatch",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleChecklist"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-receiving",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleProcessAction"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-quarantine",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleProcessAction"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-release",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleProcessAction"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-dispatch",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleProcessAction"
        }
      },
      {
        "kind": "EXISTING_REFERENCE",
        "sceneId": "warehouse",
        "slug": "warehouse-mini-review",
        "source": {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleAnswerReview"
        }
      }
    ],
    "assessmentLinks": {
      "authority": "LARAVEL",
      "pretest": "Referensi konseptual assessment pretest module backend; ID/soal tidak dibuat atau disalin.",
      "posttest": "Referensi konseptual assessment posttest module backend; score/pass/retake tetap backend.",
      "rubric": null
    },
    "completionCondition": {
      "authority": "BACKEND_FROZEN_RULE",
      "condition": "Backend menerima seluruh evidence required pada frozen session rule dan mengembalikan success + completion_verified. Local UI condition: completionReady: seluruh checklist + jawaban status_segregation + DISPATCH_READY; handleAnswerReview mengirim mini-review event juga untuk jawaban salah."
    },
    "masteryCondition": {
      "status": "UNDETERMINED_PENDING_APPROVED_RUBRIC",
      "condition": "Belum dapat ditetapkan dari completion. Memerlukan indikator pengetahuan/keputusan/kinerja dan rubrik tervalidasi dosen serta hasil assessment resmi; tidak ada threshold baru."
    },
    "remediation": "USUL: kembalikan learner ke langkah/sumber yang belum dipahami dan minta penjelasan ulang. Pembuatan attempt/retake dan akses berikutnya tetap mengikuti backend, bukan registry.",
    "exitCondition": "Tampilkan hasil verified backend dan arahkan sesuai readiness next action. Debrief/refleksi baru adalah usulan, belum gate produksi atau perubahan aturan riset.",
    "nextScene": null,
    "deviceNotes": {
      "desktop": "Target draft: pointer/keyboard, panel shell, aksi eksplisit; perilaku existing berbeda tiap scene dan tidak diubah.",
      "mobile": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery.",
      "xr": "Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD.",
      "cardboard": "Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence."
    },
    "contentValidationStatus": "CONTENT_VALIDATION_REQUIRED",
    "version": {
      "schema": "1.0",
      "draft": "1.0-draft.1",
      "baseline": "e49a063f744246b340723c95587701ac90093432",
      "status": "DRAFT_FOR_PM"
    },
    "learningModes": {
      "GUIDED": "USUL: modeling tervalidasi, prompt langkah, hint/VIRA, retry menurut backend; tidak auto-evidence.",
      "PRACTICE": "USUL: learner memulai aksi dan menjelaskan keputusan; hint atas permintaan, tidak auto-jawab.",
      "CHALLENGE": "USUL: petunjuk minimal, kasus/konsekuensi hanya setelah validasi; official assessment tetap backend. Bukan Research Mode."
    },
    "currentImplementation": {
      "source": {
        "path": "src/scenes/WarehouseRoomScene.tsx",
        "symbol": "WarehouseRoomScene"
      },
      "supportingSources": [
        {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleBriefing"
        },
        {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleChecklist"
        },
        {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleProcessAction"
        },
        {
          "path": "src/scenes/WarehouseRoomScene.tsx",
          "symbol": "const handleAnswerReview"
        }
      ],
      "environment": "Room/environment dan equipment existing; source src/scenes/WarehouseRoomScene.tsx",
      "equipment": [
        "FinishedGoodsArchitecture/Props",
        "receiving/quarantine/released/reject staging",
        "stock card",
        "FEFO/storage monitors",
        "dispatch area"
      ],
      "interaction": "Checklist/status-process controls, knowledge hotspots, mini-review; warehouse slug kanonis, WarehouseScene legacy berbeda.",
      "smartObjects": "Tidak ditemukan integrasi SmartObjectRegistry pada implementasi canonical ini; hotspot legacy bukan registry.",
      "proximity": "Discovery/interaksi legacy scene-specific; tidak ditemukan ProximityTracker engine canonical.",
      "focus": "Tidak ditemukan FocusInteractionEngine target pada canonical scene ini; dukungan context global bukan integrasi target.",
      "inspection": "Tidak ditemukan ComponentInspectionEngine target; kata inspection pada UI/hotspot tidak berarti engine isolasi mesh.",
      "procedureStore": "React local warehouseState/checklistDone/selectedAnswer",
      "uiPrompts": "Checklist/status-process controls, knowledge hotspots, mini-review; warehouse slug kanonis, WarehouseScene legacy berbeda.",
      "machineStates": "RECEIVING → QUARANTINE → RELEASED → DISPATCH_READY",
      "audio": "WarehouseAudio ada pada komponen legacy tetapi tidak diimport WarehouseRoomScene canonical; /audio/warehouse_ambient.mp3 tidak tersedia. Jangan hitung file legacy sebagai audio aktif.",
      "localCompletion": "completionReady: seluruh checklist + jawaban status_segregation + DISPATCH_READY; handleAnswerReview mengirim mini-review event juga untuk jawaban salah.",
      "visualMaturity": "Functional/prototype dari source; tidak dilakukan visual QA baru, kualitas fisik/render belum disertifikasi.",
      "contentMaturity": "CONTENT_VALIDATION_REQUIRED: teks/fixture existing bukan bukti persetujuan ilmiah/instrumen.",
      "deviceLimitations": "Target draft: touch/sheet, keputusan tetap diambil learner; shortcut existing dicatat sebagai gap, bukan kesetaraan mastery. Target draft: input/spatial UI sesuai capability yang tersedia, tanpa memindahkan kepala paksa; physical Quest belum diuji LD. Tier-2 terbatas/gaze; jangan mengklaim parity operasi/inspeksi atau mengganti aksi sulit dengan auto-evidence.",
      "gaps": [
        "warehouse-mini-review evidence dapat berarti menjawab, bukan jawaban benar; local completion tetap mengharuskan correct selection.",
        "Status QA released/dispatch pada model bukan otorisasi produk nyata.",
        "Belum ada material/batch continuity persisten yang menghubungkan akhir Secondary Packing."
      ]
    }
  }
]);
