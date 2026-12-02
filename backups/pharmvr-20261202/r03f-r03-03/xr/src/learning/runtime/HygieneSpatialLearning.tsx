import React from 'react';
import { Interactive } from '@react-three/xr';
import { RoundedBox, Text } from '@react-three/drei';
import type { HygieneStep } from '../../stores/useHygieneStore';
import { HYGIENE_MODEL_STEPS, LEARNING_STAGES, nextLearningStage } from './learningPresentation';
import type { LearningMode, LearningStage } from './learningPresentation';

interface SpatialProps {
  stage: LearningStage; setStage: (stage: LearningStage) => void;
  mode: LearningMode; setMode: (mode: LearningMode) => void;
  modelIndex: number; setModelIndex: (index: number) => void;
  currentStep: HygieneStep; reflection: string; setReflection: (value: string) => void;
}

function SpatialButton({ label, position, onSelect, disabled = false, width = 0.48 }: {
  label: string; position: [number, number, number]; onSelect: () => void; disabled?: boolean; width?: number;
}) {
  const activate = () => { if (!disabled) onSelect(); };
  return <Interactive onSelect={activate}>
    <group position={position} onClick={activate}>
      <RoundedBox args={[width, 0.17, 0.025]} radius={0.025}>
        <meshStandardMaterial color={disabled ? '#62777a' : '#276b74'} roughness={0.7} />
      </RoundedBox>
      <Text position={[0, 0, 0.024]} fontSize={0.048} color="#ffffff" anchorX="center" maxWidth={width - 0.06} textAlign="center">{label}</Text>
    </group>
  </Interactive>;
}

/** Immersive scene-space adapter; no desktop Html HUD or official effect. */
export function HygieneSpatialLearning(props: SpatialProps) {
  const { stage, setStage, mode, setMode, modelIndex, setModelIndex, currentStep, reflection, setReflection } = props;
  const modes = ['GUIDED', 'PRACTICE', 'CHALLENGE'] as const;
  const body: Record<LearningStage, string> = {
    OBJECTIVE: 'Kenali stasiun. Lakukan tindakan sendiri. Sesi resmi tetap dari backend.',
    BRIEFING: 'Masuk dari pintu awal. Wastafel kiri, pemeriksaan kanan.',
    MODELING: `Demo ${modelIndex + 1}/6: ${HYGIENE_MODEL_STEPS[modelIndex]}. Tidak mengubah prosedur.`,
    GUIDED_PRACTICE: `Tahap lokal ${currentStep}. Ikuti kontrol pada stasiun.`,
    INDEPENDENT_PRACTICE: `Tahap lokal ${currentStep}. Mulai tindakan sendiri.`,
    DECISION: 'Jika urutan terlewat, tinjau bagian yang belum dilakukan.',
    DEBRIEF: 'Bandingkan tindakan lokal dengan urutan demo. Alasan ahli menunggu validasi.',
    REFLECTION: 'Tulis sendiri apa yang akan Anda periksa kembali sebelum Gowning.',
    RESULT: 'Tinjau kesiapan. Hasil resmi dan akses berikutnya berasal dari backend.',
  };
  const canAdvance = !(stage === 'MODELING' && mode === 'GUIDED' && modelIndex < HYGIENE_MODEL_STEPS.length - 1);
  const keyRows = ['ABCDE', 'FGHIJ', 'KLMNO', 'PQRST', 'UVWXY', 'Z'];
  return <group position={[2.92, 1.65, 0.5]} rotation={[0, -Math.PI / 2, 0]}>
    <RoundedBox args={[1.95, stage === 'REFLECTION' ? 2.35 : 1.15, 0.05]} radius={0.05}>
      <meshStandardMaterial color="#24444b" roughness={0.76} />
    </RoundedBox>
    <Text position={[0, stage === 'REFLECTION' ? 1.04 : 0.47, 0.04]} fontSize={0.065} color="#bdebe4" anchorX="center">
      {stage.replace(/_/g, ' ')} · {mode}
    </Text>
    <Text position={[0, stage === 'REFLECTION' ? 0.78 : 0.17, 0.04]} fontSize={0.061} color="#ffffff" anchorX="center" maxWidth={1.69} textAlign="center">
      {body[stage]}
    </Text>
    {stage === 'REFLECTION' && <>
      <Text position={[0, 0.48, 0.04]} fontSize={0.053} color="#f0f7f6" anchorX="center" maxWidth={1.72} textAlign="center">
        {reflection || 'Jawaban Anda: belum diisi'}
      </Text>
      {keyRows.flatMap((row, rowIndex) => [...row].map((letter, colIndex) =>
        <SpatialButton key={letter} label={letter} width={0.25}
          position={[-0.59 + colIndex * 0.3, 0.17 - rowIndex * 0.19, 0.05]}
          onSelect={() => setReflection(reflection + letter.toLowerCase())} />))}
      <SpatialButton label="SPACE" width={0.62} position={[-0.34, -0.96, 0.05]}
        onSelect={() => setReflection(reflection + ' ')} />
      <SpatialButton label="HAPUS" width={0.62} position={[0.34, -0.96, 0.05]}
        onSelect={() => setReflection(reflection.slice(0, -1))} />
    </>}
    {stage === 'MODELING' && <SpatialButton label="TAHAP" position={[-0.6, -0.19, 0.05]}
      onSelect={() => setModelIndex(Math.min(modelIndex + 1, HYGIENE_MODEL_STEPS.length - 1))} />}
    {stage === 'MODELING' && <SpatialButton label="ULANG" position={[0.6, -0.19, 0.05]}
      onSelect={() => setModelIndex(0)} />}
    <SpatialButton label="MODE" position={[-0.61, stage === 'REFLECTION' ? -1.1 : -0.44, 0.05]}
      onSelect={() => setMode(modes[(modes.indexOf(mode) + 1) % modes.length])} />
    <SpatialButton label="KEMBALI" position={[0, stage === 'REFLECTION' ? -1.1 : -0.44, 0.05]}
      disabled={stage === 'OBJECTIVE'} onSelect={() => setStage(LEARNING_STAGES[LEARNING_STAGES.indexOf(stage) - 1])} />
    <SpatialButton label="LANJUT" position={[0.61, stage === 'REFLECTION' ? -1.1 : -0.44, 0.05]}
      disabled={stage === 'RESULT' || !canAdvance} onSelect={() => setStage(nextLearningStage(stage))} />
  </group>;
}
