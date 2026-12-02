import React, { useMemo, useEffect } from 'react';
import { Text, Box, Plane } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useWarehouseStore, TrainingStep } from '../../../stores/useWarehouseStore';
import { useAppStore } from '../../../stores/useAppStore';

const STEP_DATA: Record<TrainingStep, { title: string; tasks: string[] }> = {
  intro: { title: "Mulai Pelatihan", tasks: ["Dengarkan penjelasan VIRA", "Klik START untuk memulai"] },
  receiving: { title: "1. Area Receiving", tasks: ["Menuju ke Receiving Dock", "Amati kedatangan material"] },
  inspection: { title: "2. Inspeksi Fisik", tasks: ["Cek kondisi kemasan", "Pastikan tidak ada kebocoran"] },
  documentation: { title: "3. Cek CoA & Batch", tasks: ["Verifikasi Nomor Batch", "Pastikan CoA tersedia"] },
  quarantine: { title: "4. Karantina", tasks: ["Pindahkan ke Area Karantina", "Tempel Label Kuning"] },
  sampling: { title: "5. Sampling", tasks: ["Gunakan APD Lengkap", "Lakukan sampling di booth"] },
  qa_release: { title: "6. QA Release", tasks: ["Verifikasi hasil uji lab", "Dapatkan status Approved"] },
  storage: { title: "7. Penyimpanan", tasks: ["Pindahkan ke Rak Approved", "Tempel Label Hijau"] },
  summary: { title: "8. Refleksi Akhir", tasks: ["Lihat ringkasan pelatihan", "Selesai"] }
};

const QUIZ_QUESTIONS = [
  { 
    q: "Mengapa bahan incoming harus masuk quarantine?", 
    a: ["Untuk menghindari kontaminasi", "Belum diperiksa oleh QA", "Agar tidak dicuri"], 
    correct: 1,
    rational: "Material harus dikarantina sampai QA memastikan dokumen dan fisik sesuai standar CPOB."
  },
  { 
    q: "Apa risiko menyimpan bahan rejected di approved rack?", 
    a: ["Tertukar/Terpakai salah", "Gudang terlihat penuh", "Tidak ada risiko"], 
    correct: 0,
    rational: "Cross-contamination atau penggunaan bahan tidak layak dapat membahayakan keselamatan pasien."
  },
  { 
    q: "Apa fungsi CoA (Certificate of Analysis)?", 
    a: ["Hanya formalitas", "Bukti spesifikasi bahan sesuai standar", "Kwitansi pembayaran"], 
    correct: 1,
    rational: "CoA menjamin bahwa bahan telah diuji di laboratorium supplier dan sesuai spesifikasi mutu."
  }
];

