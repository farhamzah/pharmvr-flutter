import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import { useQAStore } from '../../stores/useQAStore';

type Vec3 = [number, number, number];

const COLORS = {
  wall: '#eef2f5',
  wallPanel: '#f8fafc',
  wallSeam: '#cbd5e1',
  floor: '#d7dde3',
  navy: '#0f2742',
  navy2: '#142f4f',
  cyan: '#22d3ee',
  dark: '#0f172a',
  metal: '#94a3b8',
  white: '#ffffff',
  text: '#1e293b',
  muted: '#64748b',
  green: '#22c55e',
  amber: '#f59e0b',
  red: '#ef4444',
};

const LabelText: React.FC<{
  children: React.ReactNode;
  position?: Vec3;
  fontSize?: number;
  color?: string;
  anchorX?: 'center' | 'left' | 'right';
  anchorY?: 'middle' | 'top' | 'bottom';
  maxWidth?: number;
}> = ({
  children,
  position = [0, 0, 0],
  fontSize = 0.05,
  color = COLORS.text,
  anchorX = 'center',
  anchorY = 'middle',
  maxWidth,
}) => (
    <Text
      position={position}
      fontSize={fontSize}
      color={color}
      anchorX={anchorX}
      anchorY={anchorY}
      maxWidth={maxWidth}
      textAlign={anchorX === 'left' ? 'left' : 'center'}
    >
      {children}
    </Text>
  );

const Box: React.FC<{
  position?: Vec3;
  args: Vec3;
  color: string;
  metalness?: number;
  roughness?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({
  position = [0, 0, 0],
  args,
  color,
  metalness = 0,
  roughness = 0.45,
  castShadow = true,
  receiveShadow = false,
}) => (
    <mesh position={position} castShadow={castShadow} receiveShadow={receiveShadow}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );

const WallPlane: React.FC<{
  position: Vec3;
  rotation?: Vec3;
  args: [number, number];
  color?: string;
}> = ({ position, rotation = [0, 0, 0], args, color = COLORS.wall }) => (
  <mesh position={position} rotation={rotation} receiveShadow>
    <planeGeometry args={args} />
    <meshStandardMaterial color={color} roughness={0.72} metalness={0.02} />
  </mesh>
);

const EpoxyFloor: React.FC<{ W: number; D: number }> = ({ W, D }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[W, D]} />
      <meshPhysicalMaterial
        color={COLORS.floor}
        roughness={0.28}
        metalness={0.04}
        clearcoat={0.35}
        clearcoatRoughness={0.22}
      />
    </mesh>

    {/* subtle reflection strip, not mirror-like */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
      <planeGeometry args={[W * 0.75, D * 0.25]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.08} />
    </mesh>
  </group>
);

const CeilingSystem: React.FC<{ W: number; D: number; H: number }> = ({ W, D, H }) => (
  <group>
    <mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[W, D]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.9} />
    </mesh>

    {/* ceiling grid */}
    {[-3, -1.5, 0, 1.5, 3].map((x) => (
      <Box key={`ceil-x-${x}`} position={[x, H - 0.01, 0]} args={[0.012, 0.012, D]} color="#d6dde5" castShadow={false} />
    ))}
    {[-2.4, -1.2, 0, 1.2, 2.4].map((z) => (
      <Box key={`ceil-z-${z}`} position={[0, H - 0.01, z]} args={[W, 0.012, 0.012]} color="#d6dde5" castShadow={false} />
    ))}

    {/* LED panels */}
    {[
      [-2.4, -1.6],
      [0, -1.6],
      [2.4, -1.6],
      [-2.4, 1.6],
      [0, 1.6],
      [2.4, 1.6],
    ].map(([x, z], i) => (
      <group key={`led-${i}`} position={[x, H - 0.025, z]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 0.22]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <pointLight position={[0, -0.25, 0]} intensity={0.18} distance={3.2} color="#ffffff" />
      </group>
    ))}

    {/* HVAC diffusers */}
    {[
      [0, 0],
      [-2.7, 0.6],
      [2.7, -0.6],
    ].map(([x, z], i) => (
      <group key={`hvac-${i}`} position={[x, H - 0.035, z]}>
        <Box args={[0.55, 0.03, 0.38]} color="#cbd5e1" metalness={0.1} castShadow={false} />
        {[0, 1, 2, 3].map((n) => (
          <Box
            key={n}
            position={[0, -0.018, -0.12 + n * 0.08]}
            args={[0.42, 0.006, 0.012]}
            color="#475569"
            castShadow={false}
          />
        ))}
      </group>
    ))}
  </group>
);

