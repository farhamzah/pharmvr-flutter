import React from 'react';
import CleanroomLabel from './CleanroomLabel';
import { cleanroomTheme } from './cleanroomTheme';

interface HVACReturnProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  label?: string;
  type?: 'return' | 'exhaust';
  width?: number;
  height?: number;
  onClick?: () => void;
  id?: string;
}

const HVACReturn: React.FC<HVACReturnProps> = ({
  position,
  rotation = [0, 0, 0],
  label = 'RETURN AIR',
  type = 'return',
  width = 0.6,
  height = 0.6,
  onClick,
}) => {
  const accentColor = type === 'exhaust' ? '#f59e0b' : '#38bdf8';
  return (
    <group position={position} rotation={rotation} onClick={onClick}>
      {/* Base grille box */}
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[width, height, 0.04]} />
        <meshStandardMaterial color={cleanroomTheme.hvacMetal} roughness={0.3} metalness={0.5} />
      </mesh>
      {/* Louvers */}
      <group position={[0, 0, 0.041]}>
        {Array.from({length: Math.floor(height / 0.05) - 1}).map((_, i) => (
           <mesh key={i} position={[0, height/2 - 0.05 - (i * 0.05), 0]} rotation={[0.2, 0, 0]}>
             <boxGeometry args={[width * 0.9, 0.02, 0.02]} />
             <meshStandardMaterial color="#64748b" roughness={0.6} />
           </mesh>
        ))}
      </group>
      {/* Label Box */}
      <group position={[0, height/2 + 0.06, 0.02]}>
         <mesh><boxGeometry args={[width, 0.1, 0.02]} /><meshStandardMaterial color="#0f172a" /></mesh>
         <mesh position={[0, -0.04, 0.011]}><planeGeometry args={[width, 0.01]} /><meshBasicMaterial color={accentColor} /></mesh>
         <CleanroomLabel 
           text={label} 
           position={[0, 0, 0.012]} 
           fontSize={0.04} 
           color="#ffffff" 
         />
      </group>
    </group>
  );
};
export default HVACReturn;