export default function TrainingUI() {
  const { 
    currentStep, completedSteps, score, mode, setMode, resetTraining,
    lastFeedback, quizActive, setQuizActive, currentQuizIndex, setQuizIndex,
    addScore, scaffoldingLevel
  } = useWarehouseStore();
  
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const panelStyles = {
    bg: "#051218",
    opacity: 0.85,
    border: "#0ea5e9",
    textPrimary: "#38bdf8",
    success: "#22c55e",
    error: "#ef4444",
    warning: "#f59e0b"
  };

  const currentMission = STEP_DATA[currentStep];

  return (
    <group>
      {/* 1. PEDAGOGICAL FEEDBACK PANEL (Cognitive Load Control) */}
      {lastFeedback && (
        <group position={[0, 0.6, 0.1]}>
          <Box args={[1.2, 0.25, 0.01]} material-color={panelStyles.bg} />
          <Box args={[1.22, 0.27, 0.005]} position={[0, 0, -0.01]} material-color={
            lastFeedback.type === 'success' ? panelStyles.success : 
            lastFeedback.type === 'error' ? panelStyles.error : panelStyles.warning
          } />
          <Text position={[0, 0.05, 0.02]} fontSize={0.04} color="white" fontWeight="bold">
            {lastFeedback.type.toUpperCase()}: {lastFeedback.message}
          </Text>
          <Text position={[0, -0.05, 0.02]} fontSize={0.025} color="#cbd5e1" maxWidth={1.1} textAlign="center">
            {lastFeedback.detail}
          </Text>
        </group>
      )}

      {/* 2. QUIZ OVERLAY (Articulation & Articulation) */}
      {quizActive && (
        <group position={[0, 0, 0.1]}>
          <Box args={[1.4, 0.8, 0.01]} material-color={panelStyles.bg} />
          <Text position={[0, 0.25, 0.02]} fontSize={0.05} color={panelStyles.textPrimary} fontWeight="bold" maxWidth={1.2}>
            QUIZ: {QUIZ_QUESTIONS[currentQuizIndex].q}
          </Text>
          
          {QUIZ_QUESTIONS[currentQuizIndex].a.map((opt, i) => (
            <Interactive key={i} onSelect={() => {
              if (i === QUIZ_QUESTIONS[currentQuizIndex].correct) {
                addScore(50);
                useWarehouseStore.getState().setFeedback({ 
                  type: 'success', 
                  message: "BENAR!", 
                  detail: QUIZ_QUESTIONS[currentQuizIndex].rational 
                });
              } else {
                useWarehouseStore.getState().setFeedback({ 
                  type: 'error', 
                  message: "DEVIASI GMP!", 
                  detail: "Salah menjawab prinsip CPOB." 
                });
              }
              if (currentQuizIndex < QUIZ_QUESTIONS.length - 1) {
                setQuizIndex(currentQuizIndex + 1);
              } else {
                setQuizActive(false);
              }
            }}>
              <group position={[0, -0.05 - i * 0.12, 0.02]}>
                <Box args={[1.1, 0.1, 0.01]} material-color="#1e293b" />
                <Text fontSize={0.035} color="white">{opt}</Text>
              </group>
            </Interactive>
          ))}
        </group>
      )}

      {/* 3. MAIN TRAINING HUD (Presence & Agency) */}
      {!quizActive && (
        <group>
          {/* Status Bar */}
          <group position={[0.4, 0.45, 0]}>
            <Box args={[0.8, 0.08, 0.01]} material-color={panelStyles.bg} />
            <Text position={[-0.35, 0, 0.01]} fontSize={0.02} color="#94a3b8" anchorX="left">
              MODE: {mode.toUpperCase()} | SCAFFOLDING: {scaffoldingLevel}
            </Text>
            <Text position={[0.15, 0, 0.01]} fontSize={0.03} color={panelStyles.success} fontWeight="bold" anchorX="left">
              SCORE: {score}
            </Text>
          </group>

          {/* Mission Panel */}
          <group position={[0, 0, 0]}>
            <Box args={[1.5, isCollapsed ? 0.12 : 0.75, 0.02]} material-color={panelStyles.bg} />
            
            <group position={[-0.65, isCollapsed ? 0 : 0.28, 0.02]}>
              <Text fontSize={0.045} color={panelStyles.textPrimary} fontWeight="bold" anchorX="left">
                {isCollapsed ? "CHECKLIST" : "CURRENT MISSION"}
              </Text>
              {!isCollapsed && (
                <Text position={[0, -0.07, 0]} fontSize={0.035} color="white" fontWeight="bold" anchorX="left">
                  {currentMission.title}
                </Text>
              )}
            </group>

            {!isCollapsed && (
              <group position={[-0.65, 0.08, 0.02]}>
                {currentMission.tasks.map((task, idx) => {
                  const isDone = completedSteps.includes(currentStep);
                  return (
                    <group key={idx} position={[0, -idx * 0.09, 0]}>
                      <mesh position={[-0.04, 0, 0]}>
                        <circleGeometry args={[0.015, 16]} />
                        <meshBasicMaterial color={isDone ? panelStyles.success : "#475569"} />
                      </mesh>
                      <Text position={[0.02, 0, 0]} fontSize={0.03} color={isDone ? "#94a3b8" : "white"} anchorX="left" maxWidth={1.2}>
                        {task}
                      </Text>
                    </group>
                  );
                })}

                <group position={[0.9, -0.25, 0]}>
                  <Interactive onSelect={() => setQuizActive(true)}>
                    <group position={[0, 0.1, 0]}>
                      <Box args={[0.3, 0.08, 0.01]} material-color="#0284c7" />
                      <Text fontSize={0.025} color="white" fontWeight="bold">QUIZ</Text>
                    </group>
                  </Interactive>
                   <Interactive onSelect={() => setMode('menu')}>
                     <group position={[0, 0, 0]}>
                       <Box args={[0.3, 0.08, 0.01]} material-color="#334155" />
                       <Text fontSize={0.025} color="white" fontWeight="bold">MENU</Text>
                     </group>
                   </Interactive>
                </group>
              </group>
            )}
          </group>
        </group>
      )}
    </group>
  );
}
