export type TrainingRoomMode = 'learn' | 'practice' | 'assessment';

export const trainingModeLabels = {
  learn: 'Belajar',
  practice: 'Praktik',
  assessment: 'Asesmen',
} satisfies Record<TrainingRoomMode, string>;

export const practiceActions = [
  { id: 'checklist', label: 'Tinjau checklist persiapan' },
  { id: 'poster', label: 'Buka rujukan CPOB' },
  { id: 'material', label: 'Siapkan bahan pengarahan' },
] as const;

type PracticeAction = typeof practiceActions[number]['id'];
const sequence: ReadonlyArray<{ id: PracticeAction; hint: string; feedback: string }> = [
  { id: 'poster', hint: 'Cari sumber pengantar yang menjelaskan tujuan orientasi.',
    feedback: 'Rujukan CPOB memberi konteks sebelum bahan pengarahan dipilih.' },
  { id: 'material', hint: 'Pilih aktivitas yang membantu peserta meninjau bahan sesi.',
    feedback: 'Bahan pengarahan sudah disiapkan. Kini periksa kelengkapannya.' },
  { id: 'checklist', hint: 'Gunakan daftar periksa setelah rujukan dan bahan siap.',
    feedback: 'Persiapan pengarahan selesai. Latihan ini bisa diulang.' },
];

export const practiceTask = 'Siapkan pengarahan untuk seorang peserta baru. Tentukan urutan tindakan sendiri.';
export const assessmentUnavailable = 'Asesmen kinerja XR belum tersedia. Kinerja belum dinilai. Pretest dan posttest mengikuti aturan akses di Student.';
export const practiceCount = sequence.length;

export type PracticeState = { completed: number; hint: boolean; feedback: string };
export type PracticeEvent = PracticeAction | 'hint' | 'retry';
export const initialPractice: PracticeState = { completed: 0, hint: false, feedback: '' };

export function practiceHint(state: PracticeState) {
  return state.hint ? sequence[state.completed]?.hint : undefined;
}

export function advancePractice(state: PracticeState, event: PracticeEvent): PracticeState {
  if (event === 'retry') return initialPractice;
  const next = sequence[state.completed];
  if (!next) return state;
  if (event === 'hint') return { ...state, hint: true };
  if (event !== next.id) return { ...state, feedback: 'Tindakan ini belum sesuai urutan persiapan. Coba tindakan lain.' };
  return { completed: state.completed + 1, hint: false, feedback: next.feedback };
}
