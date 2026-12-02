import {useRoomEquipment,useEquipmentPreview} from '../production-kit/roomEquipmentPreview';
import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useQCStore } from '../../stores/useQCStore';
import { LabHotspot } from './QCLabRoom';
import { DemoDisintegrationBeaker, DemoFriabilityDrum, DemoHardnessChamber, advanceTabletDemo, tabletDemoPaused, tabletDemoStatus, type TabletDemoClock, type TabletTestDemo } from './PhysicalTesterDemo';

// --- HARDNESS TESTER ---

export const HardnessTester: React.FC<{
  position: [number, number, number];
  controlledReadout?: { running: boolean; value?: number; paused?: boolean };
  demo?: TabletTestDemo;
  demoPanel?: { title: string; reading: string; startReady: boolean; startControl: (face: React.ReactElement) => React.ReactNode };
}> = ({ position, controlledReadout, demo, demoPanel }) => {
  const preview=useEquipmentPreview();
  const { completeTest, setMessage } = useRoomEquipment(useQCStore);
  const [status, setStatus] = useState<'IDLE' | 'TESTING' | 'DONE'>('IDLE');
  const [hardness, setHardness] = useState(0);
  const jawRef = useRef<THREE.Group>(null);
  const startEnabled = demoPanel?.startReady ?? true;

  const startTest = () => {
    if (demo) { demo.onCommand?.('start'); return; }
    if(preview)return;
    if (status === 'TESTING') return;
    setStatus('TESTING');
    setMessage('Hardness test in progress...', 'info');
    
    setTimeout(() => {
      setStatus('DONE');
      const result = 7.5;
      setHardness(result);
      completeTest('HARDNESS');
      if (result < 4.0) {
        setMessage('Warning: Tablet too soft. Risk of breakage.', 'warning');
      } else {
        setMessage(`Hardness Test: ${result} kp - PASS`, 'success');
      }
    }, 3000);
  };

  useFrame((state) => {
    if (controlledReadout?.paused) return;
    if ((status === 'TESTING' || controlledReadout?.running) && jawRef.current) {
      const t = state.clock.getElapsedTime();
      jawRef.current.position.x = -0.1 + Math.sin(t * 10) * 0.01;
    } else if (jawRef.current) {
      jawRef.current.position.x = -0.15;
    }
  });

  return (
    <group position={position}>
      {/* Chassis */}
      <RoundedBox args={[0.5, 0.25, 0.3]} radius={0.01} castShadow>
        <meshStandardMaterial color="#f1f5f9" metalness={0.1} roughness={0.2} />
      </RoundedBox>
      
      {/* Testing Zone */}
      {demo ? <DemoHardnessChamber demo={demo} /> : <group position={[0, 0.15, 0]}>
        <mesh><boxGeometry args={[0.3, 0.02, 0.15]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
        {/* Fixed Jaw */}
        <mesh position={[0.1, 0.04, 0]}><boxGeometry args={[0.02, 0.08, 0.08]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} /></mesh>
        {/* Moving Jaw */}
        <group ref={jawRef} position={[-0.1, 0.04, 0]}>
          <mesh><boxGeometry args={[0.02, 0.08, 0.08]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} /></mesh>
        </group>
        {/* Tablet Sample */}
        {(status !== 'IDLE' || controlledReadout?.running || controlledReadout?.value !== undefined) && (
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.01, 16]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        )}
      </group>}

      {/* Control Panel */}
      <group position={[0, 0, 0.151]}>
        <mesh><planeGeometry args={[0.4, 0.15]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <Text position={[0, 0.04, 0.01]} fontSize={0.015} color="#38bdf8" fontWeight="bold">{demoPanel?.title ?? 'TABLET HARDNESS'}</Text>
        <Text position={[0, -0.01, 0.01]} fontSize={0.025} color="#4ade80" fontWeight="bold">
          {demo ? demoPanel?.reading ?? tabletDemoStatus(demo) : controlledReadout ? controlledReadout.running ? 'TESTING...' : controlledReadout.value !== undefined ? `${controlledReadout.value} N (SIM)` : 'READY (SIM)' : status === 'IDLE' ? 'READY' : status === 'TESTING' ? 'TESTING...' : `${hardness} kp / PASS`}
        </Text>
      </group>

      {/* Start Button */}
      {demoPanel ? <group position={[0, -0.095, 0.155]}>
        {demoPanel.startControl(<mesh>
          <boxGeometry args={[0.15, 0.04, 0.01]} />
          <meshStandardMaterial color={startEnabled ? '#168341' : '#435c67'} />
          <Text position={[0, 0, 0.01]} fontSize={0.015} color="white" fontWeight="bold">MULAI</Text>
        </mesh>)}
      </group> : <mesh
        position={[0, -0.08, 0.155]}
        onClick={startTest}
        onPointerOver={() => document.body.style.cursor='pointer'}
        onPointerOut={() => document.body.style.cursor='default'}>
        <boxGeometry args={[0.15, 0.04, 0.01]} /><meshStandardMaterial color="#22c55e" />
        <Text position={[0, 0, 0.01]} fontSize={0.015} color="white" fontWeight="bold">START TEST</Text>
      </mesh>}

      <Text position={[0, 0.14, -0.16]} fontSize={0.015} color="#64748b" fontWeight="bold">{demoPanel ? 'PENGUJI KEKERASAN HT-01' : controlledReadout ? 'HARDNESS TESTER HT-01' : 'HARDNESS TESTER HT-20'}</Text>
      
      {/* Calibration Sticker */}
      {!demo && <mesh position={[0.2, 0.05, 0.151]} rotation={[0, 0, 0.1]}>
        <planeGeometry args={[0.06, 0.03]} /><meshStandardMaterial color="#4ade80" />
        <Text position={[0, 0, 0.001]} fontSize={0.006} color="black">{controlledReadout ? 'VALID (SIM)' : 'CALIBRATED\n2026-05-12'}</Text>
      </mesh>}
    </group>
  );
};

// --- FRIABILITY TESTER ---

export const FriabilityTester: React.FC<{ position: [number, number, number]; demo?: TabletTestDemo }> = ({ position, demo }) => {
  const preview=useEquipmentPreview();
  const { completeTest, setMessage } = useRoomEquipment(useQCStore);
  const [roomRunning, setIsRunning] = useState(false);
  const isRunning=preview?preview.running:roomRunning;
  const drumRef = useRef<THREE.Group>(null);

  const startTest = () => {
    if (demo) { demo.onCommand?.('start'); return; }
    if(preview)return;
    if (isRunning) return;
    setIsRunning(true);
    setMessage('Friability test started. Rotating at 25 RPM...', 'info');
    
    setTimeout(() => {
      setIsRunning(false);
      completeTest('FRIABILITY');
      setMessage('Friability Result: 0.42% - PASS', 'success');
    }, 5000);
  };

  useFrame((state, delta) => {
    if (isRunning && drumRef.current) {
      drumRef.current.rotation.z -= delta * 2.6; // ~25 RPM
    }
  });

  return (
    <group position={position}>
      {/* Base */}
      <RoundedBox args={[0.5, 0.25, 0.4]} radius={0.01} castShadow>
        <meshStandardMaterial color="#f1f5f9" metalness={0.1} roughness={0.2} />
      </RoundedBox>
      
      {/* Drum Assembly */}
      {demo ? <DemoFriabilityDrum demo={demo} /> : <group position={[0, 0.25, 0]}>
        {/* Support Shaft */}
        <mesh rotation={[0, 0, Math.PI/2]} position={[-0.1, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.2]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
        {/* Rotating Drum */}
        <group ref={drumRef}>
          {/* Drum Glass */}
          <mesh rotation={[0, Math.PI/2, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.1, 32, 1, true]} />
            <meshPhysicalMaterial color="white" transparent opacity={0.1} transmission={1} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, 0.05]} rotation={[0, Math.PI/2, 0]}>
            <circleGeometry args={[0.2, 32]} /><meshPhysicalMaterial color="white" transparent opacity={0.1} transmission={1} />
          </mesh>
          <mesh position={[0, 0, -0.05]} rotation={[0, -Math.PI/2, 0]}>
            <circleGeometry args={[0.2, 32]} /><meshPhysicalMaterial color="white" transparent opacity={0.1} transmission={1} />
          </mesh>
          {/* Internal Blade */}
          <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.02, 0.1, 0.08]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
          {/* Tablet Samples inside drum */}
          {[0, 1, 2, 3].map(i => (
            <mesh key={i} position={[Math.cos(i) * 0.15, Math.sin(i) * 0.15, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.005]} /><meshStandardMaterial color="#f8fafc" />
            </mesh>
          ))}
        </group>
      </group>}

      {/* Control Panel */}
      <group position={[0, 0, 0.201]}>
        <mesh><planeGeometry args={[0.4, 0.15]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <Text position={[0, 0.04, 0.01]} fontSize={0.015} color="#38bdf8" fontWeight="bold">FRIABILITY TESTER</Text>
        {demo ? <Text position={[0, -0.018, 0.01]} fontSize={0.021} color="#4ade80" fontWeight="bold">{tabletDemoStatus(demo)}</Text> : <group position={[0, -0.02, 0.01]}>
          <Text position={[-0.08, 0, 0]} fontSize={0.012} color="white">25 RPM</Text>
          <Text position={[0.08, 0, 0]} fontSize={0.012} color="white">4:00 MIN</Text>
          <Text position={[0, -0.03, 0]} fontSize={0.018} color="#4ade80" fontWeight="bold">
            {isRunning ? "RUNNING" : "READY"}
          </Text>
        </group>}
      </group>

      {/* Start Button */}
      <mesh position={[0, -0.08, 0.205]} onClick={startTest} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
        <boxGeometry args={[0.15, 0.04, 0.01]} /><meshStandardMaterial color="#22c55e" />
        <Text position={[0, 0, 0.01]} fontSize={0.015} color="white" fontWeight="bold">START TEST</Text>
      </mesh>
      
      <Text position={[0, 0.14, -0.21]} fontSize={0.015} color="#64748b" fontWeight="bold">FRIABILITY FT-100</Text>
    </group>
  );
};

