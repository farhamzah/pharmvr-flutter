# PharmVR GMP Standard Room Proposal-Based International Learning Design Matrix - 05AH

## A. Executive Positioning

GMP Standard Room / Ruang Standar CPOB is the foundation scene for PharmVR. It introduces the cleanroom design elements students must understand before entering the broader Production Path.

The target is international-class VR learning, implemented first for Indonesia. In this document, "international-class" means a quality target for learning design, interaction quality, assessment traceability, readability, and GMP terminology readiness. It does not mean production certification, regulatory approval, international accreditation, or validated compliance status.

The scene must support the user's dissertation direction, not only act as a software demo. The learning experience should connect CPOB/GMP industrial pharmacy education with OBE, CAMIL, TPACK, Cognitive Apprenticeship, pretest/posttest evidence, usability evaluation, and backend readiness/progress tracking.

The Indonesian-first position remains primary: Bahasa Indonesia is the main learning language, CPOB/BPOM is the first regulatory anchor, and the first learners are Indonesian S1 Pharmacy students and instructors. The global-ready position means English GMP terms can be retained in parentheses and the conceptual structure should be adaptable later after expert review.

Important terminology correction for this project: CA means Cognitive Apprenticeship. When discussing outcome-activity-assessment consistency, use "OBE learning alignment" or "keselarasan outcome-activity-assessment", not CA.

## B. Research Proposal Alignment

| Proposal element | Meaning in research | Required VR implementation | Evidence in current system | Gap / next polish needed |
| --- | --- | --- | --- | --- |
| CPOB/GMP-based industrial pharmacy education | Learning content is anchored in pharmaceutical production quality and cleanroom practice. | Teach cleanroom surfaces, airflow, pressure cascade, signage, airlock, equipment readiness, and line clearance. | `GmpStandardRoomScene.tsx`, `SceneSeeder.php`, `GmpStandardRoomAssessmentSeeder.php`. | Content wording needs CPOB/farmasi industri expert validation before formal study use. |
| VR as immersive learning media | Students learn by inspecting a spatial production-room environment. | Use WebXR room, hotspots, panels, movement, checklist, and mini-review. | `/scene/gmp_standard_room` rendered visibly in Task 05AF. | Quest/headset QA and learning readability QA remain pending. |
| ADDIE/R&D development logic | Analysis, design, development, implementation, and evaluation should be visible. | Maintain trace from need analysis to design matrix, code, QA, evidence, and evaluation plan. | Product blueprint, VRXR contract v0.2, E2E QA report 05AF. | Add a formal ADDIE/R&D evidence package for proposal defense and expert validation. |
| OBE/KPT/CPL/RPS learning outcome alignment | Outcome must match student competency and course plan. | State measurable outcome and connect it to VR task, pretest/posttest, and backend evidence. | Scene config contains bilingual learning objectives; Flutter shows PH-CPOB-00. | Map outcome to exact CPL/RPS Farmasi Industri text after owner provides curriculum source. |
| CAMIL | Immersion should support presence, agency, interest, cognitive load, and self-regulation. | Realistic cleanroom, guided inspection, checklist, feedback, low cognitive load, comfort-first navigation. | Scene config includes CAMIL fields; VRXR scene has room, hotspots, checklist, and panels. | Add explicit affective engagement and self-regulation copy in Vira briefing. |
| TPACK | Technology, pedagogy, and CPOB content must support each other. | Use WebXR/Flutter/Laravel because spatial inspection, assessment, and readiness evidence need an integrated stack. | Scene config defines CK, PK, TK; secure WebXR handoff passed in 05AF. | Strengthen teacher/instructor dashboard link for TPACK evidence. |
| Cognitive Apprenticeship | Students learn through expert modeling, coaching, scaffolding, articulation, reflection, and exploration. | Vira models inspection, hotspots coach, checklist scaffolds, mini-review supports articulation/reflection. | Scene config includes Cognitive Apprenticeship fields; scene has mini-review and checklist. | Vira script needs stronger professional pharmacist-instructor voice. |
| Pretest-posttest evaluation | Learning gain should be measurable before and after VR. | Pretest before VR, posttest after VR completion, backend scoring and readiness. | Pretest gate, submit, and result `LULUS` passed in 05AF; posttest seeder exists. | Formal learning gain report and posttest E2E need validation after VR completion event mapping. |
| Usability testing | Learners and experts evaluate ease, comfort, readability, and usefulness. | Browser, mobile, Cardboard, Quest QA plus survey/instrument mapping. | Browser visual QA plan exists in VRXR docs. | Usability instrument and Quest evidence package not yet complete. |
| Learning outcome measurement | Achievement must be visible beyond interaction counts. | Scores, task completion, readiness, reports, and dashboard evidence should map to outcome. | Assessment attempts and readiness endpoint exist. | Backend report/dashboard evidence mapping for GMP Standard Room needs strengthening. |
| Dashboard/progress tracking | Student/instructor/admin should see progress and evidence. | Store readiness, attempt, VR event, completion, and report status. | API contract defines readiness, attempts, VR sessions/events, reports. | GMP Standard Room-specific report fields and admin evidence view are not yet mapped. |
| Expert validation | CPOB, media, pedagogy, and assessment experts review content. | Provide matrix, storyboard, assessment bank, QA evidence, and rubric package. | This document can seed the validation package. | Need formal expert validation checklist and revision log. |

