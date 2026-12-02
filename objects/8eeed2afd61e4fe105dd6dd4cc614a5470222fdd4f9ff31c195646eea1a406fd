import React from 'react';
import { RoundedBox } from '@react-three/drei';
import { cleanroomTheme } from './cleanroomTheme';
import CleanroomLabel from './CleanroomLabel';

interface CleanroomSignageProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  title: string;
  subtitle?: string;
  type?: 'room' | 'warning' | 'direction' | 'status';
  width?: number;
  height?: number;
  onClick?: () => void;
  id?: string;
}

const THEME_MAP = {
  room: cleanroomTheme.signageBlue,
  warning: cleanroomTheme.warningRed,
  direction: cleanroomTheme.signageCyan,
  status: cleanroomTheme.signageGreen,
};

const CleanroomSignage: React.FC<CleanroomSignageProps> = ({
  position,
  rotation = [0, 0, 0],
  title,
  subtitle,
  type = 'room',
  width = 1.0,
  height = 0.3,
  onClick
}) => {
  const accent = THEME_MAP[type] || cleanroomTheme.signageBlue;
  return (
    <group position={position} rotation={rotation} onClick={onClick}>
      <RoundedBox args={[width, height, 0.04]} radius={0.02} castShadow>
        <meshStandardMaterial color={cleanroomTheme.panelDark} roughness={0.4} />
      </RoundedBox>
      <mesh position={[0, -height/2 + 0.04, 0.021]}>
        <planeGeometry args={[width * 0.95, 0.01]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      <CleanroomLabel 
        text={title} 
        subtitle={subtitle} 
        position={[0, 0, 0.022]} 
        color={cleanroomTheme.panelText} 
        fontSize={0.08} 
        width={width * 0.9} 
      />
    </group>
  );
};
export default CleanroomSignage;