const StandardWalls: React.FC<{ W: number; D: number; H: number }> = ({ W, D, H }) => (
  <group>
    {/* back wall */}
    <WallPlane position={[0, H / 2, -D / 2]} args={[W, H]} color="#edf2f7" />
    <Box position={[0, 1.05, -D / 2 + 0.018]} args={[W, 0.055, 0.025]} color={COLORS.navy} />
    <Box position={[0, 0.12, -D / 2 + 0.02]} args={[W, 0.16, 0.035]} color="#475569" />

    {/* left wall */}
    <WallPlane position={[-W / 2, H / 2, 0]} rotation={[0, Math.PI / 2, 0]} args={[D, H]} color="#edf2f7" />
    <Box position={[-W / 2 + 0.018, 1.05, 0]} args={[0.025, 0.055, D]} color={COLORS.navy} />
    <Box position={[-W / 2 + 0.02, 0.12, 0]} args={[0.035, 0.16, D]} color="#475569" />

    {/* right wall */}
    <WallPlane position={[W / 2, H / 2, 0]} rotation={[0, -Math.PI / 2, 0]} args={[D, H]} color="#edf2f7" />
    <Box position={[W / 2 - 0.018, 1.05, 0]} args={[0.025, 0.055, D]} color={COLORS.navy} />
    <Box position={[W / 2 - 0.02, 0.12, 0]} args={[0.035, 0.16, D]} color="#475569" />
  </group>
);

const PolicyBoard: React.FC<{ position: Vec3 }> = ({ position }) => {
  const items = [
    ['Data Integrity', 'Accurate, complete, and traceable data'],
    ['Deviation Control', 'Report and assess quality deviation'],
    ['CAPA Effectiveness', 'Verify corrective and preventive action'],
    ['Batch Record Review', 'Review complete manufacturing record'],
    ['Release Readiness', 'Ensure quality before final release'],
  ];

  return (
    <group position={position}>
      <RoundedBox args={[1.55, 1.25, 0.05]} radius={0.045} castShadow receiveShadow>
        <meshStandardMaterial color={COLORS.white} roughness={0.36} />
      </RoundedBox>

      <RoundedBox position={[0, 0.51, 0.035]} args={[1.55, 0.22, 0.055]} radius={0.035} castShadow>
        <meshStandardMaterial color={COLORS.navy} roughness={0.28} />
      </RoundedBox>

      <LabelText position={[0.05, 0.51, 0.068]} fontSize={0.055} color="#ffffff">
        GMP & QUALITY POLICY
      </LabelText>

      <mesh position={[-0.63, 0.51, 0.07]}>
        <circleGeometry args={[0.06, 32]} />
        <meshBasicMaterial color={COLORS.cyan} />
      </mesh>

      <group position={[-0.56, 0.29, 0.075]}>
        {items.map(([title, sub], i) => (
          <group key={title} position={[0, -i * 0.185, 0]}>
            <mesh position={[-0.1, 0.01, 0]}>
              <circleGeometry args={[0.028, 24]} />
              <meshBasicMaterial color="#dbeafe" />
            </mesh>
            <LabelText position={[-0.045, 0.035, 0]} fontSize={0.035} color={COLORS.navy} anchorX="left">
              {title}
            </LabelText>
            <LabelText position={[-0.045, -0.015, 0]} fontSize={0.018} color={COLORS.muted} anchorX="left" maxWidth={1.15}>
              {sub}
            </LabelText>
          </group>
        ))}
      </group>
    </group>
  );
};

