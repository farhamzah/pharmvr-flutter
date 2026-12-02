import React, { useState } from 'react';
import { Billboard, Text, RoundedBox } from '@react-three/drei';
import { useQCStore } from '../../stores/useQCStore';

const QUIZZES = {
  WEIGHT: {
    question: "What is the standard sample size for\nWeight Variation test according to Pharmacopeia?",
    options: ["10 tablets", "20 tablets", "50 tablets", "100 tablets"],
    correct: 1, // 20 tablets
    explanation: "Pharmacopeia specifies 20 tablets for individual weight uniformity tests."
  },
  HARDNESS: {
    question: "Which test evaluates tablet resistance to\nabrasion and mechanical shock?",
    options: ["Hardness test", "Assay test", "Friability test", "Disintegration test"],
    correct: 2, // Friability
    explanation: "Friability specifically measures weight loss due to abrasion and tumbling."
  },
  DISSOLUTION: {
    question: "What is the standard temperature for\nDissolution and Disintegration media?",
    options: ["25.0°C ± 0.5°C", "37.0°C ± 0.5°C", "40.0°C ± 2.0°C", "Room temperature"],
    correct: 1, // 37
    explanation: "Media temperature must simulate human body temperature (37°C)."
  }
};

export const QCQuiz: React.FC = () => {
  const { showQuiz, currentQuizId, setShowQuiz, incrementScore, setMessage, setSupervisorText } = useQCStore();
  const [selected, setSelected] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  if (!showQuiz || !currentQuizId) return null;

  const quiz = (QUIZZES as any)[currentQuizId];
  if (!quiz) return null;

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelected(idx);
    setIsAnswered(true);
    
    if (idx === quiz.correct) {
      incrementScore(10);
      setMessage('CORRECT! +10 Points', 'success');
      setSupervisorText("Excellent understanding of the procedure.");
    } else {
      setMessage('INCORRECT. Review the explanation.', 'error');
      setSupervisorText("Remember to review the SOP for accurate testing standards.");
    }

    setTimeout(() => {
      setShowQuiz(false);
      setIsAnswered(false);
      setSelected(null);
    }, 5000);
  };

  return (
    <Billboard position={[0, 1.8, -1]} follow={true}>
      <RoundedBox args={[4, 2.5, 0.1]} radius={0.05}>
        <meshStandardMaterial color="#0f172a" transparent opacity={0.95} />
      </RoundedBox>
      
      <group position={[0, 0.9, 0.06]}>
        <Text fontSize={0.15} color="#ffffff" fontWeight="bold">STATION KNOWLEDGE QUIZ</Text>
        <Text position={[0, -0.3, 0]} fontSize={0.12} color="white" textAlign="center" maxWidth={3.5}>
          {quiz.question}
        </Text>
      </group>

      <group position={[0, -0.1, 0.06]}>
        {quiz.options.map((opt: string, i: number) => (
          <group 
            key={i} 
            position={[0, -i * 0.35, 0]} 
            onClick={() => handleSelect(i)}
            onPointerOver={() => { if(!isAnswered) document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = 'default'; }}
          >
            <mesh>
              <boxGeometry args={[3, 0.28, 0.02]} />
              <meshStandardMaterial 
                color={isAnswered ? (i === quiz.correct ? "#22c55e" : i === selected ? "#ef4444" : "#1e293b") : (selected === i ? "#3b82f6" : "#1e293b")} 
              />
            </mesh>
            <Text position={[0, 0, 0.02]} fontSize={0.1} color="white">{opt}</Text>
          </group>
        ))}
      </group>

      {isAnswered && (
        <group position={[0, -0.9, 0.06]}>
          <Text fontSize={0.08} color="#94a3b8" textAlign="center" maxWidth={3.5}>
            {quiz.explanation}
          </Text>
        </group>
      )}
    </Billboard>
  );
};
