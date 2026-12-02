import React, { useRef } from 'react';
import { Text, Float } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTablettingStore } from '../../../stores/useTablettingStore';
import { InteractiveObject } from '../../common/interaction/InteractiveObject';

const COLORS = {
  panel: '#0f172a',
  header: '#38bdf8',
  text: '#f1f5f9',
  button: '#0ea5e9',
  success: '#22c55e',
  error: '#ef4444',
  glass: '#bae6fd'
};

// --- Reusable Component: Luxury Glass UI Panel ---
const LuxuryPanel: React.FC<{ width: number; height: number; title: string; children: React.ReactNode }> = ({ width, height, title, children }) => (
  <group>
    {/* Dark Glass Base */}
    <mesh>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial color={COLORS.panel} transparent opacity={0.85} roughness={0.1} />
    </mesh>
    {/* Glowing Border */}
    <mesh position={[0, 0, -0.01]}>
      <planeGeometry args={[width + 0.05, height + 0.05]} />
      <meshStandardMaterial color={COLORS.header} transparent opacity={0.3} emissive={COLORS.header} emissiveIntensity={0.8} />
    </mesh>
    {/* Header Section Restored */}
    <group position={[0, height / 2 - 0.12, 0.01]}>
      <Text position={[0, 0, 0]} fontSize={0.07} color={COLORS.header} fontWeight="bold">{title.toUpperCase()}</Text>
      <mesh position={[0, -0.08, 0]}><planeGeometry args={[width * 0.9, 0.005]} /><meshBasicMaterial color={COLORS.header} /></mesh>
    </group>
    <group position={[0, -0.05, 0.01]}>{children}</group>
  </group>
);

export const ViraTutorTabletting: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { message } = useTablettingStore();
  const orbitRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (orbitRef.current) orbitRef.current.rotation.y += 0.01;
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Holographic Projection Base */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, 0.35, 32]} />
        <meshBasicMaterial color={COLORS.header} transparent opacity={0.5} />
      </mesh>
      
      {/* Animated VIRA Core */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <group position={[0, 1.6, 0]}>
          <mesh>
            <sphereGeometry args={[0.18, 32, 32]} />
            <meshStandardMaterial color={COLORS.header} emissive={COLORS.header} emissiveIntensity={3} transparent opacity={0.6} />
          </mesh>
          <group ref={orbitRef}>
            {[0, Math.PI * 0.66, Math.PI * 1.33].map((angle, i) => (
              <mesh key={i} position={[Math.cos(angle) * 0.3, 0, Math.sin(angle) * 0.3]}>
                <boxGeometry args={[0.04, 0.04, 0.04]} />
                <meshStandardMaterial color={COLORS.header} emissive={COLORS.header} emissiveIntensity={2} />
              </mesh>
            ))}
          </group>
        </group>
      </Float>

      {/* Message Panel */}
      <group position={[0, 2.3, 0]}>
        <LuxuryPanel width={2.0} height={0.5} title="PharmVR Assistant">
           <Text position={[0, 0, 0]} fontSize={0.05} color="white" maxWidth={1.8} textAlign="center">{message}</Text>
        </LuxuryPanel>
      </group>
    </group>
  );
};

export const TablettingObjectivePanel: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const { step, score } = useTablettingStore();
  return (
    <group position={position}>
      <LuxuryPanel width={2.4} height={0.7} title="Training Objective">
        <Text position={[0, 0.05, 0]} fontSize={0.06} color="white" fontWeight="bold">Current Phase: {step.toUpperCase()}</Text>
        <group position={[0, -0.15, 0]}>
           <Text position={[-0.8, 0, 0]} fontSize={0.04} color="#94a3b8" anchorX="left">Compliance Score:</Text>
           <Text position={[0.8, 0, 0]} fontSize={0.06} color={COLORS.success} fontWeight="bold" anchorX="right">{score}</Text>
        </group>
      </LuxuryPanel>
    </group>
  );
};