const ReleaseFlowBoard: React.FC<{ position: Vec3 }> = ({ position }) => {
  const items = [
    ['1', 'Review BMR', 'Check batch manufacturing record'],
    ['2', 'Check QC Result', 'Verify laboratory test result'],
    ['3', 'Evaluate Deviation', 'Assess product quality impact'],
    ['4', 'Verify CAPA', 'Confirm corrective action'],
    ['5', 'Release / Hold / Reject', 'Make final QA decision'],
  ];

  return (
    <group position={position}>
      <RoundedBox args={[1.15, 1.25, 0.05]} radius={0.045} castShadow receiveShadow>
        <meshStandardMaterial color={COLORS.white} roughness={0.36} />
      </RoundedBox>

      <RoundedBox position={[0, 0.51, 0.035]} args={[1.15, 0.22, 0.055]} radius={0.035} castShadow>
        <meshStandardMaterial color={COLORS.navy} roughness={0.28} />
      </RoundedBox>

      <LabelText position={[0, 0.51, 0.068]} fontSize={0.055} color="#ffffff">
        QA RELEASE FLOW
      </LabelText>

      <group position={[-0.43, 0.3, 0.075]}>
        {items.map(([num, title, sub], i) => (
          <group key={num} position={[0, -i * 0.185, 0]}>
            <mesh position={[0, 0.015, 0]}>
              <circleGeometry args={[0.045, 32]} />
              <meshBasicMaterial color={COLORS.navy} />
            </mesh>
            <LabelText position={[0, 0.015, 0.004]} fontSize={0.03} color="#ffffff">
              {num}
            </LabelText>
            <LabelText position={[0.09, 0.04, 0]} fontSize={0.032} color={COLORS.navy} anchorX="left">
              {title}
            </LabelText>
            <LabelText position={[0.09, -0.01, 0]} fontSize={0.017} color={COLORS.muted} anchorX="left" maxWidth={0.85}>
              {sub}
            </LabelText>
          </group>
        ))}
      </group>
    </group>
  );
};

const VisitorTerminal: React.FC<{ position: Vec3; rotation?: Vec3 }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <Box position={[0, 0.03, 0]} args={[0.46, 0.06, 0.34]} color="#475569" metalness={0.15} />
    <Box position={[0, 0.47, 0]} args={[0.09, 0.88, 0.09]} color="#cbd5e1" metalness={0.25} />
    <group position={[0, 0.95, 0]} rotation={[-0.85, 0, 0]}>
      <RoundedBox args={[0.62, 0.08, 0.42]} radius={0.035} castShadow>
        <meshStandardMaterial color="#e2e8f0" roughness={0.25} />
      </RoundedBox>
      <RoundedBox position={[0, 0.045, 0]} args={[0.52, 0.035, 0.32]} radius={0.025}>
        <meshStandardMaterial color="#08111f" roughness={0.4} />
      </RoundedBox>
      <LabelText position={[0, 0.068, 0.02]} fontSize={0.04} color={COLORS.cyan}>
        VISITOR LOG
      </LabelText>
      <LabelText position={[0, 0.032, 0.02]} fontSize={0.018} color="#ffffff">
        QA Access Registration
      </LabelText>
      <RoundedBox position={[0, -0.01, 0.02]} args={[0.25, 0.026, 0.08]} radius={0.015}>
        <meshBasicMaterial color="#0284c7" />
      </RoundedBox>
      <LabelText position={[0, -0.008, 0.065]} fontSize={0.014} color="#ffffff">
        TAP TO CHECK IN
      </LabelText>
    </group>
  </group>
);

const AccessReader: React.FC<{ position: Vec3 }> = ({ position }) => (
  <group position={position}>
    <RoundedBox args={[0.16, 0.28, 0.055]} radius={0.018} castShadow>
      <meshStandardMaterial color="#111827" roughness={0.35} />
    </RoundedBox>
    <mesh position={[0, 0.085, 0.032]}>
      <circleGeometry args={[0.018, 32]} />
      <meshBasicMaterial color={COLORS.green} />
    </mesh>
    <LabelText position={[0, -0.03, 0.033]} fontSize={0.018} color="#ffffff">
      AUTHORIZED
    </LabelText>
    <LabelText position={[0, -0.065, 0.033]} fontSize={0.014} color="#cbd5e1">
      ACCESS
    </LabelText>
  </group>
);

