import React, { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

export default function ProductionDashboard({ position = [-5.7, 2.2, 0.5], rotation = [0, Math.PI / 2, 0] }: { position?: [number, number, number], rotation?: [number, number, number] }) {
  const [speed, setSpeed] = useState(120000);
  const [yieldVal, setYieldVal] = useState(98.7);
  const scanLineRef = useRef<THREE.Mesh>(null);
  const graphPoints = useRef<number[]>(new Array(20).fill(0.5));

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    
    // Animate scanline
    if (scanLineRef.current) {
      scanLineRef.current.position.y = 0.45 - (time % 2) * 0.45;
    }

    // Dynamic data updates
    if (Math.round(time * 10) % 20 === 0) {
      setSpeed(120000 + Math.floor(Math.random() * 800) - 400);
      setYieldVal(98.2 + Math.random() * 1.5);
      
      // Update graph points
      graphPoints.current.shift();
      graphPoints.current.push(0.3 + Math.random() * 0.4);
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* 1. OUTER CHASSIS — Industrial Grade */}
      <RoundedBox args={[1.6, 1.1, 0.08]} radius={0.02} castShadow>
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
      </RoundedBox>
      
      {/* Bezel Detail */}
      <mesh position={[0, 0, 0.041]}>
        <planeGeometry args={[1.52, 1.02]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {/* 2. MAIN SCREEN AREA */}
      <group position={[0, 0, 0.045]}>
        {/* Screen Background with Glow */}
        <mesh>
          <planeGeometry args={[1.5, 1.0]} />
          <meshStandardMaterial color="#020617" emissive="#0369a1" emissiveIntensity={0.3} />
        </mesh>



        {/* Scanline Animation */}
        <mesh ref={scanLineRef} position={[0, 0, 0.002]}>
          <planeGeometry args={[1.5, 0.01]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.2} />
        </mesh>

        {/* --- UI ELEMENTS --- */}
        
        {/* TOP BAR */}
        <group position={[0, 0.42, 0.01]}>
          <mesh>
            <planeGeometry args={[1.4, 0.08]} />
            <meshBasicMaterial color="#0c4a6e" />
          </mesh>
          <Text position={[-0.68, 0, 0.01]} fontSize={0.04} color="#38bdf8" fontWeight="bold" anchorX="left">
            PHARM-OS v2.4 | LIVE PRODUCTION DASHBOARD
          </Text>
          <Text position={[0.68, 0, 0.01]} fontSize={0.03} color="#94a3b8" anchorX="right">
            OPERATOR: VIRA_AI
          </Text>
        </group>

        {/* LEFT COLUMN: PRIMARY STATS */}
        <group position={[-0.45, 0.1, 0.01]}>
          <Text position={[0, 0.15, 0]} fontSize={0.035} color="#bae6fd" anchorX="center" fontWeight="bold">
            LINE A: TABLET COMPRESSION
          </Text>
          
          <group position={[0, 0.02, 0]}>
             <mesh>
               <planeGeometry args={[0.6, 0.12]} />
               <meshBasicMaterial color="#052e16" />
             </mesh>
             <Text position={[0, 0, 0.01]} fontSize={0.06} color="#4ade80" fontWeight="bold" anchorX="center">
                RUNNING
             </Text>
          </group>

          <Text position={[-0.28, -0.15, 0]} fontSize={0.045} color="#7dd3fc" anchorX="left">
            Speed: {speed.toLocaleString()} tab/hr
          </Text>
          <Text position={[-0.28, -0.22, 0]} fontSize={0.045} color="#7dd3fc" anchorX="left">
            Yield: {yieldVal.toFixed(1)}%
          </Text>
        </group>

        {/* RIGHT COLUMN: ENVIRONMENTAL & BATCH */}
        <group position={[0.45, 0.1, 0.01]}>
           <Text position={[0, 0.15, 0]} fontSize={0.03} color="#bae6fd" anchorX="center">
            ENVIRONMENT: CLASS C (ISO 8)
          </Text>
          <Text position={[0, 0.08, 0]} fontSize={0.04} color="#38bdf8" anchorX="center">
            22.4°C | 43% RH | +12 Pa
          </Text>

          {/* Batch Info Card */}
          <group position={[0, -0.15, 0]}>
            <mesh>
               <planeGeometry args={[0.5, 0.15]} />
               <meshBasicMaterial color="#1e293b" />
            </mesh>
            <Text position={[-0.22, 0.03, 0.01]} fontSize={0.028} color="#94a3b8" anchorX="left">
              BATCH: PARACETAMOL 500mg
            </Text>
            <Text position={[-0.22, -0.03, 0.01]} fontSize={0.028} color="#94a3b8" anchorX="left">
              LOT: LOT-2024-001A
            </Text>
          </group>
        </group>

        {/* BOTTOM: LIVE GRAPH */}
        <group position={[0, -0.3, 0.01]}>
          <Text position={[-0.68, 0.12, 0]} fontSize={0.03} color="#38bdf8" anchorX="left">
            REAL-TIME PERFORMANCE STABILITY
          </Text>
          {/* Graph Frame */}
          <mesh position={[0, -0.05, 0]}>
            <planeGeometry args={[1.4, 0.25]} />
            <meshBasicMaterial color="#0c4a6e" transparent opacity={0.3} />
          </mesh>
          {/* Graph Lines (Simplified Bar Chart for clarity) */}
          {graphPoints.current.map((h, i) => (
            <mesh key={i} position={[-0.65 + i * 0.07, -0.15 + h * 0.1, 0.005]}>
              <boxGeometry args={[0.04, h * 0.2, 0.001]} />
              <meshBasicMaterial color="#0ea5e9" />
            </mesh>
          ))}
        </group>

        {/* FOOTER ALARMS */}
        <Text position={[0, -0.46, 0.01]} fontSize={0.025} color="#4ade80" fontWeight="bold">
          [NO CRITICAL ALARMS DETECTED] • [SYSTEM INTEGRITY: 100%]
        </Text>
      </group>

      {/* 3. HARDWARE GLOW ACCENTS */}
      <mesh position={[0, -0.56, 0.04]}>
        <boxGeometry args={[0.1, 0.01, 0.02]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}
