import {useRoomEquipment,useEquipmentPreview} from '../production-kit/roomEquipmentPreview';
import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text, Line, Box, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useQCStore } from '../../stores/useQCStore';
import { LabHotspot } from './QCLabRoom';
import { DissolutionControls, DissolutionVessels, DissolutionWaterBath, dissolutionStations, type DissolutionDemo } from './DissolutionDemo';

// --- SHARED PROPS & UTILITIES ---

export const LabProp: React.FC<{ type: 'GLOVES' | 'TISSUE' | 'TIPS' | 'FOLDER' | 'VIALS' | 'BRUSH' | 'FORCEPS' | 'WEIGHTS', position: [number, number, number], rotation?: [number, number, number] }> = ({ type, position, rotation = [0, 0, 0] }) => {
  const configs = {
    GLOVES: { color: "#3b82f6", label: "NITRILE GLOVES", size: [0.15, 0.08, 0.1] },
    TISSUE: { color: "#f8fafc", label: "KIMWIPES", size: [0.12, 0.1, 0.12] },
    TIPS: { color: "#facc15", label: "PIPETTE TIPS", size: [0.1, 0.06, 0.1] },
    FOLDER: { color: "#1e3a8a", label: "SOP BINDER", size: [0.22, 0.04, 0.3] },
    VIALS: { color: "#cbd5e1", label: "SAMPLE VIALS", size: [0.12, 0.05, 0.12] },
    BRUSH: { color: "#94a3b8", label: "CLEANING BRUSH", size: [0.01, 0.1, 0.01] },
    FORCEPS: { color: "#cbd5e1", label: "FORCEPS", size: [0.005, 0.12, 0.02] },
    WEIGHTS: { color: "#1e3a8a", label: "CALIB. WEIGHTS", size: [0.12, 0.04, 0.08] }
  };
  const config = configs[type] || configs.FOLDER;
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow><boxGeometry args={config.size as any} /><meshStandardMaterial color={config.color} metalness={0.5} roughness={0.2} /></mesh>
      <Text position={[0, (config.size[1]/2) + 0.001, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.015} color="white">{config.label}</Text>
    </group>
  );
};

// --- HPLC SYSTEM (PROFESSIONAL GRADE) ---

export const HPLCModule: React.FC<{ 
  position: [number, number, number], 
  label: string, 
  color?: string,
  hasDisplay?: boolean,
  statusColor?: string,
  galleryStatus?: string
}> = ({ position, label, color = "#f8fafc", hasDisplay = true, statusColor = "#22c55e", galleryStatus }) => (
  <group position={position}>
    <RoundedBox args={[0.5, 0.18, 0.5]} radius={galleryStatus === undefined ? 0.01 : 0.014} smoothness={galleryStatus === undefined ? undefined : 3} castShadow>
      <meshStandardMaterial color={color} metalness={0.2} roughness={galleryStatus === undefined ? 0.1 : 0.41} />
    </RoundedBox>
    {galleryStatus !== undefined ? <>
      <RoundedBox args={[0.456, 0.112, 0.02]} position={[0, 0, 0.25]} radius={0.009} smoothness={2}>
        <meshStandardMaterial color="#2b434e" roughness={0.54} />
      </RoundedBox>
      <Text position={[-0.195, 0.020, 0.263]} fontSize={0.025} color="#e3f1f4" fontWeight="bold" anchorX="left">{label}</Text>
      <Text position={[-0.195, -0.024, 0.263]} fontSize={0.015} color="#b0d1dc" anchorX="left">{galleryStatus}</Text>
      <mesh position={[0.176, 0.021, 0.264]}><circleGeometry args={[0.011, 14]} /><meshBasicMaterial color={statusColor} /></mesh>
    </> : <>
    {/* Blue Accent Line */}
    <mesh position={[0, 0, 0.251]}><planeGeometry args={[0.5, 0.02]} /><meshBasicMaterial color="#3b82f6" /></mesh>
    {/* Panel Detail */}
    <mesh position={[0, -0.02, 0.252]}>
      <planeGeometry args={[0.4, 0.1]} />
      <meshStandardMaterial color="#e2e8f0" />
    </mesh>
    <Text position={[-0.1, -0.02, 0.253]} fontSize={0.015} color="#475569" fontWeight="bold" anchorX="left">{label}</Text>
    {/* LED Indicator */}
    <mesh position={[-0.16, 0.04, 0.253]}><circleGeometry args={[0.008]} /><meshBasicMaterial color={statusColor} /></mesh>
    {/* Small LCD Display */}
    {hasDisplay && (
      <group position={[0.1, 0.03, 0.253]}>
        <mesh><planeGeometry args={[0.12, 0.05]} /><meshBasicMaterial color="#0f172a" /></mesh>
        <Text position={[0, 0, 0.001]} fontSize={0.008} color="#4ade80" fontWeight="bold">READY</Text>
      </group>
    )}
    {/* Calibration Sticker */}
    <mesh position={[0.2, -0.06, 0.253]} rotation={[0, 0, 0.05]}>
      <planeGeometry args={[0.05, 0.025]} /><meshStandardMaterial color="#4ade80" />
      <Text position={[0, 0, 0.001]} fontSize={0.005} color="black">CALIBRATED</Text>
    </mesh>
    </>}
  </group>
);