const GlassSlidingDoor: React.FC = () => {
  const { doorOpen, toggleDoor, startTraining, trainingStarted } = useQAStore();
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const target = doorOpen ? 0.42 : 0;
    if (leftRef.current) leftRef.current.position.x = THREE.MathUtils.lerp(leftRef.current.position.x, -target, 0.12);
    if (rightRef.current) rightRef.current.position.x = THREE.MathUtils.lerp(rightRef.current.position.x, target, 0.12);
  });

  const handleClick = () => {
    if (!trainingStarted) startTraining();
    else toggleDoor(!doorOpen);
  };

  return (
    <group onClick={handleClick}>
      {/* fixed outer frame */}
      <Box position={[-0.72, 0, 0.02]} args={[0.08, 2.25, 0.12]} color="#0f172a" metalness={0.25} />
      <Box position={[0.72, 0, 0.02]} args={[0.08, 2.25, 0.12]} color="#0f172a" metalness={0.25} />
      <Box position={[0, 1.13, 0.02]} args={[1.52, 0.08, 0.12]} color="#0f172a" metalness={0.25} />
      <Box position={[0, -1.13, 0.02]} args={[1.52, 0.06, 0.1]} color="#0f172a" metalness={0.25} />

      {/* left door panel */}
      <group ref={leftRef} position={[0, 0, 0.06]}>
        <mesh position={[-0.36, 0, 0]}>
          <planeGeometry args={[0.72, 2.12]} />
          <meshPhysicalMaterial
            color="#dff8ff"
            transparent
            opacity={0.28}
            transmission={0.45}
            roughness={0.06}
            metalness={0}
          />
        </mesh>
        <mesh position={[-0.36, 0.05, 0.015]}>
          <planeGeometry args={[0.72, 0.42]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.64} roughness={0.2} />
        </mesh>
        <Box position={[-0.06, -0.05, 0.06]} args={[0.025, 0.95, 0.025]} color="#cbd5e1" metalness={0.8} roughness={0.12} />
      </group>

      {/* right door panel */}
      <group ref={rightRef} position={[0, 0, 0.065]}>
        <mesh position={[0.36, 0, 0]}>
          <planeGeometry args={[0.72, 2.12]} />
          <meshPhysicalMaterial
            color="#dff8ff"
            transparent
            opacity={0.25}
            transmission={0.45}
            roughness={0.06}
            metalness={0}
          />
        </mesh>
        <mesh position={[0.36, 0.05, 0.015]}>
          <planeGeometry args={[0.72, 0.42]} />
          <meshStandardMaterial color="#f8fafc" transparent opacity={0.64} roughness={0.2} />
        </mesh>
        <Box position={[0.06, -0.05, 0.06]} args={[0.025, 0.95, 0.025]} color="#cbd5e1" metalness={0.8} roughness={0.12} />
      </group>

      {/* frosted band text overlay */}
      <group position={[0, 0.1, 0.12]}>
        <LabelText position={[0, 0.04, 0]} fontSize={0.055} color={COLORS.navy}>
          QUALITY ASSURANCE
        </LabelText>
        <LabelText position={[0, -0.035, 0]} fontSize={0.023} color="#334155">
          AUTHORIZED PERSONNEL ONLY
        </LabelText>
      </group>
    </group>
  );
};

