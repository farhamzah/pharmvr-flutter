import React, { useState } from 'react';
import { useFrame, RootState } from '@react-three/fiber';
import { Interactive } from '@react-three/xr';
import { Box, Plane, Text, Billboard, Sphere, Cylinder } from '@react-three/drei';
import * as THREE from 'three';
import { useAirlockStore } from '../../../stores/useAirlockStore';
import { 
  AIRLOCK_COLORS, 
  CHECKLIST_ITEMS, 
  QUIZ_DATA, 
  VIRA_DIALOGUES, 
  QUICK_QUESTIONS 
} from '../../../data/airlockConstants';

// --- HELPERS ---
const PanelBg = ({ width, height, color = '#FFFFFF', radius = 0.05 }: any) => (
  <group>
    <Box args={[width, height, 0.02]} material-color={color}>
       <Edges color="#E2E8F0" />
    </Box>
  </group>
);

const Edges = ({ color }: { color: string }) => (
  <lineSegments>
    <edgesGeometry attach="geometry" args={[new THREE.BoxGeometry(1, 1, 1)]} />
    <lineBasicMaterial attach="material" color={color} />
  </lineSegments>
);

// --- PANELS ---

export function AirlockStatusPanel({ position, rotation }: any) {
  const { phase, doorInOpen, doorOutOpen } = useAirlockStore();

  const getLightOpacity = (target: string) => {
    if (target === 'READY' && phase === 'READY') return 1;
    if (target === 'IN_USE' && (phase === 'STABILIZING' || phase === 'CHECKLIST' || phase === 'QUIZ' || phase === 'ENTERING' || phase === 'EXITING')) return 1;
    if (target === 'LOCKED' && (phase === 'IDLE')) return 1;
    return 0.2; // Dimmed
  };

  const interlockOk = !(doorInOpen && doorOutOpen);

  return (
    <group position={position} rotation={rotation}>
      {/* Black Frame */}
      <Box args={[0.35, 0.9, 0.05]} material-color="#111827">
         <Edges color="#4B5563" />
      </Box>
      
      <Text position={[0, 0.4, 0.03]} fontSize={0.025} color="#9CA3AF" fontWeight="bold">AIR LOCK STATUS</Text>
      
      {/* Status Blocks */}
      <group position={[0, 0.05, 0.03]}>
        {/* READY */}
        <group position={[0, 0.2, 0]}>
          <Box args={[0.25, 0.15, 0.01]} material-color={AIRLOCK_COLORS.green} material-transparent material-opacity={getLightOpacity('READY')} />
          <Text position={[0, 0, 0.01]} fontSize={0.04} color="white" fontWeight="bold">READY</Text>
        </group>
        
        {/* IN USE */}
        <group position={[0, 0, 0]}>
          <Box args={[0.25, 0.15, 0.01]} material-color={AIRLOCK_COLORS.yellow} material-transparent material-opacity={getLightOpacity('IN_USE')} />
          <Text position={[0, 0, 0.01]} fontSize={0.04} color="white" fontWeight="bold">IN USE</Text>
        </group>
        
        {/* LOCKED */}
        <group position={[0, -0.2, 0]}>
          <Box args={[0.25, 0.15, 0.01]} material-color={AIRLOCK_COLORS.red} material-transparent material-opacity={getLightOpacity('LOCKED')} />
          <Text position={[0, 0, 0.01]} fontSize={0.04} color="white" fontWeight="bold">LOCKED</Text>
        </group>
      </group>

      {/* Door Interlock Visual */}
      <group position={[0, -0.32, 0.03]}>
         <Box args={[0.25, 0.18, 0.01]} material-color="#000" />
         <Box args={[0.08, 0.08, 0.015]} position={[-0.05, 0, 0]} material-color={interlockOk ? AIRLOCK_COLORS.green : AIRLOCK_COLORS.red} />
         <Box args={[0.08, 0.08, 0.015]} position={[0.05, 0, 0]} material-color={interlockOk ? AIRLOCK_COLORS.green : AIRLOCK_COLORS.red} />
         <Text position={[0, -0.06, 0.02]} fontSize={0.02} color="#9CA3AF">DOOR INTERLOCK</Text>
      </group>
    </group>
  );
}

