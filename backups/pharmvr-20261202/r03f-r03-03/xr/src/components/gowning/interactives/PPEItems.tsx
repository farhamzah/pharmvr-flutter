import React, { useState } from 'react';
import { Box, Sphere, Text, Plane, Billboard } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useGowningStore, PPEItem as PPEItemType } from '../../../stores/useGowningStore';

interface PPEProps {
  type: PPEItemType;
  position: [number, number, number];
  label: string;
}

export function PPEPickup({ type, position, label }: PPEProps) {
  const [hovered, setHovered] = useState(false);
  const wearItem = useGowningStore(state => state.wearItem);
  const wornItems = useGowningStore(state => state.wornItems);
  
  const isWorn = wornItems.includes(type);

  if (isWorn) return null; // Hide from shelf once worn

  const handleSelect = () => {
    wearItem(type);
  };

  return (
    <group position={position}>
      <Interactive onSelect={handleSelect} onHover={() => setHovered(true)} onBlur={() => setHovered(false)}>
        <group onClick={handleSelect} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
          
          {/* Mockup 3D Item based on type */}
          {type === 'hair' && <Sphere args={[0.15, 16, 16]} scale={[1, 0.5, 1]} material-color="#38bdf8" />}
          {type === 'mask' && <Box args={[0.2, 0.1, 0.05]} material-color="#cbd5e1" />}
          {type === 'gown' && <Box args={[0.3, 0.4, 0.1]} material-color="#f8fafc" />}
          {type === 'gloves' && <Box args={[0.15, 0.05, 0.2]} material-color="#e0f2fe" />}
          {type === 'shoes' && <Box args={[0.2, 0.1, 0.3]} material-color="#64748b" />}

          {/* Hover Glow */}
          {hovered && (
            <Box args={[0.4, 0.5, 0.4]} position={[0, 0, 0]}>
              <meshBasicMaterial color="#38bdf8" transparent opacity={0.2} wireframe />
            </Box>
          )}
          
          {/* Label Tooltip */}
          <Billboard position={[0, 0.3, 0]}>
            <Plane args={[0.5, 0.15]}>
              <meshBasicMaterial color="#0f172a" transparent opacity={0.8} />
            </Plane>
            <Text position={[0, 0, 0.01]} fontSize={0.06} color={hovered ? "#38bdf8" : "#ffffff"} fontWeight="bold">
              {label}
            </Text>
          </Billboard>
        </group>
      </Interactive>
    </group>
  );
}

export function HandHygieneSink({ position }: { position: [number, number, number] }) {
  const completeHygieneStep = useGowningStore(state => state.completeHygieneStep);
  const completedHygiene = useGowningStore(state => state.completedHygiene);
  
  const steps = [
    { id: 'soap', label: '1. Soap', pos: [-0.3, 0.2, 0] },
    { id: 'wash', label: '2. Wash', pos: [0, 0.2, 0] },
    { id: 'rinse', label: '3. Rinse', pos: [0, 0.0, 0] },
    { id: 'dry', label: '4. Dry', pos: [0.3, 0.2, 0] },
    { id: 'sanitizer', label: '5. Sanitizer', pos: [0.5, 0.2, 0] }
  ];

  return (
    <group position={position}>
      <Text position={[0, 0.6, 0]} fontSize={0.15} color="#38bdf8" fontWeight="bold">HAND HYGIENE</Text>
      
      {steps.map((step) => {
        const isDone = completedHygiene.includes(step.id as any);
        return (
          <Interactive key={step.id} onSelect={() => completeHygieneStep(step.id as any)}>
            <group position={step.pos as any} onClick={() => completeHygieneStep(step.id as any)}>
              <Box args={[0.2, 0.15, 0.1]}>
                <meshStandardMaterial color={isDone ? '#22c55e' : '#334155'} />
              </Box>
              <Text position={[0, 0, 0.06]} fontSize={0.05} color="white">{step.label}</Text>
            </group>
          </Interactive>
        );
      })}
    </group>
  );
}