export const HPLCSystem: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const preview=useEquipmentPreview();
  const { completeTest, setMessage } = useRoomEquipment(useQCStore);
  const [roomStatus, setStatus] = useState<'IDLE' | 'VIAL_PICKED' | 'VIAL_LOADED' | 'RUNNING' | 'DONE'>('IDLE');
  const status=preview?(preview.running?'RUNNING':preview.sample?'VIAL_LOADED':'IDLE'):roomStatus;
  const [progress, setProgress] = useState(0);
  const trayRef = useRef<THREE.Group>(null);
  const needleRef = useRef<THREE.Mesh>(null);

  const pickVial = () => {
    if(preview)return;
    if (status === 'IDLE') {
      setStatus('VIAL_PICKED');
      setMessage('Sample vial picked. Insert it into the autosampler tray.', 'info');
    }
  };

  const loadVial = () => {
    if(preview)return;
    if (status === 'VIAL_PICKED') {
      setStatus('VIAL_LOADED');
      setMessage('Vial loaded into position 01. Ready for analysis.', 'success');
    }
  };

  const startAnalysis = () => {
    if(preview)return;
    if (status !== 'VIAL_LOADED') {
      setMessage('Please load sample vial first.', 'warning');
      return;
    }
    setStatus('RUNNING');
    setProgress(0);
    setMessage('HPLC Analysis started. Solvent pumping at 1.0 mL/min...', 'info');
    
    setTimeout(() => {
      setStatus('DONE');
      completeTest('HPLC');
      setMessage('HPLC Assay Result: 99.2% / PASS', 'success');
    }, 12000);
  };

  useFrame((state, delta) => {
    if (status === 'RUNNING') {
      if(!preview)setProgress(prev => Math.min(prev + delta * 0.08, 1));
      if (trayRef.current) trayRef.current.rotation.y += delta * 1.5;
      if (needleRef.current) {
        const t = state.clock.elapsedTime * 4;
        needleRef.current.position.y = 0.08 + Math.sin(t) * 0.04;
      }
    }
  });

  const chartPoints = useMemo(() => {
    const points = [];
    for (let i = 0; i < 100; i++) {
      const x = (i / 100) * 0.5 - 0.25;
      let y = 0.02;
      // Realistic peaks
      if (i > 25 && i < 35) y += Math.exp(-Math.pow(i - 30, 2) / 6) * 0.15;
      if (i > 55 && i < 75) y += Math.exp(-Math.pow(i - 65, 2) / 12) * 0.28;
      points.push(new THREE.Vector3(x, y - 0.08, 0.01));
    }
    return points;
  }, []);

  return (
    <group position={position}>
      {/* 1. MODULAR HPLC STACK */}
      <group position={[0, 0, 0]}>
        <HPLCModule position={[0, 0.1, 0]} label="G1322A DEGAS" statusColor={status === 'RUNNING' ? "#22c55e" : "#f59e0b"} />
        <HPLCModule position={[0, 0.3, 0]} label="G1311A PUMP" statusColor={status === 'RUNNING' ? "#22c55e" : "#f59e0b"} />
        
        {/* Autosampler Module */}
        <group position={[0, 0.5, 0]}>
          <RoundedBox args={[0.5, 0.18, 0.5]} radius={0.01} castShadow>
            <meshStandardMaterial color="#f8fafc" />
          </RoundedBox>
          <mesh position={[0, 0, 0.251]}><planeGeometry args={[0.5, 0.02]} /><meshBasicMaterial color="#3b82f6" /></mesh>
          <Text position={[-0.15, -0.02, 0.253]} fontSize={0.015} color="#475569" fontWeight="bold">G1329A AUTO</Text>
          
          {/* Internal Tray Animation Area */}
          <group position={[0, -0.05, 0.05]} onClick={loadVial}>
            <group ref={trayRef}>
              <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.15, 0.15, 0.02]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
              {[0, 1, 2, 3, 4, 5].map(j => (
                <mesh key={j} position={[Math.cos(j)*0.1, 0.03, Math.sin(j)*0.1]}>
                  <cylinderGeometry args={[0.01, 0.01, 0.04]} />
                  <meshStandardMaterial color="#3b82f6" transparent opacity={0.8} />
                </mesh>
              ))}
              {/* Loaded Vial */}
              {(status === 'VIAL_LOADED' || status === 'RUNNING' || status === 'DONE') && (
                <mesh position={[0.1, 0.03, 0]}>
                  <cylinderGeometry args={[0.01, 0.01, 0.04]} />
                  <meshStandardMaterial color="#f59e0b" />
                </mesh>
              )}
            </group>
            <mesh ref={needleRef} position={[0, 0.12, 0.1]}>
              <cylinderGeometry args={[0.002, 0.002, 0.12]} />
              <meshStandardMaterial color="#94a3b8" metalness={1} />
            </mesh>
          </group>
        </group>

        <HPLCModule position={[0, 0.7, 0]} label="G1316A OVEN" />
        <HPLCModule position={[0, 0.9, 0]} label="G1315B DAD" />

        {/* 2. SOLVENT TRAY & BOTTLES */}
        <group position={[0, 1.05, 0]}>
          <mesh><boxGeometry args={[0.55, 0.05, 0.55]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} /></mesh>
          {[
            { pos: [-0.12, -0.12], label: "MP-A", color: "#3b82f6" },
            { pos: [0.12, -0.12], label: "MP-B", color: "#22c55e" },
            { pos: [-0.12, 0.12], label: "MeOH", color: "#f59e0b" },
            { pos: [0.12, 0.12], label: "H2O", color: "#0ea5e9" }
          ].map((b, i) => (
            <group key={i} position={[b.pos[0], 0.15, b.pos[1]]}>
              <mesh>
                <cylinderGeometry args={[0.07, 0.07, 0.25, 16]} />
                <meshStandardMaterial color="white" transparent opacity={0.1} metalness={0.2} roughness={0.1} />
              </mesh>
              {/* Liquid inside */}
              <mesh position={[0, -0.05, 0]}>
                <cylinderGeometry args={[0.065, 0.065, 0.15]} />
                <meshStandardMaterial color={b.color} transparent opacity={0.2} />
              </mesh>
              <Text position={[0, 0.15, 0]} fontSize={0.012} color="#1e3a8a" fontWeight="bold">{b.label}</Text>
              {/* Tubing from caps */}
              <Line points={[new THREE.Vector3(0, 0.12, 0), new THREE.Vector3(0, 0.25, 0), new THREE.Vector3(-0.25, 0.25, -0.15)]} color="#94a3b8" lineWidth={0.5} opacity={0.5} transparent />
            </group>
          ))}
        </group>

        {/* 3. WASTE BOTTLE */}
        <group position={[-0.5, -0.05, 0.3]}>
          <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.1, 0.1, 0.3]} /><meshStandardMaterial color="#334155" transparent opacity={0.5} /></mesh>
          <Text position={[0, 0.35, 0]} fontSize={0.015} color="#ef4444" fontWeight="bold">WASTE</Text>
          {/* Tubing to stack */}
          <Line points={[new THREE.Vector3(0, 0.3, 0), new THREE.Vector3(0.5, 0.9, -0.2)]} color="#64748b" lineWidth={1} />
        </group>
      </group>

      {/* 4. WORKSTATION (PC CONTROL) */}
      <group position={[1.0, -0.01, 0]}>
        {/* Desktop Surface */}
        <mesh position={[0, 0.89, 0]} receiveShadow><boxGeometry args={[1.2, 0.04, 0.7]} /><meshStandardMaterial color="#1e293b" /></mesh>
        
        {/* Monitor */}
        <group position={[0, 1.15, -0.1]} rotation={[0, -0.1, 0]}>
          <mesh><boxGeometry args={[0.65, 0.42, 0.03]} /><meshStandardMaterial color="#0f172a" /></mesh>
          <group position={[0, 0, 0.02]}>
            <mesh><planeGeometry args={[0.62, 0.39]} /><meshStandardMaterial color="#1e3a8a" /></mesh>
            <Text position={[0, 0.16, 0]} fontSize={0.02} color="#ffffff" fontWeight="bold">HPLC CONTROL STATION</Text>
            
            {/* Chromatogram Area */}
            <group position={[0, -0.02, 0]}>
              <mesh><planeGeometry args={[0.55, 0.25]} /><meshStandardMaterial color="#020617" /></mesh>
              <Line points={chartPoints.slice(0, Math.max(2, Math.floor(progress * chartPoints.length) + 1))} color="#4ade80" lineWidth={2} />
              
              {status === 'DONE' && (
                <group position={[0, 0, 0.01]}>
                  <Text position={[0.15, 0.08, 0]} fontSize={0.015} color="white" anchorX="left">Assay: 99.2%</Text>
                  <Text position={[0.15, 0.05, 0]} fontSize={0.01} color="#cbd5e1" anchorX="left">Spec: 95.0% - 105.0%</Text>
                  <Text position={[0.15, 0.01, 0]} fontSize={0.015} color="#4ade80" fontWeight="bold" anchorX="left">STATUS: PASS</Text>
                </group>
              )}
            </group>

            {/* Start Button on Screen */}
            <mesh position={[0, -0.16, 0.01]} onClick={startAnalysis} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
              <planeGeometry args={[0.2, 0.05]} />
              <meshStandardMaterial color={status === 'VIAL_LOADED' ? "#22c55e" : "#475569"} />
              <Text position={[0, 0, 0.001]} fontSize={0.015} color="white" fontWeight="bold">START ANALYSIS</Text>
            </mesh>
          </group>
        </group>

        {/* Keyboard and Mouse */}
        <group position={[0, 0.92, 0.2]}>
          <mesh><boxGeometry args={[0.4, 0.01, 0.15]} /><meshStandardMaterial color="#475569" /></mesh>
          <mesh position={[0.3, 0, 0]}><boxGeometry args={[0.06, 0.02, 0.1]} /><meshStandardMaterial color="#475569" /></mesh>
        </group>

        {/* Small Printer & Result Sheet */}
        <group position={[0.45, 0.9, -0.2]}>
          <mesh position={[0, 0.05, 0]}><boxGeometry args={[0.25, 0.12, 0.3]} /><meshStandardMaterial color="#f1f5f9" /></mesh>
          <mesh position={[0, 0.1, 0.12]} rotation={[-0.5, 0, 0]}>
            <planeGeometry args={[0.18, 0.25]} />
            <meshStandardMaterial color="white" />
            <Text position={[0, 0, 0.001]} fontSize={0.01} color="black" maxWidth={0.16}>
              LIMS REPORT{"\n"}BATCH: T-2026{"\n"}HPLC ASSAY{"\n"}-------------{"\n"}RESULT: 99.2%{"\n"}STATUS: PASS
            </Text>
          </mesh>
        </group>
      </group>

      {/* 5. SAMPLE VIAL TRAY (For Interaction) */}
      <group position={[-0.5, 0.89, 0]} onClick={pickVial}>
        <mesh receiveShadow><boxGeometry args={[0.3, 0.02, 0.3]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
        <Text position={[0, 0.02, 0.12]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.015} color="#475569" fontWeight="bold">SAMPLE VIALS</Text>
        {!['VIAL_LOADED', 'RUNNING', 'DONE'].includes(status) && (
          <mesh position={[0, 0.03, 0]} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
            <cylinderGeometry args={[0.01, 0.01, 0.04]} />
            <meshStandardMaterial color="#f59e0b" />
          </mesh>
        )}
      </group>

      {/* Identity Label */}
      <Text position={[0, 1.4, -0.2]} fontSize={0.03} color="#1e3a8a" fontWeight="bold">HPLC SYSTEM SERIES 1260</Text>
      
      <LabHotspot 
        position={[0, 1.6, 0]} 
        title="HPLC ASSAY ANALYSIS" 
        description="Used to quantify active pharmaceutical ingredient content and verify compliance with finished product specification."
        sop="Check mobile phase levels. Purge system. Inject samples. Review peaks and integration results in LIMS."
      />
    </group>
  );
};

