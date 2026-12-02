import React, { useState } from 'react';
import { Text, RoundedBox } from '@react-three/drei';

export type ExitToLobbyButtonSize = 'mini' | 'compact' | 'medium';

interface ExitToLobbyButtonProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  onExit: () => void;
  size?: ExitToLobbyButtonSize;
  variant?: 'button' | 'teleport';
}

const sizeConfig: Record<
  ExitToLobbyButtonSize,
  {
    width: number;
    height: number;
    depth: number;
    fontSize: number;
  }
> = {
  mini: {
    width: 0.56,
    height: 0.18,
    depth: 0.035,
    fontSize: 0.043,
  },
  compact: {
    width: 0.8,
    height: 0.24,
    depth: 0.04,
    fontSize: 0.058,
  },
  medium: {
    width: 1.1,
    height: 0.32,
    depth: 0.05,
    fontSize: 0.074,
  },
};

const ExitToLobbyButton: React.FC<ExitToLobbyButtonProps> = ({
  position,
  rotation = [0, 0, 0],
  onExit,
  size = 'mini',
}) => {
  const [hovered, setHovered] = useState(false);
  const cfg = sizeConfig[size];

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={onExit}
      onPointerDown={onExit}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'default';
      }}
    >
      <RoundedBox args={[cfg.width, cfg.height, cfg.depth]} radius={0.018} castShadow>
        <meshStandardMaterial
          color={hovered ? '#f87171' : '#dc2626'}
          roughness={0.38}
          transparent
          opacity={0.9}
        />
      </RoundedBox>

      <Text
        position={[0, 0, cfg.depth / 2 + 0.008]}
        fontSize={cfg.fontSize}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        Exit
      </Text>
    </group>
  );
};

export default ExitToLobbyButton;