import React from 'react';
import StandardReflectionPanel from '../shared/learning/StandardReflectionPanel';

type ReflectionAnswer = 'A' | 'B' | 'C' | 'D';

type WeighingReflectionPanelProps = {
  onAnswered: (answer: ReflectionAnswer, isCorrect: boolean) => void;
};

const OPTIONS: { key: ReflectionAnswer; label: string }[] = [
  { key: 'A', label: 'A. Agar proses terlihat lebih modern.' },
  { key: 'B', label: 'B. Untuk memastikan bahan yang digunakan benar, hasil timbang valid, dan proses terdokumentasi sesuai CPOB.' },
  { key: 'C', label: 'C. Agar operator bisa mempercepat proses tanpa pemeriksaan.' },
  { key: 'D', label: 'D. Agar bahan dapat dipakai walaupun statusnya quarantine.' },
];

export const WeighingReflectionPanel: React.FC<WeighingReflectionPanelProps> = ({
  onAnswered,
}) => (
  <StandardReflectionPanel
    title="Weighing Reflection"
    question="Mengapa penimbangan bahan harus memastikan label, status QA Approved, kalibrasi timbangan, toleransi berat, dan batch record?"
    options={OPTIONS}
    correctAnswer="B"
    correctFeedback="Benar. Verifikasi bahan, kalibrasi, toleransi, dan dokumentasi adalah bagian penting untuk memastikan mutu dan ketertelusuran batch."
    wrongFeedback="Belum tepat. Dalam CPOB, verifikasi bahan, kalibrasi, toleransi, dan dokumentasi diperlukan untuk menjaga mutu serta mencegah kesalahan batch."
    onAnswered={(answer, isCorrect) => onAnswered(answer as ReflectionAnswer, isCorrect)}
    position={[2.92, 1.52, -0.88]}
    rotation={[0, -Math.PI / 2, 0]}
    variant="compact"
    enableGaze
  />
);

export default WeighingReflectionPanel;