## C. Indonesian-First, Global-Ready Principle

Bahasa Indonesia is the main learning language for the first implementation. English GMP terms may be retained in parentheses when the term is useful for global readability, for example `sudut lengkung (coved corner)` or `kaskade tekanan (pressure cascade)`.

CPOB/BPOM is the first regulatory anchor. The scene should not invent exact regulation clause numbers unless a verified source is available in the repository or supplied by the owner. GMP terminology should be written in a way that remains adaptable for future international users.

The first use case is S1 Pharmacy / Industrial Pharmacy learning in Indonesia. A future broader pharmacy education use case is possible only after expert validation, content review, usability testing, and alignment with the intended curriculum.

## D. Scene Identity

| Field | Value |
| --- | --- |
| English UI | GMP Standard Room |
| Indonesian UI | Ruang Standar CPOB |
| Canonical slug | `gmp_standard_room` |
| Route | `/scene/gmp_standard_room` |
| Flutter module code | `PH-CPOB-00` |
| Type | Training/Foundation |
| Recommended placement | Before Production Path |
| Production Path requirement | Not part of the 11-scene Production Path completion/certificate requirement |

## E. Primary Learning Outcome

English:

After completing this scene, students are able to identify and explain cleanroom design elements that support GMP implementation in pharmaceutical production areas.

Indonesian:

Setelah menyelesaikan scene ini, mahasiswa mampu mengidentifikasi dan menjelaskan elemen desain ruang produksi yang mendukung penerapan CPOB di area produksi farmasi.

This outcome must be connected to:

- CPL/RPS Farmasi Industri after the course document is supplied.
- OBE measurable outcome.
- Pretest/posttest content.
- VR task completion.
- Backend readiness and evidence.

## F. OBE Alignment

The learning outcome must be measurable. The VR activity must produce evidence. The assessment must test the same competency. The posttest/report should show achievement. The backend should store progress and readiness state as the source of truth.

| Learning outcome | VR activity | Assessment | Evidence | Report/dashboard implication |
| --- | --- | --- | --- | --- |
| Identify and explain cleanroom design elements supporting GMP/CPOB. | Inspect 12 cleanroom elements and complete readiness checklist. | Pretest, mini-review, posttest. | Hotspot opened, checklist completed, attempt submitted, readiness state. | Student progress and instructor/admin evidence can show foundation readiness before Production Path. |

## G. CAMIL Alignment

| CAMIL dimension | Scene design mapping |
| --- | --- |
| Immersion | Realistic cleanroom shell with floor, wall, coved corner, HVAC, return grille, pressure panels, door, signage, and equipment base. |
| Presence | Students stand inside a controlled production room rather than reading a flat diagram. |
| Agency | Students choose hotspots, move to inspection points, complete checklist, and answer mini-review. |
| Motivation/interest | Badge language such as GMP Room Explorer and visible progress make the foundation scene feel purposeful. |
| Cognitive load management | Information is chunked per room element; VR text should remain short and readable. |
| Embodied/spatial learning | Students relate airflow, pressure, door, signage, and surfaces to their spatial position in the room. |
| Affective engagement | Vira should sound calm, competent, and supportive, reinforcing confidence without childish gamification. |
| Self-regulation | Checklist and progress state help students know what has been inspected and what remains. |

## H. TPACK Alignment

| TPACK component | Meaning for PharmVR | Required feature | Current status | Gap |
| --- | --- | --- | --- | --- |
| Content Knowledge | CPOB/GMP cleanroom design, contamination control, HVAC, pressure cascade, line clearance, documentation, equipment readiness. | Accurate bilingual hotspot content and expert-reviewed assessment. | 12 VRXR hotspots and backend assessment starter content exist. | Needs expert validation and terminology glossary. |
| Pedagogical Knowledge | Guided inspection, scaffolding, checklist, feedback, pretest/posttest, reflection. | Vira briefing, checklist, mini-review, result feedback. | Checklist, mini-review, pretest, and result flow exist. | Vira guidance and remediation feedback need stronger instructional script. |
| Technological Knowledge | WebXR, 3D room, hotspots, secure handoff, Flutter assessment, Laravel readiness, analytics. | Secure Flutter-to-WebXR launch and backend evidence. | E2E 05AF passed from Flutter login to visible WebXR scene. | Event/report analytics mapping needs implementation polish. |