export function PressureDisplayPanel({ position, rotation }: any) {
  const { pressure } = useAirlockStore();
  const isTarget = pressure >= 14.5;

  return (
    <group position={position} rotation={rotation}>
      <Box args={[0.5, 0.4, 0.04]} material-color="#0F172A">
         <Edges color="#1E293B" />
      </Box>
      <Text position={[0, 0.15, 0.03]} fontSize={0.025} color="#9CA3AF">PRESSURE</Text>
      
      <Text position={[0, 0, 0.03]} fontSize={0.12} color={isTarget ? "#38BDF8" : "#FBBF24"} fontWeight="bold">
        +{pressure.toFixed(0)} Pa
      </Text>
      
      <group position={[0, -0.12, 0.03]}>
        <Text position={[0, 0, 0]} fontSize={0.04} color={isTarget ? AIRLOCK_COLORS.green : '#94A3B8'} fontWeight="bold">POSITIVE</Text>
        <Text position={[0, -0.05, 0]} fontSize={0.025} color="#64748B">AIRFLOW NORMAL</Text>
      </group>
    </group>
  );
}

export function ChecklistPanel({ position, rotation }: any) {
  const { checklist, toggleChecklistItem } = useAirlockStore();

  return (
    <group position={position} rotation={rotation}>
      {/* Main White Board */}
      <Box args={[0.7, 1.0, 0.02]} material-color="#FFFFFF">
         <Edges color="#E2E8F0" />
      </Box>
      
      {/* Blue Header */}
      <group position={[0, 0.42, 0.015]}>
         <Box args={[0.7, 0.16, 0.01]} material-color={AIRLOCK_COLORS.blue} />
         <Text position={[0, 0, 0.01]} fontSize={0.05} color="white" fontWeight="bold">AIR LOCK CHECKLIST</Text>
      </group>
      
      {CHECKLIST_ITEMS.map((item, idx) => (
        <group key={item.id} position={[-0.28, 0.28 - idx * 0.09, 0.025]}>
          <Interactive onSelect={() => !item.auto && toggleChecklistItem(item.id)}>
            <group onClick={() => !item.auto && toggleChecklistItem(item.id)}>
              {/* Checkbox */}
              <Box args={[0.05, 0.05, 0.01]} material-color={checklist[item.id] ? AIRLOCK_COLORS.green : '#F1F5F9'}>
                <Edges color={AIRLOCK_COLORS.blue} />
                {checklist[item.id] && <Text position={[0, 0, 0.01]} fontSize={0.04} color="white">✓</Text>}
              </Box>
              <Text position={[0.06, 0, 0]} fontSize={0.035} color={checklist[item.id] ? "#1E293B" : "#64748B"} anchorX="left" fontWeight={checklist[item.id] ? "bold" : "normal"}>
                {item.label.toUpperCase()}
              </Text>
            </group>
          </Interactive>
        </group>
      ))}

      <group position={[0, -0.45, 0.025]}>
         <Text fontSize={0.03} color={AIRLOCK_COLORS.blue} fontWeight="bold">THANK YOU</Text>
      </group>
    </group>
  );
}

export function RulesBoard({ position, rotation }: any) {
  const rules = [
    { text: "ONE DOOR AT A TIME", icon: "🚪" },
    { text: "WAIT FOR GREEN LIGHT", icon: "🟢" },
    { text: "STOP IF RED LIGHT", icon: "🛑" },
    { text: "KEEP DOORS CLOSED", icon: "🔒" },
    { text: "FOLLOW PROTOCOL", icon: "📋" }
  ];

  return (
    <group position={position} rotation={rotation}>
      <Box args={[0.7, 0.9, 0.02]} material-color="#FFFFFF">
         <Edges color="#E2E8F0" />
      </Box>
      
      <group position={[0, 0.38, 0.015]}>
         <Box args={[0.7, 0.14, 0.01]} material-color={AIRLOCK_COLORS.blue} />
         <Text position={[0, 0, 0.01]} fontSize={0.05} color="white" fontWeight="bold">AIR LOCK RULES</Text>
      </group>
      
      {rules.map((rule, idx) => (
        <group key={idx} position={[-0.28, 0.22 - idx * 0.1, 0.025]}>
          <Text position={[0, 0, 0]} fontSize={0.04} color={AIRLOCK_COLORS.blue} anchorX="left">
             {rule.icon}
          </Text>
          <Text position={[0.08, 0, 0]} fontSize={0.03} color="#1E293B" anchorX="left" fontWeight="bold">
             {rule.text}
          </Text>
        </group>
      ))}
    </group>
  );
}

