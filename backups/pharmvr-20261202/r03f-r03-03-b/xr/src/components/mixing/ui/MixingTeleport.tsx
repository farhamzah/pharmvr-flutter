import React, { useState, useRef } from 'react';
import { Text, Billboard } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useMixingStore } from '../../../stores/useMixingStore';

export const MixingTeleportPoint: React.FC<{ 
  position: [number, number, number], 
  label: string, 
  index: number,
  targetPos: [number, number, number],
  targetLook: [number, number, number],
  stepIndex?: number
}> = ({ position, label, index, targetPos, targetLook, stepIndex }) => {
  const { camera } = useThree();
  const { setStep } = useMixingStore();
  const [hovered, setHovered] = useState(false);
  const [gazeProgress, setGazeProgress] = useState(0);
  const gazeTimer = useRef<NodeJS.Timeout | null>(null);

  const handleTeleport = () => {
    camera.position.set(...targetPos);
    camera.lookAt(...targetLook);
    setHovered(false);
    setGazeProgress(0);
    
    if (stepIndex !== undefined) {
      setStep(stepIndex);
    }
  };

  // Keyboard Shortcuts (1-9)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === (index + 1).toString()) handleTeleport();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [index, targetPos, targetLook]);

  // Gaze Logic
  const startGaze = () => {
    setHovered(true);
    gazeTimer.current = setInterval(() => {
      setGazeProgress(prev => {
        if (prev >= 1) {
          handleTeleport();
          clearInterval(gazeTimer.current!);
          return 0;
        }
        return prev + 0.02;
      });
    }, 30);
  };

  const endGaze = () => {
    setHovered(false);
    setGazeProgress(0);
    if (gazeTimer.current) clearInterval(gazeTimer.current);
  };

  return (
    <group position={position}>
       {/* Floor Ring */}
       <mesh 
         rotation={[-Math.PI/2, 0, 0]} 
         onClick={handleTeleport}
         onPointerOver={startGaze}
         onPointerOut={endGaze}
       >
          <ringGeometry args={[0.24, 0.3, 32]} />
          <meshBasicMaterial 
            color="#22d3ee" 
            transparent 
            opacity={hovered ? 0.72 : 0.24}
            depthWrite={false}
          />
       </mesh>
       
       {/* Footsteps Icon */}
       <group rotation={[-Math.PI/2, 0, 0]} position={[0, 0.006, 0]} scale={0.38}>
          <mesh position={[-0.15, 0, 0]}><planeGeometry args={[0.12, 0.24]} /><meshBasicMaterial color="#22d3ee" transparent opacity={0.32} depthWrite={false} /></mesh>
          <mesh position={[0.15, 0.1, 0]}><planeGeometry args={[0.12, 0.24]} /><meshBasicMaterial color="#22d3ee" transparent opacity={0.32} depthWrite={false} /></mesh>
       </group>

       <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[0.02, 0.26 * (1 + Math.sin(Date.now()/500)*0.05), 32]} />
          <meshBasicMaterial color="#0ea5e9" transparent opacity={0.1} depthWrite={false} />
       </mesh>

       <group position={[0, 0.5, 0]}>
          <mesh>
             <cylinderGeometry args={[0.005, 0.005, 1, 8]} />
             <meshBasicMaterial color="#22d3ee" transparent opacity={0.3} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
             <sphereGeometry args={[0.04, 16, 16]} />
             <meshBasicMaterial color="#22d3ee" />
          </mesh>
          <Billboard position={[0, 0.65, 0]}>
             <mesh>
                <planeGeometry args={[label.length * 0.12, 0.25]} />
                <meshBasicMaterial color="#0f172a" transparent opacity={0.72} />
             </mesh>
             <Text position={[0, 0, 0.01]} fontSize={0.1} color="white" fontWeight="bold">
                {label}
             </Text>
             {/* Gaze Progress Ring */}
             {hovered && (
                <mesh position={[0, 0, 0.02]}>
                   <ringGeometry args={[0.1, 0.12, 32, 1, 0, Math.PI * 2 * gazeProgress]} />
                   <meshBasicMaterial color="#22d3ee" />
                </mesh>
             )}
          </Billboard>
       </group>
    </group>
  );
};