## I. Cognitive Apprenticeship Alignment

CA in this project means Cognitive Apprenticeship.

| Cognitive Apprenticeship phase | VR implementation | Evidence captured | Gap/polish needed |
| --- | --- | --- | --- |
| Modeling | Vira briefs what to inspect and why each room element matters. | Planned through Vira copy and scene entry. | Current Vira/professional script needs strengthening. |
| Coaching | Hotspots provide focused feedback and risk explanation. | `gmp_standard_room.*` hotspot event names exist in VRXR code. | Backend event persistence/report mapping needs confirmation. |
| Scaffolding | Checklist and step sequence support beginners. | Backend scene steps: inspect-room, readiness-checklist, mini-review. | Checklist should map one-to-one to report evidence. |
| Articulation | Student answers mini-review and assessment questions. | Mini-review in VRXR; pretest/posttest in backend. | Mini-review feedback should support explanation, not only correct/incorrect. |
| Reflection | Result screen and posttest compare understanding after VR. | Flutter result screen passed for pretest; posttest exists. | Post-VR reflection and posttest E2E remain needed. |
| Exploration | Student explores cleanroom elements safely across devices. | VRXR route and teleport points exist. | Quest/mobile/Cardboard equivalence QA remains pending. |

## J. International-Class VR Learning Quality Criteria

- Realistic but optimized cleanroom visual design.
- High readability in VR and browser modes.
- Low cognitive load with short headset copy.
- Comfort-first navigation.
- No forced camera movement.
- No OrbitControls in training scenes.
- Meaningful interactions, not decorative hotspots.
- Accurate GMP terminology with Indonesian-first explanations.
- Bilingual-friendly learning copy.
- Assessment feedback tied to learning outcome.
- Progress and evidence tracking.
- Multi-device equivalence across desktop, mobile, Cardboard, and Quest.
- Expert-review-ready content and revision history.

## K. GMP Standard Room Element Matrix

