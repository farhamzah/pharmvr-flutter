import React, { useEffect, useState, useRef } from 'react';
import { Text, Float } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGranulationStore } from '../../../stores/useGranulationStore';
import { InteractiveObject } from '../../common/interaction/InteractiveObject';
import { sessionManager } from '../../../services/SessionManager';

const COLORS = {
  panel: '#0f172a',
  header: '#38bdf8',
  text: '#f1f5f9',
  success: '#22c55e',
  error: '#ef4444',
  button: '#0ea5e9',
  stepActive: '#facc15',
  stepDone: '#22c55e',
  stepFuture: '#475569'
};

const LINE_CLEARANCE_LABELS: Record<string, string> = {
  roomClean: 'Ruang bersih dan kering',
  machineCleaned: 'HSG/FBD/sieve sudah dibersihkan',
  noPreviousBatch: 'Tidak ada sisa batch sebelumnya',
  labelsCorrect: 'Label status dan identitas benar',
  sopAvailable: 'SOP dan BMR tersedia',
  materialApproved: 'Material berstatus approved',
};

export type GranulationMachineLearningState =
  | 'OFF'
  | 'IDLE'
  | 'READY'
  | 'RUNNING'
  | 'WARNING'
  | 'ERROR'
  | 'COMPLETED';

export type GranulationProcessMachine = {
  id: string;
  label: string;
  state: GranulationMachineLearningState;
  detail: string;
};

export type GranulationProcessAction = {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  isRecommended?: boolean;
};

const MACHINE_STATE_COLORS: Record<GranulationMachineLearningState, string> = {
  OFF: '#64748b',
  IDLE: '#94a3b8',
  READY: '#38bdf8',
  RUNNING: '#facc15',
  WARNING: '#fb923c',
  ERROR: '#ef4444',
  COMPLETED: '#22c55e',
};

// --- Sub-component: Luxury Translucent Glass Panel ---
const LuxuryPanel: React.FC<{ 
  width: number; 
  height: number; 
  title: string; 
  children: React.ReactNode; 
}> = ({ width, height, title, children }) => (
  <group>
    {/* Floating wall standoff shadow */}
    <mesh position={[0.04, -0.04, -0.035]}>
      <planeGeometry args={[width + 0.16, height + 0.16]} />
      <meshStandardMaterial color="#020617" transparent opacity={0.18} roughness={0.6} />
    </mesh>
    {/* Brushed metal backing plate */}
    <mesh position={[0, 0, -0.025]}>
      <boxGeometry args={[width + 0.14, height + 0.14, 0.035]} />
      <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.38} />
    </mesh>
    {/* Dark laminated glass base */}
    <mesh position={[0, 0, 0]}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial color={COLORS.panel} transparent opacity={0.96} roughness={0.48} metalness={0.12} />
    </mesh>
    {/* Header-only satin highlight; kept away from body copy for readability. */}
    <mesh position={[0, height / 2 - 0.065, 0.003]}>
      <planeGeometry args={[width * 0.82, 0.035]} />
      <meshBasicMaterial color="#e0f2fe" transparent opacity={0.045} depthWrite={false} />
    </mesh>
    {/* Glowing border trims */}
    <mesh position={[0, height / 2 - 0.012, 0.006]}>
      <planeGeometry args={[width * 0.92, 0.012]} />
      <meshBasicMaterial color={COLORS.header} transparent opacity={0.92} />
    </mesh>
    <mesh position={[0, -height / 2 + 0.012, 0.006]}>
      <planeGeometry args={[width * 0.92, 0.01]} />
      <meshBasicMaterial color="#0ea5e9" transparent opacity={0.42} />
    </mesh>
    {[
      [-width / 2 + 0.08, height / 2 - 0.08],
      [width / 2 - 0.08, height / 2 - 0.08],
      [-width / 2 + 0.08, -height / 2 + 0.08],
      [width / 2 - 0.08, -height / 2 + 0.08],
    ].map(([x, y], i) => (
      <mesh key={i} position={[x, y, 0.012]}>
        <boxGeometry args={[0.08, 0.08, 0.012]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.45} roughness={0.38} />
      </mesh>
    ))}
    {/* Header title */}
    <group position={[0, height / 2 - 0.1, 0.02]}>
      <Text
        position={[0, 0.035, 0.01]}
        fontSize={0.055}
        color={COLORS.header}
        fontWeight="bold"
        outlineWidth={0.004}
        outlineColor="#020617"
      >
        {title.toUpperCase()}
      </Text>
    </group>
    <group position={[0, -0.05, 0.03]}>{children}</group>
  </group>
);

