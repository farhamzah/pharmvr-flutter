import React, { useState, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useQCStore } from '../../stores/useQCStore';
import { LabHotspot } from './QCLabRoom';

export const AnalyticalBalance: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const { completeTest, setMessage } = useQCStore();
  
  // Interaction States
  const [isDoorOpen, setIsDoorOpen] = useState(false);
  const [isPaperPlaced, setIsPaperPlaced] = useState(false);
  const [isTabletPlaced, setIsTabletPlaced] = useState(false);
  const [displayWeight, setDisplayWeight] = useState(0);
  const [status, setStatus] = useState<'IDLE' | 'WEIGHING' | 'STABILIZING' | 'DONE'>('IDLE');
  
  const doorPos = useRef(0);
  const targetDoorPos = isDoorOpen ? 0.25 : 0;
  
  useFrame((state, delta) => {
    // Smooth door animation
    doorPos.current += (targetDoorPos - doorPos.current) * delta * 5;
    
    // Logic for weighing
    if (status === 'WEIGHING' || status === 'STABILIZING') {
      if (isDoorOpen) {
        // Unstable reading due to draft
        setStatus('WEIGHING');
        setDisplayWeight(0.5012 + (Math.random() - 0.5) * 0.004);
      } else {
        // Stabilizing
        setStatus('STABILIZING');
        const target = 0.5012;
        if (Math.abs(displayWeight - target) > 0.0001) {
          setDisplayWeight(prev => prev + (target - prev) * delta * 2);
        } else {
          setDisplayWeight(target);
          setStatus('DONE');
          completeTest('WEIGHT');
          setMessage('Weight Variation Test: 0.5012 g - PASS', 'success');
        }
      }
    }
  });

  const handlePlacePaper = () => {
    if (!isDoorOpen) {
      setMessage('Open the draft shield first.', 'warning');
      return;
    }
    setIsPaperPlaced(true);
    setMessage('Weighing paper placed on the pan.', 'info');
  };

  const handlePlaceTablet = () => {
    if (!isPaperPlaced) {
      setMessage('Place weighing paper first.', 'warning');
      return;
    }
    if (!isDoorOpen) {
      setMessage('Open the draft shield first.', 'warning');
      return;
    }
    setIsTabletPlaced(true);
    setStatus('WEIGHING');
    setMessage('Tablet placed. Close the shield to stabilize.', 'info');
  };

  return (
    <group position={position}>
      {/* 1. ANTI-VIBRATION TABLE (Granite) */}
      <mesh position={[0, -0.45, 0]}>
        <boxGeometry args={[1.2, 0.9, 0.8]} />
        <meshStandardMaterial color="#334155" roughness={0.1} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.3, 0.05, 0.9]} />
        <meshStandardMaterial color="#1e293b" roughness={0.05} metalness={0.4} />
      </mesh>

      {/* 2. ANALYTICAL BALANCE BODY */}
      <group position={[0, 0.025, 0]}>
        <RoundedBox args={[0.35, 0.1, 0.55]} radius={0.02} smoothness={4} position={[0, 0.05, 0]}>
          <meshStandardMaterial color="#f8fafc" />
        </RoundedBox>
        
        {/* Display Panel */}
        <group position={[0, 0.08, 0.22]} rotation={[-0.4, 0, 0]}>
          <mesh><boxGeometry args={[0.25, 0.12, 0.02]} /><meshStandardMaterial color="#1e293b" /></mesh>
          <group position={[0, 0, 0.011]}>
            <mesh><planeGeometry args={[0.22, 0.1]} /><meshStandardMaterial color="#0f172a" /></mesh>
            <Text position={[0.07, 0.01, 0.01]} fontSize={0.045} color="#38bdf8" anchorX="right">
              {displayWeight.toFixed(4)}
            </Text>
            <Text position={[0.08, 0, 0.01]} fontSize={0.02} color="#38bdf8" anchorX="left">g</Text>
            
            {status === 'DONE' && (
              <Text position={[0, -0.03, 0.01]} fontSize={0.018} color="#4ade80" fontWeight="bold">PASS</Text>
            )}
            {status === 'WEIGHING' && (
              <Text position={[0, -0.03, 0.01]} fontSize={0.012} color="#ef4444">STABILIZING...</Text>
            )}
          </group>
        </group>

        {/* 3. DRAFT SHIELD SYSTEM */}
        <group position={[0, 0.28, -0.05]}>
          {/* Top Fixed Glass */}
          <mesh position={[0, 0.18, 0]}><boxGeometry args={[0.3, 0.01, 0.4]} /><meshStandardMaterial color="white" transparent opacity={0.1} metalness={0.1} roughness={0} /></mesh>
          {/* Back Fixed Glass */}
          <mesh position={[0, 0, -0.2]}><boxGeometry args={[0.3, 0.36, 0.01]} /><meshStandardMaterial color="white" transparent opacity={0.1} metalness={0.1} roughness={0} /></mesh>
          
          {/* Left Sliding Door (Interactive) */}
          <mesh 
            position={[-0.15, 0, -doorPos.current]} 
            onClick={() => setIsDoorOpen(!isDoorOpen)}
            onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = 'default'; }}
          >
            <boxGeometry args={[0.01, 0.36, 0.4]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.15} metalness={0.2} roughness={0} />
            <Text position={[0, 0, 0.1]} rotation={[0, -Math.PI/2, 0]} fontSize={0.02} color="#1e3a8a" fontWeight="bold">PULL</Text>
          </mesh>
          
          {/* Right Fixed Glass */}
          <mesh position={[0.15, 0, 0]}><boxGeometry args={[0.01, 0.36, 0.4]} /><meshStandardMaterial color="white" transparent opacity={0.1} metalness={0.1} roughness={0} /></mesh>
          {/* Front Fixed Glass */}
          <mesh position={[0, 0, 0.2]}><boxGeometry args={[0.3, 0.36, 0.01]} /><meshStandardMaterial color="white" transparent opacity={0.1} metalness={0.1} roughness={0} /></mesh>
        </group>

        {/* 4. WEIGHING PAN & SAMPLES */}
        <group position={[0, 0.12, -0.05]}>
          <mesh rotation={[-Math.PI/2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.01, 32]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
          </mesh>
          
          {/* Weighing Paper */}
          {isPaperPlaced && (
            <mesh position={[0, 0.01, 0]} rotation={[0, 0.5, 0]}>
              <planeGeometry args={[0.12, 0.12]} />
              <meshStandardMaterial color="white" side={THREE.DoubleSide} />
            </mesh>
          )}

          {/* Tablet (on Pan or Paper) */}
          {isTabletPlaced && (
            <mesh position={[0, 0.015, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.01]} />
              <meshStandardMaterial color="#f1f5f9" />
            </mesh>
          )}
        </group>
      </group>

      {/* 5. ACCESSORIES ON TABLE */}
      <group position={[-0.4, 0.03, 0.2]}>
        {/* Weighing Paper Stack */}
        <group 
          position={[0, 0.01, 0]} 
          onClick={handlePlacePaper}
          onPointerOver={() => !isPaperPlaced && (document.body.style.cursor = 'pointer')}
          onPointerOut={() => { document.body.style.cursor = 'default'; }}
        >
          <mesh><boxGeometry args={[0.15, 0.02, 0.15]} /><meshStandardMaterial color="white" /></mesh>
          <Text position={[0, 0.02, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.012} color="black">WEIGHING PAPER</Text>
        </group>

        {/* Forceps */}
        <group 
          position={[0.25, 0.01, 0]} 
          rotation={[0, 0.8, 0]}
          onClick={handlePlaceTablet}
          onPointerOver={() => !isTabletPlaced && (document.body.style.cursor = 'pointer')}
          onPointerOut={() => { document.body.style.cursor = 'default'; }}
        >
          <mesh><boxGeometry args={[0.01, 0.005, 0.2]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} /></mesh>
          <Text position={[0, 0.02, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.012} color="white">FORCEPS</Text>
        </group>

        {/* Calibration Weight Box */}
        <group position={[0, 0.01, -0.2]}>
          <mesh><boxGeometry args={[0.18, 0.06, 0.12]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
          <Text position={[0, 0.04, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.012} color="white">CALIBRATION WEIGHTS</Text>
        </group>
      </group>

      {/* 6. SOP CARD */}
      <group position={[0.45, 0.03, 0.2]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[0.2, 0.28]} />
          <meshStandardMaterial color="white" />
        </mesh>
        <Text position={[0, 0.01, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.012} color="#1e3a8a" fontWeight="bold">SOP: WEIGHING</Text>
        <Text position={[0, 0.01, 0.05]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.008} color="black" maxWidth={0.18}>
          1. Level the balance.{"\n"}
          2. Zero/Tare.{"\n"}
          3. Use weighing paper.{"\n"}
          4. Close draft shield.{"\n"}
          5. Record stabilized weight.
        </Text>
      </group>

      {/* 7. EDUCATIONAL PANEL */}
      <LabHotspot 
        position={[0, 1.6, -0.2]} 
        title="SAMPLE RECEIVING & WEIGHT VARIATION" 
        description="Verify sample identity before testing. Weight variation confirms uniformity of tablet mass."
        sop="Mass must be within ±5% of the average mass for tablets >250mg."
      />
    </group>
  );
};
