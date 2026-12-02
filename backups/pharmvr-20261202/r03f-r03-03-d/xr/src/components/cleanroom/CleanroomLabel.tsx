import React from 'react';
import { Text } from '@react-three/drei';
import { cleanroomTheme } from './cleanroomTheme';

interface CleanroomLabelProps {
  text: string;
  subtitle?: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  fontSize?: number;
  color?: string;
  width?: number;
  align?: 'left' | 'center' | 'right';
  type?: 'room' | 'equipment' | 'hvac' | 'floor' | 'warning' | 'status';
}

const TYPE_COLORS = {
  room: cleanroomTheme.signageBlue,
  equipment: cleanroomTheme.stainlessColor,
  hvac: cleanroomTheme.panelDark,
  floor: cleanroomTheme.signageCyan,
  warning: cleanroomTheme.warningRed,
  status: cleanroomTheme.signageGreen,
};

const CleanroomLabel: React.FC<CleanroomLabelProps> = ({
  text,
  subtitle,
  position,
  rotation = [0, 0, 0],
  fontSize = 0.08,
  color,
  width,
  align = 'center',
  type = 'equipment',
}) => {
  const finalColor = color || TYPE_COLORS[type] || cleanroomTheme.panelText;
  
  return (
    <group position={position} rotation={rotation}>
      <Text 
        position={[0, subtitle ? fontSize/4 : 0, 0]} 
        fontSize={fontSize} 
        color={finalColor} 
        fontWeight="bold" 
        anchorX={align} 
        anchorY="middle"
        maxWidth={width}
      >
        {text}
      </Text>
      {subtitle && (
        <Text 
          position={[0, -fontSize, 0]} 
          fontSize={fontSize * 0.5} 
          color="#94a3b8" 
          anchorX={align} 
          anchorY="middle"
          maxWidth={width}
        >
          {subtitle}
        </Text>
      )}
    </group>
  );
};

export default CleanroomLabel;