// 1. FLAGSHIP PROGRESS DASHBOARD
export const ObjectivePanel: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const { step, message, errorFeedback, score } = useGranulationStore();

  const STEPS = [
    { id: 'line_clearance', label: 'LC' },
    { id: 'material_check', label: 'MC' },
    { id: 'hsg_operation', label: 'HSG' },
    { id: 'wet_sieving', label: 'WS' },
    { id: 'drying', label: 'FBD' },
    { id: 'dry_sieving', label: 'DS' },
    { id: 'documentation', label: 'VBR' }
  ];

  const currentIdx = STEPS.findIndex(s => s.id === step);

  return (
    <group position={position}>
      <LuxuryPanel width={2.4} height={0.6} title="Alur Belajar Granulasi">
        <group position={[0, 0, 0]}>
          {/* Main Instruction */}
          <group position={[-0.94, 0.12, 0.012]}>
            <mesh>
              <boxGeometry args={[0.22, 0.12, 0.018]} />
              <meshStandardMaterial color="#082f49" emissive={COLORS.header} emissiveIntensity={0.2} metalness={0.35} roughness={0.2} />
            </mesh>
            <Text position={[0, 0, 0.014]} fontSize={0.04} color="#bae6fd" fontWeight="bold">{score}</Text>
          </group>
          <Text
            position={[0.16, 0.1, 0.028]}
            fontSize={0.045}
            color="#f8fafc"
            maxWidth={1.85}
            textAlign="left"
            fontWeight="bold"
            outlineWidth={0.0035}
            outlineColor="#020617"
          >
            {message}
          </Text>
          
          {/* Progress Timeline */}
          <group position={[0, -0.15, 0]}>
            <mesh position={[0, 0, -0.001]}><boxGeometry args={[2.04, 0.018, 0.014]} /><meshStandardMaterial color="#334155" metalness={0.6} roughness={0.22} /></mesh>
            {STEPS.map((s, i) => {
              const isDone = i < currentIdx;
              const isActive = i === currentIdx;
              return (
                <group key={s.id} position={[(i - 3) * 0.32, 0, 0.01]}>
                  <mesh>
                    <sphereGeometry args={[0.045, 32, 32]} />
                    <meshStandardMaterial 
                      color={isActive ? COLORS.stepActive : (isDone ? COLORS.stepDone : COLORS.stepFuture)} 
                      emissive={isActive ? COLORS.stepActive : "black"} 
                      emissiveIntensity={isActive ? 1.0 : 0} 
                    />
                  </mesh>
                  {isActive && (
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                      <ringGeometry args={[0.06, 0.08, 28]} />
                      <meshStandardMaterial color={COLORS.stepActive} emissive={COLORS.stepActive} emissiveIntensity={0.5} transparent opacity={0.7} />
                    </mesh>
                  )}
                  <Text
                    position={[0, -0.1, 0.018]}
                    fontSize={0.03}
                    color="#f8fafc"
                    fontWeight={isActive ? "bold" : "normal"}
                    outlineWidth={0.0025}
                    outlineColor="#020617"
                  >
                    {s.label}
                  </Text>
                </group>
              );
            })}
          </group>
        </group>
      </LuxuryPanel>

      {/* Critical SOP Compliance Alert */}
      {errorFeedback && (
        <group position={[0, -0.8, 0.1]}>
          <mesh position={[0.03, -0.03, -0.02]}><planeGeometry args={[2.28, 0.45]} /><meshStandardMaterial color="#020617" transparent opacity={0.35} /></mesh>
          <mesh><boxGeometry args={[2.22, 0.4, 0.035]} /><meshStandardMaterial color="#7f1d1d" metalness={0.35} roughness={0.22} emissive={COLORS.error} emissiveIntensity={0.16} /></mesh>
          <mesh position={[-1.04, 0, 0.025]}><boxGeometry args={[0.08, 0.32, 0.02]} /><meshStandardMaterial color={COLORS.error} emissive={COLORS.error} emissiveIntensity={0.7} /></mesh>
          <Text position={[-0.9, 0.1, 0.035]} fontSize={0.055} color="white" fontWeight="bold" anchorX="left">PERINGATAN CPOB</Text>
          <Text position={[-0.9, -0.06, 0.035]} fontSize={0.035} color="#fee2e2" maxWidth={1.85} textAlign="left" anchorX="left">{errorFeedback}</Text>
        </group>
      )}
    </group>
  );
};