// --- DISSOLUTION TESTER (USP APPARATUS 2 / PADDLE TYPE) ---
export const DissolutionTester: React.FC<{ position: [number, number, number]; demo?: DissolutionDemo }> = ({ position, demo }) => {
  const preview=useEquipmentPreview();
  const { completeTest, setMessage } = useRoomEquipment(useQCStore);
  const [roomStatus, setStatus] = useState<'IDLE' | 'RUNNING' | 'DONE'>('IDLE');
  const [time, setTime] = useState(30 * 60);
  const [roomTablet, setTabletInserted] = useState(false);
  const status=preview?(preview.running?'RUNNING':'IDLE'):roomStatus;
  const tabletInserted=preview?preview.sample:roomTablet;
  const [showTooltip, setShowTooltip] = useState(false);
  const paddleGroupRef = useRef<THREE.Group>(null);
  const waterSurfaceRef = useRef<THREE.Mesh>(null);
  const vesselLiquidGroupRef = useRef<THREE.Group>(null);

  const startTest = () => {
    if(preview)return;
    if (status === 'RUNNING') return;
    
    // Auto-insert tablets if the user presses START directly (prevents silent animation failure)
    if (!tabletInserted) {
      setTabletInserted(true);
    }
    
    setStatus('RUNNING');
    setMessage('Dissolution Test started. Water bath at 37.0°C. Speed: 50 RPM.', 'success');
    
    setTimeout(() => {
      setStatus('DONE');
      completeTest('DISSOLUTION');
      setMessage('Dissolution Test Complete: Result 85% - PASS', 'success');
    }, 15000);
  };

  const stopTest = () => {
    if(preview)return;
    if (status === 'RUNNING') {
      setStatus('IDLE');
      setMessage('Dissolution test halted.', 'info');
    }
  };

  const insertTablets = () => {
    if(preview)return;
    if (status === 'IDLE' && !tabletInserted) {
      setTabletInserted(true);
      setMessage('Tablets inserted. Vessel lids secured. Ready to start.', 'success');
    } else {
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 4000);
    }
  };

  useFrame((state, delta) => {
    if (demo) return;
    if (status === 'RUNNING') {
      if (paddleGroupRef.current) {
        paddleGroupRef.current.children.forEach(child => {
          child.rotation.y += delta * 5.23; 
        });
      }
      if (waterSurfaceRef.current) {
        waterSurfaceRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.005);
      }
      if (vesselLiquidGroupRef.current) {
        vesselLiquidGroupRef.current.children.forEach((liquidGroup: any) => {
          if (liquidGroup.children[2]) { 
             liquidGroup.children[2].rotation.z = Math.sin(state.clock.elapsedTime * 3) * 0.02;
          }
        });
      }
      setTime(prev => Math.max(0, prev - delta * 120));
    }
  });

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <group position={position}>
      {/* 1. INDUSTRIAL INSTRUMENT BASE */}
      <group position={[0, 0.08, 0]}>
        <RoundedBox args={[1.1, 0.16, 0.45]} radius={demo ? 0.021 : 0.015} castShadow receiveShadow>
          <meshStandardMaterial color={demo ? "#bdcdd3" : "#e2e8f0"} roughness={demo ? 0.39 : 0.3} metalness={demo ? 0.27 : 0.1} />
        </RoundedBox>
        {/* Soft Blue Trim Accent */}
        <mesh position={[0, -0.06, 0.226]}><planeGeometry args={[1.08, 0.015]} /><meshBasicMaterial color="#3b82f6" transparent opacity={0.6} /></mesh>
        
        {/* Industrial Details: Panel Seams */}
        <mesh position={[0, 0, 0.226]}><boxGeometry args={[1.1, 0.002, 0.002]} /><meshBasicMaterial color="#94a3b8" /></mesh>
        <mesh position={[0.3, 0, 0.226]} rotation={[0, 0, Math.PI/2]}><boxGeometry args={[0.16, 0.002, 0.002]} /><meshBasicMaterial color="#94a3b8" /></mesh>
        
        {/* Ventilation Grilles (Left & Right) */}
        {[-0.53, 0.53].map(x => (
          <group key={`vent-${x}`} position={[x, 0, 0]}>
            {[0.04, 0.02, 0, -0.02, -0.04].map(y => (
              <mesh key={y} position={[0, y, 0]} rotation={[0, Math.PI/2, 0]}>
                <planeGeometry args={[0.2, 0.005]} /><meshBasicMaterial color="#64748b" />
              </mesh>
            ))}
          </group>
        ))}

        {/* Rubber Feet */}
        {[-0.5, 0.5].map(x => [-0.18, 0.18].map(z => (
          <mesh key={`${x}-${z}`} position={[x, -0.085, z]}><cylinderGeometry args={[0.022, 0.022, 0.01, 16]} /><meshStandardMaterial color="#0f172a" roughness={1} /></mesh>
        )))}
        
        {/* Rear Power Cable Entry */}
        <mesh position={[0, -0.04, -0.226]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.01, 0.01, 0.02, 16]} /><meshStandardMaterial color="#1e293b" /></mesh>

        {/* 2. TRANSPARENT WATER BATH ASSEMBLY */}
        {demo ? <DissolutionWaterBath /> : <group position={[0, 0.2, 0]}>
          {/* True Hollow Glass Tank Structure (5 Panels) */}
          <group>
            {/* Front Glass Wall */}
            <mesh position={[0, 0, 0.17]} castShadow receiveShadow>
              <boxGeometry args={[1.0, 0.28, 0.01]} />
              <meshStandardMaterial color="#f8fafc" transparent opacity={0.15} roughness={0} metalness={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            {/* Back Glass Wall */}
            <mesh position={[0, 0, -0.17]} castShadow receiveShadow>
              <boxGeometry args={[1.0, 0.28, 0.01]} />
              <meshStandardMaterial color="#f8fafc" transparent opacity={0.15} roughness={0} metalness={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            {/* Left Glass Wall */}
            <mesh position={[-0.495, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.01, 0.28, 0.33]} />
              <meshStandardMaterial color="#f8fafc" transparent opacity={0.15} roughness={0} metalness={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            {/* Right Glass Wall */}
            <mesh position={[0.495, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.01, 0.28, 0.33]} />
              <meshStandardMaterial color="#f8fafc" transparent opacity={0.15} roughness={0} metalness={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            {/* Bottom Glass Plate */}
            <mesh position={[0, -0.135, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.98, 0.01, 0.33]} />
              <meshStandardMaterial color="#f8fafc" transparent opacity={0.15} roughness={0} metalness={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
          {/* Top Lip/Border (Hollow Frame to prevent blocking view) */}
          <group position={[0, 0.14, 0]}>
            <mesh position={[0, 0, 0.171]}><boxGeometry args={[1.02, 0.008, 0.008]} /><meshStandardMaterial color="#cbd5e1" roughness={0.1} /></mesh>
            <mesh position={[0, 0, -0.171]}><boxGeometry args={[1.02, 0.008, 0.008]} /><meshStandardMaterial color="#cbd5e1" roughness={0.1} /></mesh>
            <mesh position={[-0.506, 0, 0]}><boxGeometry args={[0.008, 0.008, 0.334]} /><meshStandardMaterial color="#cbd5e1" roughness={0.1} /></mesh>
            <mesh position={[0.506, 0, 0]}><boxGeometry args={[0.008, 0.008, 0.334]} /><meshStandardMaterial color="#cbd5e1" roughness={0.1} /></mesh>
          </group>
          {/* Tank Liquid (Water) - Ultra Clear */}
          <mesh position={[0, -0.01, 0]}>
            <boxGeometry args={[0.98, 0.26, 0.33]} />
            <meshStandardMaterial 
              color="#3b82f6" 
              transparent 
              opacity={0.05} 
              roughness={0.1} 
              depthWrite={false}
            />
          </mesh>
          {/* Liquid Surface Reflection */}
          <mesh ref={waterSurfaceRef} position={[0, 0.12, 0]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[0.98, 0.33]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.1} metalness={0.8} roughness={0.1} depthWrite={false} />
          </mesh>
        </group>}
      </group>

      {/* 3. PRECISION GLASS VESSELS (6 Units in a Row) */}
      {demo ? <DissolutionVessels demo={demo} paddles={paddleGroupRef} /> : <group position={[0, 0.26, 0]} onClick={insertTablets} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
        <group ref={vesselLiquidGroupRef}>
          {[-0.4, -0.24, -0.08, 0.08, 0.24, 0.4].map((x, i) => (
            <group key={`vessel-${i}`} position={[x, 0, 0]}>
              {/* Internal Shadow for depth */}
              <mesh position={[0, -0.13, 0]} rotation={[-Math.PI/2, 0, 0]}><circleGeometry args={[0.076, 32]} /><meshBasicMaterial color="#000000" transparent opacity={0.05} /></mesh>
              
              {/* Professional Glass Vessel - High Clarity */}
              <group>
                <mesh castShadow receiveShadow>
                  <cylinderGeometry args={[0.075, 0.075, 0.25, 32, 1, true]} />
                  <meshStandardMaterial 
                    color="#ffffff" 
                    transparent 
                    opacity={0.25} 
                    side={THREE.DoubleSide} 
                    roughness={0.05} 
                    metalness={0.8}
                    depthWrite={false}
                  />
                </mesh>
                {/* Hemispherical Rounded Bottom */}
                <mesh position={[0, -0.125, 0]}>
                  <sphereGeometry args={[0.075, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
                  <meshStandardMaterial 
                    color="#ffffff" 
                    transparent 
                    opacity={0.25} 
                    roughness={0.05} 
                    metalness={0.8}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                  />
                </mesh>
              </group>

              {/* Internal Medium (HCl 0.1N Simulation) */}
              <mesh position={[0, -0.02, 0]}>
                <cylinderGeometry args={[0.072, 0.072, 0.2]} />
                <meshStandardMaterial color="#6ee7b7" transparent opacity={0.15} roughness={0.1} depthWrite={false} />
              </mesh>
              
              {/* Sharp Liquid Surface Highlight */}
              <mesh position={[0, 0.08, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <circleGeometry args={[0.072, 32]} />
                <meshStandardMaterial color="#ffffff" transparent opacity={0.3} metalness={0.8} roughness={0.1} depthWrite={false} />
              </mesh>

              {/* Tablet Samples */}
              {tabletInserted && status === 'IDLE' && (
                <mesh position={[0, -0.1, 0]}>
                  <cylinderGeometry args={[0.01, 0.01, 0.005, 16]} /><meshStandardMaterial color="#fef9c3" emissive="#facc15" emissiveIntensity={0.8} />
                </mesh>
              )}

              {/* High-Performance Minimalist Lid (Smoke-Grey Transparent) */}
              <group position={[0, 0.125, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.08, 0.08, 0.004, 32]} />
                  <meshStandardMaterial color="#0f172a" transparent opacity={0.6} roughness={0.1} />
                </mesh>
                {/* Sampling Port Assembly */}
                <mesh position={[0.04, 0.002, 0]}>
                  <cylinderGeometry args={[0.006, 0.006, 0.01]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.9} />
                </mesh>
              </group>
            </group>
          ))}
        </group>
      </group>}

      {/* 4. MOTORIZED DRIVE HEAD ASSEMBLY */}
      {demo && [-0.465, 0.465].map(x => (
        <group key={x}>
          <RoundedBox args={[0.062, 0.386, 0.074]} radius={0.009} smoothness={2} position={[x, 0.357, -0.111]}>
            <meshStandardMaterial color="#4f6874" metalness={0.37} roughness={0.39} />
          </RoundedBox>
          <mesh position={[x, 0.389, -0.072]}>
            <boxGeometry args={[0.021, 0.29, 0.003]} />
            <meshStandardMaterial color="#acbcc4" metalness={0.58} roughness={0.29} />
          </mesh>
        </group>
      ))}
      <group position={[0, 0.58, 0]}>
        {/* Ultra-Sleek Matte Chassis */}
        <RoundedBox args={[1.05, 0.065, 0.3]} radius={demo ? 0.017 : 0.01} castShadow>
          <meshStandardMaterial color={demo ? "#8ea6b3" : "#ffffff"} roughness={demo ? 0.37 : 0.9} metalness={demo ? 0.28 : 0.05} />
        </RoundedBox>
        
        {/* Raised Upper Mechanical Panel */}
        <mesh position={[0, 0.033, 0]} castShadow>
          <boxGeometry args={[0.98, 0.005, 0.22]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.8} />
        </mesh>
        
        {/* Professional Details: Panel Seams & Blue Trim */}
        <mesh position={[0, -0.025, 0.151]}><boxGeometry args={[1.05, 0.003, 0.002]} /><meshBasicMaterial color="#3b82f6" /></mesh>
        <mesh position={[0, 0.01, 0.151]}><boxGeometry args={[1.05, 0.002, 0.002]} /><meshBasicMaterial color="#cbd5e1" /></mesh>
        
        {/* 6 Serialized Mounting Points & Stainless Top Caps */}
        {dissolutionStations.map((x, i) => (
          <group key={`h-mount-${i}`} position={[x, 0, 0]}>
            {demo && <Text position={[0, 0.005, 0.153]} fontSize={0.016} color="#223c4b" fontWeight="bold">{'0' + (i + 1)}</Text>}
            {/* Top Stainless Screw Cap (Larger & More Detailed) */}
            <mesh position={[0, 0.038, 0]}>
              <cylinderGeometry args={[0.02, 0.022, 0.01, 24]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
            </mesh>
            {/* Inner Recess */}
            <mesh position={[0, 0.043, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.002, 16]} />
              <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.3} />
            </mesh>
            {/* Micro-Screw Detail */}
            <mesh position={[0, 0.044, 0]} rotation={[0, Math.PI/3, 0]}>
              <boxGeometry args={[0.01, 0.001, 0.002]} />
              <meshStandardMaterial color="#cbd5e1" metalness={1} roughness={0.1} />
            </mesh>
            {/* Lower Mounting Flange */}
            <mesh position={[0, -0.035, 0]}>
              <cylinderGeometry args={[0.012, 0.015, 0.005, 16]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
            </mesh>
          </group>
        ))}

        {/* Dynamic Ventilation Slits (Right Side Only) */}
        <group position={[0.526, 0, 0]}>
          {[0.02, 0.005, -0.01, -0.025].map(y => (
            <mesh key={y} position={[0, y, 0]} rotation={[0, Math.PI/2, 0]}>
              <planeGeometry args={[0.16, 0.005]} /><meshBasicMaterial color="#334155" />
            </mesh>
          ))}
        </group>

        {/* Soft Contact Shadow Below Drive Head */}
        <mesh position={[0, -0.033, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[1.05, 0.32]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.08} />
        </mesh>
        
        <group ref={paddleGroupRef}>
          {dissolutionStations.map((x, i) => (
            <group key={`shaft-${i}`} name={`PaddleRotor_0${i + 1}`} position={[x, demo ? -0.2 : -0.22, 0]}>
              {/* Ultra-Sleek Stainless Shaft - Polished */}
              <mesh castShadow>
                <cylinderGeometry args={[demo ? 0.005 : 0.003, demo ? 0.005 : 0.003, 0.32, 16]} />
                <meshStandardMaterial 
                  color={demo ? "#bdcbd1" : "#ffffff"}
                  metalness={demo ? 0.52 : 1}
                  roughness={demo ? 0.27 : 0.05} 
                />
              </mesh>
              {/* Precision Upper Drive Coupling */}
              <group position={[0, 0.16, 0]}>
                <mesh><cylinderGeometry args={[0.007, 0.009, 0.025, 16]} /><meshStandardMaterial color="#94a3b8" metalness={1} roughness={0.1} /></mesh>
                <mesh position={[0, 0.012, 0]}><cylinderGeometry args={[0.01, 0.01, 0.004, 6]} /><meshStandardMaterial color="#64748b" metalness={1} roughness={0.1} /></mesh>
              </group>
              {/* USP 2 Spatula Paddle Blade (Polished Stainless) */}
              <group position={[0, -0.155, 0]}>
                {demo ? <RoundedBox args={[0.078, 0.021, 0.005]} radius={0.0024} smoothness={2}>
                  <meshStandardMaterial color="#aabec8" metalness={0.56} roughness={0.28} />
                </RoundedBox> : <>
                  {/* Ultra-Flat Horizontal Blade Body */}
                  <mesh castShadow>
                    <boxGeometry args={[0.074, 0.008, 0.0015]} />
                    <meshStandardMaterial color="#f8fafc" metalness={1} roughness={0.05} />
                  </mesh>
                  {/* Tapered/Stepped Top Blade Detail */}
                  <mesh position={[0, 0.005, 0]}>
                  <boxGeometry args={[0.05, 0.002, 0.001]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={1} roughness={0.05} />
                </mesh>
                </>}
                {/* Refined Central Hub */}
                <mesh><cylinderGeometry args={[0.004, 0.005, 0.015, 16]} /><meshStandardMaterial color="#cbd5e1" metalness={1} roughness={0.1} /></mesh>
                {/* Lower Hub Nut Detail */}
                <mesh position={[0, -0.005, 0]}><sphereGeometry args={[0.003, 8, 8]} /><meshStandardMaterial color="#94a3b8" metalness={1} roughness={0.1} /></mesh>
              </group>
            </group>
          ))}
        </group>
      </group>

      {demo ? <>
        <DissolutionControls demo={demo} />
        <Text position={[-0.51, 0.1, 0.227]} fontSize={0.024} anchorX="left" color="#294653" fontWeight="bold">UJI DISOLUSI</Text>
        <Text position={[-0.51, 0.068, 0.227]} fontSize={0.014} anchorX="left" color="#425d6a">METODE DAYUNG</Text>
      </> : <>
      {/* 5. PROFESSIONAL DIGITAL CONTROL INTERFACE */}
      <group position={[0.25, 0.12, 0.226]} rotation={[-0.05, 0, 0]}>
        {/* Main Panel Chassis (Dark Glass) */}
        <RoundedBox args={[0.48, 0.15, 0.02]} radius={0.005} castShadow>
          <meshPhysicalMaterial 
            color="#020617" 
            roughness={0.05} 
            metalness={0.8} 
            clearcoat={1}
            emissive="#1e3a8a"
            emissiveIntensity={0.1} 
          />
        </RoundedBox>
        
        {/* Digital Display Area (Internal Glow) */}
        <mesh position={[-0.08, 0, 0.011]}>
          <planeGeometry args={[0.28, 0.12]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        
        {/* Neat Digital Readouts */}
        <group position={[-0.2, 0.04, 0.012]}>
           {status !== 'DONE' ? (
             <group>
               <Text fontSize={0.009} color="#94a3b8" anchorX="left" fontWeight="bold">DISSOLUTION STATUS</Text>
               <Text position={[0, -0.025, 0]} fontSize={0.016} color={status === 'RUNNING' ? "#4ade80" : "#fbbf24"} anchorX="left" fontWeight="bold">
                 {status}
               </Text>
               <group position={[0, -0.065, 0]}>
                  <Text fontSize={0.011} color="#cbd5e1" anchorX="left">TEMP: <Text color="#4ade80" fontSize={0.011}>37.0°C</Text></Text>
                  <Text position={[0.1, 0, 0]} fontSize={0.011} color="#cbd5e1" anchorX="left">RPM: <Text color="#ffffff" fontSize={0.011}>{status === 'RUNNING' ? 50 : 0}</Text></Text>
                  <Text position={[0, -0.022, 0]} fontSize={0.014} color="#ffffff" anchorX="left" fontWeight="bold">TIME: {formatTime(time)}</Text>
               </group>
             </group>
           ) : (
             <group position={[0, -0.02, 0]}>
               <Text fontSize={0.014} color="#4ade80" anchorX="left" fontWeight="bold">DISSOLUTION RESULT</Text>
               <Text position={[0, -0.03, 0]} fontSize={0.012} color="white" anchorX="left">85% in 30 min</Text>
               <Text position={[0, -0.06, 0]} fontSize={0.016} color="#4ade80" anchorX="left" fontWeight="bold">STATUS: PASS</Text>
             </group>
           )}
        </group>

        {/* Industrial Tactile Buttons */}
        <group position={[0.13, 0, 0.015]}>
          {/* START Button */}
          <mesh position={[0, 0.04, 0]} onClick={startTest} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
            <RoundedBox args={[0.1, 0.032, 0.015]} radius={0.003}>
              <meshStandardMaterial 
                color={status === 'RUNNING' ? "#22c55e" : "#166534"} 
                emissive="#22c55e" 
                emissiveIntensity={status === 'RUNNING' ? 0.6 : 0.1} 
              />
            </RoundedBox>
            <Text position={[0, 0, 0.009]} fontSize={0.009} color="white" fontWeight="bold">START</Text>
          </mesh>

          {/* STOP Button */}
          <mesh position={[0, 0, 0]} onClick={stopTest} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
            <RoundedBox args={[0.1, 0.032, 0.015]} radius={0.003}>
              <meshStandardMaterial color="#991b1b" roughness={0.3} />
            </RoundedBox>
            <Text position={[0, 0, 0.009]} fontSize={0.009} color="white" fontWeight="bold">STOP</Text>
          </mesh>

          {/* CALIBRATE/RESULT Button */}
          <mesh 
            position={[0, -0.04, 0]} 
            onClick={() => {
              if (status === 'DONE') {
                setMessage('Dissolution test completed and recorded.', 'success');
              } else {
                setMessage('Test not completed.', 'warning');
              }
            }}
            onPointerOver={() => document.body.style.cursor='pointer'} 
            onPointerOut={() => document.body.style.cursor='default'}
          >
            <RoundedBox args={[0.1, 0.032, 0.015]} radius={0.003}>
              <meshStandardMaterial color={status === 'DONE' ? "#22c55e" : "#64748b"} roughness={0.3} />
            </RoundedBox>
            <Text position={[0, 0, 0.009]} fontSize={0.007} color="white" fontWeight="bold">{status === 'DONE' ? "RESULT" : "CALIBRATE"}</Text>
          </mesh>
        </group>
        
        {/* Control Panel Label */}
        <Text position={[0, -0.085, 0]} fontSize={0.008} color="#94a3b8" fontWeight="bold">CONTROL SYSTEM v4.2</Text>
      </group>

      {/* 6. BRANDING & COMPLIANCE LABELS */}
      <group position={[-0.32, 0.08, 0.227]}>
        <Text fontSize={0.014} color="#1e3a8a" fontWeight="bold" anchorX="left">DISSOLUTION TESTER</Text>
        <Text position={[0, -0.018, 0]} fontSize={0.008} color="#64748b" anchorX="left" fontWeight="bold">USP APPARATUS 2 • PADDLE METHOD</Text>
        <Text position={[0, -0.032, 0]} fontSize={0.006} color="#94a3b8" anchorX="left">SN: QC-DT6-2024-X102</Text>
        <group position={[0, -0.055, 0]}>
           <mesh position={[0.045, 0, 0]}><planeGeometry args={[0.1, 0.03]} /><meshStandardMaterial color="#22c55e" /></mesh>
           <Text position={[0.045, 0, 0.001]} fontSize={0.006} color="white" fontWeight="bold" textAlign="center">GMP CALIBRATED{"\n"}DUE: OCT 2026</Text>
        </group>
      </group>

      {/* Detail Components */}
      <group position={[0.48, 0.08, 0]}>
         {/* Small side vents */}
         {[0.04, 0, -0.04].map(z => <mesh key={z} position={[0.021, 0, z]} rotation={[0, Math.PI/2, 0]}><planeGeometry args={[0.12, 0.01]} /><meshBasicMaterial color="#cbd5e1" /></mesh>)}
      </group>

      {/* Tooltip & Interaction */}
      {showTooltip && (
        <Billboard position={[0, 0.8, 0]}>
          <RoundedBox args={[0.7, 0.15, 0.01]} radius={0.01}>
            <meshStandardMaterial color="#0f172a" transparent opacity={0.9} />
          </RoundedBox>
          <Text position={[0, 0, 0.01]} fontSize={0.02} color="white" textAlign="center" maxWidth={0.6}>
            USP Apparatus 2: Tablets are placed in medium, stirred by rotating paddles to evaluate drug release.
          </Text>
        </Billboard>
      )}

      <LabHotspot position={[0, 0.95, 0]} title="DISSOLUTION TEST (USP 2)" description="Measures drug release rate. Essential for verifying therapeutic efficacy and batch-to-batch consistency." sop="Temp: 37.0°C. Speed: 50 RPM. Medium: 900mL HCl 0.1N." />
      </>}
    </group>
  );
};

// --- UV-VIS SPECTROPHOTOMETER ---
export const UVSpectrometer: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const preview=useEquipmentPreview();
  const [roomStatus, setStatus] = useState<'IDLE' | 'MEASURING' | 'DONE'>('IDLE');
  const [abs, setAbs] = useState(0);
  const { setMessage } = useRoomEquipment(useQCStore);

  const status=preview?(preview.running?'MEASURING':'IDLE'):roomStatus;
  const startMeasure = () => {
    if(preview)return;
    if (status === 'MEASURING') return;
    setStatus('MEASURING');
    setMessage('UV-Vis Measurement in progress... Reading at 242nm', 'info');
    setTimeout(() => {
      setStatus('DONE');
      setAbs(0.452);
      setMessage('UV-Vis Absorbance: 0.452. Value within specification.', 'success');
    }, 3000);
  };

  return (
    <group position={position}>
      <RoundedBox args={[0.5, 0.25, 0.4]} radius={0.02} castShadow>
        <meshStandardMaterial color="#f8fafc" />
      </RoundedBox>
      <group position={[0.15, 0.05, 0.201]} rotation={[-Math.PI/12, 0, 0]}>
        <mesh onClick={startMeasure} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
          <planeGeometry args={[0.18, 0.12]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <Text position={[0, 0.01, 0.01]} fontSize={0.015} color="#ffffff">
          {status === 'IDLE' ? "READY" : status === 'MEASURING' ? "---" : `Abs: ${abs.toFixed(3)}`}
        </Text>
      </group>
      <Text position={[0, 0.16, 0]} fontSize={0.018} color="#64748b" fontWeight="bold">UV-VIS SPECTROPHOTOMETER</Text>
      <LabHotspot position={[0, 0.4, 0]} title="UV-Vis Analysis" description="Used for drug identification and concentration determination via absorbance." />
    </group>
  );
};

// --- PH METER ---
export const PHMeter: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const [ph, setPh] = useState(7.00);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const { setMessage } = useRoomEquipment(useQCStore);

  const measurePH = () => {
    if (isMeasuring) return;
    setIsMeasuring(true);
    setMessage('Measuring sample pH...', 'info');
    setTimeout(() => {
      setIsMeasuring(false);
      setPh(6.85);
      setMessage('pH Measurement: 6.85. Within limit (6.5 - 7.5).', 'success');
    }, 2000);
  };

  return (
    <group position={position}>
      <RoundedBox args={[0.3, 0.1, 0.25]} radius={0.02} castShadow>
        <meshStandardMaterial color="#f8fafc" />
      </RoundedBox>
      <group position={[0, 0.08, 0.05]} rotation={[-0.4, 0, 0]}>
        <mesh onClick={measurePH} onPointerOver={() => document.body.style.cursor='pointer'} onPointerOut={() => document.body.style.cursor='default'}>
          <planeGeometry args={[0.2, 0.1]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <Text position={[0, 0, 0.01]} fontSize={0.03} color="#ffffff">
          {isMeasuring ? "--.-" : ph.toFixed(2)}
        </Text>
      </group>
      <Text position={[0, 0.14, 0]} fontSize={0.018} color="#64748b" fontWeight="bold">pH METER M32</Text>
      <LabProp type="TISSUE" position={[-0.3, 0, 0]} />
      <LabHotspot position={[0, 0.3, 0]} title="pH Measurement" description="Ensures the chemical stability and biological compatibility of pharmaceutical formulations." />
    </group>
  );
};
