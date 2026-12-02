import React, { useState } from 'react';
import { Interactive, useXR } from '@react-three/xr';
import {isPresentationPaused} from '../../../features/player-resume-r01/presentationPause';

interface InteractiveObjectProps {
  onSelect: () => void;
  children: React.ReactNode;
  id?: string;
  type?: 'button' | 'grab' | 'target';
  enabled?: boolean;
}

/**
 * Robust interaction wrapper for both Desktop (Mouse) and VR (WebXR Ray/Select).
 * Combines @react-three/xr <Interactive> and standard pointer events.
 */
export const InteractiveObject: React.FC<InteractiveObjectProps> = ({ 
  onSelect, 
  children, 
  id, 
  type = 'button',
  enabled = true 
}) => {
  const [hovered, setHovered] = useState(false);
  const { isPresenting } = useXR();

  const handleSelect = (e: any) => {
    if (!enabled || isPresentationPaused()) return;
    if (e.stopPropagation) e.stopPropagation();
    onSelect();
  };

  const glowColor = type === 'target' ? "#22c55e" : "#00b8d9";

  return (
    <Interactive
      onSelect={handleSelect}
      onHover={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <group
        onClick={handleSelect}
        onPointerEnter={(e) => {
          e.stopPropagation();
          setHovered(true);
          if (!isPresenting) document.body.style.cursor = 'pointer';
        }}
        onPointerLeave={(e) => {
          e.stopPropagation();
          setHovered(false);
          if (!isPresenting) document.body.style.cursor = 'default';
        }}
      >
        {children}
        
        {/* Interaction Highlight/Glow */}
        {hovered && enabled && (
          <group>
            {/* Visual indicator that this is interactive */}
            <mesh scale={1.05}>
              <boxGeometry args={[0.01, 0.01, 0.01]} /> {/* Placeholder for wireframe/glow logic if needed */}
              <meshBasicMaterial color={glowColor} wireframe transparent opacity={0.3} />
            </mesh>
          </group>
        )}
      </group>
    </Interactive>
  );
};
