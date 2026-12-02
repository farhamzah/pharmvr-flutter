import React, { useState } from 'react';
import { Box, Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useTrainingSafetyStore } from '../../../stores/useTrainingSafetyStore';

interface KioskButtonProps {
  position: [number, number, number];
  label: string;
  onClick: () => void;
  disabled?: boolean;
  color?: string;
}

function KioskButton({ position, label, onClick, disabled, color = "#0ea5e9" }: KioskButtonProps) {
  const [hovered, setHovered] = useState(false);

  const handleSelect = () => {
    if (!disabled) onClick();
  };

  const currentBg = disabled ? "#475569" : (hovered ? "#38bdf8" : color);
  const textColor = disabled ? "#94a3b8" : "white";

  return (
    <Interactive
      onSelect={handleSelect}
      onHover={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <group 
        position={position} 
        onClick={handleSelect}
        onPointerOver={() => !disabled && setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <Box args={[1.0, 0.15, 0.02]}>
          <meshStandardMaterial 
            color={currentBg} 
            emissive={hovered && !disabled ? "#0ea5e9" : "#000000"}
            emissiveIntensity={0.2}
          />
        </Box>
        <Text
          position={[0, 0, 0.02]}
          fontSize={0.05}
          color={textColor}
          fontWeight="bold"
        >
          {label}
        </Text>
      </group>
    </Interactive>
  );
}

export function TrainingKiosk({ position = [-3, 0, -2.5] }: { position?: [number, number, number] }) {
  const { phase, completedTopics, passed, startBriefing, startPreTest } = useTrainingSafetyStore();

  const isBriefingDisabled = phase !== 'welcome';
  const isPreTestDisabled = completedTopics.size < 8 || phase === 'complete';
  const isLanjutDisabled = !passed;

  return (
    <group position={position}>
      {/* Pedestal Base */}
      <Box args={[0.6, 1.0, 0.4]} position={[0, 0.5, 0]}>
        <meshStandardMaterial color="#334155" />
      </Box>
      
      {/* Angled Screen Wrapper */}
      <group position={[0, 1.0, 0]} rotation={[-Math.PI / 6, 0, 0]}>
        {/* Screen Frame */}
        <Box args={[1.2, 1.0, 0.05]} position={[0, 0.4, 0]}>
          <meshStandardMaterial color="#0f172a" />
        </Box>
        
        {/* UI Content */}
        <group position={[0, 0.4, 0.03]}>
          <Text
            position={[0, 0.35, 0]}
            fontSize={0.08}
            color="#22d3ee"
            fontWeight="bold"
          >
            ⚕ PHARMVR
          </Text>
          <Text
            position={[0, 0.25, 0]}
            fontSize={0.04}
            color="white"
          >
            Selamat Datang di Ruang Training
          </Text>
          
          <group position={[0, -0.1, 0]}>
            <KioskButton 
              position={[0, 0.1, 0]} 
              label="MULAI BRIEFING" 
              onClick={startBriefing}
              disabled={isBriefingDisabled}
            />
            <KioskButton 
              position={[0, -0.1, 0]} 
              label="PRE-TEST" 
              onClick={startPreTest}
              disabled={isPreTestDisabled}
            />
            <KioskButton 
              position={[0, -0.3, 0]} 
              label="PANDUAN NAVIGASI" 
              onClick={() => console.log("Guide clicked")}
              color="#475569"
            />
            <KioskButton 
              position={[0, -0.5, 0]} 
              label="LANJUT KE MODUL VR" 
              onClick={() => console.log("Next module clicked")}
              disabled={isLanjutDisabled}
            />
          </group>
        </group>
      </group>
    </group>
  );
}