export const IPCStation: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { performIPC, step, ipcData } = useTablettingStore();
  return (
    <group position={position} rotation={rotation}>
      {/* Compact IPC bench */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.78, 0.78]} />
        <meshStandardMaterial color="#d5dce5" metalness={0.12} roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.83, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.95, 0.82]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </mesh>
      {[[-0.82, -0.24], [0.82, -0.24], [-0.82, 0.24], [0.82, 0.24]].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.18, z]}>
          <cylinderGeometry args={[0.025, 0.025, 0.36, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.36} />
        </mesh>
      ))}
      <group position={[-0.64, 1.23, 0.41]}>
        <mesh>
          <boxGeometry args={[0.58, 0.18, 0.018]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.52} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.078, 0.014]}>
          <boxGeometry args={[0.5, 0.012, 0.008]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.36} metalness={0.22} />
        </mesh>
        <Text position={[0, 0.038, 0.012]} fontSize={0.023} color="#0f172a" fontWeight="bold">
          IPC CHECKPOINT
        </Text>
        <Text position={[0, -0.038, 0.012]} fontSize={0.015} color="#475569">
          Weight | Hardness | Thickness
        </Text>
      </group>
      
      {/* Hardness tester */}
      <group position={[-0.58, 0.98, 0.08]}>
        <mesh castShadow>
          <boxGeometry args={[0.38, 0.28, 0.34]} />
          <meshStandardMaterial color="#b9c4d0" metalness={0.18} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.16, -0.02]}>
          <boxGeometry args={[0.3, 0.05, 0.2]} />
          <meshStandardMaterial color="#dbe2ea" metalness={0.14} roughness={0.44} />
        </mesh>
        <mesh position={[0, 0.02, 0.18]}>
          <planeGeometry args={[0.28, 0.13]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        <Text position={[0, 0.02, 0.19]} fontSize={0.028} color={COLORS.header}>
          {step === 'ipc_check' ? `${ipcData.hardness} kP` : '0.0 kP'}
        </Text>
        <mesh position={[0, -0.18, 0.03]}>
          <boxGeometry args={[0.25, 0.05, 0.12]} />
          <meshStandardMaterial color="#64748b" roughness={0.5} />
        </mesh>
        <mesh position={[-0.08, -0.1, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.045, 14]} />
          <meshStandardMaterial color="#475569" roughness={0.42} metalness={0.28} />
        </mesh>
        <mesh position={[0.08, -0.1, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.045, 14]} />
          <meshStandardMaterial color="#475569" roughness={0.42} metalness={0.28} />
        </mesh>
        <InteractiveObject onSelect={performIPC} enabled={step === 'compression'}>
          <mesh position={[0, -0.22, 0.2]}>
            <boxGeometry args={[0.25, 0.075, 0.018]} />
            <meshBasicMaterial color={COLORS.button} />
            <Text position={[0, 0, 0.012]} fontSize={0.026} color="white" fontWeight="bold">TEST</Text>
          </mesh>
        </InteractiveObject>
        <Text position={[0, 0.23, 0.17]} fontSize={0.018} color="#1e293b" fontWeight="bold">HARDNESS</Text>
      </group>

      {/* Digital scale */}
      <group position={[0.05, 0.96, 0.1]}>
        <mesh position={[0, -0.04, 0]} castShadow>
          <boxGeometry args={[0.38, 0.1, 0.34]} />
          <meshStandardMaterial color="#dbe2ea" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.018, 32]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.25} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.052, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.008, 32]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.18} roughness={0.36} />
        </mesh>
        <mesh position={[0, -0.03, 0.18]}>
          <planeGeometry args={[0.24, 0.08]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        <Text position={[0, -0.03, 0.19]} fontSize={0.022} color="#4ade80">
          {step === 'ipc_check' ? `${ipcData.actualWeight.toFixed(1)} mg` : '0.0 mg'}
        </Text>
        <Text position={[0, 0.18, 0.16]} fontSize={0.018} color="#1e293b" fontWeight="bold">WEIGHT</Text>
      </group>

      {/* Thickness gauge / caliper */}
      <group position={[0.58, 0.98, 0.1]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.38, 0.05, 0.08]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.22} roughness={0.4} />
        </mesh>
        <mesh position={[-0.16, 0.06, 0]}>
          <boxGeometry args={[0.035, 0.16, 0.06]} />
          <meshStandardMaterial color="#64748b" roughness={0.45} />
        </mesh>
        <mesh position={[0.16, 0.04, 0]}>
          <boxGeometry args={[0.035, 0.12, 0.06]} />
          <meshStandardMaterial color="#64748b" roughness={0.45} />
        </mesh>
        <mesh position={[0.22, 0.06, 0.005]}>
          <boxGeometry args={[0.05, 0.16, 0.018]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.42} metalness={0.18} />
        </mesh>
        <Text position={[0, 0.16, 0.06]} fontSize={0.018} color="#1e293b" fontWeight="bold">THICKNESS</Text>
        <Text position={[0, -0.11, 0.05]} fontSize={0.024} color="#475569">
          {step === 'ipc_check' ? `${ipcData.thickness} mm` : '0.0 mm'}
        </Text>
      </group>

      {/* Friability tester cue */}
      <group position={[-0.1, 0.9, -0.24]}>
        <mesh>
          <boxGeometry args={[0.38, 0.12, 0.28]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.5} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.105, 0.105, 0.075, 32]} />
          <meshStandardMaterial color="#dbeafe" roughness={0.35} metalness={0.12} transparent opacity={0.82} />
        </mesh>
        <mesh position={[0, 0.11, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.07, 0.006, 8, 32]} />
          <meshStandardMaterial color="#60a5fa" roughness={0.3} metalness={0.24} />
        </mesh>
        <Text position={[0, 0.2, 0.1]} fontSize={0.016} color="#1e293b" fontWeight="bold">FRIAB</Text>
      </group>

      {/* Sample tablet tray */}
      <group position={[0.55, 0.88, -0.24]}>
        <mesh>
          <boxGeometry args={[0.5, 0.035, 0.24]} />
          <meshStandardMaterial color="#ffffff" roughness={0.7} />
        </mesh>
        {[-0.18, -0.06, 0.06, 0.18].map((x, i) => (
          <mesh key={i} position={[x, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.012, 18]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.62} />
          </mesh>
        ))}
        <Text position={[0, 0.12, 0.13]} fontSize={0.017} color="#475569">VISUAL</Text>
      </group>

      {/* BMR clipboard, pen, and sample containers */}
      <group position={[-0.74, 0.9, -0.24]} rotation={[0, 0, -0.08]}>
        <mesh>
          <boxGeometry args={[0.36, 0.018, 0.46]} />
          <meshStandardMaterial color="#ffffff" roughness={0.74} />
        </mesh>
        {[-0.12, -0.06, 0, 0.06].map((z) => (
          <mesh key={z} position={[0, 0.023, z - 0.04]}>
            <boxGeometry args={[0.25, 0.006, 0.006]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0.2]}>
          <boxGeometry args={[0.22, 0.018, 0.04]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.42} metalness={0.18} />
        </mesh>
        <Text position={[0, 0.035, 0.02]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.024} color="#334155" maxWidth={0.28} textAlign="center">
          BMR TAB-001
        </Text>
      </group>
      <mesh position={[-0.36, 0.92, -0.28]} rotation={[0, 0, 0.9]}>
        <cylinderGeometry args={[0.01, 0.01, 0.32, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>
      {[
        { x: 0.68, z: 0.18, color: COLORS.success, label: 'A' },
        { x: 0.81, z: 0.18, color: COLORS.error, label: 'R' },
      ].map((cup) => (
        <group key={cup.label} position={[cup.x, 0.93, cup.z]}>
          <mesh>
            <cylinderGeometry args={[0.042, 0.034, 0.07, 18]} />
            <meshStandardMaterial color={cup.color} roughness={0.52} metalness={0.12} />
          </mesh>
          <Text position={[0, 0.052, 0]} fontSize={0.018} color="#ffffff" fontWeight="bold">
            {cup.label}
          </Text>
        </group>
      ))}

      {/* IPC Result Panel */}
      {step === 'ipc_check' && (
        <group position={[0, 1.62, 0.05]}>
          <LuxuryPanel width={1.25} height={0.72} title="IPC Summary">
            <Text position={[0, 0.12, 0]} fontSize={0.034} color="white">Weight: {ipcData.actualWeight.toFixed(1)} mg</Text>
            <Text position={[0, 0.04, 0]} fontSize={0.034} color="white">Hardness: {ipcData.hardness} kP</Text>
            <Text position={[0, -0.04, 0]} fontSize={0.034} color="white">Thickness: {ipcData.thickness} mm</Text>
            <Text position={[0, -0.13, 0]} fontSize={0.038} color={ipcData.defects.length > 0 ? COLORS.error : COLORS.success} fontWeight="bold">
              RESULT: {ipcData.defects.length > 0 ? 'REJECTED' : 'ACCEPTED'}
            </Text>
          </LuxuryPanel>
        </group>
      )}
    </group>
  );
};

export const TablettingEducationalPanels: React.FC = () => (
  <group position={[5.95, 2.0, 0]} rotation={[0, -Math.PI / 2, 0]}>
    <LuxuryPanel width={3.5} height={2.2} title="Process Criticality">
      <group position={[-0.8, 0.3, 0]}>
        <Text position={[0, 0.2, 0]} fontSize={0.05} color={COLORS.header} fontWeight="bold" anchorX="left">CPP (Critical Process Parameters)</Text>
        <Text position={[0, 0.05, 0]} fontSize={0.035} color="white" anchorX="left">• Compression Force (kN)</Text>
        <Text position={[0, -0.05, 0]} fontSize={0.035} color="white" anchorX="left">• Turret Rotation Speed (RPM)</Text>
        <Text position={[0, -0.15, 0]} fontSize={0.035} color="white" anchorX="left">• Feed Frame Speed</Text>
      </group>
      <group position={[-0.8, -0.4, 0]}>
        <Text position={[0, 0.1, 0]} fontSize={0.05} color={COLORS.header} fontWeight="bold" anchorX="left">CQA (Critical Quality Attributes)</Text>
        <Text position={[0, -0.05, 0]} fontSize={0.035} color="white" anchorX="left">• Weight Uniformity</Text>
        <Text position={[0, -0.15, 0]} fontSize={0.035} color="white" anchorX="left">• Tablet Hardness & Thickness</Text>
        <Text position={[0, -0.25, 0]} fontSize={0.035} color="white" anchorX="left">• Friability & Disintegration</Text>
      </group>
    </LuxuryPanel>
  </group>
);

export const LineClearanceTabletting: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { checklist, updateChecklist, completeLineClearance, step } = useTablettingStore();
  if (step !== 'idle' && step !== 'line_clearance') return null;

  return (
    <group position={position} rotation={rotation}>
      <LuxuryPanel width={1.8} height={1.6} title="Line Clearance SOP">
        <group position={[-0.6, 0.35, 0]}>
          {Object.entries(checklist).map(([key, value], i) => (
            <InteractiveObject key={key} onSelect={() => updateChecklist(key as any, !value)}>
              <group position={[0, -i * 0.15, 0]}>
                <mesh><boxGeometry args={[0.08, 0.08, 0.02]} /><meshStandardMaterial color={value ? COLORS.success : '#475569'} /></mesh>
                <Text position={[0.15, 0, 0]} fontSize={0.045} color="white" anchorX="left">{key.replace(/([A-Z])/g, ' $1').toUpperCase()}</Text>
              </group>
            </InteractiveObject>
          ))}
        </group>
        <InteractiveObject onSelect={completeLineClearance}>
          <mesh position={[0, -0.55, 0]}><boxGeometry args={[1.2, 0.18, 0.05]} /><meshStandardMaterial color={COLORS.button} /><Text position={[0, 0, 0.03]} fontSize={0.06} color="white" fontWeight="bold">VALIDATE & START</Text></mesh>
        </InteractiveObject>
      </LuxuryPanel>
    </group>
  );
};

export const BatchRecordTabletting: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => {
  const { step, setStep, addScore } = useTablettingStore();
  if (step !== 'ipc_check' && step !== 'documentation') return null;

  return (
    <group position={position} rotation={rotation}>
      <LuxuryPanel width={1.8} height={1.0} title="Batch Documentation">
        <Text position={[0, 0.1, 0]} fontSize={0.045} color="white" maxWidth={1.6} textAlign="center">
          Seluruh parameter IPC telah divalidasi. Silahkan tanda tangani Batch Record untuk menyelesaikan proses kompresi.
        </Text>
        <InteractiveObject onSelect={() => { setStep('completed'); addScore(15); }}>
          <mesh position={[0, -0.3, 0]}><boxGeometry args={[1.2, 0.15, 0.05]} /><meshStandardMaterial color={COLORS.success} /><Text position={[0, 0, 0.03]} fontSize={0.05} color="white" fontWeight="bold">SIGN & COMPLETE BATCH</Text></mesh>
        </InteractiveObject>
      </LuxuryPanel>
    </group>
  );
};
