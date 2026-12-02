import React from 'react';
import { Text, Box } from '@react-three/drei';
import * as THREE from 'three';
import SceneActivityButton from '../../shared/learning/SceneActivityButton';
import { useBlisterStore } from '../../../stores/useBlisterStore';

const COLORS = {
  stainless: '#cbd5e1',
  stainlessBrushed: '#94a3b8',
  stainlessHigh: '#f1f5f9',
  panel: '#1e293b',
  display: '#0ea5e9',
  accent: '#0ea5e9',
  success: '#10b981',
  warning: '#f59e0b',
  reject: '#ef4444'
};

type MiniBlisterDefect =
  | 'NONE'
  | 'EMPTY'
  | 'DOUBLE'
  | 'BROKEN'
  | 'MISSEAL'
  | 'WRINKLE'
  | 'CODE'
  | 'CUT'
  | 'LEAK';

const BlisterMiniCard: React.FC<{
  defect?: MiniBlisterDefect;
  position: [number, number, number];
  scale?: number;
}> = ({ defect = 'NONE', position, scale = 1 }) => {
  const cavities = [
    [-0.045, -0.055],
    [0.045, -0.055],
    [-0.045, 0],
    [0.045, 0],
    [-0.045, 0.055],
    [0.045, 0.055],
  ];

  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh castShadow>
        <boxGeometry args={[0.18, 0.012, 0.18]} />
        <meshStandardMaterial color={defect === 'WRINKLE' ? '#bfc6ce' : COLORS.stainlessHigh} roughness={0.34} metalness={0.72} />
      </mesh>
      {defect === 'CUT' && (
        <mesh position={[0.06, 0.014, 0]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.018, 0.01, 0.19]} />
          <meshStandardMaterial color="#ef4444" roughness={0.42} />
        </mesh>
      )}
      {defect === 'MISSEAL' && (
        <mesh position={[0.075, 0.015, 0]} rotation={[0, 0, -0.1]}>
          <boxGeometry args={[0.014, 0.012, 0.18]} />
          <meshStandardMaterial color="#ef4444" roughness={0.4} />
        </mesh>
      )}
      {defect === 'WRINKLE' && [-0.045, 0, 0.045].map((x) => (
        <mesh key={x} position={[x, 0.015, 0]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[0.006, 0.008, 0.16]} />
          <meshStandardMaterial color="#64748b" roughness={0.72} />
        </mesh>
      ))}
      {cavities.map(([x, z], index) => {
        const empty = defect === 'EMPTY' && index === 5;
        const double = defect === 'DOUBLE' && index === 2;
        const broken = defect === 'BROKEN' && index === 1;
        if (empty) return null;
        return (
          <group key={`${x}-${z}`} position={[x, 0.018, z]}>
            <mesh scale={[1, 0.35, 1]}>
              <sphereGeometry args={[0.018, 10, 8]} />
              <meshStandardMaterial color="#dbeafe" transparent opacity={0.48} roughness={0.18} />
            </mesh>
            <mesh position={[double ? -0.006 : 0, 0.005, 0]} scale={[1, 0.28, 1]}>
              <sphereGeometry args={[0.012, 10, 8]} />
              <meshStandardMaterial color={broken ? '#cbd5e1' : '#f8fafc'} roughness={0.55} />
            </mesh>
            {double && (
              <mesh position={[0.009, 0.009, 0.002]} scale={[1, 0.28, 1]}>
                <sphereGeometry args={[0.011, 10, 8]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.55} />
              </mesh>
            )}
            {broken && (
              <mesh position={[0, 0.013, 0]} rotation={[0, 0, Math.PI / 5]}>
                <boxGeometry args={[0.03, 0.004, 0.004]} />
                <meshStandardMaterial color="#64748b" roughness={0.6} />
              </mesh>
            )}
          </group>
        );
      })}
      {defect === 'CODE' && (
        <Text position={[0, 0.026, -0.072]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.018} color="#94a3b8" fontWeight="bold">
          ....
        </Text>
      )}
      {defect === 'LEAK' && (
        <mesh position={[0, 0.026, 0.075]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.036, 0.043, 20]} />
          <meshStandardMaterial color="#ef4444" transparent opacity={0.78} />
        </mesh>
      )}
    </group>
  );
};