// --- Sub-component: Orbiting Hologram Element ---
const OrbitingElement: React.FC<{ index: number }> = ({ index }) => {
  const ref = useRef<THREE.Mesh>(null);
  const offset = index * (Math.PI * 2 / 3);
  
  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.elapsedTime;
      ref.current.position.x = Math.cos(t + offset) * 0.3;
      ref.current.position.y = Math.sin(t + offset) * 0.3;
      ref.current.rotation.z = t;
    }
  });

  return (
    <mesh ref={ref}>
      <boxGeometry args={[0.04, 0.04, 0.005]} />
      <meshStandardMaterial color={COLORS.header} emissive={COLORS.header} emissiveIntensity={2} />
    </mesh>
  );
};

// 2. FUTURISTIC AI TUTOR (Hologram Instructor)
export const ViraTutor: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { message } = useGranulationStore();
  return (
    <group position={position} rotation={rotation}>
      <Float speed={3} rotationIntensity={0.3} floatIntensity={0.6}>
        <group position={[0, 1.8, 0]}>
          {/* Hologram Projector Glow */}
          <mesh position={[0, -0.5, 0]} rotation={[Math.PI/2, 0, 0]}>
            <ringGeometry args={[0.1, 0.4, 32]} />
            <meshStandardMaterial color={COLORS.header} transparent opacity={0.1} emissive={COLORS.header} emissiveIntensity={2} />
          </mesh>
          {/* Avatar Core */}
          <mesh>
            <sphereGeometry args={[0.18, 32, 32]} />
            <meshStandardMaterial color="#bae6fd" emissive={COLORS.header} emissiveIntensity={2} transparent opacity={0.5} />
          </mesh>
          {/* Orbiting UI Elements */}
          {[0, 1, 2].map((i) => <OrbitingElement key={i} index={i} />)}
        </group>
      </Float>
      
      {/* Premium Speech Bubble */}
      <group position={[0, 2.3, 0]}>
        <mesh><planeGeometry args={[1.6, 0.5]} /><meshStandardMaterial color={COLORS.panel} transparent opacity={0.8} roughness={0} /></mesh>
        <Text position={[0, 0, 0.01]} fontSize={0.045} color="white" maxWidth={1.4} textAlign="center">{message}</Text>
        <Text position={[0, 0.32, 0.01]} fontSize={0.08} color={COLORS.header} fontWeight="bold">VIRA - PENDAMPING CPOB</Text>
      </group>
    </group>
  );
};

