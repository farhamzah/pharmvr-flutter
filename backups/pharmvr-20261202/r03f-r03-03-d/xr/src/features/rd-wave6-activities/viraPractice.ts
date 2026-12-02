import type { ActivityDefinition, Operation } from './activityTypes';
import type { PracticeRun } from './practiceRun';

const reflections: Readonly<Record<string, string>> = {
  S01: 'Apa yang membuat fungsi salah satu bahan berbeda pada rute granul, tablet atau kapsul yang Anda pilih?',
  S02: 'Pembacaan dan pembanding mana yang mendukung dugaan inkompatibilitas, dan pemeriksaan apa yang masih diperlukan?',
  S03: 'Apakah kedua lokasi sampel mendukung kesimpulan yang sama tentang homogenitas? Kaitkan dengan massa tiap bungkus.',
  S04: 'Bagaimana distribusi fraksi membantu Anda membedakan dampak penggilingan dan pengayakan?',
  S05: 'Bagaimana Anda memastikan lot tetap sesuai ketika bahan berpindah, dan hasil apa yang membenarkan langkah berikutnya?',
  S06: 'Dari alir, densitas, fraksi ukuran dan kadar air, pembacaan mana yang membenarkan atau membatasi keputusan Anda?',
  S07: 'Bagaimana setelan press berkaitan dengan temuan IPC? Sebutkan pembacaan atau ciri cacat yang membatasi kesimpulan Anda.',
  S08: 'Bagaimana ukuran cangkang, penanganan cap dan body, serta massa isi mendukung keputusan Anda atas kapsul?',
  S09: 'Metode sah mana yang mendukung keputusan untuk masing-masing bentuk sediaan? Jelaskan apa yang masih perlu diperiksa.',
  S10: 'Bagaimana semprotan dan pengeringan mengubah bed tablet? Sebutkan gejala yang membenarkan penyesuaian.',
  S11: 'Di mana bentuk bahan berubah dan hasil terkumpul? Kaitkan dengan jalur aliran pada alat yang Anda pilih.',
  S12: 'Bagaimana waktu dan penggantian alikuot memengaruhi perbandingan profil tiga contoh?',
  S13: 'Bagaimana basis, kapasitas cetakan dan lintasan pendinginan berkaitan dengan massa atau bentuk unit hasil?',
  S14: 'Apa yang disarankan efek faktor dan interaksi? Jelaskan bagaimana hasil konfirmasi membatasi strategi kontrol Anda.',
};

export type PracticeNote = {
  kind: 'articulation' | 'reflection';
  operation: string | null;
  progress: number;
  response: string;
  format: 'learner_text' | 'learner_marker';
};

export const practiceReflection = (moduleId: string) => reflections[moduleId] ?? 'Sebutkan pembacaan yang mendukung keputusan Anda.';

export function viraPracticeCue(activity: ActivityDefinition, run: PracticeRun | undefined,
  operation: Operation | undefined, notice: string, reflection: string): string {
  if (!run) return activity.vira;
  if (run.phase === 'complete') return reflection;
  const recent = run.observations[run.observations.length - 1];
  if (run.phase === 'held') return activity.deviation.observation + ' Pertahankan HOLD selama pemeriksaan.';
  if (notice) return notice + (operation ? ' Periksa konteks langkah ' + operation.label.toLowerCase() + '.' : '');
  if (recent?.outcome === 'blocked') return recent.message;
  if (recent?.outcome === 'corrected') return activity.deviation.recheck;
  if (!operation) return activity.vira;
  if (operation.input) return 'Untuk ' + operation.label.toLowerCase() + ', periksa ' + operation.input.label.toLowerCase() + ' dan amati perubahan hasil.';
  return 'Amati hubungan alat dan bahan ketika Anda melakukan ' + operation.label.toLowerCase() + '.';
}