// --- 1. Line Clearance Checklist Board ---
export const LineClearanceBoard: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <mesh><planeGeometry args={[0.6, 0.8]} /><meshStandardMaterial color="white" /></mesh>
    <mesh position={[0, 0, -0.01]}><planeGeometry args={[0.65, 0.85]} /><meshStandardMaterial color={COLORS.panel} /></mesh>
    <Text position={[0, 0.35, 0.01]} fontSize={0.03} color={COLORS.panel} fontWeight="bold">LINE CLEARANCE</Text>
    <group position={[-0.25, 0.25, 0.01]}>
       {['Area Cleaned', 'No Previous Batch', 'Materials Verified', 'Tools Ready'].map((txt, i) => (
         <group key={i} position={[0, -i * 0.1, 0]}>
            <mesh position={[0, 0, 0]}><boxGeometry args={[0.03, 0.03, 0.005]} /><meshStandardMaterial color={COLORS.stainlessBrushed} /></mesh>
            <Text position={[0.05, 0, 0]} fontSize={0.02} color="#334155" anchorX="left">{txt}</Text>
         </group>
       ))}
    </group>
    <Text position={[0, -0.35, 0.01]} fontSize={0.015} color={COLORS.success} fontWeight="bold">STATUS: COMPLETED</Text>
  </group>
);

/** Explicit controls on the existing SEAL TEST station; visual QC never calls this action. */
const LeakTestStationActions: React.FC = () => {
  const { leakTestSample, leakTestPerformed, placeLeakTestSample, performLeakTest } = useBlisterStore();
  return <group>
    {leakTestSample !== null && !leakTestPerformed &&
      <BlisterMiniCard position={[0.42, 0.96, -0.22]} scale={0.6} />}
    <SceneActivityButton id="blister-place-leak-sample" label="Taruh sampel di SEAL TEST"
      position={[0, 1.58, 0.2]} onSelect={placeLeakTestSample} />
    <SceneActivityButton id="blister-perform-leak-test"
      label={leakTestPerformed ? 'Pemeriksaan telah dicatat' : 'Periksa leak test pada sampel'}
      position={[0, 1.85, 0.2]} onSelect={performLeakTest} />
  </group>;
};