const EntranceWall: React.FC<{ W: number; D: number; H: number }> = ({ W, D, H }) => (
  <group position={[0, H / 2, D / 2]} rotation={[0, Math.PI, 0]}>
    {/* premium wall surface */}
    <mesh receiveShadow>
      <planeGeometry args={[W, H]} />
      <meshStandardMaterial color={COLORS.wallPanel} roughness={0.68} />
    </mesh>

    {/* vertical wall cladding seams */}
    {[-3.9, -2.9, -1.9, -0.95, 0.95, 1.9, 2.9, 3.9].map((x) => (
      <Box
        key={`entrance-seam-${x}`}
        position={[x, 0, 0.012]}
        args={[0.01, H, 0.012]}
        color={COLORS.wallSeam}
        castShadow={false}
      />
    ))}

    {/* navy/cyan accent line */}
    <Box position={[0, -0.55, 0.035]} args={[W, 0.08, 0.04]} color={COLORS.navy} />
    <Box position={[0, -0.49, 0.065]} args={[W, 0.012, 0.012]} color={COLORS.cyan} />
    <Box position={[0, -H / 2 + 0.11, 0.04]} args={[W, 0.2, 0.055]} color="#475569" />

    {/* main sign */}
    <group position={[0, 1.18, 0.14]}>
      <RoundedBox args={[2.15, 0.38, 0.09]} radius={0.035} castShadow>
        <meshStandardMaterial color={COLORS.navy} roughness={0.25} metalness={0.05} />
      </RoundedBox>
      <LabelText position={[0, 0.04, 0.06]} fontSize={0.13} color="#ffffff">
        QUALITY ASSURANCE
      </LabelText>
      <Box position={[0, -0.11, 0.065]} args={[1.75, 0.012, 0.012]} color={COLORS.cyan} />
      <pointLight position={[0, 0.15, 0.7]} intensity={0.45} distance={2} color="#bfefff" />
    </group>

    {/* door */}
    <group position={[0, -0.26, 0.12]}>
      <GlassSlidingDoor />
    </group>

    {/* boards */}
    <PolicyBoard position={[-2.35, 0.12, 0.08]} />
    <ReleaseFlowBoard position={[2.35, 0.12, 0.08]} />

    {/* access reader and side plate */}
    <AccessReader position={[-0.94, -0.05, 0.15]} />
    <group position={[0.95, -0.02, 0.12]}>
      <RoundedBox args={[0.58, 0.25, 0.045]} radius={0.02} castShadow>
        <meshStandardMaterial color="#111827" roughness={0.32} />
      </RoundedBox>
      <LabelText position={[0, 0.055, 0.035]} fontSize={0.035} color="#ffffff">
        QA DEPARTMENT
      </LabelText>
      <LabelText position={[0, -0.035, 0.035]} fontSize={0.018} color="#cbd5e1" maxWidth={0.5}>
        Documentation • Deviation • CAPA • Release
      </LabelText>
    </group>

    {/* visitor terminal, placed inside room in local +z direction */}
    <VisitorTerminal position={[-2.75, -H / 2, 0.82]} rotation={[0, 0.28, 0]} />

    {/* teleport ring */}
    <group position={[0, -H / 2 + 0.012, 0.68]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[0.26, 0.31, 64]} />
        <meshBasicMaterial color={COLORS.cyan} transparent opacity={0.65} />
      </mesh>
    </group>
  </group>
);

