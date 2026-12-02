import React, { useEffect } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { useQCStore } from '../../stores/useQCStore';

export const QCHMI: React.FC<{ position?: [number, number, number], rotation?: [number, number, number] }> = ({ 
  position = [-3.5, 1.55, 4.96], 
  rotation = [0, Math.PI, 0] 
}) => {
  const { steps, currentStepIndex, score, timeElapsed, message, finalDecision, submitDecision } = useQCStore();
  const tickTime = useQCStore(state => state.tickTime);

  useEffect(() => {
    const interval = setInterval(tickTime, 1000);
    return () => clearInterval(interval);
  }, [tickTime]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressValue = steps ? Math.round((steps.filter(s => s.isCompleted).length / steps.length) * 100) : 0;

  return (
    <group position={position} rotation={rotation}>
      {/* --- WALL MOUNTING --- */}
      <group position={[0, 0, -0.01]}>
        {[-0.43, 0.43].map(x => (
          [0.3, -0.3].map(y => (
            <mesh key={`${x}-${y}`} position={[x, y, 0]} rotation={[Math.PI/2, 0, 0]}>
              <cylinderGeometry args={[0.006, 0.006, 0.03, 16]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
          ))
        ))}
      </group>

      {/* --- MAIN PANEL (Matte Navy Glass) --- */}
      <group>
        <RoundedBox args={[0.92, 0.62, 0.02]} radius={0.01}>
          <meshStandardMaterial 
            color="#0f172a" 
            transparent 
            opacity={0.88} 
            roughness={1} 
            metalness={0.1}
          />
        </RoundedBox>
        
        {/* Subtle Edge Accent (Standard Blue, NOT Cyan) */}
        <mesh position={[0, 0, -0.005]}>
           <planeGeometry args={[0.94, 0.64]} />
           <meshBasicMaterial color="#3b82f6" transparent opacity={0.2} />
        </mesh>

        {/* Content Hierarchy */}
        <group position={[0, 0.22, 0.015]}>
          <Text fontSize={0.035} color="white" fontWeight="bold">QC BATCH MISSION</Text>
          <Text position={[0, -0.04, 0]} fontSize={0.012} color="#94a3b8">Tablet Batch Release Simulation</Text>
        </group>

        {/* Status Bar */}
        <group position={[0, 0.12, 0.015]}>
          <mesh><planeGeometry args={[0.88, 0.05]} /><meshBasicMaterial color="#1e293b" /></mesh>
          <Text position={[-0.28, 0, 0.001]} fontSize={0.014} color="white">Score: {score}</Text>
          <Text position={[0, 0, 0.001]} fontSize={0.014} color="white">Progress: {progressValue}%</Text>
          <Text position={[0.28, 0, 0.001]} fontSize={0.014} color="white">Time: {formatTime(timeElapsed)}</Text>
        </group>

        {/* Current Task */}
        <group position={[0, 0.01, 0.015]}>
          <Text fontSize={0.009} color="#94a3b8" anchorY="bottom">CURRENT OBJECTIVE:</Text>
          <Text position={[0, -0.022, 0]} fontSize={0.018} color="#ffffff" fontWeight="bold">
            {steps[currentStepIndex]?.title || "N/A"}
          </Text>
        </group>

        {/* Checklist (Compact) */}
        <group position={[-0.38, -0.1, 0.015]}>
          {steps.map((step, i) => {
            const col = i < 5 ? 0 : 1;
            const row = i % 5;
            const isActive = i === currentStepIndex;
            const isCompleted = step.isCompleted;
            
            return (
              <group key={step.id} position={[col * 0.4, -row * 0.045, 0]}>
                <Text position={[0, 0, 0]} fontSize={0.02} color={isCompleted ? "#22c55e" : isActive ? "#3b82f6" : "#334155"}>
                  {isCompleted ? "✓" : "○"}
                </Text>
                <Text 
                  position={[0.03, 0, 0]} 
                  fontSize={0.014} 
                  color={isActive ? "white" : isCompleted ? "#cbd5e1" : "#475569"} 
                  anchorX="left"
                  fontWeight={isActive ? "bold" : "normal"}
                >
                  {step.title}
                </Text>
              </group>
            );
          })}
        </group>

        {/* Footer Hint */}
        <Text position={[0, -0.28, 0.015]} fontSize={0.008} color="#334155" fontWeight="bold">LIMS ENTRANCE BRIEFING UNIT</Text>
      </group>

      {/* --- Contextual Notification --- */}
      {message && (
        <group position={[0, 0.4, 0.05]}>
          <RoundedBox args={[0.55, 0.06, 0.01]} radius={0.005}>
            <meshStandardMaterial 
              color={message.type === 'success' ? "#14532d" : message.type === 'error' ? "#7f1d1d" : "#0f172a"} 
              transparent opacity={0.9} 
            />
          </RoundedBox>
          <Text position={[0, 0, 0.01]} fontSize={0.018} color="white" fontWeight="bold">
            {message.text}
          </Text>
        </group>
      )}

      {/* --- Decision Overlay --- */}
      {currentStepIndex === 9 && !finalDecision && (
        <group position={[0, 0, 0.35]}>
          <RoundedBox args={[1.0, 0.65, 0.03]} radius={0.02}>
            <meshStandardMaterial color="#0f172a" transparent opacity={0.98} />
          </RoundedBox>
          <Text position={[0, 0.2, 0.04]} fontSize={0.04} color="white" fontWeight="bold">BATCH RELEASE DECISION</Text>
          <group position={[0, -0.12, 0.04]}>
            {[
              { label: 'PASS', color: '#22c55e', pos: -0.3 },
              { label: 'HOLD', color: '#f59e0b', pos: 0 },
              { label: 'REJECT', color: '#ef4444', pos: 0.3 }
            ].map((btn) => (
              <mesh key={btn.label} position={[btn.pos, 0, 0]} onClick={() => submitDecision(btn.label as any)}>
                <RoundedBox args={[0.22, 0.08, 0.02]} radius={0.01}><meshStandardMaterial color={btn.color} /></RoundedBox>
                <Text position={[0, 0, 0.015]} fontSize={0.022} color="white" fontWeight="bold">{btn.label}</Text>
              </mesh>
            ))}
          </group>
        </group>
      )}
    </group>
  );
};
