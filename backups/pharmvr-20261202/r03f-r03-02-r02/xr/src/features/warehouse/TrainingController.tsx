import React, { useEffect } from 'react';
import { Interactive } from '@react-three/xr';
import { Box, Text } from '@react-three/drei';
import { useWarehouseStore, TrainingStep } from '../../stores/useWarehouseStore';
import { sessionManager } from '../../services/SessionManager';

/**
 * TrainingController - Core Logic Engine for CPOB/GMP Training
 */
/**
 * TrainingController - Core Logic Engine for CPOB/GMP Training
 */
export default function TrainingController() {
  const { 
    currentStep, setTrainingStep, completeStep, addScore, setFeedback, 
    setTrainingMaterial, trainingMaterial, score, mode,
    sessionId, setSessionId 
  } = useWarehouseStore();
  
  // 1. Initialize Backend Session
  useEffect(() => {
    if (mode === 'menu') return;
    const initSession = async () => {
      try {
        const success = await sessionManager.startSession('gudang');
        if (success) {
          const newSessionId = sessionManager.getSessionId();
          if (newSessionId) {
            setSessionId(newSessionId.toString());
            sessionManager.trackEvent('training_started', { mission: 'Penerimaan Bahan Baku' });
          }
        }
      } catch (error) {
        console.error('Failed to start session:', error);
      }
    };
    initSession();
  }, [mode, setSessionId]);

  // 2. Training Material Initialization
  useEffect(() => {
    if (mode !== 'menu' && !trainingMaterial) {
      setTrainingMaterial({
        id: 'TUT-GMP-001',
        name: 'Lactose Monohydrate',
        batchNo: 'LAC240501',
        status: 'Quarantine',
        expiry: '2027-05-30',
        condition: '15-25°C, Dry',
        type: 'sack',
        locationCode: 'DOCK-1'
      });
    }
  }, [mode, trainingMaterial, setTrainingMaterial]);

  const handleStepComplete = (step: TrainingStep, points: number, message: string, detail?: string) => {
    addScore(points);
    completeStep(step);
    setFeedback({ type: 'success', message, detail });
    sessionManager.trackStepComplete(step, points, 0);
    setTimeout(() => setFeedback(null), 5000);
  };

  if (mode !== 'guided') return null;

  return (
    <group>
      {/* STEP 1: START */}
      {currentStep === 'intro' && (
        <Interactive onSelect={() => setTrainingStep('receiving')}>
          <group position={[18, 1, -11.5]}>
             <Box args={[1.5, 0.4, 0.01]} material-color="#0284c7" />
             <Text fontSize={0.06} color="white" fontWeight="bold">START MISSION</Text>
          </group>
        </Interactive>
      )}

      {/* STEP 2: AREA RECEIVING */}
      {currentStep === 'receiving' && (
        <Interactive onSelect={() => {
          handleStepComplete('receiving', 50, "Tiba di Receiving", "Material baru saja diturunkan dari truk.");
          setTrainingStep('inspection');
        }}>
          <group position={[4, 1.2, -15]}>
             <Box args={[1.5, 0.3, 0.01]} material-color="#f59e0b" />
             <Text fontSize={0.05} color="white" fontWeight="bold">GO TO DOCK</Text>
          </group>
        </Interactive>
      )}

      {/* STEP 3: INSPEKSI FISIK */}
      {currentStep === 'inspection' && (
        <Interactive onSelect={() => {
          handleStepComplete('inspection', 50, "Inspeksi Selesai", "Kemasan bersih, segel utuh, tidak ada kebocoran.");
          setTrainingStep('documentation');
        }}>
          <group position={[4, 0.8, -13]}>
             <Box args={[1.5, 0.2, 0.01]} material-color="#0ea5e9" />
             <Text fontSize={0.05} color="white" fontWeight="bold">INSPECT PACKAGING</Text>
          </group>
        </Interactive>
      )}

      {/* STEP 4: CEK DOKUMEN */}
      {currentStep === 'documentation' && (
        <Interactive onSelect={() => {
          handleStepComplete('documentation', 100, "Dokumen Valid", "CoA sesuai spesifikasi. Batch: LAC240501 cocok.");
          setTrainingStep('quarantine');
        }}>
          <group position={[3, 0.8, -13]}>
             <Box args={[1.5, 0.2, 0.01]} material-color="#0ea5e9" />
             <Text fontSize={0.05} color="white" fontWeight="bold">CHECK CoA & BATCH</Text>
          </group>
        </Interactive>
      )}

      {/* STEP 5: KARANTINA */}
      {currentStep === 'quarantine' && (
        <Interactive onSelect={() => {
          handleStepComplete('quarantine', 100, "Karantina Berhasil", "Material berlabel KUNING. Menunggu sampling.");
          setTrainingStep('sampling');
        }}>
          <group position={[-12, 0.1, -10]}>
             <Box args={[2, 0.1, 2]}>
               <meshStandardMaterial color="#eab308" transparent opacity={0.3} />
             </Box>
             <Text position={[0, 0.5, 0]} fontSize={0.1} color="#eab308" fontWeight="bold">PLACE IN QUARANTINE</Text>
          </group>
        </Interactive>
      )}

      {/* STEP 6: SAMPLING */}
      {currentStep === 'sampling' && (
        <Interactive onSelect={() => {
          handleStepComplete('sampling', 150, "Sampling Berhasil", "Sampel diambil di booth steril (Kelas D).");
          setTrainingStep('qa_release');
        }}>
          <group position={[-16, 1, 0]}>
             <Box args={[1.5, 0.3, 0.01]} material-color="#3b82f6" />
             <Text fontSize={0.06} color="white" fontWeight="bold">PERFORM SAMPLING</Text>
          </group>
        </Interactive>
      )}

      {/* STEP 7: QA RELEASE */}
      {currentStep === 'qa_release' && (
        <Interactive onSelect={() => {
          handleStepComplete('qa_release', 200, "QA APPROVED", "Hasil lab lulus. Material boleh disimpan.");
          setTrainingStep('storage');
        }}>
          <group position={[12, 1.3, -10]}>
             <Box args={[1.5, 0.3, 0.01]} material-color="#22c55e" />
             <Text fontSize={0.06} color="white" fontWeight="bold">APPROVE MATERIAL</Text>
          </group>
        </Interactive>
      )}

      {/* STEP 8: STORAGE */}
      {currentStep === 'storage' && (
        <Interactive onSelect={() => {
          handleStepComplete('storage', 100, "Penyimpanan FEFO", "Material disimpan di rak Approved.");
          setTrainingStep('summary');
        }}>
          <group position={[10, 0.1, 0]}>
             <Box args={[4, 0.1, 4]}>
               <meshStandardMaterial color="#22c55e" transparent opacity={0.3} />
             </Box>
             <Text position={[0, 0.5, 0]} fontSize={0.1} color="#22c55e" fontWeight="bold">STORE TO RACK</Text>
          </group>
        </Interactive>
      )}

      {/* STEP 9: SUMMARY */}
      {currentStep === 'summary' && (
        <Interactive onSelect={() => useWarehouseStore.getState().resetTraining()}>
          <group position={[18, 1, -11.5]}>
             <Box args={[1.5, 0.4, 0.01]} material-color="#334155" />
             <Text fontSize={0.06} color="white" fontWeight="bold">FINISH & RESET</Text>
          </group>
        </Interactive>
      )}
    </group>
  );
}
