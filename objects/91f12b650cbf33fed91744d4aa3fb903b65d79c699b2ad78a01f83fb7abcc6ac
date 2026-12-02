import React from 'react';
import { Text } from '@react-three/drei';
import { Interactive } from '@react-three/xr';
import { useAppStore } from '../../stores/useAppStore';

const checklistItems = [
  { id: 'hygiene', label: 'Higiene Personil (Steril)' },
  { id: 'apd', label: 'Cek Kelengkapan APD' },
  { id: 'jewelry', label: 'Lepas Perhiasan/Make-up' },
  { id: 'sanitizer', label: 'Sanitasi Tangan' },
];

export default function GmpChecklistPanel({ 
  position = [0, 1.4, -3.8], 
  rotation = [0, 0, 0] 
}: { 
  position?: [number, number, number], 
  rotation?: [number, number, number] 
}) {
  const gmpChecklist = useAppStore(state => state.gmpChecklist);
  const toggleChecklistItem = useAppStore(state => state.toggleChecklistItem);
  const isComplete = gmpChecklist.length === checklistItems.length;

  return (
    <group position={position} rotation={rotation}>
      {/* Background Panel */}
      <mesh>
        <planeGeometry args={[1.2, 0.8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} transparent opacity={0.9} />
      </mesh>

      {/* Header */}
      <Text position={[0, 0.32, 0.01]} fontSize={0.06} color="#0369a1" fontWeight="bold">
        PRE-ENTRY CHECKLIST (GMP)
      </Text>
      
      {/* Items */}
      {checklistItems.map((item, i) => {
        const checked = gmpChecklist.includes(item.id);
        return (
          <group key={item.id} position={[-0.45, 0.15 - i * 0.12, 0.01]}>
            <Interactive 
              onSelect={() => toggleChecklistItem(item.id)}
            >
              <mesh 
                onClick={() => toggleChecklistItem(item.id)}
                onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                onPointerOut={() => { document.body.style.cursor = 'default'; }}
              >
                <planeGeometry args={[0.08, 0.08]} />
                <meshStandardMaterial color={checked ? "#059669" : "#d1d5db"} />
              </mesh>
            </Interactive>
            
            {checked && (
               <Text position={[0, 0, 0.01]} fontSize={0.06} color="white" fontWeight="bold">
                 ✓
               </Text>
            )}

            <Text position={[0.1, 0, 0]} fontSize={0.05} color="#1e293b" anchorX="left">
              {item.label}
            </Text>
          </group>
        );
      })}

      {/* Status Footer */}
      <mesh position={[0, -0.3, 0.01]}>
        <planeGeometry args={[1.0, 0.1]} />
        <meshStandardMaterial color={isComplete ? "#059669" : "#e2e8f0"} />
      </mesh>
      <Text position={[0, -0.3, 0.02]} fontSize={0.045} color={isComplete ? "white" : "#64748b"} fontWeight="bold">
        {isComplete ? "READY FOR PRODUCTION" : "COMPLETE CHECKLIST TO ENTER"}
      </Text>
    </group>
  );
}