const QADashboard: React.FC<{ position: Vec3 }> = ({ position }) => (
  <group position={position}>
    <RoundedBox args={[2.65, 1.35, 0.08]} radius={0.035} castShadow>
      <meshStandardMaterial color="#061020" roughness={0.42} />
    </RoundedBox>
    <LabelText position={[-1.17, 0.55, 0.06]} fontSize={0.07} color="#ffffff" anchorX="left">
      PHARMVR — QUALITY ASSURANCE MONITORING
    </LabelText>
    <LabelText position={[1.05, 0.51, 0.06]} fontSize={0.03} color={COLORS.green}>
      System Status: COMPLIANT
    </LabelText>

    {[
      ['03', 'Open Deviations', '#facc15', -0.92],
      ['01', 'CAPA Overdue', COLORS.red, -0.3],
      ['95%', 'Training Compliance', COLORS.green, 0.32],
      ['PENDING', 'Product Release', COLORS.cyan, 0.94],
    ].map(([value, title, color, x]) => (
      <group key={title} position={[Number(x), 0.27, 0.07]}>
        <RoundedBox args={[0.53, 0.25, 0.03]} radius={0.015}>
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
        </RoundedBox>
        <LabelText position={[0, 0.035, 0.03]} fontSize={0.055} color={String(color)}>
          {value}
        </LabelText>
        <LabelText position={[0, -0.055, 0.03]} fontSize={0.018} color="#94a3b8">
          {title}
        </LabelText>
      </group>
    ))}

    <group position={[-0.65, -0.28, 0.07]}>
      <LabelText position={[-0.55, 0.22, 0.03]} fontSize={0.032} color="#ffffff" anchorX="left">
        Batch Release Pipeline
      </LabelText>
      {[
        ['Batch #001', '#38bdf8', 0.8],
        ['Batch #002', COLORS.green, 0.92],
        ['Batch #003', COLORS.red, 0.42],
        ['Batch #004', '#facc15', 0.62],
      ].map(([name, color, width], i) => (
        <group key={name} position={[-0.55, 0.1 - i * 0.13, 0.03]}>
          <LabelText position={[0, 0, 0]} fontSize={0.018} color="#cbd5e1" anchorX="left">
            {name}
          </LabelText>
          <Box position={[0.55, 0, 0]} args={[0.75, 0.018, 0.015]} color="#1e293b" castShadow={false} />
          <Box position={[0.18 + Number(width) * 0.18, 0, 0.012]} args={[Number(width) * 0.72, 0.018, 0.015]} color={String(color)} castShadow={false} />
        </group>
      ))}
    </group>

    <group position={[0.65, -0.3, 0.07]}>
      <LabelText position={[-0.35, 0.24, 0.03]} fontSize={0.032} color="#ffffff" anchorX="left">
        GMP Audit Finding
      </LabelText>
      <RoundedBox position={[0, -0.03, 0.02]} args={[0.9, 0.42, 0.02]} radius={0.012}>
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </RoundedBox>
      <LabelText position={[0, -0.03, 0.045]} fontSize={0.04} color={COLORS.green}>
        Minor 2 • Major 0 • Critical 0
      </LabelText>
    </group>
  </group>
);

const BatchReviewTable: React.FC<{ position: Vec3 }> = ({ position }) => {
  const { setBatchDecision, openDoc } = useQAStore();

  const docItems = [
    ['BMR', 'Batch Manufacturing Record', -0.45, 0.25],
    ['QC', 'QC Result Sheet', 0.28, 0.25],
    ['DEV', 'Deviation Report', -0.42, -0.08],
    ['CAPA', 'CAPA Form', 0.32, -0.07],
    ['QA', 'QA Checklist', 0, -0.35],
  ];

  return (
    <group position={position}>
      <RoundedBox position={[0, 0.72, 0]} args={[2.2, 0.09, 1.35]} radius={0.04} castShadow receiveShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.28} />
      </RoundedBox>
      <Box position={[0, 0.36, 0]} args={[0.16, 0.72, 0.16]} color="#cbd5e1" metalness={0.2} />
      <Box position={[0, 0.04, 0]} args={[1.0, 0.08, 0.55]} color="#e2e8f0" metalness={0.1} />

      <LabelText position={[0, 0.8, -0.72]} fontSize={0.05} color={COLORS.navy}>
        BATCH RECORD REVIEW STATION
      </LabelText>

      {docItems.map(([code, title, x, z]) => (
        <group key={code} position={[Number(x), 0.79, Number(z)]} onClick={() => openDoc(String(title))}>
          <RoundedBox args={[0.52, 0.018, 0.32]} radius={0.01} castShadow>
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </RoundedBox>
          <LabelText position={[0, 0.018, -0.03]} fontSize={0.025} color={COLORS.navy}>
            {code}
          </LabelText>
          <LabelText position={[0, 0.018, 0.035]} fontSize={0.015} color={COLORS.muted} maxWidth={0.45}>
            {title}
          </LabelText>
        </group>
      ))}

      <group position={[0.55, 0.83, -0.5]}>
        {[
          ['RELEASE', COLORS.green, () => setBatchDecision('RELEASE')],
          ['HOLD', COLORS.amber, () => setBatchDecision('HOLD')],
          ['REJECT', COLORS.red, () => setBatchDecision('REJECT')],
        ].map(([label, color, fn], i) => (
          <group key={String(label)} position={[-0.44 + i * 0.44, 0, 0]} onClick={fn as () => void}>
            <RoundedBox args={[0.34, 0.08, 0.18]} radius={0.025} castShadow>
              <meshStandardMaterial color={String(color)} roughness={0.32} />
            </RoundedBox>
            <LabelText position={[0, 0.055, 0.002]} fontSize={0.035} color="#ffffff">
              {label as string}
            </LabelText>
          </group>
        ))}
      </group>
    </group>
  );
};

