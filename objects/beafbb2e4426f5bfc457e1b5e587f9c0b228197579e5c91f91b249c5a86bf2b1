import React from 'react';
import CleanroomLabel from './CleanroomLabel';
import { cleanroomTheme } from './cleanroomTheme';

interface HVACSupplyProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  label?: string;
  size?: number;
  onClick?: () => void;
  id?: string;
}

const HVACSupply: React.FC<HVACSupplyProps> = ({
  position,
  rotation = [0, 0, 0],
  label = 'HEPA SUPPLY',
  size = 0.6,
  onClick,
}) => {
  return (
    <group position={position} rotation={rotation} onClick={onClick}>
      <mesh position={[0, -0.01, 0]}>
        <boxGeometry args={[size, 0.02, size]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
      </mesh>
      {/* Louvers/Grilles */}
      {[-0.2, -0.1, 0, 0.1, 0.2].map(x => (
        <mesh key={x} position={[x * size, -0.02, 0]}>
          <boxGeometry args={[0.02 * size, 0.02, size * 0.9]} />
          <meshStandardMaterial color={cleanroomTheme.hvacMetal} metalness={0.3} />
        </mesh>
      ))}
      {label && (
        <CleanroomLabel 
          text={label} 
          position={[0, -0.03, 0]} 
          rotation={[Math.PI / 2, 0, 0]} 
          fontSize={0.06 * size} 
          type="hvac" 
        />
      )}
    </group>
  );
};
export default HVACSupply;
