import React, { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useQCStore } from '../../stores/useQCStore';
import { LabHotspot } from './QCLabRoom';

// --- UPGRADED PH METER ---
const PHMeterUpgrade: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const [status, setStatus] = useState<'IDLE' | 'CALIBRATING' | 'READING' | 'DONE'>('IDLE');
  const [ph, setPh] = useState(7.00);
  const probeRef = useRef<THREE.Group>(null);
  const { setMessage, completeTest } = useQCStore();

  useFrame((state, delta) => {
    if (probeRef.current) {
      const targetY = (status === 'READING' || status === 'CALIBRATING') ? -0.12 : 0;
      probeRef.current.position.y += (targetY - probeRef.current.position.y) * delta * 4;
    }
  });

  const handleRead = () => {
    if (status !== 'IDLE') return;
    setStatus('READING');
    setMessage('pH Probe lowering... measuring sample.', 'info');
    setTimeout(() => {
      setStatus('DONE');
      setPh(6.82);
      completeTest('PH_TEST');
      setMessage('Sample pH: 6.82. Result recorded.', 'success');
    }, 4000);
  };

  const handleCal = () => {
    setStatus('CALIBRATING');
    setMessage('Calibrating pH meter with Buffer 7.00...', 'info');
    setTimeout(() => {
      setStatus('IDLE');
      setPh(7.00);
      setMessage('pH Meter Calibrated successfully.', 'success');
    }, 3000);
  };

  return (
    <group position={position}>
      {/* Base Unit */}
      <RoundedBox args={[0.3, 0.12, 0.25]} radius={0.01} castShadow>
        <meshStandardMaterial color="#f8fafc" />
      </RoundedBox>
      
      {/* Display */}
      <group position={[0, 0.08, 0.05]} rotation={[-0.4, 0, 0]}>
        <mesh><planeGeometry args={[0.22, 0.1]} /><meshStandardMaterial color="#0f172a" /></mesh>
        <Text position={[0, 0.02, 0.01]} fontSize={0.01} color="#94a3b8">
          {status === 'CALIBRATING' ? 'CALIBRATING...' : 'READY'}
        </Text>
        <Text position={[0, -0.01, 0.01]} fontSize={0.03} color="#38bdf8" fontWeight="bold">
          {status === 'READING' ? '--.-' : ph.toFixed(2)}
        </Text>
        {status === 'CALIBRATING' && (
          <Text position={[0, -0.04, 0.01]} fontSize={0.008} color="#facc15">pH 7.00 calibration</Text>
        )}
      </group>

      {/* Buttons */}
      <group position={[0, 0.01, 0.15]}>
        <mesh position={[-0.06, 0, 0]} onClick={handleCal} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
          <boxGeometry args={[0.08, 0.03, 0.01]} /><meshStandardMaterial color="#1e3a8a" />
          <Text position={[0, 0, 0.01]} fontSize={0.012} color="white">CAL</Text>
        </mesh>
        <mesh position={[0.06, 0, 0]} onClick={handleRead} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
          <boxGeometry args={[0.08, 0.03, 0.01]} /><meshStandardMaterial color="#22c55e" />
          <Text position={[0, 0, 0.01]} fontSize={0.012} color="white">READ</Text>
        </mesh>
      </group>

      {/* Probe Arm & Electrode */}
      <group position={[0.15, 0.05, -0.1]}>
        <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.02, 0.25, 0.02]} /><meshStandardMaterial color="#64748b" /></mesh>
        <group ref={probeRef}>
          <mesh position={[0.05, 0.2, 0]} rotation={[0, 0, -Math.PI/2]}><cylinderGeometry args={[0.01, 0.01, 0.1]} /><meshStandardMaterial color="#94a3b8" /></mesh>
          <mesh position={[0.1, 0.1, 0]}><cylinderGeometry args={[0.008, 0.008, 0.2]} /><meshStandardMaterial color="#1e293b" /></mesh>
          {/* Electrode Tip */}
          <mesh position={[0.1, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 0.04]} /><meshStandardMaterial color="#7dd3fc" transparent opacity={0.6} /></mesh>
        </group>
      </group>

      {/* Sample Beaker */}
      <group position={[0.25, 0.01, -0.1]}>
        <mesh>
          <cylinderGeometry args={[0.045, 0.045, 0.12, 32, 1, true]} />
          <meshStandardMaterial color="white" transparent opacity={0.15} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.08]} />
          <meshStandardMaterial color="#e0f2fe" transparent opacity={0.3} />
        </mesh>
      </group>
    </group>
  );
};