// --- 2. IPC Table with Equipment ---
export const IPCTable: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    {/* Stainless IPC bench */}
    <mesh position={[0, 0.4, 0]} castShadow>
      <boxGeometry args={[1.18, 0.8, 0.72]} />
      <meshStandardMaterial color={COLORS.stainless} roughness={0.48} metalness={0.32} />
    </mesh>
    <mesh position={[0, 0.82, 0]}>
      <boxGeometry args={[1.24, 0.04, 0.78]} />
      <meshStandardMaterial color={COLORS.stainlessHigh} roughness={0.34} metalness={0.38} />
    </mesh>
    
    {/* Sample label */}
    <group position={[0, 1.18, 0.025]}>
      <mesh>
        <boxGeometry args={[0.68, 0.2, 0.018]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      <Text position={[0, 0.055, 0.014]} fontSize={0.026} color="#0f172a" fontWeight="bold">
        IPC SAMPLE
      </Text>
      <Text position={[0, 0.002, 0.014]} fontSize={0.018} color="#334155">
        BLST-001
      </Text>
      <Text position={[0, -0.05, 0.014]} fontSize={0.016} color={COLORS.success} fontWeight="bold">
        IN PROCESS CHECK
      </Text>
    </group>

    {/* Blister sample tray */}
    <group position={[-0.33, 0.86, 0.1]}>
      <mesh>
        <boxGeometry args={[0.38, 0.022, 0.3]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.56} metalness={0.18} />
      </mesh>
      <BlisterMiniCard position={[-0.08, 0.028, 0]} scale={0.78} />
      <BlisterMiniCard position={[0.11, 0.028, 0]} defect="LEAK" scale={0.78} />
      <Text position={[0, 0.05, 0.18]} fontSize={0.019} color="#0f172a" fontWeight="bold">
        SAMPLE TRAY
      </Text>
    </group>

    {/* Accepted and rejected trays */}
    <group position={[0.24, 0.86, 0.16]}>
      <mesh>
        <cylinderGeometry args={[0.09, 0.11, 0.08, 18]} />
        <meshStandardMaterial color="#dcfce7" roughness={0.54} metalness={0.1} />
      </mesh>
      <Text position={[0, 0.072, 0.08]} fontSize={0.018} color={COLORS.success} fontWeight="bold">
        ACCEPT
      </Text>
    </group>
    <group position={[0.45, 0.86, 0.16]}>
      <mesh>
        <cylinderGeometry args={[0.09, 0.11, 0.08, 18]} />
        <meshStandardMaterial color="#fee2e2" roughness={0.54} metalness={0.1} />
      </mesh>
      <BlisterMiniCard position={[0, 0.065, 0]} defect="MISSEAL" scale={0.55} />
      <Text position={[0, 0.098, 0.08]} fontSize={0.018} color={COLORS.reject} fontWeight="bold">
        REJECT
      </Text>
    </group>

    {/* Digital scale / check table */}
    <group position={[-0.43, 0.86, -0.22]}>
      <mesh>
        <boxGeometry args={[0.23, 0.055, 0.18]} />
        <meshStandardMaterial color="white" roughness={0.74} />
      </mesh>
      <mesh position={[0, 0.035, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.012, 28]} />
        <meshStandardMaterial color={COLORS.stainlessHigh} roughness={0.28} metalness={0.38} />
      </mesh>
      <Text position={[0, 0.03, 0.1]} fontSize={0.014} color={COLORS.display} fontWeight="bold">
        2.14 g
      </Text>
    </group>

    {/* Magnifier and inspection lamp */}
    <group position={[-0.08, 0.91, -0.18]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.055, 0.068, 32]} />
        <meshStandardMaterial color={COLORS.panel} roughness={0.42} metalness={0.3} />
      </mesh>
      <mesh position={[0.06, -0.01, -0.06]} rotation={[0.4, 0, -0.55]}>
        <boxGeometry args={[0.012, 0.012, 0.13]} />
        <meshStandardMaterial color={COLORS.panel} roughness={0.48} />
      </mesh>
    </group>
    <group position={[0.22, 1.03, -0.24]}>
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.25, 8]} />
        <meshStandardMaterial color={COLORS.stainlessBrushed} roughness={0.42} metalness={0.42} />
      </mesh>
      <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.07, 0.09, 20]} />
        <meshStandardMaterial color="#fef3c7" emissive="#fde68a" emissiveIntensity={0.2} roughness={0.42} />
      </mesh>
      <mesh position={[0, -0.07, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.13, 0.32, 20, 1, true]} />
        <meshStandardMaterial color="#fde68a" emissive="#fde68a" emissiveIntensity={0.16} transparent opacity={0.18} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>

    <LeakTestStationActions />
    {/* Existing leak/seal station: learner places a sample and explicitly performs the check. */}
    <group position={[0.42, 0.88, -0.22]}>
      <mesh>
        <boxGeometry args={[0.22, 0.05, 0.16]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.64} />
      </mesh>
      <mesh position={[0, 0.038, 0]}>
        <torusGeometry args={[0.052, 0.006, 8, 22]} />
        <meshStandardMaterial color={COLORS.display} roughness={0.4} />
      </mesh>
      <Text position={[0, 0.055, 0.09]} fontSize={0.014} color="#1d4ed8" fontWeight="bold">
        SEAL TEST
      </Text>
    </group>
  </group>
);