export const GranulationProcessPanel: React.FC<{
  position: [number, number, number];
  rotation: [number, number, number];
  currentStep: string;
  nextAction: string;
  warning: string | null;
  progress: number;
  machines: GranulationProcessMachine[];
  actions: GranulationProcessAction[];
}> = ({ position, rotation, currentStep, nextAction, warning, progress, machines, actions }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [showAllActions, setShowAllActions] = useState(false);
  const progressWidth = Math.max(0.05, Math.min(1, progress)) * 1.26;
  const recommendedAction = actions.find((action) => action.isRecommended) ?? actions.find((action) => !action.disabled) ?? actions[0];
  const secondaryActions = actions
    .filter((action) => action.id !== recommendedAction?.id)
    .slice(0, showAllActions ? 4 : 0);

  return (
    <group position={position} rotation={rotation}>
      <LuxuryPanel width={1.72} height={1.34} title="Kontrol Granulasi">
        <group position={[-0.68, 0.45, 0.02]}>
          <Text fontSize={0.028} color="#94a3b8" anchorX="left" fontWeight="bold">
            TAHAP SAAT INI
          </Text>
          <Text position={[0, -0.07, 0]} fontSize={0.037} color="#f8fafc" anchorX="left" maxWidth={1.32} fontWeight="bold">
            {currentStep}
          </Text>
          <Text position={[0, -0.165, 0]} fontSize={0.027} color="#67e8f9" anchorX="left" maxWidth={1.38}>
            Aksi berikut: {nextAction}
          </Text>
        </group>

        <group position={[-0.68, 0.12, 0.02]}>
          <mesh position={[0.63, 0, -0.004]}>
            <boxGeometry args={[1.28, 0.036, 0.014]} />
            <meshStandardMaterial color="#1e293b" roughness={0.35} />
          </mesh>
          <mesh position={[-0.63 + progressWidth / 2, 0, 0.006]}>
            <boxGeometry args={[progressWidth, 0.042, 0.016]} />
            <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.16} roughness={0.28} />
          </mesh>
          <Text position={[1.37, 0, 0.014]} fontSize={0.028} color="#bbf7d0" fontWeight="bold" anchorX="right">
            {Math.round(Math.min(1, Math.max(0, progress)) * 100)}%
          </Text>
        </group>

        <group position={[-0.69, -0.08, 0.02]}>
          {machines.map((machine, index) => {
            const col = index % 2;
            const row = Math.floor(index / 2);
            const x = col === 0 ? 0 : 0.72;
            const y = -row * 0.12;
            const stateColor = MACHINE_STATE_COLORS[machine.state];
            return (
              <group key={machine.id} position={[x, y, 0]}>
                <mesh position={[0.025, 0, 0]}>
                  <sphereGeometry args={[0.026, 16, 16]} />
                  <meshStandardMaterial color={stateColor} emissive={stateColor} emissiveIntensity={machine.state === 'RUNNING' ? 0.35 : 0.08} />
                </mesh>
                <Text position={[0.065, 0.012, 0.012]} fontSize={0.025} color="#e2e8f0" anchorX="left" fontWeight="bold">
                  {machine.label}
                </Text>
                <Text position={[0.29, 0.012, 0.012]} fontSize={0.021} color={stateColor} anchorX="left" fontWeight="bold">
                  {machine.state}
                </Text>
                {showDetails && (
                  <Text position={[0.065, -0.034, 0.012]} fontSize={0.018} color="#cbd5e1" anchorX="left" maxWidth={0.54}>
                    {machine.detail}
                  </Text>
                )}
              </group>
            );
          })}
        </group>

        {warning && (
          <group position={[0, -0.47, 0.03]}>
            <mesh>
              <boxGeometry args={[1.46, 0.13, 0.025]} />
              <meshStandardMaterial color="#7f1d1d" emissive="#ef4444" emissiveIntensity={0.1} roughness={0.3} />
            </mesh>
            <Text position={[0, 0, 0.02]} fontSize={0.025} color="#fee2e2" fontWeight="bold" maxWidth={1.32}>
              {warning}
            </Text>
          </group>
        )}

        {recommendedAction && (
          <InteractiveObject onSelect={recommendedAction.onSelect} enabled={!recommendedAction.disabled}>
            <group position={[0, warning ? -0.61 : -0.48, 0.045]} userData={{ interactive: true, onClick: recommendedAction.onSelect }}>
              <mesh>
                <boxGeometry args={[1.3, 0.12, 0.035]} />
                <meshStandardMaterial color={recommendedAction.disabled ? '#475569' : '#0284c7'} metalness={0.24} roughness={0.3} />
              </mesh>
              <Text position={[0, 0.01, 0.026]} fontSize={0.03} color="#f8fafc" fontWeight="bold" maxWidth={1.14}>
                {recommendedAction.label}
              </Text>
            </group>
          </InteractiveObject>
        )}

        <group position={[0, warning ? -0.79 : -0.66, 0.045]}>
          <InteractiveObject onSelect={() => setShowAllActions((value) => !value)}>
            <group position={[-0.35, 0, 0]} userData={{ interactive: true, onClick: () => setShowAllActions((value) => !value) }}>
              <mesh>
                <boxGeometry args={[0.72, 0.12, 0.026]} />
                <meshStandardMaterial color="#1e293b" roughness={0.35} />
              </mesh>
              <Text position={[0, 0, 0.02]} fontSize={0.028} color="#bae6fd" fontWeight="bold">
                {showAllActions ? 'RINGKAS' : 'AKSI LAIN'}
              </Text>
            </group>
          </InteractiveObject>
          <InteractiveObject onSelect={() => setShowDetails((value) => !value)}>
            <group position={[-0.35, -0.16, 0]} userData={{ interactive: true, onClick: () => setShowDetails((value) => !value) }}>
              <mesh>
                <boxGeometry args={[0.72, 0.12, 0.026]} />
                <meshStandardMaterial color="#1e293b" roughness={0.35} />
              </mesh>
              <Text position={[0, 0, 0.02]} fontSize={0.028} color="#bae6fd" fontWeight="bold">
                {showDetails ? 'STATUS' : 'DETAIL'}
              </Text>
            </group>
          </InteractiveObject>
        </group>

        {showAllActions && (
          <group position={[0, warning ? -1.09 : -0.97, 0.04]}>
            {secondaryActions.map((action, index) => {
            const col = index % 2;
            const row = Math.floor(index / 2);
            const x = col === 0 ? -0.36 : 0.36;
            const y = -row * 0.105;
            const buttonColor = action.disabled ? '#475569' : '#0369a1';
            return (
              <InteractiveObject key={action.id} onSelect={action.onSelect} enabled={!action.disabled}>
                <group position={[x, y, 0]} userData={{ interactive: true, onClick: action.onSelect }}>
                  <mesh>
                    <boxGeometry args={[0.66, 0.076, 0.026]} />
                    <meshStandardMaterial color={buttonColor} metalness={0.24} roughness={0.32} />
                  </mesh>
                  <Text position={[0, 0, 0.02]} fontSize={0.019} color="#f8fafc" fontWeight="bold" maxWidth={0.58}>
                    {action.label}
                  </Text>
                </group>
              </InteractiveObject>
            );
            })}
          </group>
        )}
      </LuxuryPanel>
    </group>
  );
};

