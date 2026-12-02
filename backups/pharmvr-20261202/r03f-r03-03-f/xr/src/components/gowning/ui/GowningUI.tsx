import React from 'react';
import { Text, Box, Plane, Billboard } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useGowningStore, GowningStep } from '../../../stores/useGowningStore';

const STEP_LABELS: Record<GowningStep, string> = {
  ENTERED: "1. Orientation & Shoe Change",
  SHOE_CHANGE: "2. Hand Hygiene",
  HAND_HYGIENE: "2. Hand Hygiene",
  PPE_HAIR: "3. Wear Hair Cover",
  PPE_MASK: "4. Wear Face Mask",
  PPE_GOWN: "5. Wear Cleanroom Gown",
  PPE_GLOVES: "6. Wear Gloves",
  MIRROR_CHECK: "7. Final Mirror Check",
  QUIZ: "8. CPOB Knowledge Check",
  PASSED: "Access Granted to Production"
};

export function GowningProgressPanel({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) {
  const currentStep = useGowningStore(state => state.currentStep);
  const wornItems = useGowningStore(state => state.wornItems);
  const errorCount = useGowningStore(state => state.errorCount);

  const checklist = [
    { id: 'shoes', label: 'Cleanroom Shoes' },
    { id: 'hair', label: 'Hair Cover' },
    { id: 'mask', label: 'Face Mask' },
    { id: 'gown', label: 'Coverall Gown' },
    { id: 'gloves', label: 'Sterile Gloves' }
  ];

  return (
    <group position={position} rotation={rotation}>
      <Box args={[2.5, 1.8, 0.05]}>
        <meshStandardMaterial color="#0f172a" transparent opacity={0.85} />
      </Box>
      <Box args={[2.52, 1.82, 0.02]} position={[0, 0, -0.01]}>
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.5} />
      </Box>

      <Text position={[0, 0.7, 0.03]} fontSize={0.12} color="#38bdf8" fontWeight="bold">
        GOWNING PROCEDURE
      </Text>
      
      <Text position={[0, 0.5, 0.03]} fontSize={0.08} color="#f8fafc">
        Current Task:
      </Text>
      <Text position={[0, 0.35, 0.03]} fontSize={0.12} color="#fbbf24" fontWeight="bold">
        {STEP_LABELS[currentStep]}
      </Text>

      <Plane args={[2.2, 0.01]} position={[0, 0.2, 0.03]} material-color="#334155" />

      {/* Checklist */}
      <group position={[-0.8, 0, 0]}>
        {checklist.map((item, idx) => {
          const isWorn = wornItems.includes(item.id as any);
          return (
            <group key={item.id} position={[0, -idx * 0.18, 0]}>
              <Plane args={[0.1, 0.1]} position={[0, 0, 0.03]}>
                <meshBasicMaterial color={isWorn ? '#22c55e' : '#334155'} />
              </Plane>
              <Text position={[0.15, 0, 0.03]} fontSize={0.08} color={isWorn ? '#fff' : '#94a3b8'} anchorX="left">
                {item.label}
              </Text>
            </group>
          );
        })}
      </group>

      {/* Errors */}
      <Text position={[0.6, -0.2, 0.03]} fontSize={0.07} color="#94a3b8">Errors Logged:</Text>
      <Text position={[0.6, -0.35, 0.03]} fontSize={0.15} color={errorCount > 0 ? "#ef4444" : "#22c55e"} fontWeight="bold">
        {errorCount}
      </Text>
    </group>
  );
}

// Reusable Hotspot Button
export function GowningHotspot({ position, label, onClick, isReady }: { position: [number, number, number], label: string, onClick: () => void, isReady: boolean }) {
  const [hovered, setHovered] = React.useState(false);
  
  return (
    <Billboard position={position}>
      <Interactive onSelect={onClick} onHover={() => setHovered(true)} onBlur={() => setHovered(false)}>
        <group onClick={onClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
          <Plane args={[0.8, 0.3]} position={[0, 0, 0.01]}>
            <meshStandardMaterial 
              color={isReady ? (hovered ? '#38bdf8' : '#0ea5e9') : '#334155'} 
              transparent opacity={0.9} 
            />
          </Plane>
          {isReady && hovered && (
            <Box args={[0.85, 0.35, 0.005]} position={[0, 0, 0]}>
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.4} />
            </Box>
          )}
          <Text position={[0, 0, 0.02]} fontSize={0.08} color="#ffffff" fontWeight="bold">
            {label}
          </Text>
        </group>
      </Interactive>
    </Billboard>
  );
}
