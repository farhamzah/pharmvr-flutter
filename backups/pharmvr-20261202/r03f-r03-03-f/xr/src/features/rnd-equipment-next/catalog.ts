export type EquipmentId = 'S11-FBC' | 'S11-SD' | 'S13-SUP' | 'S13-OVU';
export type LearningMode = 'training' | 'practice' | 'assessment';
export type Parameter = 'airflow' | 'feed' | 'cooling';
export type Level = 'low' | 'medium' | 'high';

export interface EquipmentSpec {
  id: EquipmentId;
  title: string;
  room: string;
  scale: string;
  model: string;
  partKey: string;
  kind: 'coater' | 'dryer' | 'mold';
  faultPart: string;
  faultLabel: string;
  modeling: string;
  coaching: string;
  assessment: string;
  reflection: string;
  references: readonly { title: string; url: string }[];
}

const references = {
  fluidBed: { title: 'GEA · Fluid-bed processing', url: 'https://www.gea.com/en/products/dryers-particle-processing/fluid-beds/fluid-bed-processors/' },
  dryer: { title: 'BÜCHI · B-290 Operation Manual, Bab 6', url: 'https://assets.buchi.com/image/upload/v1605800030/pdf/Operation-Manuals/OM_093001_B-290_en.pdf' },
  rectal: { title: 'WHO · The International Pharmacopoeia, Rectal preparations', url: 'https://digicollections.net/phint/pdf/b/6.2.1.7.Rectal-preparations.pdf' },
  forms: { title: 'Kemenkes · e-Farmakope Indonesia', url: 'https://efi.kemkes.go.id/' },
  terminology: { title: 'IUPAC · Terminologi suppositories dan pessaries', url: 'https://goldbook.iupac.org/terms/view/15238' },
} as const;

export const equipment: Record<EquipmentId, EquipmentSpec> = {
  'S11-FBC': {
    id: 'S11-FBC',
    title: 'Fluid-bed coater',
    room: '04 · Pilot Plant & Scale-Up',
    scale: 'Pilot',
    model: 's11-fluid-bed-coater.glb',
    partKey: 's11-fluid-bed-coater',
    kind: 'coater',
    faultPart: 'air-distributor',
    faultLabel: 'Bed tidak stabil',
    modeling: 'Ikuti jalur udara dari plenum ke distributor. Amati bed yang telah terbentuk sebelum mengaktifkan semprotan. Bandingkan partikel inti dengan hasil penyalutan.',
    coaching: 'Telusuri kembali distributor dan penampung partikel ketika bed tidak stabil. Gunakan gejala di panel untuk menentukan langkah pemeriksaan.',
    assessment: 'Siapkan alat, jalankan satu percobaan dan rekam pengamatan serta keputusan. Ikuti status peralatan.',
    reflection: 'Jelaskan tanda bahwa pelapisan berhasil pada kasus ini dan informasi apa yang masih dibutuhkan untuk menyimpulkan mutu.',
    references: [references.fluidBed],
  },
  'S11-SD': {
    id: 'S11-SD',
    title: 'Spray dryer',
    room: '04 · Pilot Plant & Scale-Up',
    scale: 'Laboratorium',
    model: 's11-spray-dryer.glb',
    partKey: 's11-spray-dryer',
    kind: 'dryer',
    faultPart: 'atomizer',
    faultLabel: 'Aliran umpan tersendat',
    modeling: 'Telusuri umpan cair ke atomizer, lalu aliran gas dari ruang pengering ke siklon. Periksa penampung sebelum memulai umpan.',
    coaching: 'Jika umpan tersendat, bedakan masalah atomisasi dari pengumpulan hasil. Periksa bagian yang terkait dengan gejala.',
    assessment: 'Jalankan percobaan dan simpulkan keadaan produk dari bukti pengamatan serta kejadian proses.',
    reflection: 'Apa perbedaan jalur bahan di spray dryer ini dan di fluid-bed coater?',
    references: [references.dryer],
  },
  'S13-SUP': {
    id: 'S13-SUP',
    title: 'Suppositoria',
    room: '03 · Formulation Laboratory',
    scale: 'Laboratorium',
    model: 's13-mold-chiller-bench.glb',
    partKey: 's13-mold-chiller-bench',
    kind: 'mold',
    faultPart: 'mold-10',
    faultLabel: 'Rongga kurang isi',
    modeling: 'Periksa wadah basis dan sisipan torpedo, lalu cocokkan nomor setiap rongga. Amati pendinginan sebelum melepas cetakan.',
    coaching: 'Bandingkan posisi rongga yang ditahan dengan rongga lainnya. Periksa catatan pengisian sebelum memperbaiki.',
    assessment: 'Kerjakan satu batch simulasi, tangani kejadian yang muncul, dan catat hasil pemeriksaan.',
    reflection: 'Jelaskan bagaimana identitas rongga membantu menelusuri unit kurang isi.',
    references: [references.rectal, references.forms],
  },
  'S13-OVU': {
    id: 'S13-OVU',
    title: 'Ovula',
    room: '03 · Formulation Laboratory',
    scale: 'Laboratorium',
    model: 's13-mold-chiller-bench.glb',
    partKey: 's13-mold-chiller-bench',
    kind: 'mold',
    faultPart: 'mold-10',
    faultLabel: 'Rongga kurang isi',
    modeling: 'Bedakan sisipan ovoid dan torpedo sebelum bekerja. Lacak pengisian hingga pemeriksaan unit ovoid setelah pendinginan.',
    coaching: 'Gunakan inspeksi mold untuk menemukan ketidaksesuaian isian. Tuliskan keputusan sebelum melepas batch.',
    assessment: 'Kerjakan satu batch ovula simulasi, tangani kejadian yang muncul, dan catat hasil pemeriksaan.',
    reflection: 'Bedakan bukti pemilihan bentuk, bukti pengisian dan bukti pelepasan batch.',
    references: [references.terminology, references.forms],
  },
};

export const modeLabel: Record<LearningMode, string> = {
  training: 'Training',
  practice: 'Practice',
  assessment: 'Assessment',
};

export const levelLabel: Record<Level, string> = { low: 'Rendah', medium: 'Sedang', high: 'Tinggi' };