const DocumentControl: React.FC<{ position: Vec3; rotation?: Vec3 }> = ({ position, rotation = [0, 0, 0] }) => {
  const groups = [
    ['SOP', '#2563eb', -0.45],
    ['BMR', '#16a34a', -0.15],
    ['DEV', '#f59e0b', 0.15],
    ['CAPA', '#dc2626', 0.45],
  ];

  return (
    <group position={position} rotation={rotation}>
      <LabelText position={[0, 1.2, 0.08]} fontSize={0.08} color={COLORS.navy}>
        DOCUMENT CONTROL
      </LabelText>
      <RoundedBox args={[1.45, 2.0, 0.28]} radius={0.035} castShadow receiveShadow>
        <meshStandardMaterial color="#e8eef5" roughness={0.4} />
      </RoundedBox>
      {[-0.55, 0.05, 0.65].map((y) => (
        <Box key={y} position={[0, y, 0.17]} args={[1.32, 0.04, 0.12]} color="#cbd5e1" />
      ))}

      {[0.75, 0.15, -0.45].map((y, row) => (
        <group key={`row-${row}`} position={[0, y, 0.25]}>
          {groups.map(([label, color, x]) => (
            <group key={`${row}-${label}`} position={[Number(x), 0, 0]}>
              {[0, 1, 2].map((n) => (
                <group key={n} position={[n * 0.055, 0, 0]}>
                  <Box args={[0.045, 0.48, 0.16]} color={String(color)} castShadow />
                  <LabelText position={[0, 0.02, 0.085]} fontSize={0.018} color="#ffffff">
                    {label}
                  </LabelText>
                </group>
              ))}
            </group>
          ))}
        </group>
      ))}
    </group>
  );
};

const QAWorkstation: React.FC<{ position: Vec3; rotation?: Vec3 }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <RoundedBox position={[0, 0.72, 0]} args={[1.35, 0.07, 0.65]} radius={0.025} castShadow receiveShadow>
      <meshStandardMaterial color="#f8fafc" roughness={0.3} />
    </RoundedBox>
    <Box position={[0, 0.36, 0]} args={[0.1, 0.7, 0.1]} color="#cbd5e1" metalness={0.15} />
    <Box position={[0, 0.04, 0]} args={[0.9, 0.08, 0.4]} color="#e2e8f0" />

    <group position={[-0.28, 1.02, -0.12]}>
      <Box args={[0.45, 0.28, 0.035]} color="#1e293b" />
      <LabelText position={[0, 0.03, 0.035]} fontSize={0.025} color={COLORS.cyan}>
        PHARMVR QMS
      </LabelText>
    </group>
    <group position={[0.25, 1.02, -0.12]}>
      <Box args={[0.45, 0.28, 0.035]} color="#1e293b" />
      <LabelText position={[0, 0.03, 0.035]} fontSize={0.025} color="#ffffff">
        QA DASHBOARD
      </LabelText>
    </group>
    <Box position={[0, 0.79, 0.08]} args={[0.55, 0.025, 0.18]} color="#cbd5e1" />
  </group>
);