export const CoatedTabletBin: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.35, 0]} castShadow>
      <boxGeometry args={[0.74, 0.7, 0.56]} />
      <meshStandardMaterial color={COLORS.stainless} roughness={0.44} metalness={0.35} />
    </mesh>
    <mesh position={[0, 0.73, 0]} castShadow>
      <boxGeometry args={[0.8, 0.06, 0.62]} />
      <meshStandardMaterial color={COLORS.stainlessHigh} roughness={0.3} metalness={0.45} />
    </mesh>
    {[-0.22, -0.08, 0.08, 0.22].map((x) => (
      <mesh key={x} position={[x, 0.79, 0.04]} scale={[1, 0.42, 1]}>
        <sphereGeometry args={[0.035, 10, 8]} />
        <meshStandardMaterial color="#f8e7ce" roughness={0.62} />
      </mesh>
    ))}
    <group position={[0, 0.56, 0.285]}>
      <mesh>
        <boxGeometry args={[0.58, 0.22, 0.018]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.78} />
      </mesh>
      <Text position={[0, 0.065, 0.012]} fontSize={0.028} color="#0f172a" fontWeight="bold">
        COATED TABLETS
      </Text>
      <Text position={[0, 0.012, 0.012]} fontSize={0.019} color="#475569">
        From Coating
      </Text>
      <Text position={[0, -0.048, 0.012]} fontSize={0.018} color={COLORS.success} fontWeight="bold">
        VERIFIED
      </Text>
    </group>
    <Text position={[0, 0.92, 0]} fontSize={0.032} color={COLORS.accent} fontWeight="bold">
      TAB-001
    </Text>
  </group>
);

export const BmrStation: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.42, 0]} castShadow>
      <boxGeometry args={[0.95, 0.84, 0.5]} />
      <meshStandardMaterial color={COLORS.stainless} roughness={0.5} metalness={0.28} />
    </mesh>
    <mesh position={[0, 0.86, 0]} castShadow>
      <boxGeometry args={[1.0, 0.045, 0.56]} />
      <meshStandardMaterial color={COLORS.stainlessHigh} roughness={0.34} metalness={0.36} />
    </mesh>
    <group position={[-0.22, 0.91, 0.04]} rotation={[0, 0.08, 0]}>
      <mesh>
        <boxGeometry args={[0.42, 0.018, 0.5]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.014, -0.18]}>
        <boxGeometry args={[0.18, 0.018, 0.035]} />
        <meshStandardMaterial color="#64748b" roughness={0.36} metalness={0.36} />
      </mesh>
      <Text position={[0, 0.03, -0.15]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.02} color="#0f172a" fontWeight="bold">
        BMR BLST-001
      </Text>
      {[
        'Line clearance',
        'Film verified',
        'Foil verified',
        'Seal checked',
        'Coding checked',
        'Reject reconciled',
        'BMR completed',
      ].map((line, index) => (
        <group key={line} position={[-0.16, 0.032, -0.08 + index * 0.045]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.022, 0.004, 0.022]} />
            <meshStandardMaterial color={index < 5 ? COLORS.success : COLORS.warning} roughness={0.46} />
          </mesh>
          <Text position={[0.03, 0, 0]} fontSize={0.014} color="#334155" anchorX="left">
            {line}
          </Text>
        </group>
      ))}
    </group>
    <group position={[0.22, 0.91, 0]}>
      <mesh>
        <boxGeometry args={[0.3, 0.026, 0.4]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.82} />
      </mesh>
      <Text position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.018} color="#1e40af" fontWeight="bold">
        SOP-BLST
      </Text>
    </group>
    <mesh position={[0.43, 0.91, -0.18]} rotation={[0, 0, 0.45]}>
      <cylinderGeometry args={[0.008, 0.008, 0.34, 8]} />
      <meshStandardMaterial color="#0f172a" roughness={0.5} />
    </mesh>
    <group position={[0.3, 1.03, 0.23]}>
      <mesh>
        <boxGeometry args={[0.3, 0.14, 0.018]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.74} />
      </mesh>
      <Text position={[0, 0.03, 0.014]} fontSize={0.017} color="#92400e" fontWeight="bold">
        BATCH ID
      </Text>
      <Text position={[0, -0.025, 0.014]} fontSize={0.016} color="#0f172a">
        BLST-001
      </Text>
    </group>
    <Text position={[0, 1.1, 0.03]} fontSize={0.033} color={COLORS.accent} fontWeight="bold">
      IPC / BMR STATION
    </Text>
    <Text position={[0, 1.02, 0.03]} fontSize={0.021} color={COLORS.success} fontWeight="bold">
      Batch verified | IPC pending
    </Text>
  </group>
);

