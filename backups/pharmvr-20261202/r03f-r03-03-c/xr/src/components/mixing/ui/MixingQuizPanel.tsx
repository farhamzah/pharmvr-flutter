import React, { useState } from 'react';
import { Text, Billboard, RoundedBox } from '@react-three/drei';
import { useMixingStore } from '../../../stores/useMixingStore';

interface Question {
  q: string;
  options: string[];
  correct: number;
}

const QUESTIONS: Question[] = [
  {
    q: "Apa fungsi utama magnesium stearate dalam proses Final Mixing?",
    options: ["A. Binder", "B. Lubricant", "C. Disintegrant", "D. Coating agent"],
    correct: 1
  },
  {
    q: "Apa fungsi Aerosil / colloidal silicon dioxide?",
    options: ["A. Meningkatkan aliran granul", "B. Mewarnai tablet", "C. Membuat tablet pecah", "D. Mengikat granul basah"],
    correct: 0
  },
  {
    q: "Kapan line clearance dilakukan?",
    options: ["A. Setelah batch selesai saja", "B. Sebelum memulai batch baru dan setelah proses selesai", "C. Saat audit saja", "D. Setelah produk dikemas"],
    correct: 1
  },
  {
    q: "Apa risiko jika Final Mixing dilakukan terlalu lama?",
    options: ["A. Distribusi bahan selalu lebih baik", "B. Tidak ada risiko", "C. Potensi overmixing dan perubahan karakteristik campuran", "D. Mesin menjadi lebih bersih"],
    correct: 2
  },
  {
    q: "Sebelum mesin dijalankan, apa yang wajib diperiksa?",
    options: ["A. Warna lantai", "B. Clamp terkunci, safety guard tertutup, dan material sesuai BMR", "C. Musik ruangan", "D. Posisi kursi operator"],
    correct: 1
  }
];

export const MixingQuizPanel: React.FC = () => {
  const { status, resetTraining, setMessage } = useMixingStore();
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string, color: string } | null>(null);

  if (status !== 'COMPLETED' && !quizFinished) return null;

  const handleAnswer = (index: number) => {
    if (feedback) return;

    const isCorrect = index === QUESTIONS[currentQ].correct;
    if (isCorrect) {
      setScore(s => s + 1);
      setFeedback({ text: "BENAR", color: "#10b981" });
    } else {
      setFeedback({ text: "PERIKSA KEMBALI SOP", color: "#ef4444" });
    }

    setTimeout(() => {
      setFeedback(null);
      if (currentQ < QUESTIONS.length - 1) {
        setCurrentQ(c => c + 1);
      } else {
        setQuizFinished(true);
      }
    }, 1500);
  };

  return (
    <group position={[4.94, 2, 3]} rotation={[0, -Math.PI / 2, 0]}>
       {/* Background */}
       <RoundedBox args={[2.5, 2.0, 0.05]} radius={0.05} smoothness={4}>
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.2} />
       </RoundedBox>
       <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[2.4, 1.9]} />
          <meshStandardMaterial color="#0f172a" />
       </mesh>

       <group position={[0, 0, 0.04]}>
          {!quizFinished ? (
            <>
              <Text position={[0, 0.7, 0]} fontSize={0.1} color="#38bdf8" fontWeight="bold">POST-MIXING QUIZ</Text>
              <Text position={[0, 0.5, 0]} fontSize={0.05} color="#94a3b8">{`Pertanyaan ${currentQ + 1} of ${QUESTIONS.length}`}</Text>
              
              <Text position={[0, 0.2, 0]} fontSize={0.07} color="white" fontWeight="bold" maxWidth={2.2} textAlign="center">
                 {QUESTIONS[currentQ].q}
              </Text>

              <group position={[0, -0.4, 0]}>
                 {QUESTIONS[currentQ].options.map((opt, i) => (
                    <group key={i} position={[0, -i * 0.22, 0]} onClick={() => handleAnswer(i)}>
                       <mesh>
                          <planeGeometry args={[2.0, 0.18]} />
                          <meshStandardMaterial color="#1e3a8a" />
                       </mesh>
                       <Text position={[-0.9, 0, 0.01]} fontSize={0.06} color="white" anchorX="left">{opt}</Text>
                    </group>
                 ))}
              </group>

              {feedback && (
                <Billboard position={[0, 0, 0.1]}>
                   <mesh><planeGeometry args={[1.5, 0.4]} /><meshBasicMaterial color={feedback.color} transparent opacity={0.9} /></mesh>
                   <Text position={[0, 0, 0.01]} fontSize={0.12} color="white" fontWeight="bold">{feedback.text}</Text>
                </Billboard>
              )}
            </>
          ) : (
            <>
              <Text position={[0, 0.5, 0]} fontSize={0.15} color="#10b981" fontWeight="bold">KUIS SELESAI</Text>
              <Text position={[0, 0.2, 0]} fontSize={0.1} color="white">{`Skor: ${score} / ${QUESTIONS.length}`}</Text>
              
              <group position={[0, -0.4, 0]}>
                 <group position={[0, 0, 0]} onClick={() => { resetTraining(); setQuizFinished(false); setCurrentQ(0); setScore(0); }}>
                    <mesh><planeGeometry args={[1.5, 0.25]} /><meshStandardMaterial color="#3b82f6" /></mesh>
                    <Text position={[0, 0, 0.01]} fontSize={0.08} color="white" fontWeight="bold">ULANGI SIMULASI</Text>
                 </group>
                 <group position={[0, -0.35, 0]} onClick={() => setMessage("Proceeding to Tabletting Room...", "success")}>
                    <mesh><planeGeometry args={[1.5, 0.25]} /><meshStandardMaterial color="#10b981" /></mesh>
                    <Text position={[0, 0, 0.01]} fontSize={0.08} color="white" fontWeight="bold">LANJUT KE TABLETTING</Text>
                 </group>
              </group>
            </>
          )}
       </group>
    </group>
  );
};