const MeetingCorner: React.FC<{ position: Vec3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.55, 0.55, 0.06, 48]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.36, 0]} castShadow>
      <cylinderGeometry args={[0.09, 0.09, 0.72, 32]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.2} />
    </mesh>
    <mesh position={[0, 0.79, 0]} castShadow>
      <boxGeometry args={[0.42, 0.025, 0.28]} />
      <meshStandardMaterial color={COLORS.navy} roughness={0.35} />
    </mesh>

    {[
      [0, 0.72],
      [0.7, -0.15],
      [-0.7, -0.15],
    ].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]} rotation={[0, i === 0 ? Math.PI : i === 1 ? -0.6 : 0.6, 0]}>
        <RoundedBox position={[0, 0.48, 0]} args={[0.38, 0.1, 0.34]} radius={0.035} castShadow>
          <meshStandardMaterial color="#1e3a5f" roughness={0.35} />
        </RoundedBox>
        <RoundedBox position={[0, 0.78, -0.14]} args={[0.38, 0.48, 0.08]} radius={0.035} castShadow>
          <meshStandardMaterial color="#1e3a5f" roughness={0.35} />
        </RoundedBox>
        <Box position={[0, 0.24, 0]} args={[0.04, 0.45, 0.04]} color="#cbd5e1" metalness={0.3} />
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.035, 32]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
      </group>
    ))}
  </group>
);

const KnowledgeCenter: React.FC<{ position: Vec3; rotation?: Vec3 }> = ({ position, rotation = [0, 0, 0] }) => {
  const panels = [
    ['ROLE OF QA', ['Quality system', 'Batch review', 'Deviation & CAPA', 'Product release']],
    ['QA VS QC', ['QA: system & release', 'QC: testing & result']],
    ['QA DECISION FLOW', ['Review document', 'Check QC result', 'Evaluate CAPA', 'Decide release']],
    ['GMP DOCUMENTATION', ['Accurate', 'Complete', 'Traceable', 'Reviewed']],
  ];

  return (
    <group position={position} rotation={rotation}>
      <LabelText position={[0, 0.98, 0.08]} fontSize={0.09} color={COLORS.navy}>
        QA KNOWLEDGE CENTER
      </LabelText>
      {panels.map(([title, lines], i) => (
        <group key={String(title)} position={[-1.15 + i * 0.77, 0.22, 0.08]}>
          <RoundedBox args={[0.68, 1.18, 0.04]} radius={0.025} castShadow>
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </RoundedBox>
          <Box position={[0, 0.47, 0.035]} args={[0.68, 0.18, 0.035]} color={COLORS.navy} />
          <LabelText position={[0, 0.47, 0.06]} fontSize={0.035} color="#ffffff" maxWidth={0.6}>
            {title}
          </LabelText>
          {(lines as string[]).map((line, n) => (
            <LabelText
              key={line}
              position={[-0.25, 0.22 - n * 0.11, 0.06]}
              fontSize={0.024}
              color={COLORS.text}
              anchorX="left"
              maxWidth={0.5}
            >
              • {line}
            </LabelText>
          ))}
        </group>
      ))}
    </group>
  );
};

export const QAOfficeRoom: React.FC = () => {
  const W = 9;
  const D = 7;
  const H = 3.35;

  return (
    <group>
      {/* Balanced lighting for premium office */}
      <ambientLight intensity={0.42} />
      <directionalLight position={[2.5, 5, 2]} intensity={0.65} castShadow />
      <pointLight position={[0, 2.4, 0]} intensity={0.25} distance={6} />

      <EpoxyFloor W={W} D={D} />
      <CeilingSystem W={W} D={D} H={H} />
      <StandardWalls W={W} D={D} H={H} />
      <EntranceWall W={W} D={D} H={H} />

      {/* Back wall dashboard */}
      <QADashboard position={[0, 1.85, -D / 2 + 0.08]} />

      {/* Left wall document control */}
      <DocumentControl position={[-W / 2 + 0.12, 1.1, -0.9]} rotation={[0, Math.PI / 2, 0]} />

      {/* Right wall knowledge panels */}
      <KnowledgeCenter position={[W / 2 - 0.12, 1.4, -0.95]} rotation={[0, -Math.PI / 2, 0]} />

      {/* Center learning station */}
      <BatchReviewTable position={[0, 0, 0.55]} />

      {/* QA workstation under dashboard */}
      <QAWorkstation position={[-2.6, 0, -2.25]} rotation={[0, 0.12, 0]} />

      {/* Meeting corner */}
      <MeetingCorner position={[2.7, 0, -1.5]} />
    </group>
  );
};