export const PackagingDefectSamples: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({
  position,
  rotation = [0, 0, 0],
}) => {
  const defects: Array<{ label: string; defect: MiniBlisterDefect }> = [
    { label: 'EMPTY', defect: 'EMPTY' },
    { label: 'DOUBLE', defect: 'DOUBLE' },
    { label: 'BROKEN', defect: 'BROKEN' },
    { label: 'MISSEAL', defect: 'MISSEAL' },
    { label: 'WRINKLE', defect: 'WRINKLE' },
    { label: 'CODE', defect: 'CODE' },
    { label: 'CUT', defect: 'CUT' },
    { label: 'LEAK', defect: 'LEAK' },
  ];

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[1.22, 0.08, 0.68]} />
        <meshStandardMaterial color={COLORS.stainlessHigh} roughness={0.42} metalness={0.32} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[1.12, 0.018, 0.58]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.62} metalness={0.1} />
      </mesh>
      <Text position={[0, 0.58, -0.34]} fontSize={0.027} color="#0f172a" fontWeight="bold">
        PACKAGING DEFECT SAMPLES
      </Text>
      {defects.map((item, index) => {
        const x = -0.42 + (index % 4) * 0.28;
        const z = index < 4 ? -0.12 : 0.17;
        return (
          <group key={item.label} position={[x, 0.49, z]}>
            <BlisterMiniCard position={[0, 0.02, 0]} defect={item.defect} scale={0.72} />
            <Text position={[0, 0.055, 0.13]} fontSize={0.017} color={item.defect === 'NONE' ? COLORS.success : COLORS.reject} fontWeight="bold">
              {item.label}
            </Text>
          </group>
        );
      })}
    </group>
  );
};

export const QualityCheckBoard: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({
  position,
  rotation = [0, 0, 0],
}) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <boxGeometry args={[0.96, 0.76, 0.035]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.72} metalness={0.04} />
    </mesh>
    <mesh position={[0, 0.31, 0.022]}>
      <boxGeometry args={[0.9, 0.08, 0.012]} />
      <meshStandardMaterial color="#0f172a" roughness={0.5} />
    </mesh>
    <Text position={[0, 0.31, 0.032]} fontSize={0.033} color="#f8fafc" fontWeight="bold">
      QUALITY CHECK
    </Text>
    {[
      'Pocket fill',
      'Seal integrity',
      'Coding',
      'Cutting',
      'Reject count',
      'BMR status',
    ].map((line, index) => (
      <group key={line} position={[-0.36, 0.17 - index * 0.085, 0.028]}>
        <mesh>
          <boxGeometry args={[0.035, 0.035, 0.008]} />
          <meshStandardMaterial color={index < 4 ? COLORS.success : COLORS.warning} roughness={0.46} />
        </mesh>
        <Text position={[0.055, 0, 0.004]} fontSize={0.024} color="#334155" anchorX="left">
          {line}
        </Text>
      </group>
    ))}
  </group>
);

