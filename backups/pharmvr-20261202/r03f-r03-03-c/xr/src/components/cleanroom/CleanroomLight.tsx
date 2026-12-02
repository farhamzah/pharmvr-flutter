import React from 'react';
import { cleanroomTheme } from './cleanroomTheme';

interface CleanroomLightProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  length?: number;
  intensityLabel?: string;
}

const CleanroomLight: React.FC<CleanroomLightProps> = ({
  position,
  rotation = [0, 0, 0],
  width = 0.6,
  length = 1.2,
  intensityLabel
}) => (
  <group position={position} rotation={rotation}>
    {/* Light Frame */}
    <mesh position={[0, -0.01, 0]}>
      <boxGeometry args={[width + 0.04, 0.02, length + 0.04]} />
      <meshStandardMaterial color={cleanroomTheme.hvacMetal} roughness={0.4} metalness={0.5} />
    </mesh>
    {/* Light Panel (Emissive, no expensive PointLight by default) */}
    <mesh position={[0, -0.021, 0]}>
      <boxGeometry args={[width, 0.01, length]} />
      <meshStandardMaterial color={cleanroomTheme.lightPanelColor} emissive={cleanroomTheme.lightEmissiveColor} emissiveIntensity={1.2} />
    </mesh>
  </group>
);

export default CleanroomLight;