| Scene element | CPOB/GMP principle | Indonesian-first explanation | Global-ready GMP term | Student action | OBE evidence | CAMIL role | TPACK role | Cognitive Apprenticeship role | Backend event/step | Assessment link | Current implementation status | International-class polish needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Floor surface | Cleanable surface and contamination control. | Lantai harus halus, mudah dibersihkan, dan tidak menyimpan residu. | Cleanable floor surface | Inspect floor hotspot. | Hotspot opened; checklist floor-wall. | Spatial presence and embodied inspection. | CK: cleanroom surface; TK: 3D floor hotspot. | Coaching through hotspot risk. | `gmp_standard_room.floor_inspected`; `inspect-room`. | Question about cleanable surfaces. | VR hotspot exists. | Add expert-reviewed wording and Quest readability check. |
| Wall surface | Cleanable wall and controlled room envelope. | Dinding harus halus dan tidak menjadi perangkap partikel. | Modular cleanroom wall panel | Inspect wall hotspot. | Hotspot opened; checklist floor-wall. | Presence and cognitive chunking. | CK: wall material; PK: guided inspection. | Scaffolding with checklist. | `gmp_standard_room.wall_inspected`; `inspect-room`. | Question about floor/wall cleanability. | VR hotspot exists. | Add Indonesian-first panel copy. |
| Coved corner | Reduce dust buildup and support cleaning. | Sudut lengkung mengurangi area sulit dibersihkan. | Coved corner | Inspect corner hotspot. | Hotspot opened; checklist coved-corners. | Embodied spatial learning. | CK: facility design; TK: visible curved geometry. | Coaching and articulation. | `gmp_standard_room.coved_corner_inspected`; `inspect-room`. | Question about coved corner purpose. | VR hotspot and cove geometry exist. | Improve close-range visibility in Quest. |
| Ceiling and lighting | Inspection visibility and reduced dust traps. | Plafon dan lampu harus mendukung inspeksi dan tidak menjadi sumber kontaminasi. | Cleanroom ceiling and recessed lighting | Inspect ceiling/lighting hotspot. | Hotspot opened. | Presence and visual realism. | CK: inspection visibility; TK: ceiling hotspot. | Coaching through risk text. | `gmp_standard_room.ceiling_lighting_inspected`; `inspect-room`. | Link to design-element posttest item. | VR hotspot exists. | Validate brightness and glare comfort. |
| HVAC supply | Filtered air supply and particle control. | Suplai udara membantu mengendalikan partikel di area produksi. | HEPA-filtered air supply | Inspect HVAC supply hotspot. | Hotspot opened; checklist HVAC. | Spatial airflow understanding. | CK: HVAC; TK: airflow visualization. | Modeling and coaching. | `gmp_standard_room.hvac_supply_inspected`; `inspect-room`. | Question about supply/return function. | VR hotspot and airflow visual exist. | Add clearer airflow legend and expert wording. |
| Return grille | Air removal path and room flushing. | Grille udara balik membantu mengurangi area stagnan. | Return air grille | Inspect return grille hotspot. | Hotspot opened; checklist HVAC. | Spatial cause-effect learning. | CK: airflow path; PK: guided comparison. | Coaching. | `gmp_standard_room.return_grille_inspected`; `inspect-room`. | Question about supply/return function. | VR hotspot exists. | Improve visual contrast for grille location. |
| Pressure gauge | Differential pressure monitoring. | Tekanan ruang dipantau untuk menjaga arah aliran udara. | Differential pressure gauge | Read pressure gauge. | Hotspot opened; checklist pressure. | Agency and self-regulation. | CK: pressure differential; TK: instrument panel. | Modeling and coaching. | `gmp_standard_room.pressure_gauge_checked`; `inspect-room`. | Question about differential pressure. | VR pressure monitor exists. | Add range explanation and abnormal-state scenario later. |
| Pressure cascade | Room pressure hierarchy and cross-contamination prevention. | Kaskade tekanan membantu udara mengalir ke arah yang terkendali. | Pressure cascade | Review cascade panel. | Hotspot opened; checklist pressure. | Spatial/system understanding. | CK: hierarchy; PK: compare rooms. | Articulation and reflection. | `gmp_standard_room.pressure_cascade_reviewed`; `inspect-room`. | Question about pressure cascade. | VR cascade panel exists. | Add interactive read/interpret task. |
| Door and airlock | Controlled entry and segregation. | Pintu dan airlock menjaga akses, aliran personel/material, dan stabilitas tekanan. | Door and airlock | Inspect entry/door. | Hotspot opened; checklist entry-status. | Presence and safe practice. | CK: controlled entry; TK: interactive door. | Exploration and coaching. | `gmp_standard_room.door_airlock_inspected`; `inspect-room`. | Link to entry-control posttest item. | Door exists and can open hotspot. | Add interlock/door misuse feedback later. |
| Room signage/status label | Status communication and access control. | Label status membantu mencegah salah ruang, salah aktivitas, atau batch mix-up. | Room signage / status label | Review signage. | Hotspot opened; checklist entry-status. | Cognitive load reduction. | CK: documentation/status; PK: visual cue. | Coaching. | `gmp_standard_room.signage_reviewed`; `inspect-room`. | Question about signage importance. | VR signage exists. | Add bilingual status copy and standardized icons. |
| Equipment readiness | Cleanable, ready, labelled equipment. | Peralatan harus bersih, sesuai label, dan siap sebelum digunakan. | Equipment readiness | Inspect equipment/machine base. | Hotspot opened; checklist equipment. | Agency and safe practice. | CK: equipment readiness; TK: HMI/panel. | Scaffolding and coaching. | `gmp_standard_room.equipment_readiness_checked`; `readiness-checklist`. | Question about equipment readiness. | Machine base/HMI exists. | Add document/status verification interaction. |
| Line clearance/checklist | Pre-operation readiness and prevention of mix-up. | Checklist memastikan area bebas sisa material, label, dan dokumen batch sebelumnya. | Line clearance checklist | Complete readiness checklist. | Checklist completed; mini-review. | Self-regulation and motivation. | CK: line clearance; PK: checklist-based practice. | Scaffolding, articulation, reflection. | `gmp_standard_room.readiness_checklist_completed`; `readiness-checklist`; `mini-review`. | Pretest/posttest and mini-review. | VR checklist and backend step exist. | Map checklist state to backend event/report evidence. |

## L. Assessment and Evaluation Design