export const PackagingDefectWallRack: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({
  position,
  rotation = [0, 0, 0],
}) => {
  const labels = ['EMPTY', 'DOUBLE', 'BROKEN', 'MISSEAL', 'WRINKLE', 'CODE', 'CUT', 'LEAK'];
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[0.98, 0.72, 0.035]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.72} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.31, 0.024]}>
        <boxGeometry args={[0.9, 0.07, 0.012]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.5} />
      </mesh>
      <Text position={[0, 0.31, 0.034]} fontSize={0.027} color="#fff7ed" fontWeight="bold">
        DEFECT LIBRARY
      </Text>
      {labels.map((label, index) => {
        const x = -0.33 + (index % 2) * 0.42;
        const y = 0.18 - Math.floor(index / 2) * 0.13;
        return (
          <group key={label} position={[x, y, 0.032]}>
            <mesh>
              <boxGeometry args={[0.16, 0.075, 0.012]} />
              <meshStandardMaterial color={index < 4 ? '#fee2e2' : '#ffedd5'} roughness={0.7} />
            </mesh>
            <mesh position={[-0.045, 0, 0.012]} scale={[1, 0.42, 1]}>
              <sphereGeometry args={[0.018, 10, 8]} />
              <meshStandardMaterial color={label === 'EMPTY' ? '#cbd5e1' : '#f8fafc'} roughness={0.5} />
            </mesh>
            {label === 'DOUBLE' && (
              <mesh position={[-0.026, 0.006, 0.014]} scale={[1, 0.42, 1]}>
                <sphereGeometry args={[0.016, 10, 8]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.5} />
              </mesh>
            )}
            {(label === 'MISSEAL' || label === 'LEAK') && (
              <mesh position={[-0.045, -0.022, 0.016]}>
                <boxGeometry args={[0.07, 0.006, 0.006]} />
                <meshStandardMaterial color={COLORS.reject} roughness={0.42} />
              </mesh>
            )}
            <Text position={[0.015, 0, 0.017]} fontSize={0.017} color="#7f1d1d" fontWeight="bold" anchorX="left">
              {label}
            </Text>
          </group>
        );
      })}
    </group>
  );
};

// --- 3. Spare Material Rack ---
export const SpareMaterialRack: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.75, 0]}><boxGeometry args={[0.8, 1.5, 0.5]} /><meshStandardMaterial color={COLORS.stainlessBrushed} wireframe /></mesh>
    {/* Shelves */}
    {[0.2, 0.7, 1.2].map((y, i) => (
       <mesh key={i} position={[0, y, 0]}><boxGeometry args={[0.8, 0.02, 0.5]} /><meshStandardMaterial color={COLORS.stainlessBrushed} /></mesh>
    ))}
    {/* Spare PVC Roll */}
    <group position={[0, 0.85, 0]}>
       <mesh rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.15, 0.15, 0.4]} /><meshStandardMaterial color="#e2e8f0" transparent opacity={0.6} /></mesh>
       <Text position={[0, 0.2, 0]} fontSize={0.02} color="white">PVC SPARE</Text>
    </group>
    {/* Spare Alu Roll */}
    <group position={[0, 0.35, 0]}>
       <mesh rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.12, 0.12, 0.35]} /><meshStandardMaterial color="#94a3b8" metalness={1} /></mesh>
       <Text position={[0, 0.2, 0]} fontSize={0.02} color="white">ALU SPARE</Text>
    </group>
    <Text position={[0, 1.6, 0]} fontSize={0.03} color={COLORS.accent} fontWeight="bold">SPARE MATERIAL RACK</Text>
  </group>
);

// --- 4. CPOB Posters ---
export const CPOBPoster: React.FC<{ position: [number, number, number], rotation: [number, number, number], text: string }> = ({ position, rotation, text }) => (
  <group position={position} rotation={rotation}>
    <mesh><planeGeometry args={[0.4, 0.5]} /><meshStandardMaterial color="#f1f5f9" /></mesh>
    <mesh position={[0, 0, -0.01]}><planeGeometry args={[0.42, 0.52]} /><meshStandardMaterial color={COLORS.accent} /></mesh>
    <Text position={[0, 0.18, 0.01]} fontSize={0.025} color={COLORS.panel} fontWeight="bold">GMP NOTICE</Text>
    <Text position={[0, 0, 0.01]} fontSize={0.018} color="#334155" maxWidth={0.35} textAlign="center">{text}</Text>
  </group>
);

// --- 5. Floor Area Label ---
export const FloorLabel: React.FC<{ position: [number, number, number], text: string }> = ({ position, text }) => (
  <group position={position}>
    <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
       <planeGeometry args={[1.5, 0.3]} />
       <meshStandardMaterial color={COLORS.panel} transparent opacity={0.6} />
    </mesh>
    <Text position={[0, 0.02, 0]} rotation={[-Math.PI/2, 0, 0]} fontSize={0.05} color={COLORS.accent} fontWeight="bold">{text}</Text>
  </group>
);