// 3. FLAGSHIP LINE CLEARANCE & SOP STATIONS
export const LineClearancePanel: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { checklist, updateChecklist, completeLineClearance, step } = useGranulationStore();
  if (step !== 'idle' && step !== 'line_clearance') return null;
  const allChecked = Object.values(checklist).every((value) => value === true);

  return (
    <group position={position} rotation={rotation}>
      <LuxuryPanel width={1.4} height={1.6} title="Line Clearance CPOB">
        <group position={[-0.5, 0.4, 0]}>
          {Object.entries(checklist).map(([key, value], i) => (
            <InteractiveObject key={key} onSelect={() => {
              const nextValue = !value;
              updateChecklist(key as any, nextValue);
              if (nextValue) {
                sessionManager.trackEvent('checklist_item_completed', {
                  event_type: 'checklist_item_completed',
                  scene_slug: 'granulation',
                  checklist_item: key,
                  source: 'line_clearance_panel',
                });
              }
            }}>
              <group position={[0, -i * 0.15, 0]}>
                {/* Icon/Checkbox */}
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.08, 0.08, 0.02]} />
                  <meshStandardMaterial color={value ? COLORS.success : '#475569'} emissive={value ? COLORS.success : "black"} emissiveIntensity={0.5} />
                </mesh>
                <Text position={[0.15, 0, 0]} fontSize={0.04} color="white" anchorX="left" fontWeight={value ? "bold" : "normal"}>
                  {LINE_CLEARANCE_LABELS[key] ?? key.replace(/([A-Z])/g, ' $1').toUpperCase()}
                </Text>
              </group>
            </InteractiveObject>
          ))}
        </group>
        <InteractiveObject onSelect={() => {
          if (allChecked) {
            sessionManager.trackStepComplete('line-clearance', 100, 0);
            sessionManager.trackEvent('line_clearance_completed', {
              event_type: 'line_clearance_completed',
              scene_slug: 'granulation',
              source: 'line_clearance_panel',
            });
          }
          completeLineClearance();
        }}>
          <mesh position={[0, -0.55, 0.02]}><boxGeometry args={[1.0, 0.15, 0.05]} /><meshStandardMaterial color={COLORS.button} /><Text position={[0, 0, 0.03]} fontSize={0.05} color="white" fontWeight="bold">KUNCI LINE CLEARANCE</Text></mesh>
        </InteractiveObject>
      </LuxuryPanel>
    </group>
  );
};

