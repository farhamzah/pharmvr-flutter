import React, { useState } from 'react';
import { Box, Text, Billboard, Plane } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { safetyTopics } from '../../../data/safetyTopics';
import { useTrainingSafetyStore } from '../../../stores/useTrainingSafetyStore';

function SafetyTopicCard({ topic, position, index }: { topic: any, position: [number, number, number], index: number }) {
  const [hovered, setHovered] = useState(false);
  const { completedTopics, setShowTopicPopup } = useTrainingSafetyStore();
  const isCompleted = completedTopics.has(topic.id);

  const handleSelect = () => {
    setShowTopicPopup(topic.id);
  };

  return (
    <Interactive
      onSelect={handleSelect}
      onHover={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <group 
        position={position}
        onClick={handleSelect}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <Box args={[1.0, 0.8, 0.05]}>
          <meshStandardMaterial 
            color={isCompleted ? "#065f46" : (hovered ? "#0ea5e9" : "#1e3a5f")} 
            emissive={hovered ? "#38bdf8" : "#000000"}
            emissiveIntensity={0.2}
          />
        </Box>
        
        {/* Topic Icon */}
        <Text position={[0, 0.15, 0.03]} fontSize={0.2}>{topic.icon}</Text>
        
        {/* Title */}
        <Text position={[0, -0.1, 0.03]} fontSize={0.06} fontWeight="bold" color="white" textAlign="center" maxWidth={0.9}>
          {topic.title}
        </Text>
        
        {/* Subtitle */}
        <Text position={[0, -0.22, 0.03]} fontSize={0.035} color="#cbd5e1" textAlign="center" maxWidth={0.9}>
          {topic.subtitle}
        </Text>

        {/* Completion Indicator */}
        {isCompleted && (
          <Text position={[0.35, 0.25, 0.03]} fontSize={0.1} color="#4ade80">✓</Text>
        )}
      </group>
    </Interactive>
  );
}

function TopicPopup() {
  const { showTopicPopup, setShowTopicPopup, completeTopic } = useTrainingSafetyStore();
  if (!showTopicPopup) return null;

  const topic = safetyTopics.find(t => t.id === showTopicPopup);
  if (!topic) return null;

  const handleClose = () => {
    completeTopic(topic.id);
    setShowTopicPopup(null);
  };

  return (
    <Billboard position={[0, 1.5, 2.5]}>
      <Box args={[2.5, 1.5, 0.1]}>
        <meshStandardMaterial color="#0f172a" />
      </Box>
      <Box args={[2.52, 1.52, 0.05]} position={[0, 0, -0.04]}>
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.3} />
      </Box>

      <group position={[0, 0, 0.06]}>
        <Text position={[0, 0.5, 0]} fontSize={0.15} color="#22d3ee" fontWeight="bold">
          {topic.title}
        </Text>
        <Text position={[0, 0.1, 0]} fontSize={0.07} color="white" maxWidth={2.2} textAlign="center">
          {topic.description}
        </Text>
        <Text position={[0, -0.2, 0]} fontSize={0.04} color="#94a3b8">
          Tag: {topic.camilTag}
        </Text>

        <Interactive onSelect={handleClose}>
          <group position={[0, -0.5, 0]} onClick={handleClose}>
            <Box args={[0.8, 0.2, 0.01]}>
              <meshStandardMaterial color="#0ea5e9" />
            </Box>
            <Text position={[0, 0, 0.01]} fontSize={0.06} color="white" fontWeight="bold">
              TUTUP
            </Text>
          </group>
        </Interactive>
      </group>
    </Billboard>
  );
}

export function SafetyTopicBoard({ position = [0, 1.75, 3.8] }: { position?: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      {/* Main Screen Background */}
      <Plane args={[10, 2.5]}>
        <meshStandardMaterial color="#0f172a" roughness={0.1} />
      </Plane>
      <Box args={[10.2, 2.7, 0.05]} position={[0, 0, -0.04]}>
        <meshStandardMaterial color="#334155" />
      </Box>

      {/* Header */}
      <Text position={[0, 1.0, 0.05]} fontSize={0.18} color="#22d3ee" fontWeight="bold">
        TRAINING & SAFETY INSTRUCTION
      </Text>
      <Text position={[0, 0.8, 0.05]} fontSize={0.06} color="white">
        Induksi Keselamatan & CPOB/GMP
      </Text>

      {/* Grid of 8 Topics (4x2) */}
      <group position={[0, -0.2, 0.05]}>
        {safetyTopics.map((topic, idx) => {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          const xPos = (col - 1.5) * 1.2;
          const yPos = (row === 0 ? 0.3 : -0.6);
          return (
            <SafetyTopicCard 
              key={topic.id} 
              topic={topic} 
              index={idx} 
              position={[xPos, yPos, 0]} 
            />
          );
        })}
      </group>

      {/* Footer */}
      <Text position={[0, -1.1, 0.05]} fontSize={0.04} color="#94a3b8">
        UTAMAKAN MUTU, KESELAMATAN, DAN KEPATUHAN — QUALITY • SAFETY • COMPLIANCE
      </Text>

      {/* Popups render outside the board but related to its logic */}
      <TopicPopup />
    </group>
  );
}