export function MiniQuizPanel({ position, rotation }: any) {
  const { phase, quizPassed, quizFeedback, submitQuiz } = useAirlockStore();
  
  if (phase !== 'QUIZ' && phase !== 'READY' && phase !== 'CHECKLIST') return null;

  return (
    <group position={position} rotation={rotation}>
      <Box args={[1.2, 0.8, 0.02]} material-color="#FFFFFF">
         <Edges color={AIRLOCK_COLORS.blue} />
      </Box>
      
      <group position={[0, 0.35, 0.015]}>
         <Box args={[1.2, 0.12, 0.01]} material-color={AIRLOCK_COLORS.blue} />
         <Text position={[0, 0, 0.01]} fontSize={0.05} color="white" fontWeight="bold">KNOWLEDGE CHECK</Text>
      </group>
      
      <Text position={[0, 0.15, 0.03]} fontSize={0.04} color="#1E293B" maxWidth={1.1} textAlign="center" fontWeight="bold">
        {QUIZ_DATA.question}
      </Text>

      {QUIZ_DATA.options.map((opt, idx) => (
        <group key={opt.id} position={[0, -0.05 - idx * 0.1, 0.03]}>
          <Interactive onSelect={() => submitQuiz(opt.id)}>
            <group onClick={() => submitQuiz(opt.id)}>
              <Box args={[1.0, 0.08, 0.01]} material-color={(quizPassed && opt.id === 'B') ? AIRLOCK_COLORS.green : '#F1F5F9'}>
                 <Edges color={AIRLOCK_COLORS.blue} />
              </Box>
              <Text position={[0, 0, 0.01]} fontSize={0.035} color={quizPassed && opt.id === 'B' ? "white" : "#1E293B"}>
                {opt.id}. {opt.text}
              </Text>
            </group>
          </Interactive>
        </group>
      ))}

      <Text position={[0, -0.35, 0.03]} fontSize={0.03} color={quizPassed ? AIRLOCK_COLORS.green : AIRLOCK_COLORS.red} maxWidth={1.1} textAlign="center">
        {quizFeedback}
      </Text>
    </group>
  );
}

export function ViraAssistantPanel({ position, rotation }: any) {
  const { phase } = useAirlockStore();
  const [activeAnswer, setActiveAnswer] = useState<string | null>(null);

  const dialogue = VIRA_DIALOGUES[phase] || VIRA_DIALOGUES.IDLE;

  return (
    <group position={position} rotation={rotation}>
      <Box args={[1.0, 0.7, 0.02]} material-color="#F8FAFC">
         <Edges color={AIRLOCK_COLORS.blue} />
      </Box>
      
      <group position={[-0.35, 0.28, 0.03]}>
        <Billboard>
          <Sphere args={[0.04, 16, 16]}>
             <meshStandardMaterial color={AIRLOCK_COLORS.cyan} emissive={AIRLOCK_COLORS.cyan} emissiveIntensity={2} />
          </Sphere>
        </Billboard>
        <Text position={[0.06, 0, 0]} fontSize={0.045} color={AIRLOCK_COLORS.blue} fontWeight="bold" anchorX="left">VIRA AI</Text>
      </group>

      <Text position={[0, 0.08, 0.03]} fontSize={0.035} color="#1E293B" maxWidth={0.9} textAlign="center">
        {activeAnswer || dialogue}
      </Text>

      <group position={[0, -0.15, 0.03]}>
        {QUICK_QUESTIONS.slice(0, 3).map((q, idx) => (
          <group key={q.id} position={[0, -idx * 0.08, 0]}>
            <Interactive onSelect={() => setActiveAnswer(q.answer)}>
              <group onClick={() => setActiveAnswer(q.answer)}>
                <Box args={[0.8, 0.07, 0.01]} material-color="#F1F5F9">
                   <Edges color={AIRLOCK_COLORS.blue} />
                </Box>
                <Text position={[0, 0, 0.01]} fontSize={0.025} color={AIRLOCK_COLORS.blue} maxWidth={0.7} textAlign="center">
                  {q.text}
                </Text>
              </group>
            </Interactive>
          </group>
        ))}
        {activeAnswer && (
          <Interactive onSelect={() => setActiveAnswer(null)}>
            <Text position={[0, -0.25, 0]} fontSize={0.03} color={AIRLOCK_COLORS.blue} onClick={() => setActiveAnswer(null)}>
              [ KEMBALI ]
            </Text>
          </Interactive>
        )}
      </group>
    </group>
  );
}