// 4. PREMIUM EVALUATION QUIZ
export const GranulationQuiz: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { step, addScore, setStep } = useGranulationStore();
  const [qIndex, setQIndex] = useState(0);
  const [openedTracked, setOpenedTracked] = useState(false);
  const QUESTIONS = [
    { q: "Apa tujuan utama wet granulation?", a: ["Membuat tablet lebih estetis", "Meningkatkan uniformity dan flowability", "Menambah bobot batch"], c: 1 },
    { q: "Rentang kadar lembab granul kering yang umum ditargetkan?", a: ["10-15%", "2-4%", "0.1-0.5%"], c: 1 }
  ];

  useEffect(() => {
    if (step !== 'quiz' || openedTracked) return;
    setOpenedTracked(true);
    sessionManager.trackEvent('mini_review_opened', {
      event_type: 'mini_review_opened',
      scene_slug: 'granulation',
      source: 'granulation_quiz_panel',
    });
  }, [openedTracked, step]);

  if (step !== 'quiz') return null;

  return (
    <group position={position} rotation={rotation}>
      <LuxuryPanel width={1.8} height={1.2} title="Mini Review Granulasi">
        <Text position={[0, 0.3, 0]} fontSize={0.05} color="white" maxWidth={1.6} textAlign="center" fontWeight="bold">{QUESTIONS[qIndex].q}</Text>
        <group position={[0, -0.15, 0]}>
          {QUESTIONS[qIndex].a.map((opt, i) => (
            <InteractiveObject key={i} onSelect={() => {
              const isCorrect = i === QUESTIONS[qIndex].c;
              sessionManager.trackEvent('mini_review_answered', {
                event_type: 'mini_review_answered',
                scene_slug: 'granulation',
                question_index: qIndex,
                answer_index: i,
                is_correct: isCorrect,
              });
              if (isCorrect) {
                addScore(20);
              } else {
                sessionManager.trackMistake('granulation.mini_review_incorrect', 'mini-review', 10);
              }
              if (qIndex < QUESTIONS.length - 1) {
                setQIndex(qIndex + 1);
              } else {
                sessionManager.trackStepComplete('mini-review', isCorrect ? 100 : 80, isCorrect ? 0 : 1);
                setStep('completed');
              }
            }}>
              <mesh position={[0, -i * 0.18, 0]}><boxGeometry args={[1.5, 0.12, 0.02]} /><meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.1} /><Text position={[0, 0, 0.015]} fontSize={0.035} color="white">{opt}</Text></mesh>
            </InteractiveObject>
          ))}
        </group>
      </LuxuryPanel>
    </group>
  );
};
