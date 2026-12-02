import React from 'react';
import StandardReflectionPanel from '../shared/learning/StandardReflectionPanel';

type ReflectionAnswer = 'A' | 'B' | 'C' | 'D';

type CorridorReflectionPanelProps = {
  onAnswered: (answer: ReflectionAnswer, isCorrect: boolean) => void;
};

const OPTIONS: { key: ReflectionAnswer; label: string }[] = [
  { key: 'A', label: 'A. Agar ruangan terlihat lebih modern.' },
  { key: 'B', label: 'B. Untuk membantu pengendalian kontaminasi, memudahkan pembersihan, dan menjaga mutu proses.' },
  { key: 'C', label: 'C. Agar mesin produksi lebih cepat.' },
  { key: 'D', label: 'D. Agar pintu dapat dibuka lebih mudah.' },
];

export const CorridorReflectionPanel: React.FC<CorridorReflectionPanelProps> = ({
  onAnswered,
}) => (
  <StandardReflectionPanel
    title="Corridor Reflection"
    question="Mengapa desain fasilitas seperti coved corner, tekanan ruang, HVAC, dan monitoring lingkungan penting dalam penerapan CPOB?"
    options={OPTIONS}
    correctAnswer="B"
    correctFeedback="Benar. Desain fasilitas, tekanan ruang, HVAC, dan monitoring lingkungan membantu menjaga kebersihan, mencegah kontaminasi, dan mempertahankan mutu proses."
    wrongFeedback="Belum tepat. Fasilitas CPOB dirancang untuk mengendalikan risiko kontaminasi dan menjaga mutu, bukan hanya untuk tampilan."
    onAnswered={(answer, isCorrect) => onAnswered(answer as ReflectionAnswer, isCorrect)}
    position={[0, 1.85, -2.2]}
    rotation={[0, 0, 0]}
    variant="standard"
    enableGaze
  />
);

export default CorridorReflectionPanel;
