import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { useMixingStore } from '../../../stores/useMixingStore';

export const MixingEducationPanel: React.FC = () => {
  const { steps, activeStepIndex } = useMixingStore();
  
  // Calculate completed steps
  const completedCount = steps.filter(s => s.completed).length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  return (
    <group position={[3.5, 2.2, 2.5]} rotation={[0, -Math.PI / 1.2, 0]}>
       {/* Shadow Effect */}
       <RoundedBox args={[1.5, 2.2, 0.04]} radius={0.06} smoothness={4} position={[0, 0, -0.01]}>
          <meshBasicMaterial color="black" transparent opacity={0.3} />
       </RoundedBox>

       {/* Main Card Body (Dark Navy) */}
       <RoundedBox args={[1.5, 2.2, 0.05]} radius={0.06} smoothness={4}>
          <meshStandardMaterial color="#0c112b" metalness={0.8} roughness={0.2} />
       </RoundedBox>
       
       {/* Content Overlay */}
       <group position={[0, 0, 0.03]} scale={0.5}>
          {/* Header */}
          <group position={[0, 1.8, 0]}>
             <Text position={[0, 0, 0]} fontSize={0.145} color="#22d3ee" fontWeight="bold">FINAL MIXING TRAINING</Text>
             <Text position={[0, -0.15, 0]} fontSize={0.075} color="#94a3b8" fontWeight="bold">Pencampuran akhir sebelum kompresi</Text>
          </group>

          {/* Progress Indicator */}
          <group position={[0, 1.3, 0]}>
             <mesh position={[0, 0, 0]}><planeGeometry args={[2.0, 0.2]} /><meshStandardMaterial color="#1e293b" /></mesh>
             <mesh position={[-1.0 + (completedCount/steps.length), 0, 0.01]}><planeGeometry args={[(completedCount/steps.length)*2, 0.18]} /><meshStandardMaterial color="#22c55e" /></mesh>
             <Text position={[0, -0.25, 0]} fontSize={0.1} color="white" fontWeight="bold">Progress: {completedCount}/{steps.length} ({progressPercent}%)</Text>
          </group>

          {/* Checklist */}
          <group position={[-1.2, 0.8, 0]}>
             {steps.map((step, i) => {
                const isActive = i === activeStepIndex;
                const isCompleted = step.completed;
                return (
                   <group key={step.id} position={[0, -i * 0.3, 0]}>
                      {/* Status Icon */}
                      <mesh position={[0, 0, 0]}>
                         <circleGeometry args={[0.08, 32]} />
                         <meshStandardMaterial color={isCompleted ? "#22c55e" : isActive ? "#22d3ee" : "#334155"} />
                      </mesh>
                      {isCompleted && (
                        <Text position={[0, 0, 0.01]} fontSize={0.1} color="white">✓</Text>
                      )}
                      
                      {/* Label */}
                      <Text 
                        position={[0.2, 0, 0]} 
                        fontSize={isActive ? 0.14 : 0.12} 
                        color={isCompleted ? "#22c55e" : isActive ? "white" : "#64748b"} 
                        anchorX="left"
                        fontWeight={isActive ? "bold" : "normal"}
                      >
                         {i + 1}. {step.label}
                      </Text>
                   </group>
                );
             })}
          </group>

          {/* Footer Info */}
          <group position={[0, -1.9, 0]}>
             <Text fontSize={0.08} color="#94a3b8" textAlign="center">
                Follow the SOP on the wall and use HMI to process.
             </Text>
          </group>
       </group>
    </group>
  );
};