| Evaluation element | Purpose | Current status | Required next action |
| --- | --- | --- | --- |
| Pretest | Baseline readiness before VR. | Implemented; 05AF passed pretest flow. | Keep pretest as diagnostic with expert-reviewed wording. |
| Posttest | Measure learning after VR. | Seeder exists with passing score 70. | Run post-VR E2E after VR completion evidence is mapped. |
| Checklist | Convert room inspection into observable behavior. | VR checklist exists. | Persist checklist evidence to backend/report. |
| Mini-review | Articulation and reflection inside VR. | VR mini-review exists. | Add remediation feedback and backend evidence. |
| VR completion | Confirm scene task completion. | Completion panel exists in VRXR. | Connect to backend session finish and readiness state. |
| Readiness endpoint | Source of truth for unlock. | 05AF confirmed `can_launch_vr=true` after pretest. | Confirm post-VR/posttest transition after completion mapping. |
| Usability testing | Validate readability, comfort, and usefulness. | Browser QA passed; QA plan exists. | Run mobile/Cardboard/Quest tests and collect instrument data. |
| Learning outcome measurement | Measure achievement of stated outcome. | Assessment starter content exists. | Map pretest-posttest gain and VR evidence into report export. |
| Dashboard/report evidence | Make evidence visible to instructors/admin. | Admin/report foundations exist elsewhere. | Add GMP Standard Room evidence mapping. |
| Expert validation | Ensure CPOB, pedagogy, media, and assessment quality. | Not formalized in repo yet. | Prepare expert validation package. |

Current assessment content is starter content and must be reviewed by a CPOB/farmasi industri expert before formal research use.

## M. Bilingual UI and Vira Learning Voice

Language standard:

- Bahasa Indonesia first.
- English GMP term in parentheses when useful.
- Short sentences.
- No long legalistic text inside headset.
- Avoid overclaiming compliance.
- Vira acts as a professional pharmacist instructor: calm, competent, supportive, not childish.

Example style:

`Sudut lengkung (coved corner) membantu mengurangi penumpukan debu dan memudahkan pembersihan area produksi.`

Vira should guide like an expert mentor:

- "Perhatikan permukaan lantai dan dinding. Apa yang membuat area ini mudah dibersihkan?"
- "Cek indikator tekanan. Bagaimana kaskade tekanan membantu mengurangi risiko kontaminasi silang?"
- "Sebelum produksi dimulai, pastikan line clearance dan status peralatan sudah sesuai."

## N. Proposal-to-Implementation Traceability

| Proposal requirement | Current implementation | Evidence file/API/scene | Status | Next action |
| --- | --- | --- | --- | --- |
| VR module | GMP Standard Room WebXR scene exists. | `E:\Flutter\VRXR\src\scenes\GmpStandardRoomScene.tsx` | Implemented MVP | Polish content and Quest readability. |
| Backend module | Training module and scene seeders exist. | `SceneSeeder.php`, `EducationModuleSeeder.php` | Implemented MVP | Validate staging seed strategy. |
| Flutter module | Education card PH-CPOB-00 visible. | 05AF QA report and Flutter Education module | Implemented MVP | Polish labels if curriculum owner requests. |
| Pretest/posttest | Seeder creates pretest and posttest. | `GmpStandardRoomAssessmentSeeder.php` | Starter content | Expert validation required. |
| Secure WebXR handoff | Flutter calls handoff and opens WebXR. | `POST /api/v1/auth/webxr/handoff`; 05AF QA | Passed local E2E | Repeat in staging/Quest. |
| Readiness endpoint | Backend returns canonical readiness. | `/api/v1/vr/modules/gmp_standard_room/launch-readiness` | Passed local E2E | Add reporting around readiness transitions. |
| Progress/report potential | API contract defines reports/events. | `PHARMVR_API_CONTRACT.md` | Designed | Implement GMP evidence mapping. |
| CPOB expert validation | Needed before formal research use. | This matrix can seed package | Pending | Prepare validation package and review log. |

## O. Content Gap List

- Vira briefing needs stronger professional instructional script.
- Hotspot text needs proposal-based Indonesian-first wording.
- Mini-review feedback needs remediation logic.
- Assessment items need CPOB/farmasi industri expert validation.
- Quest readability QA is not complete.
- Event logging/report mapping needs strengthening.
- Backend report/dashboard evidence needs GMP Standard Room mapping.
- Mobile/Cardboard learning equivalence needs QA.
- International terminology glossary is needed.
- Formal CPL/RPS/KPT mapping requires curriculum source from the owner.
- ADDIE/R&D evidence package should collect design, development, implementation, and evaluation artifacts.

## P. Next Implementation Recommendations

- 05AI: VRXR content polish based on this proposal matrix.
- 05AJ: backend event/report evidence mapping for GMP Standard Room.
- 05AK: Quest/mobile/Cardboard QA.
- 05AL: expert validation package for CPOB, CAMIL, TPACK, and Cognitive Apprenticeship.
- 05AM: update assessment bank based on expert review.
