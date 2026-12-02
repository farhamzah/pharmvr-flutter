import React, { useState, useEffect } from 'react';
import { Box, Text, Billboard } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { pretestQuestions } from '../../../data/pretestQuestions';
import { useTrainingSafetyStore } from '../../../stores/useTrainingSafetyStore';

export function PreTestPanel() {
  const { phase, currentQuestionIndex, answerQuestion, answers, reset } = useTrainingSafetyStore();
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; show: boolean } | null>(null);

  if (phase !== 'pretest' && phase !== 'results') return null;

  const currentQuestion = pretestQuestions[currentQuestionIndex];
  
  const handleAnswer = (idx: number) => {
    if (feedback?.show) return;
    
    const isCorrect = idx === currentQuestion.correctIndex;
    setFeedback({ isCorrect, show: true });
    
    setTimeout(() => {
      setFeedback(null);
      answerQuestion(idx);
    }, 2500);
  };

  const calculateFinalScore = () => {
    let correct = 0;
    answers.forEach((ans, i) => {
      if (ans === pretestQuestions[i].correctIndex) correct++;
    });
    return (correct / pretestQuestions.length) * 100;
  };

  if (phase === 'results') {
    const finalScore = calculateFinalScore();
    const passed = finalScore >= 80;

    // Update passed state in store
    useEffect(() => {
       useTrainingSafetyStore.setState({ passed, score: finalScore });
       if (passed) {
          useTrainingSafetyStore.getState().setViraMessage("Selamat! Anda lulus induksi. Silakan lanjut ke modul berikutnya.");
       } else {
          useTrainingSafetyStore.getState().setViraMessage("Maaf, nilai Anda belum mencukupi. Silakan ulangi briefing.");
       }
    }, [passed, finalScore]);

    return (
      <Billboard position={[0, 1.8, 0]}>
        <Box args={[2.5, 1.8, 0.1]} material-color="#0f172a" />
        <group position={[0, 0, 0.06]}>
          <Text position={[0, 0.5, 0]} fontSize={0.15} color="#22d3ee" fontWeight="bold">HASIL PRE-TEST</Text>
          <Text position={[0, 0.2, 0]} fontSize={0.2} color={passed ? "#22c55e" : "#ef4444"}>{finalScore}%</Text>
          <Text position={[0, -0.1, 0]} fontSize={0.1} color="white">{passed ? "LULUS" : "BELUM LULUS"}</Text>
          
          {!passed ? (
            <Interactive onSelect={reset}>
              <group position={[0, -0.5, 0]} onClick={reset}>
                <Box args={[1.2, 0.3, 0.01]} material-color="#0ea5e9" />
                <Text position={[0, 0, 0.01]} fontSize={0.06} color="white" fontWeight="bold">ULANGI TRAINING</Text>
              </group>
            </Interactive>
          ) : (
            <Text position={[0, -0.5, 0]} fontSize={0.05} color="#94a3b8">Gate navigasi telah dibuka.</Text>
          )}
        </group>
      </Billboard>
    );
  }

  return (
    <Billboard position={[0, 1.8, 0]}>
      <Box args={[2.5, 1.8, 0.1]} material-color="#0f172a" />
      <Box args={[2.52, 1.82, 0.05]} position={[0, 0, -0.04]}>
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.3} />
      </Box>

      <group position={[0, 0, 0.06]}>
        <Text position={[0, 0.7, 0]} fontSize={0.08} color="#94a3b8">
          PRE-TEST CPOB/GMP ({currentQuestionIndex + 1}/5)
        </Text>
        <Text position={[0, 0.4, 0]} fontSize={0.08} color="white" maxWidth={2.2} textAlign="center">
          {currentQuestion.question}
        </Text>

        <group position={[0, -0.2, 0]}>
          {currentQuestion.options.map((opt, i) => (
            <Interactive key={i} onSelect={() => handleAnswer(i)}>
              <group position={[0, -i * 0.25, 0]} onClick={() => handleAnswer(i)}>
                <Box args={[2.0, 0.2, 0.01]} material-color={feedback?.show ? (i === currentQuestion.correctIndex ? "#22c55e" : (answers[currentQuestionIndex] === i ? "#ef4444" : "#1e3a5f")) : "#1e3a5f"} />
                <Text position={[0, 0, 0.01]} fontSize={0.05} color="white" textAlign="center">
                  {opt}
                </Text>
              </group>
            </Interactive>
          ))}
        </group>

        {feedback?.show && (
          <group position={[0, -0.65, 0.02]}>
            <Text fontSize={0.04} color={feedback.isCorrect ? "#4ade80" : "#f87171"} maxWidth={2.0} textAlign="center">
              {feedback.isCorrect ? "BENAR! " : "SALAH. "} {currentQuestion.explanation}
            </Text>
          </group>
        )}
      </group>
    </Billboard>
  );
}
