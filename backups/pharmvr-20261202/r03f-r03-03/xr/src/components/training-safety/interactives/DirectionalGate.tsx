import React, { useState } from 'react';
import { Box, Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useNavigate } from 'react-router-dom';
import { useTrainingSafetyStore } from '../../../stores/useTrainingSafetyStore';

function GateButton({ position, label, onClick, color, disabled }: any) {
  const [hovered, setHovered] = useState(false);
  return (
    <Interactive
      onSelect={() => !disabled && onClick()}
      onHover={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <group 
        position={position} 
        onClick={() => !disabled && onClick()}
        onPointerOver={() => !disabled && setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <Box args={[1.2, 0.3, 0.05]}>
          <meshStandardMaterial 
            color={disabled ? "#334155" : (hovered ? "#38bdf8" : color)} 
            emissive={hovered && !disabled ? "#0ea5e9" : "#000000"}
            emissiveIntensity={0.2}
          />
        </Box>
        <Text position={[0, 0, 0.03]} fontSize={0.06} color={disabled ? "#94a3b8" : "white"} fontWeight="bold">
          {label}
        </Text>
      </group>
    </Interactive>
  );
}

export function DirectionalGate({ position = [4.5, 1.2, 3.5] }: { position?: [number, number, number] }) {
  const [showModules, setShowModules] = useState(false);
  const { passed } = useTrainingSafetyStore();
  const navigate = useNavigate();

  const modules = [
    { label: "Produksi", path: "/scene/gowning" },
    { label: "Gudang", path: "/scene/warehouse" },
    { label: "PPIC", path: "/scene/ppic" },
    { label: "Purchasing", path: "/scene/purchasing" },
    { label: "QC", path: "/scene/qc_lab" },
    { label: "QA", path: "/scene/qa_office" },
    { label: "Engineering", path: "/scene/engineering" }
  ];

  return (
    <group position={position}>
      {!showModules ? (
        <group>
          <GateButton 
            position={[0, 0.2, 0]} 
            label="LANJUT KE MODUL VR →" 
            color="#1d4ed8" 
            disabled={!passed}
            onClick={() => setShowModules(true)}
          />
          <GateButton 
            position={[0, -0.2, 0]} 
            label="← KELUAR KE LOBI" 
            color="#991b1b" 
            onClick={() => navigate('/lobby')}
          />
        </group>
      ) : (
        <group>
          <Text position={[0, 0.8, 0]} fontSize={0.08} color="#22d3ee" fontWeight="bold">PILIH MODUL VR</Text>
          {modules.map((m, i) => (
            <GateButton 
              key={i}
              position={[0, 0.5 - (i * 0.2), 0]}
              label={m.label}
              color="#1e3a5f"
              onClick={() => navigate(m.path)}
            />
          ))}
          <GateButton 
            position={[0, -1.0, 0]}
            label="KEMBALI"
            color="#475569"
            onClick={() => setShowModules(false)}
          />
        </group>
      )}
    </group>
  );
}