// --- UPGRADED UV-VIS ---
const UVSpectrometerUpgrade: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasCuvette, setHasCuvette] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'READING' | 'DONE'>('IDLE');
  const { setMessage, completeTest } = useQCStore();

  const handleMeasure = () => {
    if (!hasCuvette) {
      setMessage('Please insert cuvette first.', 'warning');
      return;
    }
    setStatus('READING');
    setMessage('UV-Vis scanning sample at 243 nm...', 'info');
    setTimeout(() => {
      setStatus('DONE');
      completeTest('UVVIS');
      setMessage('Absorbance: 0.735 at 243 nm - PASS', 'success');
    }, 4000);
  };

  const toggleCuvette = () => {
    if (status === 'READING') return;
    if (!isOpen) {
      setIsOpen(true);
    } else {
      setHasCuvette(!hasCuvette);
      setIsOpen(false);
    }
  };

  return (
    <group position={position}>
      <RoundedBox args={[0.6, 0.3, 0.45]} radius={0.02} castShadow>
        <meshStandardMaterial color="#f1f5f9" />
      </RoundedBox>
      <mesh position={[0, 0.02, 0.226]}><planeGeometry args={[0.55, 0.02]} /><meshBasicMaterial color="#3b82f6" /></mesh>
      
      {/* Interactive Lid & Slot */}
      <group position={[-0.15, 0.15, 0.05]}>
        <mesh onClick={toggleCuvette} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
          <boxGeometry args={[0.15, 0.02, 0.15]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
        <Text position={[0, 0.03, 0]} fontSize={0.015} color="#1e3a8a">SAMPLE SLOT</Text>
        {hasCuvette && (
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.03, 0.1, 0.03]} />
            <meshStandardMaterial color="#bae6fd" transparent opacity={0.4} />
          </mesh>
        )}
      </group>

      {/* Control Display */}
      <group position={[0.15, 0.1, 0.227]} rotation={[-0.4, 0, 0]}>
        <mesh onClick={handleMeasure} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
          <planeGeometry args={[0.25, 0.15]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <Text position={[0, 0.04, 0.01]} fontSize={0.01} color="#38bdf8">UV-VIS SPECTRA</Text>
        <group position={[0, -0.01, 0.01]}>
          <Text position={[0, 0.02, 0]} fontSize={0.015} color="white">
            {status === 'READING' ? 'SCANNING...' : `Abs: ${status === 'DONE' ? '0.735' : '0.000'}`}
          </Text>
          <Text position={[0, -0.02, 0]} fontSize={0.012} color="#94a3b8">
            Wavelength: 243 nm
          </Text>
        </group>
        <Text position={[0, -0.05, 0.01]} fontSize={0.008} color="#22c55e">CLICK TO START</Text>
      </group>

      <Text position={[0, 0.17, -0.1]} fontSize={0.02} color="#64748b" fontWeight="bold">UV-VIS SPECTROPHOTOMETER</Text>
    </group>
  );
};

export const WetChemistryBench: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  return (
    <group position={position}>
      {/* 1. BENCH & SINK */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[4.5, 0.05, 0.8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.1} />
      </mesh>
      
      {/* Sink Area */}
      <group position={[-1.6, 0.01, 0]}>
        <mesh position={[0, -0.15, 0]}>
          <boxGeometry args={[0.7, 0.3, 0.5]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.5} />
        </mesh>
        {/* Faucet */}
        <group position={[0, 0.1, -0.15]}>
          <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.015, 0.015, 0.2]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} /></mesh>
          <mesh position={[0, 0.2, 0.05]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 0.1]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} /></mesh>
        </group>
      </group>

      {/* 2. pH METER STATION */}
      <PHMeterUpgrade position={[-0.8, 0.03, 0]} />

      {/* 3. UV-VIS STATION */}
      <UVSpectrometerUpgrade position={[0.5, 0.15, 0]} />

      {/* 4. GLASSWARE & REAGENTS */}
      <group position={[1.4, 0.03, -0.1]}>
        <Text position={[0, 0.35, -0.1]} fontSize={0.02} color="#334155" fontWeight="bold">WET CHEMISTRY UNIT</Text>
        
        {/* Buffer Bottles */}
        {[
          { color: "#ef4444", label: "pH 4.00", x: -0.2 },
          { color: "#4ade80", label: "pH 7.00", x: 0 },
          { color: "#3b82f6", label: "pH 10.00", x: 0.2 }
        ].map((b, i) => (
          <group key={i} position={[b.x, 0.08, 0]}>
            <mesh><cylinderGeometry args={[0.04, 0.04, 0.15]} /><meshStandardMaterial color="#1e293b" metalness={0.3} /></mesh>
            <mesh position={[0, 0, 0.041]}><planeGeometry args={[0.06, 0.08]} /><meshStandardMaterial color="white" /></mesh>
            <Text position={[0, 0, 0.042]} fontSize={0.01} color={b.color} fontWeight="bold">{b.label}</Text>
          </group>
        ))}

        {/* Volumetric Flasks & Pipettes */}
        <group position={[0, 0, 0.2]}>
          {[0.4, 0.5, 0.6].map((x, i) => (
            <mesh key={i} position={[x, 0.1, 0]}>
              <cylinderGeometry args={[0.005, 0.005, 0.4]} />
              <meshStandardMaterial color="white" transparent opacity={0.2} />
            </mesh>
          ))}
          {/* Beakers */}
          {[-0.5, -0.4].map((x, i) => (
            <mesh key={i} position={[x, 0.05, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.1, 16, 1, true]} />
              <meshStandardMaterial color="white" transparent opacity={0.15} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      </group>

      {/* 5. CHEMICAL WASTE & SAFETY */}
      <group position={[2.0, 0.03, 0.1]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.3]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <Text position={[0, 0.32, 0]} fontSize={0.015} color="#ef4444" fontWeight="bold">CHEMICAL WASTE</Text>
        
        {/* Eyewash Sign */}
        <Billboard position={[0, 0.6, -0.2]}>
          <mesh><planeGeometry args={[0.2, 0.2]} /><meshStandardMaterial color="#166534" /></mesh>
          <Text position={[0, 0.05, 0.01]} fontSize={0.02} color="white" fontWeight="bold">EYEWASH</Text>
          <Text position={[0, -0.05, 0.01]} fontSize={0.015} color="white">STATION</Text>
        </Billboard>
      </group>

      <LabHotspot 
        position={[0, 1.2, 0]} 
        title="Wet Chemistry & UV-Vis" 
        description="Supports identity, purity, concentration, and solution testing in QC laboratory."
      />
    </group>
  );
};