// --- DISINTEGRATION TESTER ---

export const DisintegrationTester: React.FC<{ position: [number, number, number]; demo?: TabletTestDemo }> = ({ position, demo }) => {
  const preview=useEquipmentPreview();
  const { completeTest, setMessage } = useRoomEquipment(useQCStore);
  const [roomStatus, setStatus] = useState<'READY' | 'LOADING' | 'RUNNING' | 'DONE'>('READY');
  const [roomTablets, setTabletsLoaded] = useState(false);
  const status=preview?(preview.running?'RUNNING':'READY'):roomStatus;
  const tabletsLoaded=preview?preview.sample:roomTablets;
  const [timer, setTimer] = useState(0);
  const basketRef = useRef<THREE.Group>(null);
  const demoClock = useRef<TabletDemoClock>({seconds: 0, running: false});
  const disintegrationSamples = useRef<(THREE.Group | null)[]>([]);
  const innerWaterSurfaceRef = useRef<THREE.Mesh>(null);
  const outerWaterSurfaceRef = useRef<THREE.Mesh>(null);
  const [startTime, setStartTime] = useState(0);

  const startTest = () => {
    if (demo) { demo.onCommand?.('start'); return; }
    if(preview)return;
    if (status === 'RUNNING' || status === 'DONE') return;
    
    if (!tabletsLoaded) {
      setMessage('WARNING: Please load tablets from the tray into the basket tubes first.', 'warning');
      return;
    }
    
    setStatus('RUNNING');
    setStartTime(Date.now() - timer * 1000);
    setMessage('Disintegration Test started. Water bath at 37.0°C. 30 cycles/min.', 'info');
    
    setTimeout(() => {
      setStatus('DONE');
      setMessage('Test completed. Please record the result.', 'success');
    }, 15000); 
  };

  const recordResult = () => {
    if(preview)return;
    if (status !== 'DONE') {
      setMessage('WARNING: Cannot record result before disintegration test is complete.', 'error');
      return;
    }
    completeTest('DISINTEGRATION');
    setMessage('Result Recorded: Disintegration Time 06:30 - PASS', 'success');
  };

  const stopTest = () => {
    if (demo) { demo.onCommand?.('stop'); return; }
    if(preview)return;
    if (status === 'RUNNING') {
       setStatus('READY');
       setMessage('Disintegration Test Stopped.', 'warning');
    }
  };

  const resetTest = () => {
    if(preview)return;
     setStatus('READY');
     setTabletsLoaded(false);
     setTimer(0);
     if (basketRef.current) basketRef.current.position.y = 0.2; 
  };

  const loadTablets = () => {
    if (demo) { demo.onCommand?.('load'); return; }
    if(preview)return;
    if (status !== 'READY' || tabletsLoaded) return;
    setStatus('LOADING');
    setTimeout(() => {
      setTabletsLoaded(true);
      setStatus('READY');
      setMessage('6 Tablets loaded into the basket rack.', 'success');
    }, 1000);
  };

  useFrame((state, delta) => {
    if (demo) {
      if (tabletDemoPaused(demo) || !basketRef.current) return;
      const elapsed = advanceTabletDemo(demoClock.current, demo, delta);
      basketRef.current.position.y = 0.278 - (1 - Math.cos(elapsed * Math.PI)) * 0.035;
      if (innerWaterSurfaceRef.current) {
        innerWaterSurfaceRef.current.scale.setScalar(1 + Math.sin(elapsed * 4) * 0.008);
      }
      disintegrationSamples.current.forEach((sample, index) => {
        if (!sample) return;
        const breakUp = THREE.MathUtils.smoothstep(elapsed - index * 0.2, 1.3, 6.6);
        const [tablet, ...pieces] = sample.children;
        tablet.scale.setScalar(1 - breakUp * 0.88);
        tablet.visible = breakUp < 0.94;
        pieces.forEach((piece, i) => {
          piece.visible = breakUp > 0.12;
          piece.position.set(Math.cos(i * 2.1) * breakUp * 0.005, breakUp * i * 0.004, Math.sin(i * 2.1) * breakUp * 0.004);
          piece.rotation.z = breakUp * (i + 1);
        });
      });
      return;
    }
    if (status === 'RUNNING') {
      if (basketRef.current) {
        // Reciprocating motion: 30 cycles per minute (0.5 Hz). Stroke is ~55mm.
        const t = preview?state.clock.elapsedTime:(Date.now() - startTime) / 1000;
        const yOffset = Math.sin(t * Math.PI) * 0.0275; // total stroke 0.055m
        basketRef.current.position.y = 0.2 + yOffset;
        if(!preview)setTimer(t);
      }
      
      if (innerWaterSurfaceRef.current) {
        innerWaterSurfaceRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 4) * 0.005);
      }
      if (outerWaterSurfaceRef.current) {
        outerWaterSurfaceRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.002);
      }
    }
  });

  const formatTime = (seconds: number) => {
    if (status === 'DONE') return "06:30";
    if (status === 'READY' && timer === 0) return "00:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <group position={position}>
      {/* 1. MAIN BODY & CHASSIS (Premium Matte) */}
      <group position={[0, 0, 0]}>
        {/* Base Platform */}
        <RoundedBox args={[0.5, 0.08, 0.35]} position={[0, 0.04, 0]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.9} metalness={0.05} />
        </RoundedBox>
        {/* Rear Drive Housing / Pillar */}
        <RoundedBox args={[0.35, 0.45, 0.15]} position={[0, 0.305, -0.1]} radius={0.01} castShadow receiveShadow>
          <meshStandardMaterial color="#f1f5f9" roughness={0.9} metalness={0.05} />
        </RoundedBox>
        
        {/* Vertical Mechanism Guide Slot (Recessed) */}
        <group position={[0, 0.35, -0.024]}>
          <mesh><boxGeometry args={[0.04, 0.25, 0.01]} /><meshStandardMaterial color="#020617" roughness={0.8} /></mesh>
          <mesh position={[0, 0, 0.004]}><boxGeometry args={[0.03, 0.24, 0.002]} /><meshStandardMaterial color="#0f172a" roughness={0.5} /></mesh>
          <mesh position={[-0.015, 0, 0.005]}><boxGeometry args={[0.002, 0.25, 0.002]} /><meshStandardMaterial color="#334155" /></mesh>
          <mesh position={[0.015, 0, 0.005]}><boxGeometry args={[0.002, 0.25, 0.002]} /><meshStandardMaterial color="#334155" /></mesh>
        </group>
        
        {/* Aesthetic Panel Seams & Soft Blue Trim */}
        <mesh position={[0, 0.06, 0.176]}><boxGeometry args={[0.5, 0.003, 0.002]} /><meshBasicMaterial color="#3b82f6" /></mesh>
        <mesh position={[0, 0.07, 0.176]}><boxGeometry args={[0.5, 0.002, 0.002]} /><meshBasicMaterial color="#cbd5e1" /></mesh>
        
        {/* Fine Detail Screws */}
        {[-0.2, 0.2].map(x => (
          <mesh key={`screw-${x}`} position={[x, 0.04, 0.176]} rotation={[Math.PI/2, 0, 0]}>
            <cylinderGeometry args={[0.003, 0.003, 0.001, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
        ))}
        
        {/* Right Side Ventilation Grilles */}
        <group position={[0.176, 0.3, -0.1]}>
          {[0.05, 0.02, -0.01, -0.04].map(y => (
            <mesh key={`vent-${y}`} position={[0, y, 0]} rotation={[0, Math.PI/2, 0]}>
              <planeGeometry args={[0.1, 0.008]} /><meshBasicMaterial color="#64748b" />
            </mesh>
          ))}
        </group>

        {/* Rubber Feet & Contact Shadow */}
        {[-0.22, 0.22].map(x => [-0.15, 0.15].map(z => (
          <mesh key={`foot-${x}-${z}`} position={[x, -0.005, z]}><cylinderGeometry args={[0.015, 0.015, 0.01, 16]} /><meshStandardMaterial color="#0f172a" roughness={1} /></mesh>
        )))}
        <mesh position={[0, 0.001, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[0.5, 0.35]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.15} />
        </mesh>
      </group>

      {/* 2. TRANSPARENT WATER BATH SYSTEM */}
      <group position={[0, 0.08, 0.05]}>
         {/* C. Temperature Probe Sensor */}
         <group position={[0.1, 0.16, -0.1]}>
           <mesh position={[0, -0.01, 0]}><cylinderGeometry args={[0.002, 0.002, 0.04]} /><meshStandardMaterial color="#cbd5e1" roughness={0.1} /></mesh>
           <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.003, 0.003, 0.08]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} /></mesh>
           <mesh position={[0, 0.01, 0]}><boxGeometry args={[0.01, 0.01, 0.01]} /><meshStandardMaterial color="#334155" /></mesh>
         </group>

         {/* A. Rectangular Heating Water Bath (Acrylic) */}
         <group>
           {/* Glass Tank Base Lip */}
           <mesh position={[0, 0.005, 0]}><boxGeometry args={[0.26, 0.01, 0.26]} /><meshStandardMaterial color="#cbd5e1" roughness={0.2} /></mesh>
           
           {/* Hollow Glass Tank Structure (5 Panels) */}
           <group position={[0, 0.1, 0]}>
             {/* Front Wall */}
             <mesh position={[0, 0, 0.12]} castShadow={!demo} receiveShadow><boxGeometry args={[0.25, 0.2, 0.005]} /><meshStandardMaterial color="#f8fafc" transparent opacity={demo ? 0.038 : 0.1} roughness={demo ? 0.14 : 0} metalness={demo ? 0 : 0.8} depthWrite={false} side={demo ? THREE.FrontSide : THREE.DoubleSide} /></mesh>
             {/* Back Wall */}
             <mesh position={[0, 0, -0.12]} castShadow={!demo} receiveShadow><boxGeometry args={[0.25, 0.2, 0.005]} /><meshStandardMaterial color="#f8fafc" transparent opacity={demo ? 0.038 : 0.1} roughness={demo ? 0.14 : 0} metalness={demo ? 0 : 0.8} depthWrite={false} side={demo ? THREE.FrontSide : THREE.DoubleSide} /></mesh>
             {/* Left Wall */}
             <mesh position={[-0.125, 0, 0]} castShadow={!demo} receiveShadow><boxGeometry args={[0.005, 0.2, 0.235]} /><meshStandardMaterial color="#f8fafc" transparent opacity={demo ? 0.038 : 0.1} roughness={demo ? 0.14 : 0} metalness={demo ? 0 : 0.8} depthWrite={false} side={demo ? THREE.FrontSide : THREE.DoubleSide} /></mesh>
             {/* Right Wall */}
             <mesh position={[0.125, 0, 0]} castShadow={!demo} receiveShadow><boxGeometry args={[0.005, 0.2, 0.235]} /><meshStandardMaterial color="#f8fafc" transparent opacity={demo ? 0.038 : 0.1} roughness={demo ? 0.14 : 0} metalness={demo ? 0 : 0.8} depthWrite={false} side={demo ? THREE.FrontSide : THREE.DoubleSide} /></mesh>
             {/* Bottom Plate */}
             <mesh position={[0, -0.1, 0]} castShadow={!demo} receiveShadow><boxGeometry args={[0.245, 0.005, 0.235]} /><meshStandardMaterial color="#f8fafc" transparent opacity={demo ? 0.038 : 0.1} roughness={demo ? 0.14 : 0} metalness={demo ? 0 : 0.8} depthWrite={false} side={demo ? THREE.FrontSide : THREE.DoubleSide} /></mesh>
           </group>

           {/* Heating Fluid (Water at 37.0 C) */}
           <mesh position={[0, 0.08, 0]}>
             <boxGeometry args={[0.24, 0.15, 0.23]} />
             <meshStandardMaterial color="#3b82f6" transparent opacity={demo ? 0.022 : 0.04} roughness={0.1} depthWrite={false} />
           </mesh>
           {/* Fluid Surface Reflection */}
           <mesh ref={outerWaterSurfaceRef} position={[0, 0.155, 0]} rotation={[-Math.PI/2, 0, 0]}>
             <planeGeometry args={[0.24, 0.23]} />
             <meshStandardMaterial color="#ffffff" transparent opacity={demo ? 0.032 : 0.1} metalness={0.8} roughness={0.1} depthWrite={false} />
           </mesh>
         </group>

         {/* B. Cylindrical 1000mL Glass Beaker (Test Medium) */}
         {demo ? <DemoDisintegrationBeaker surfaceRef={innerWaterSurfaceRef} /> : <group position={[0, 0.015, 0]}>
           {/* Beaker Glass Wall */}
           <mesh castShadow receiveShadow position={[0, 0.08, 0]}>
             <cylinderGeometry args={[0.075, 0.075, 0.16, 32, 1, true]} />
             <meshStandardMaterial color="#ffffff" transparent opacity={0.25} roughness={0.05} metalness={0.8} depthWrite={false} side={THREE.DoubleSide} />
           </mesh>
           {/* Beaker Glass Bottom */}
           <mesh castShadow receiveShadow position={[0, 0, 0]}>
             <cylinderGeometry args={[0.075, 0.075, 0.005, 32]} />
             <meshStandardMaterial color="#ffffff" transparent opacity={0.25} roughness={0.05} metalness={0.8} depthWrite={false} />
           </mesh>
           {/* Test Medium Fluid (Slightly Greenish/Clear for HCl/Buffer) */}
           <mesh position={[0, 0.075, 0]}>
             <cylinderGeometry args={[0.073, 0.073, 0.14, 32]} />
             <meshStandardMaterial color="#6ee7b7" transparent opacity={0.08} roughness={0.1} depthWrite={false} />
           </mesh>
           {/* Test Medium Surface */}
           <mesh ref={innerWaterSurfaceRef} position={[0, 0.145, 0]} rotation={[-Math.PI/2, 0, 0]}>
             <circleGeometry args={[0.073, 32]} />
             <meshStandardMaterial color="#ffffff" transparent opacity={0.2} metalness={0.8} roughness={0.1} depthWrite={false} />
           </mesh>
           {/* Beaker Top Lip/Spout Detail */}
           <mesh position={[0, 0.16, 0]}>
             <torusGeometry args={[0.075, 0.002, 16, 32]} />
             <meshStandardMaterial color="#ffffff" transparent opacity={0.3} roughness={0.05} metalness={0.8} depthWrite={false} />
           </mesh>
         </group>}
      </group>

      {/* 3. RECIPROCATING BASKET RACK ASSEMBLY */}
      <group ref={basketRef} position={[0, demo ? 0.278 : 0.2, 0.05]} name={demo ? "QC.Demo.Disintegration.Basket" : undefined}>
        {/* Horizontal Moving Carriage (Connects rod to slot) */}
        <group position={[0, 0.15, -0.037]}>
           {/* Main block entering the slot */}
           <mesh castShadow><boxGeometry args={[0.028, 0.03, 0.074]} /><meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} /></mesh>
           {/* Detailed slider block inside slot */}
           <mesh position={[0, 0, -0.035]} castShadow><boxGeometry args={[0.036, 0.04, 0.01]} /><meshStandardMaterial color="#334155" roughness={0.5} /></mesh>
           {/* Front mounting plate for rod */}
           <mesh position={[0, 0, 0.038]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.015, 16]} /><meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} /></mesh>
        </group>
        
        {/* Main Vertical Stainless Shaft (Slim & Proportional) */}
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.003, 0.003, 0.14, 16]} />
          <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.05} />
        </mesh>
        
        {/* Small Metallic Coupling at bottom of rod */}
        <mesh position={[0, 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.006, 0.006, 0.015, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Basket Rig */}
        <group position={[0, 0, 0]}>
          {/* Central Basket Shaft extension */}
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.002, 0.002, 0.08, 8]} />
            <meshStandardMaterial color="#ffffff" metalness={1} roughness={0.05} />
          </mesh>
          
          {/* Upper Securing Plate (High-Clarity Acrylic) */}
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.005, 32]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.2} roughness={0} metalness={0.8} depthWrite={false} />
          </mesh>
          {/* Lower Securing Plate (High-Clarity Acrylic) */}
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.005, 32]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.2} roughness={0} metalness={0.8} depthWrite={false} />
          </mesh>

          {/* 3 Peripheral Stainless Steel Tie Rods */}
          {[0, 1, 2].map((i) => {
            const angle = (i / 3) * Math.PI * 2 + Math.PI / 6;
            const r = 0.042;
            return (
              <mesh key={`tie-rod-${i}`} position={[Math.cos(angle) * r, 0.02, Math.sin(angle) * r]} castShadow>
                <cylinderGeometry args={[0.0015, 0.0015, 0.085, 8]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
              </mesh>
            );
          })}

          {/* 6 Precision Glass Tubes */}
          {Array.from({ length: 6 }).map((_, i) => {
            const angle = (i / 6) * Math.PI * 2;
            const r = 0.028;
            const x = Math.cos(angle) * r;
            const z = Math.sin(angle) * r;
            return (
              <group key={`dt-tube-${i}`} position={[x, 0.02, z]}>
                {/* High-Clarity Glass Tube */}
                <mesh castShadow receiveShadow>
                  <cylinderGeometry args={[0.011, 0.011, 0.08, 16, 1, true]} />
                  <meshStandardMaterial color="#ffffff" transparent opacity={0.25} side={THREE.DoubleSide} roughness={0.05} metalness={0.8} depthWrite={false} />
                </mesh>
                
                {/* Upper Stainless Steel Retaining Clip/Ring */}
                <mesh position={[0, 0.04, 0]}>
                  <torusGeometry args={[0.0115, 0.001, 8, 16]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
                </mesh>

                {/* 10-Mesh Wire Screen at bottom */}
                <mesh position={[0, -0.04, 0]}>
                  <cylinderGeometry args={[0.011, 0.011, 0.001]} />
                  <meshStandardMaterial color="#64748b" wireframe />
                </mesh>
                
                {/* Tablet inside Tube */}
                {demo ? tabletsLoaded && (
                  <group position={[0, -0.035, 0]} ref={node => { disintegrationSamples.current[i] = node; }} name={'QC.Demo.Disintegration.Sample.' + i}>
                    <mesh name="Tablet"><cylinderGeometry args={[0.008, 0.008, 0.004, 16]} /><meshStandardMaterial color="#fff1d3" roughness={0.8} /></mesh>
                    {[0, 1, 2].map(fragment => <mesh key={fragment} visible={false}><dodecahedronGeometry args={[0.0022, 0]} /><meshStandardMaterial color="#fff1d3" roughness={0.82} /></mesh>)}
                  </group>
                ) : tabletsLoaded && status !== 'DONE' && (
                  <mesh position={[0, -0.038, 0]} rotation={[Math.random(), 0, 0]}>
                    <cylinderGeometry args={[0.008, 0.008, 0.004, 16]} />
                    <meshStandardMaterial color="#f8fafc" roughness={0.8} />
                  </mesh>
                )}
                
                {/* Disintegrating Particle Cloud (Active State) */}
                {!demo && status === 'RUNNING' && (
                  <mesh position={[0, -0.03, 0]}>
                     <sphereGeometry args={[0.009, 8, 8]} />
                     <meshStandardMaterial color="#f8fafc" transparent opacity={0.3} depthWrite={false} />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>
      </group>

      {/* 4. DARK GLASS DIGITAL CONTROL PANEL */}
      <group position={[0, 0.45, -0.024]}>
        {/* Glossy Black Panel */}
        <RoundedBox args={[0.3, 0.12, 0.01]} radius={0.005} position={[0, 0, 0]} castShadow>
          <meshStandardMaterial color="#020617" roughness={0.05} metalness={0.8} />
        </RoundedBox>
        
        {/* Crisp Digital Readouts */}
        <group position={[-0.13, 0.04, 0.006]}>
          <Text fontSize={0.008} color="#94a3b8" anchorX="left" fontWeight="bold">DISINTEGRATION TEST</Text>
          <Text position={[0, -0.02, 0]} fontSize={0.012} color={status === 'RUNNING' ? "#4ade80" : "#fbbf24"} anchorX="left" fontWeight="bold">
            {demo ? tabletDemoStatus(demo) : "STATUS: "+status}
          </Text>
          
          {!demo && <group position={[0, -0.045, 0]}>
            <Text fontSize={0.01} color="#cbd5e1" anchorX="left">TEMP: <Text color="#4ade80" fontSize={0.01}>37.0°C</Text></Text>
            <Text position={[0.08, 0, 0]} fontSize={0.008} color="#cbd5e1" anchorX="left">STROKE: <Text color="#ffffff" fontSize={0.008}>55 mm</Text></Text>
            <Text position={[0.16, 0, 0]} fontSize={0.008} color="#cbd5e1" anchorX="left">CYCLE: <Text color="#ffffff" fontSize={0.008}>30/min</Text></Text>
            <Text position={[0, -0.015, 0]} fontSize={0.008} color="#38bdf8" anchorX="left">WATER BATH: STABLE</Text>
            <Text position={[0, -0.035, 0]} fontSize={0.014} color="#ffffff" anchorX="left" fontWeight="bold">TIME: {formatTime(timer)}</Text>
          </group>}
        </group>

        {/* Tactile Control Buttons */}
        <group position={[0.1, -0.02, 0.006]}>
           {/* START */}
           <mesh position={[0, 0.04, 0]} onClick={startTest} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
             <RoundedBox args={[0.06, 0.025, 0.005]} radius={0.002}><meshStandardMaterial color={status === 'RUNNING' ? "#22c55e" : "#166534"} emissive="#22c55e" emissiveIntensity={status === 'RUNNING' ? 0.6 : 0.1} /></RoundedBox>
             <Text position={[0, 0, 0.003]} fontSize={0.007} color="white" fontWeight="bold">START</Text>
           </mesh>
           {/* STOP */}
           <mesh position={[0, 0.01, 0]} onClick={stopTest} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
             <RoundedBox args={[0.06, 0.025, 0.005]} radius={0.002}><meshStandardMaterial color="#991b1b" roughness={0.3} /></RoundedBox>
             <Text position={[0, 0, 0.003]} fontSize={0.007} color="white" fontWeight="bold">STOP</Text>
           </mesh>
           {/* RESET */}
           {!demo && <mesh position={[0, -0.02, 0]} onClick={resetTest} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
             <RoundedBox args={[0.06, 0.025, 0.005]} radius={0.002}><meshStandardMaterial color="#64748b" roughness={0.3} /></RoundedBox>
             <Text position={[0, 0, 0.003]} fontSize={0.007} color="white" fontWeight="bold">RESET</Text>
           </mesh>}
           {/* RECORD */}
           {!demo && <mesh position={[0, -0.05, 0]} onClick={recordResult} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
             <RoundedBox args={[0.06, 0.025, 0.005]} radius={0.002}><meshStandardMaterial color={status === 'DONE' ? "#3b82f6" : "#1e3a8a"} emissive="#3b82f6" emissiveIntensity={status === 'DONE' ? 0.5 : 0} /></RoundedBox>
             <Text position={[0, 0, 0.003]} fontSize={0.007} color="white" fontWeight="bold">RECORD</Text>
           </mesh>}
        </group>
      </group>

      {/* 5. BRANDING & GMP COMPLIANCE LABELS */}
      {!demo && <group position={[-0.15, 0.38, -0.024]}>
        <Text fontSize={0.01} color="#1e3a8a" fontWeight="bold" anchorX="left">DT-6 PRO</Text>
        <Text position={[0, -0.015, 0]} fontSize={0.006} color="#64748b" anchorX="left" fontWeight="bold">PHARMA QC LAB</Text>
        <Text position={[0, -0.025, 0]} fontSize={0.005} color="#94a3b8" anchorX="left">ID: DTG-QC-01</Text>
        <group position={[0.05, -0.045, 0]}>
           <mesh position={[0, 0, 0]}><planeGeometry args={[0.07, 0.02]} /><meshStandardMaterial color="#22c55e" /></mesh>
           <Text position={[0, 0, 0.001]} fontSize={0.005} color="white" fontWeight="bold" textAlign="center">CALIBRATED 2026</Text>
        </group>
      </group>}

      {/* 6. TABLET SAMPLE TRAY */}
      <group 
        position={[0.3, 0.04, 0.1]} 
        onClick={loadTablets}
        onPointerOver={() => status === 'READY' && !tabletsLoaded && (document.body.style.cursor='pointer')}
        onPointerOut={() => document.body.style.cursor='default'}
      >
        {/* Stainless Steel Tray Base */}
        <RoundedBox args={[0.16, 0.006, 0.1]} radius={0.003} castShadow receiveShadow>
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.4} />
        </RoundedBox>
        <Text position={[0, 0.004, 0.035]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.008} color="#0f172a" fontWeight="bold">TABLET SAMPLES</Text>
        
        {/* Flat White Tablets */}
        {(!tabletsLoaded || demo && demo.sampleUsed && !demo.running) && Array.from({ length: 6 }).map((_, i) => (
          <mesh key={`tray-tab-${i}`} position={[(i % 3) * 0.025 - 0.025, 0.005, Math.floor(i / 3) * 0.025 - 0.01]} rotation={demo ? [0, 0, 0] : [Math.PI/2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.008, 0.008, 0.004, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.8} />
          </mesh>
        ))}
        {/* Lab Tweezers */}
        <group position={[0.04, 0.006, 0]} rotation={[0, Math.PI/6, 0]} castShadow>
           <mesh><boxGeometry args={[0.004, 0.002, 0.05]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} /></mesh>
        </group>
      </group>

      {/* 7. EDUCATION HOTSPOT */}
      {!demo && <LabHotspot 
        position={[0, 0.6, 0]} 
        title="Disintegration Test (USP <701>)" 
        description="Disintegration test measures the time required for tablets to break down into particles under specified conditions."
        sop="Stroke: 55mm. Rate: 30 cycles/min. Standard IR tablet limit: < 15 minutes."
      />}
    </group>
  );
};

// --- PHYSICAL TESTING AREA ---

export const PhysicalTestingArea: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  return (
    <group position={position}>
      <HardnessTester position={[-0.6, 0, 0]} />
      <FriabilityTester position={[0, 0, 0]} />
      <DisintegrationTester position={[0.6, 0, 0]} />
      
      {/* SOP Card on Bench */}
      <group position={[0, -0.12, 0.2]}>
        <mesh rotation={[-Math.PI/2, 0, 0]}><planeGeometry args={[0.15, 0.1]} /><meshStandardMaterial color="white" /></mesh>
        <Text position={[0, -0.119, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.01} color="#1e3a8a" fontWeight="bold">SOP: PHYSICAL TEST</Text>
      </group>

      {/* Tablet Tray */}
      <group position={[-0.9, -0.12, 0.1]}>
        <mesh rotation={[-Math.PI/2, 0, 0]}><planeGeometry args={[0.2, 0.15]} /><meshStandardMaterial color="#3b82f6" /></mesh>
        <Text position={[0, -0.119, 0.06]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.01} color="white">SAMPLE TRAY</Text>
        {[[-0.05, -0.02], [0, -0.02], [0.05, -0.02]].map((p, i) => (
          <mesh key={i} position={[p[0], -0.11, p[1]]}>
            <cylinderGeometry args={[0.015, 0.015, 0.01]} /><meshStandardMaterial color="white" />
          </mesh>
        ))}
      </group>

      <LabHotspot 
        position={[0, 0.6, 0]} 
        title="Tablet Physical Quality" 
        description="Hardness, friability, and disintegration evaluate mechanical strength and breakdown behavior."
        sop="Test 10 tablets for hardness. USP limit for friability is typically < 1.0%. Disintegration should be < 15 mins for IR tablets."
      />
    </group>
  );
};
