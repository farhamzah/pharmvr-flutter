import {useRoomEquipment,useEquipmentPreview} from '../../production-kit/roomEquipmentPreview';
import React,{useLayoutEffect,useRef,useState} from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import {usePresentationFrame as useFrame} from '../../../features/player-resume-r01/usePresentationFrame';
import {InteractiveObject} from '../../common/interaction/InteractiveObject';
import {blisterFocus,packingViews,type PackingView,type PackingControls} from '../../production-kit/packingFocus';
import * as THREE from 'three';
import { BlisterHMIPanel } from '../ui/BlisteringPanels';
import { useBlisterStore } from '../../../stores/useBlisterStore';

// ================================================================
// MATERIAL CONSTANTS - Satin/Brushed Stainless (NO MIRROR)
// ================================================================
const MAT = {
  satinSS: { color: '#c0c8ce', metalness: 0.72, roughness: 0.35 },
  brushedDark: { color: '#5a656e', metalness: 0.70, roughness: 0.38 },
  lightPanel: { color: '#d8dde2', metalness: 0.65, roughness: 0.32 },
  doorPanel: { color: '#b5bec6', metalness: 0.68, roughness: 0.40 },
  blackMetal: { color: '#2a2f36', metalness: 0.60, roughness: 0.45 },
  guardFrame: { color: '#3a4250', metalness: 0.55, roughness: 0.42 },
  aluFoil: { color: '#d9dbde', metalness: 0.75, roughness: 0.28 },
  tablet: { color: '#f5ecd9', roughness: 0.65, metalness: 0.05 },
  rubber: { color: '#1a1d22', roughness: 0.92, metalness: 0.05 },
  panelBg: { color: '#0f172a', metalness: 0.20, roughness: 0.55 },
} as const;

// ================================================================
// GLASS GUARD MATERIAL
// ================================================================
const GLASS_GUARD = {
  color: '#d9f5ff',
  transparent: true,
  opacity: 0.10,
  depthWrite: false,
  metalness: 0,
  roughness: 0.05,
};

// PVC Film Material
const PVC_FILM = {
  color: '#bae6fd',
  transparent: true,
  opacity: 0.30,
  roughness: 0.25,
  metalness: 0.05,
};

type BlisterProcessState = 'OFF' | 'READY' | 'FORMING' | 'FEEDING' | 'SEALING' | 'CUTTING' | 'WARNING' | 'COMPLETED';

const isActiveStage = (state: BlisterProcessState, stages: BlisterProcessState[]) => stages.includes(state);

const StationTag: React.FC<{
  lines: string[];
  position: [number, number, number];
  color?: string;
  width?: number;
}> = ({ lines, position, color = '#0f172a', width = 0.48 }) => (
  <group position={position}>
    <RoundedBox args={[width, 0.18 + lines.length * 0.045, 0.018]} radius={0.012}>
      <meshStandardMaterial color="#f8fafc" roughness={0.72} metalness={0.05} />
    </RoundedBox>
    <mesh position={[0, 0.085 + lines.length * 0.022, 0.012]}>
      <boxGeometry args={[width * 0.9, 0.018, 0.008]} />
      <meshStandardMaterial color={color} roughness={0.38} metalness={0.1} />
    </mesh>
    {lines.map((line, index) => (
      <Text
        key={line}
        position={[0, 0.05 - index * 0.045, 0.018]}
        fontSize={index === 0 ? 0.022 : 0.017}
        color={index === 0 ? color : '#334155'}
        fontWeight={index === 0 ? 'bold' : 'normal'}
        maxWidth={width * 0.82}
        textAlign="center"
      >
        {line}
      </Text>
    ))}
  </group>
);

const StageGlow: React.FC<{
  active: boolean;
  position: [number, number, number];
  color: string;
  width?: number;
}> = ({ active, position, color, width = 0.62 }) => (
  <mesh position={position}>
    <boxGeometry args={[width, 0.012, 0.48]} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 0.28 : 0.03} transparent opacity={active ? 0.28 : 0.08} />
  </mesh>
);

// ================================================================
// SUB-COMPONENTS
// ================================================================

/** Machine Base - Long cabinet with access doors and levelling feet */
const MachineBase: React.FC = () => (
  <group>
    {/* Main cabinet body */}
    <mesh position={[0.65, 0.425, 0]}>
      <boxGeometry args={[9.3, 0.85, 1.4]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    {/* Top plate */}
    <mesh position={[0.65, 0.855, 0]}>
      <boxGeometry args={[9.4, 0.01, 1.45]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* 5 Access doors on front */}
    {[-2.8, -1.2, 0.4, 2.0, 3.6].map((x, i) => (
      <group key={`door-${i}`} position={[x, 0.42, 0.71]}>
        <mesh>
          <boxGeometry args={[1.5, 0.7, 0.02]} />
          <meshStandardMaterial {...MAT.doorPanel} />
        </mesh>
        {/* Door handle */}
        <mesh position={[0.55, 0, 0.02]}>
          <boxGeometry args={[0.08, 0.15, 0.03]} />
          <meshStandardMaterial {...MAT.brushedDark} />
        </mesh>
      </group>
    ))}
    {/* Levelling feet - 8 total */}
    {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6, 4.8].map((x, i) => (
      <group key={`foot-${i}`} position={[x, 0, 0.5 * (i % 2 === 0 ? 1 : -1)]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 0.04, 12]} />
          <meshStandardMaterial {...MAT.blackMetal} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.08, 8]} />
          <meshStandardMaterial {...MAT.brushedDark} />
        </mesh>
      </group>
    ))}
  </group>
);

/** Safety Guard - THIN frame bars + nearly invisible glass */
const SafetyGuard:React.FC<{view?:PackingView;open?:boolean}>=({view='overview',open=false})=>{
  const range=blisterFocus[view];
  const sections=view!=='overview'?[{x:range.center-.65,w:range.width-.35}]:[
    { x: -2.5, w: 2.2 },
    { x: -0.4, w: 1.8 },
    { x: 1.5, w: 2.0 },
    { x: 3.7, w: 2.2 },
  ];
  const guardH = 1.2;
  const zFront = 0.72;
  const zBack = -0.72;
  const railCenter=view==='overview'?0:range.center-.65;
  const railWidth=view==='overview'?9.3:range.width-.35;
  const braces=view==='overview'?[-3.6,-1.4,.5,2.5,4.8]:[railCenter-railWidth/2,railCenter+railWidth/2];

  return (
    <group position={[0.65, 1.6, 0]}>
      {/* FRONT: thin frame bars + glass per section */}
      {sections.map((sec, i) => (
        <group key={i} position={[sec.x,guardH/2,zFront]} rotation={[open?-1.08:0,0,0]}><group position={[0,-guardH/2,0]} name="Packing.Primary.Guard">
          {/* Top bar */}
          <mesh position={[0, guardH / 2, 0]}>
            <boxGeometry args={[sec.w, 0.02, 0.02]} />
            <meshStandardMaterial {...MAT.guardFrame} />
          </mesh>
          {/* Bottom bar */}
          <mesh position={[0, -guardH / 2, 0]}>
            <boxGeometry args={[sec.w, 0.02, 0.02]} />
            <meshStandardMaterial {...MAT.guardFrame} />
          </mesh>
          {/* Left post */}
          <mesh position={[-sec.w / 2, 0, 0]}>
            <boxGeometry args={[0.02, guardH, 0.02]} />
            <meshStandardMaterial {...MAT.guardFrame} />
          </mesh>
          {/* Right post */}
          <mesh position={[sec.w / 2, 0, 0]}>
            <boxGeometry args={[0.02, guardH, 0.02]} />
            <meshStandardMaterial {...MAT.guardFrame} />
          </mesh>
          {/* Glass pane - very transparent */}
          <mesh renderOrder={100}>
            <planeGeometry args={[sec.w - 0.04, guardH - 0.04]} />
            <meshStandardMaterial
              color="#d9f5ff"
              transparent
              opacity={0.06}
              depthWrite={false}
              side={THREE.DoubleSide}
              metalness={0}
              roughness={0.05}
            />
          </mesh>
        </group></group>
      ))}

      {/* REAR: thin frame bars + glass per section */}
      {sections.map((sec, i) => (
        <group key={`gr-${i}`} position={[sec.x, 0, zBack]}>
          <mesh position={[0, guardH / 2, 0]}>
            <boxGeometry args={[sec.w, 0.02, 0.02]} />
            <meshStandardMaterial {...MAT.guardFrame} />
          </mesh>
          <mesh position={[0, -guardH / 2, 0]}>
            <boxGeometry args={[sec.w, 0.02, 0.02]} />
            <meshStandardMaterial {...MAT.guardFrame} />
          </mesh>
          <mesh position={[-sec.w / 2, 0, 0]}>
            <boxGeometry args={[0.02, guardH, 0.02]} />
            <meshStandardMaterial {...MAT.guardFrame} />
          </mesh>
          <mesh position={[sec.w / 2, 0, 0]}>
            <boxGeometry args={[0.02, guardH, 0.02]} />
            <meshStandardMaterial {...MAT.guardFrame} />
          </mesh>
          <mesh renderOrder={100}>
            <planeGeometry args={[sec.w - 0.04, guardH - 0.04]} />
            <meshStandardMaterial
              color="#d9f5ff"
              transparent
              opacity={0.05}
              depthWrite={false}
              side={THREE.DoubleSide}
              metalness={0}
              roughness={0.05}
            />
          </mesh>
        </group>
      ))}

      {/* Top horizontal rail (front) */}
      <mesh position={[railCenter,guardH/2,zFront]}>
        <boxGeometry args={[railWidth,.025,.025]}/>
        <meshStandardMaterial {...MAT.guardFrame} />
      </mesh>
      {/* Top horizontal rail (back) */}
      <mesh position={[railCenter,guardH/2,zBack]}>
        <boxGeometry args={[railWidth,.025,.025]}/>
        <meshStandardMaterial {...MAT.guardFrame} />
      </mesh>
      {/* Cross beams connecting front to back on top */}
      {braces.map((x,i)=>(
        <mesh key={`cross-${i}`} position={[x, guardH / 2, 0]}>
          <boxGeometry args={[0.02, 0.02, 1.44]} />
          <meshStandardMaterial {...MAT.guardFrame} />
        </mesh>
      ))}
    </group>
  );
};

/** PVC Film Unwind Section with guide rollers */
const PVCUnwindSection: React.FC<{
  rollRef: React.RefObject<THREE.Mesh>;
  processState: BlisterProcessState;
}> = ({ rollRef, processState }) => (
  <group position={[-3.5, 1.6, 0]}>
    <StageGlow active={isActiveStage(processState, ['FORMING'])} position={[0.5, -0.59, 0]} color="#38bdf8" width={1.55} />
    {/* Roll holder brackets (left/right) */}
    <mesh position={[0, 0.4, -0.28]}>
      <boxGeometry args={[0.06, 0.12, 0.05]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    <mesh position={[0, 0.4, 0.28]}>
      <boxGeometry args={[0.06, 0.12, 0.05]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* Spindle shaft */}
    <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.6, 10]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>

    {/* PVC Film Roll - with stripe markers so rotation is visible */}
    <group ref={rollRef as any} position={[0,.4,0]} name="Packing.Primary.FilmRoll">
      {/* Main roll body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.5, 24]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.45} roughness={0.25} metalness={0.05} />
      </mesh>
      {/* Roll core */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.52, 12]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Rotation marker stripes (so you can SEE it spinning) */}
      <mesh position={[0.24, 0, 0]}>
        <boxGeometry args={[0.02, 0.015, 0.48]} />
        <meshStandardMaterial color="#7dd3fc" roughness={0.3} />
      </mesh>
      <mesh position={[-0.24, 0, 0]}>
        <boxGeometry args={[0.02, 0.015, 0.48]} />
        <meshStandardMaterial color="#7dd3fc" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <boxGeometry args={[0.015, 0.02, 0.48]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.24, 0]}>
        <boxGeometry args={[0.015, 0.02, 0.48]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.3} />
      </mesh>
    </group>

    {/* Guide rollers - horizontal, aligned along Z axis, descending path */}
    {/* Roller 1: just below roll, film exits from bottom of roll */}
    <mesh position={[0.15, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 0.5, 12]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    {/* Roller 2: lower right, redirecting film rightward */}
    <mesh position={[0.5, -0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 0.5, 12]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    {/* Roller 3: further right, almost at track level */}
    <mesh position={[1.0, -0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 0.5, 12]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    {/* Roller 4: at track level, entering forming station */}
    <mesh position={[1.5, -0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 0.5, 12]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>

    {/* PVC Film path - thin 3D box strips following rollers (like real film ribbon) */}
    {/* Strip: roll bottom to roller 1 */}
    <mesh position={[0.07, 0.17, 0]} rotation={[0, 0, -1.2]}>
      <boxGeometry args={[0.28, 0.002, 0.42]} />
      <meshStandardMaterial color="#bae6fd" transparent opacity={0.35} roughness={0.25} metalness={0.05} />
    </mesh>
    {/* Strip: roller 1 to roller 2 */}
    <mesh position={[0.32, -0.15, 0]} rotation={[0, 0, -0.5]}>
      <boxGeometry args={[0.4, 0.002, 0.42]} />
      <meshStandardMaterial color="#bae6fd" transparent opacity={0.35} roughness={0.25} metalness={0.05} />
    </mesh>
    {/* Strip: roller 2 to roller 3 */}
    <mesh position={[0.75, -0.35, 0]} rotation={[0, 0, -0.38]}>
      <boxGeometry args={[0.55, 0.002, 0.42]} />
      <meshStandardMaterial color="#bae6fd" transparent opacity={0.35} roughness={0.25} metalness={0.05} />
    </mesh>
    {/* Strip: roller 3 to roller 4 (entering forming) */}
    <mesh position={[1.25, -0.52, 0]} rotation={[0, 0, -0.28]}>
      <boxGeometry args={[0.55, 0.002, 0.42]} />
      <meshStandardMaterial color="#bae6fd" transparent opacity={0.35} roughness={0.25} metalness={0.05} />
    </mesh>

    {/* Label */}
    <StationTag
      lines={['PVC/PVDC', 'FORMING FILM']}
      position={[0, 0.82, 0.28]}
      color="#0284c7"
      width={0.54}
    />
  </group>
);

/** Forming Station with heated plate */
const FormingStation: React.FC<{
  plateRef: React.RefObject<THREE.Group>;
  processState: BlisterProcessState;
}> = ({ plateRef, processState }) => (
  <group position={[-1.6, 0.86, 0]}>
    <StageGlow active={isActiveStage(processState, ['FORMING'])} position={[0, 0.075, 0]} color="#38bdf8" />
    {/* Lower mold plate (static, sits on track level) */}
    <mesh position={[0, 0.02, 0]}>
      <boxGeometry args={[0.5, 0.06, 0.5]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    {/* Cavity pattern on lower mold (2x5 dimples) */}
    {Array.from({ length: 2 }).map((_, row) =>
      Array.from({ length: 5 }).map((_, col) => (
        <mesh
          key={`lmold-${row}-${col}`}
          position={[(col - 2) * 0.08, 0.055, (row - 0.5) * 0.15]}
          rotation={[Math.PI, 0, 0]}
        >
          <sphereGeometry args={[0.025, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#3a3f48" roughness={0.6} metalness={0.4} />
        </mesh>
      ))
    )}

    {/* 4 Guide posts (chrome-like pillars) */}
    {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].map((p, i) => (
      <mesh key={`gp-${i}`} position={[p[0], 0.35, p[1]]}>
        <cylinderGeometry args={[0.015, 0.015, 0.65, 12]} />
        <meshStandardMaterial {...MAT.lightPanel} />
      </mesh>
    ))}

    {/* Upper heated forming plate (animated up/down) */}
    <group ref={plateRef} position={[0,.15,0]} name="Packing.Primary.FormingTool">
      <mesh>
        <boxGeometry args={[0.45, 0.06, 0.45]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Heating element (orange glow when running) */}
      <mesh position={[0, -0.035, 0]}>
        <boxGeometry args={[0.4, 0.01, 0.4]} />
        <meshStandardMaterial color="#e65100" emissive="#ff6d00" emissiveIntensity={0.5} roughness={0.7} />
      </mesh>
      {/* Forming punch tips (match cavity pattern) */}
      {Array.from({ length: 2 }).map((_, row) =>
        Array.from({ length: 5 }).map((_, col) => (
          <mesh
            key={`punch-${row}-${col}`}
            position={[(col - 2) * 0.08, -0.04, (row - 0.5) * 0.15]}
          >
            <cylinderGeometry args={[0.02, 0.015, 0.03, 8]} />
            <meshStandardMaterial color="#4a5060" roughness={0.5} metalness={0.5} />
          </mesh>
        ))
      )}
    </group>

    {/* Pneumatic cylinder on top */}
    <mesh position={[0, 0.55, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 0.2, 12]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    {/* Cylinder end cap */}
    <mesh position={[0, 0.66, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* Piston rod */}
    <mesh position={[0, 0.38, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 0.25, 8]} />
      <meshStandardMaterial {...MAT.lightPanel} />
    </mesh>

    {/* Air hoses */}
    <mesh position={[0.06, 0.6, 0.04]} rotation={[0.3, 0, 0.2]}>
      <cylinderGeometry args={[0.006, 0.006, 0.15, 6]} />
      <meshStandardMaterial color="#1a1a2e" roughness={0.8} />
    </mesh>

    {/* Station label */}
    <StationTag
      lines={['FORMING', 'STATION']}
      position={[0, -0.1, 0.31]}
      color="#0284c7"
      width={0.46}
    />
  </group>
);

/** Tablet Feeder Section with hopper and vibrating dispenser */
/** Tablet Feeder Section - Hopper + vibratory chute + distribution track to pocket */
/** ROTATED 180° (viewed from top) - entire assembly */
const TabletFeederSection: React.FC<{
  vibratorRef: React.RefObject<THREE.Group>;
  processState: BlisterProcessState;
}> = ({ vibratorRef, processState }) => (
  <group position={[0, 0, 0]} rotation={[0, Math.PI, 0]}>
    <StageGlow active={isActiveStage(processState, ['FEEDING'])} position={[0, 0.95, 0]} color="#fb7185" width={0.78} />
    {/* ============ SUPPORT FRAME (connects hopper to machine base) ============ */}
    {/* Left vertical frame post */}
    <mesh position={[-0.18, 1.35, -0.15]}>
      <boxGeometry args={[0.03, 0.9, 0.03]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    {/* Right vertical frame post */}
    <mesh position={[0.18, 1.35, -0.15]}>
      <boxGeometry args={[0.03, 0.9, 0.03]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    {/* Top horizontal frame bar */}
    <mesh position={[0, 1.8, -0.15]}>
      <boxGeometry args={[0.4, 0.025, 0.03]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* Mid horizontal brace */}
    <mesh position={[0, 1.3, -0.15]}>
      <boxGeometry args={[0.4, 0.02, 0.03]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>

    {/* ============ A. HOPPER (ENLARGED - mounted on frame) ============ */}
    <group position={[0,1.65,0]} name="Packing.Primary.Hopper">
      {/* Hopper body - conical frustum (LARGER) */}
      <mesh>
        <cylinderGeometry args={[0.25, 0.08, 0.5, 24]} />
        <meshStandardMaterial {...MAT.satinSS} />
      </mesh>
      {/* Top rim */}
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.03, 24]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Lid */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.012, 24]} />
        <meshStandardMaterial {...MAT.lightPanel} />
      </mesh>
      {/* Bottom outlet nozzle */}
      <mesh position={[0, -0.28, 0]}>
        <cylinderGeometry args={[0.06, 0.05, 0.08, 16]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Clamp ring at outlet */}
      <mesh position={[0, -0.24, 0]}>
        <torusGeometry args={[0.065, 0.008, 8, 20]} />
        <meshStandardMaterial {...MAT.satinSS} />
      </mesh>
      {/* Tablets inside hopper (more tablets) */}
      {[
        [0.06, 0.08, 0.03], [-0.05, 0.12, -0.03], [0.02, 0.0, -0.05],
        [-0.08, 0.05, 0.02], [0.03, 0.15, 0.05], [-0.02, -0.03, 0.06],
        [0.08, 0.1, -0.02], [-0.06, 0.18, 0.03], [0.04, 0.06, -0.04],
        [-0.07, 0.14, 0.04], [0.05, 0.02, 0.02], [-0.04, 0.09, -0.05],
      ].map((pos, i) => (
        <mesh key={`ht-${i}`} position={pos as [number, number, number]} scale={[1, 0.45, 1]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshStandardMaterial color="#fb7185" roughness={0.4} />
        </mesh>
      ))}
    </group>

    {/* ============ B. PIRINGAN BESAR PENAMPUNG (Large receiving plate below hopper) ============ */}
    <group position={[0, 1.3, 0]}>
      {/* Main circular plate - LARGE */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.02, 32]} />
        <meshStandardMaterial {...MAT.satinSS} />
      </mesh>
      {/* Raised rim to contain tablets */}
      <mesh rotation={[0, 0, 0]}>
        <torusGeometry args={[0.21, 0.012, 10, 32]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Support brackets (4 corners) */}
      {[[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].map((pos, i) => (
        <mesh key={`bracket-${i}`} position={[pos[0], -0.04, pos[1]]}>
          <boxGeometry args={[0.025, 0.06, 0.025]} />
          <meshStandardMaterial {...MAT.brushedDark} />
        </mesh>
      ))}
      {/* Tablets on receiving plate (scattered) */}
      {[
        [0.05, 0.018, 0.03], [-0.04, 0.018, -0.05], [0.08, 0.018, -0.03],
        [-0.07, 0.018, 0.05], [0.02, 0.018, 0.08], [-0.06, 0.018, 0.02],
        [0.09, 0.018, 0.06], [-0.03, 0.018, -0.08], [0.06, 0.018, -0.07],
        [-0.08, 0.018, -0.04], [0.04, 0.018, 0.05], [-0.05, 0.018, 0.07],
        [0.07, 0.018, 0.02], [-0.02, 0.018, 0.06], [0.03, 0.018, -0.06],
      ].map((pos, i) => (
        <mesh key={`plate-tab-${i}`} position={pos as [number, number, number]} scale={[1, 0.45, 1]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshStandardMaterial color="#fb7185" roughness={0.4} />
        </mesh>
      ))}
      {/* Outlet chute from plate edge to feeder (angled downward) */}
      <mesh position={[0, -0.08, 0.18]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.12, 0.015, 0.15]} />
        <meshStandardMaterial {...MAT.satinSS} />
      </mesh>
      {/* Side walls of outlet chute */}
      <mesh position={[-0.055, -0.08, 0.18]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.01, 0.03, 0.15]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      <mesh position={[0.055, -0.08, 0.18]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.01, 0.03, 0.15]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
    </group>

    {/* ============ C. CONNECTOR TUBE (plate outlet to feeder inlet) ============ */}
    <mesh position={[0, 1.18, 0.24]} rotation={[0.3, 0, 0]}>
      <cylinderGeometry args={[0.04, 0.035, 0.12, 12]} />
      <meshStandardMaterial color="#64748b" roughness={0.7} metalness={0.3} />
    </mesh>

    {/* ============ C. VIBRATORY FEEDER (angled from hopper down to web) ============ */}
    <group ref={vibratorRef} position={[0, 1.15, 0.08]}>
      {/* Vibration motor box */}
      <mesh position={[0, 0, -0.12]}>
        <boxGeometry args={[0.2, 0.05, 0.08]} />
        <meshStandardMaterial {...MAT.blackMetal} />
      </mesh>
      {/* Feeder tray (angled down toward web at Y=0.92) */}
      <mesh position={[0, -0.08, 0.08]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.22, 0.012, 0.25]} />
        <meshStandardMaterial {...MAT.satinSS} />
      </mesh>
      {/* Left side rail */}
      <mesh position={[-0.1, -0.06, 0.08]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.008, 0.025, 0.25]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Right side rail */}
      <mesh position={[0.1, -0.06, 0.08]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.008, 0.025, 0.25]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Center divider (creates 2 tablet lanes) */}
      <mesh position={[0, -0.065, 0.08]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.005, 0.02, 0.25]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Tablets on feeder tray (2 lanes, 3 per lane) */}
      {[-0.04, 0.04].map((x) =>
        [0.02, 0.07, 0.12].map((z, j) => (
          <mesh key={`ft-${x}-${j}`} position={[x, -0.07, z]} rotation={[0.35, 0, 0]} scale={[1, 0.45, 1]}>
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshStandardMaterial color="#fb7185" roughness={0.4} />
          </mesh>
        ))
      )}
    </group>

    {/* ============ D. DISTRIBUTION TRACK (feeder to forming pocket) ============ */}
    <group position={[0, 0.98, 0.22]}>
      {/* Track base (connects feeder exit to web level) */}
      <mesh position={[0, -0.02, 0]} rotation={[0.6, 0, 0]}>
        <boxGeometry args={[0.2, 0.01, 0.14]} />
        <meshStandardMaterial {...MAT.satinSS} />
      </mesh>
      {/* 2 guide channels aligned with cavity columns */}
      <mesh position={[-0.05, -0.02, 0]} rotation={[0.6, 0, 0]}>
        <boxGeometry args={[0.005, 0.018, 0.14]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      <mesh position={[0.05, -0.02, 0]} rotation={[0.6, 0, 0]}>
        <boxGeometry args={[0.005, 0.018, 0.14]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Tablets sliding down distribution track */}
      {[-0.025, 0.025].map((x, xi) => (
        <mesh key={`dt-${xi}`} position={[x, -0.025, 0.04]} rotation={[0.6, 0, 0]} scale={[1, 0.45, 1]}>
          <sphereGeometry args={[0.011, 8, 8]} />
          <meshStandardMaterial color="#fb7185" roughness={0.4} />
        </mesh>
      ))}
    </group>
    <StationTag
      lines={['TABLET FEEDER', 'POCKET FILLING']}
      position={[0, 1.08, -0.36]}
      color="#be123c"
      width={0.62}
    />
  </group>
);

const blisterCavities: [number,number][] = Array.from({length:12},(_,index)=>[
  (Math.floor(index/6)-0.5)*0.1,(index%6-2.5)*0.055,
]);

/** Share geometry and material across a row of identical pockets in the Gallery. */
function GalleryPocketInstances({y,rotationX=0,scaleY=1,skip,children}:{
  y:number;rotationX?:number;scaleY?:number;skip?:number;children:React.ReactNode;
}){
  const mesh=useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(()=>{
    if(!mesh.current)return;
    const transform=new THREE.Object3D();
    transform.rotation.x=rotationX;
    blisterCavities.forEach(([x,z],index)=>{
      transform.scale.set(index===skip?0:1,index===skip?0:scaleY,index===skip?0:1);
      transform.position.set(x,y,z);
      transform.updateMatrix();
      mesh.current!.setMatrixAt(index,transform.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate=true;
    mesh.current.computeBoundingSphere();
  },[y,rotationX,scaleY,skip]);
  return <instancedMesh ref={mesh} args={[undefined,undefined,blisterCavities.length]}>{children}</instancedMesh>;
}

const WEB_START=-1.6,WEB_END=5;
const WEB_COUNT=11;

function WebTrack({segmentsRef,view,emptyPocket=false}:{segmentsRef:React.RefObject<THREE.Group>;view:PackingView;emptyPocket?:boolean}){
  const area=blisterFocus[view];
  const start=Math.max(WEB_START,area.center-area.width/2);
  const end=Math.min(WEB_END,area.center+area.width/2);
  const width=end-start,center=(start+end)/2;
  return <group position={[0,.92,0]} name="Packing.Primary.Track">
    <mesh position={[center,-.026,0]}><boxGeometry args={[width,.022,.48]}/><meshStandardMaterial {...MAT.lightPanel}/></mesh>
    {[-.229,.229].map(z=><mesh key={z} position={[center,.004,z]}>
     <boxGeometry args={[width,.027,.027]}/><meshStandardMaterial {...MAT.brushedDark}/>
    </mesh>)}
    <group ref={segmentsRef} name="Packing.Primary.Web">
     {Array.from({length:WEB_COUNT},(_,index)=><group key={index} position={[WEB_START+(index+.5)*(WEB_END-WEB_START)/WEB_COUNT,0,0]}>
      <mesh position={[0,.008,0]} name="film">
       <boxGeometry args={[.60,.004,.398]}/><meshStandardMaterial {...PVC_FILM} opacity={.62}/>
      </mesh>
      <group name="pockets">
       <GalleryPocketInstances y={.012} rotationX={Math.PI/2}>
        <torusGeometry args={[.020,.004,5,12]}/><meshStandardMaterial color="#67b3ca" metalness={.16} roughness={.33}/>
       </GalleryPocketInstances>
      </group>
      <group name="tablets">
       <GalleryPocketInstances y={.019} scaleY={.42} skip={emptyPocket&&index===4?7:undefined}>
        <sphereGeometry args={[.018,10,8]}/><meshStandardMaterial color="#f0dfb9" roughness={.54}/>
       </GalleryPocketInstances>
      </group>
      <mesh position={[0,.028,0]} name="foil">
       <boxGeometry args={[.60,.006,.396]}/><meshStandardMaterial {...MAT.aluFoil}/>
      </mesh>
     </group>)}
    </group>
  </group>;
}

/** Alu Foil Unwind Section */
const FoilUnwindSection: React.FC<{
  rollRef: React.RefObject<THREE.Mesh>;
  processState: BlisterProcessState;
}> = ({ rollRef, processState }) => (
  <group position={[1.3, 1.6, 0]}>
    <StageGlow active={isActiveStage(processState, ['SEALING'])} position={[0.35, -0.58, 0]} color="#f97316" width={1.2} />
    {/* Roll holder brackets */}
    <mesh position={[0, 0.5, -0.25]}>
      <boxGeometry args={[0.06, 0.1, 0.05]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    <mesh position={[0, 0.5, 0.25]}>
      <boxGeometry args={[0.06, 0.1, 0.05]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* Spindle shaft */}
    <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.018, 0.018, 0.55, 10]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>

    {/* Alu Foil Roll - group with stripe markers */}
    <group ref={rollRef as any} position={[0,.5,0]} name="Packing.Primary.FoilRoll">
      {/* Main roll body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.42, 24]} />
        <meshStandardMaterial {...MAT.aluFoil} />
      </mesh>
      {/* Roll core */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.44, 12]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Rotation marker stripes */}
      <mesh position={[0.17, 0, 0]}>
        <boxGeometry args={[0.02, 0.012, 0.4]} />
        <meshStandardMaterial color="#b0b8c0" roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh position={[-0.17, 0, 0]}>
        <boxGeometry args={[0.02, 0.012, 0.4]} />
        <meshStandardMaterial color="#b0b8c0" roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <boxGeometry args={[0.012, 0.02, 0.4]} />
        <meshStandardMaterial color="#a0a8b0" roughness={0.3} metalness={0.6} />
      </mesh>
    </group>

    {/* Guide roller 1 - just below roll */}
    <mesh position={[0.15, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.42, 10]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    {/* Guide roller 2 - directing toward sealing */}
    <mesh position={[0.4, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.42, 10]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    {/* Guide roller 3 - at web level entry to sealing */}
    <mesh position={[0.6, -0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 0.42, 10]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>

    {/* Foil ribbon path - continuous thin strips from roll down to sealing station */}
    {/* Strip 1: roll bottom to roller 1 */}
    <mesh position={[0.07, 0.36, 0]} rotation={[0, 0, -1.2]}>
      <boxGeometry args={[0.3, 0.002, 0.38]} />
      <meshStandardMaterial {...MAT.aluFoil} />
    </mesh>
    {/* Strip 2: roller 1 to roller 2 (continuous, no gap) */}
    <mesh position={[0.27, 0.08, 0]} rotation={[0, 0, -0.75]}>
      <boxGeometry args={[0.32, 0.002, 0.38]} />
      <meshStandardMaterial {...MAT.aluFoil} />
    </mesh>
    {/* Strip 3: roller 2 to roller 3 */}
    <mesh position={[0.5, -0.22, 0]} rotation={[0, 0, -0.75]}>
      <boxGeometry args={[0.38, 0.002, 0.38]} />
      <meshStandardMaterial {...MAT.aluFoil} />
    </mesh>
    {/* Strip 4: roller 3 down to sealing station level (X=2.0 relative = 0.7 from group) */}
    <mesh position={[0.65, -0.55, 0]} rotation={[0, 0, -0.6]}>
      <boxGeometry args={[0.3, 0.002, 0.38]} />
      <meshStandardMaterial {...MAT.aluFoil} />
    </mesh>

    <StationTag
      lines={['ALU FOIL', 'LIDDING ROLL']}
      position={[0, 0.82, 0.26]}
      color="#475569"
      width={0.52}
    />
  </group>
);

/** Heat Sealing Station */
const HeatSealingStation: React.FC<{
  headRef: React.RefObject<THREE.Group>;
  processState: BlisterProcessState;
}> = ({ headRef, processState }) => (
  <group position={[2.0, 0.86, 0]}>
    <StageGlow active={isActiveStage(processState, ['SEALING'])} position={[0, 0.075, 0]} color="#f97316" />
    {/* Lower support plate (static) */}
    <mesh position={[0, 0.02, 0]}>
      <boxGeometry args={[0.5, 0.06, 0.5]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>

    {/* 4 Guide posts */}
    {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map((p, i) => (
      <mesh key={`sp-${i}`} position={[p[0], 0.35, p[1]]}>
        <cylinderGeometry args={[0.015, 0.015, 0.65, 12]} />
        <meshStandardMaterial {...MAT.lightPanel} />
      </mesh>
    ))}

    {/* Upper heated sealing head (animated up/down) */}
    <group ref={headRef} position={[0,.2,0]} name="Packing.Primary.SealTool">
      <mesh>
        <boxGeometry args={[0.42, 0.07, 0.42]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Heating surface (red glow) */}
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[0.38, 0.01, 0.38]} />
        <meshStandardMaterial color="#cc2200" emissive="#ff3300" emissiveIntensity={0.6} roughness={0.7} />
      </mesh>
      {/* Sealing pattern (grid lines) */}
      {[-0.12, 0, 0.12].map((x, i) => (
        <mesh key={`seal-line-${i}`} position={[x, -0.038, 0]}>
          <boxGeometry args={[0.005, 0.005, 0.36]} />
          <meshStandardMaterial color="#ff6600" emissive="#ff4400" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>

    {/* Pneumatic cylinder */}
    <mesh position={[0, 0.55, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 0.2, 12]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    <mesh position={[0, 0.66, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* Piston rod */}
    <mesh position={[0, 0.38, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 0.25, 8]} />
      <meshStandardMaterial {...MAT.lightPanel} />
    </mesh>

    {/* Temperature sensor probe */}
    <mesh position={[0.28, 0.3, 0.2]} rotation={[0, 0, -0.3]}>
      <cylinderGeometry args={[0.008, 0.008, 0.12, 6]} />
      <meshStandardMaterial color="#555" roughness={0.5} metalness={0.5} />
    </mesh>

    <StationTag
      lines={['HEAT SEALING', '145 C']}
      position={[0, -0.1, 0.31]}
      color="#c2410c"
      width={0.52}
    />
  </group>
);

/** Coding Station with print head */
const CodingStation: React.FC<{
  headRef: React.RefObject<THREE.Group>;
  processState: BlisterProcessState;
}> = ({ headRef, processState }) => (
  <group position={[3.6, 0.86, 0]}>
    <StageGlow active={isActiveStage(processState, ['CUTTING', 'COMPLETED'])} position={[0, 0.075, 0]} color="#22c55e" width={0.56} />
    {/* Mounting bracket (small, not a big box) */}
    <mesh position={[0, 0.35, -0.2]}>
      <boxGeometry args={[0.08, 0.5, 0.08]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* Horizontal arm */}
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[0.08, 0.04, 0.35]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* Print head (pulsing) */}
    <group ref={headRef} position={[0, 0.12, 0]}>
      <mesh>
        <boxGeometry args={[0.15, 0.08, 0.25]} />
        <meshStandardMaterial {...MAT.blackMetal} />
      </mesh>
      {/* Ink nozzle plate */}
      <mesh position={[0, -0.045, 0]}>
        <boxGeometry args={[0.12, 0.01, 0.22]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.8} metalness={0.2} />
      </mesh>
      {/* LED indicator */}
      <mesh position={[0.06, 0.03, 0.126]}>
        <sphereGeometry args={[0.008, 8, 8]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.8} />
      </mesh>
    </group>
    {/* Vertical guide rods */}
    <mesh position={[0.06, 0.3, 0]}>
      <cylinderGeometry args={[0.008, 0.008, 0.4, 8]} />
      <meshStandardMaterial {...MAT.lightPanel} />
    </mesh>
    <mesh position={[-0.06, 0.3, 0]}>
      <cylinderGeometry args={[0.008, 0.008, 0.4, 8]} />
      <meshStandardMaterial {...MAT.lightPanel} />
    </mesh>
    <mesh position={[0.18, 0.015, -0.16]} rotation={[-Math.PI / 2, 0, 0]}>
      <boxGeometry args={[0.24, 0.002, 0.1]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.8} />
    </mesh>
    <Text position={[0.18, 0.031, -0.16]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.018} color="#0f172a" fontWeight="bold">
      LOT BLST-001
    </Text>
    <StationTag
      lines={['CODING', 'LOT PRINT']}
      position={[0, -0.08, 0.25]}
      color="#0369a1"
      width={0.44}
    />
  </group>
);

/** Cutting Station with die */
const CuttingStation: React.FC<{
  dieRef: React.RefObject<THREE.Group>;
  processState: BlisterProcessState;
}> = ({ dieRef, processState }) => (
  <group position={[4.3, 0.86, 0]}>
    <StageGlow active={isActiveStage(processState, ['CUTTING', 'COMPLETED'])} position={[0, 0.075, 0]} color="#22c55e" width={0.62} />
    {/* Lower cutting bed */}
    <mesh position={[0, 0.02, 0]}>
      <boxGeometry args={[0.4, 0.06, 0.45]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>

    {/* 4 Guide posts */}
    {[[-0.16, -0.18], [0.16, -0.18], [-0.16, 0.18], [0.16, 0.18]].map((p, i) => (
      <mesh key={`cp-${i}`} position={[p[0], 0.3, p[1]]}>
        <cylinderGeometry args={[0.012, 0.012, 0.55, 8]} />
        <meshStandardMaterial {...MAT.lightPanel} />
      </mesh>
    ))}

    {/* Cutting die (animated up/down) */}
    <group ref={dieRef} position={[0,.1,0]} name="Packing.Primary.CuttingTool">
      <mesh>
        <boxGeometry args={[0.32, 0.08, 0.4]} />
        <meshStandardMaterial {...MAT.blackMetal} />
      </mesh>
      {/* Cutting blade edge (shiny) */}
      <mesh position={[0, -0.045, 0]}>
        <boxGeometry args={[0.3, 0.005, 0.38]} />
        <meshStandardMaterial color="#e0e0e0" metalness={0.7} roughness={0.15} />
      </mesh>
      {/* Blade pattern (cut lines) */}
      {[-0.1, 0, 0.1].map((x, i) => (
        <mesh key={`blade-${i}`} position={[x, -0.048, 0]}>
          <boxGeometry args={[0.003, 0.008, 0.36]} />
          <meshStandardMaterial color="#ccc" metalness={0.8} roughness={0.1} />
        </mesh>
      ))}
    </group>

    {/* Pneumatic cylinder */}
    <mesh position={[0, 0.5, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 0.2, 12]} />
      <meshStandardMaterial {...MAT.satinSS} />
    </mesh>
    <mesh position={[0, 0.61, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>

    {/* Waste chute */}
    <mesh position={[0.22, -0.05, 0.33]} rotation={[0.45, 0, 0]}>
      <boxGeometry args={[0.18, 0.025, 0.22]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>

    <StationTag
      lines={['CUTTING', 'PERFORATION']}
      position={[0, -0.1, 0.31]}
      color="#15803d"
      width={0.54}
    />
  </group>
);

/** Output Conveyor with finished blister cards */
const OutputConveyor: React.FC<{
  cardsRef: React.RefObject<THREE.Group>;
  processState: BlisterProcessState;
}> = ({ cardsRef, processState }) => (
  <group position={[5.2,.86,0]} name="Packing.Primary.OutputBelt">
    <StageGlow active={isActiveStage(processState, ['CUTTING', 'COMPLETED'])} position={[0, 0.035, 0]} color="#22c55e" width={0.96} />
    {/* Conveyor frame */}
    <mesh position={[0, -0.05, 0]}>
      <boxGeometry args={[1.0, 0.06, 0.5]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* Conveyor belt surface */}
    <mesh position={[0, -0.01, 0]}>
      <boxGeometry args={[0.95, 0.02, 0.45]} />
      <meshStandardMaterial {...MAT.rubber} />
    </mesh>
    {/* Side rails */}
    {[-0.24, 0.24].map((z) => (
      <mesh key={`rail-${z}`} position={[0, 0.02, z]}>
        <boxGeometry args={[1.0, 0.06, 0.02]} />
        <meshStandardMaterial {...MAT.satinSS} />
      </mesh>
    ))}
    {/* Moving finished blister cards */}
    <group ref={cardsRef}>
      {Array.from({ length: 4 }).map((_, i) => (
        <group key={`card-${i}`} position={[-0.3 + i * 0.25, 0.02, 0]}>
          {/* Card base */}
          <mesh>
            <boxGeometry args={[0.18, 0.015, 0.35]} />
            <meshStandardMaterial {...MAT.aluFoil} />
          </mesh>
          {/* Blister bumps */}
          {Array.from({ length: 2 }).map((_, row) =>
            Array.from({ length: 5 }).map((_, col) => (
              <mesh key={`bump-${row}-${col}`} position={[(col - 2) * 0.03, 0.01, (row - 0.5) * 0.1]}>
                <sphereGeometry args={[0.012, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial {...PVC_FILM} />
              </mesh>
            ))
          )}
        </group>
      ))}
    </group>
    <group position={[0.52, -0.12, -0.38]}>
      <mesh>
        <boxGeometry args={[0.62, 0.09, 0.34]} />
        <meshStandardMaterial {...MAT.satinSS} />
      </mesh>
      <Text position={[0, 0.055, 0.18]} fontSize={0.025} color="#15803d" fontWeight="bold">
        FINISHED BLISTER TRAY
      </Text>
    </group>
  </group>
);

/** Accepted/Reject Bins */
const AcceptedRejectArea: React.FC<{ processState: BlisterProcessState }> = ({ processState }) => (
  <group position={[5.85, 0.86, 0]}>
    {/* Accepted bin */}
    <group position={[0, -0.1, -0.25]}>
      <mesh>
        <boxGeometry args={[0.4, 0.35, 0.35]} />
        <meshStandardMaterial {...MAT.satinSS} />
      </mesh>
      <Text
        position={[0, 0.18, 0.18]}
        fontSize={0.04}
        color="#22c55e"
        fontWeight="bold"
      >
        ACCEPTED
      </Text>
      {/* Green indicator */}
      <mesh position={[0, 0.2, 0.175]}>
        <circleGeometry args={[0.02, 12]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.5} />
      </mesh>
    </group>
    {/* Reject bin */}
    <group position={[0, -0.1, 0.25]}>
      <mesh>
        <boxGeometry args={[0.4, 0.35, 0.35]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      <Text
        position={[0, 0.18, 0.18]}
        fontSize={0.04}
        color="#ef4444"
        fontWeight="bold"
      >
        REJECT
      </Text>
      {/* Red indicator */}
      <mesh position={[0, 0.2, 0.175]}>
        <circleGeometry args={[0.02, 12]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={processState === 'WARNING' ? 1.1 : 0.35} />
      </mesh>
      <group position={[0.02, 0.12, -0.04]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.18, 0.012, 0.12]} />
          <meshStandardMaterial {...MAT.aluFoil} />
        </mesh>
        <Text position={[0, 0.012, 0]} fontSize={0.015} color="#ef4444" fontWeight="bold">
          SAMPLE
        </Text>
      </group>
    </group>
    {/* Diverter gate */}
    <mesh position={[-0.25, 0.05, 0]} rotation={[0, 0, 0.2]}>
      <boxGeometry args={[0.15, 0.02, 0.12]} />
      <meshStandardMaterial {...MAT.blackMetal} />
    </mesh>
  </group>
);

/** HMI Control Panel mounted on arm */
const HMIControlPanel:React.FC<{controls?:PackingControls;x?:number;focused?:boolean}>=({controls,x=3.3,focused=false})=>(
  <group position={[x,focused ? .55 : 1.4,focused ? .90 : .76]} scale={focused ? .79 : 1}>
    {/* Mounting arm */}
    <mesh position={[0, -0.3, -0.15]} rotation={[0.4, 0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 0.5, 8]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* Arm joint */}
    <mesh position={[0, -0.55, -0.3]}>
      <sphereGeometry args={[0.04, 8, 8]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* Panel housing */}
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[1.3, 0.8, 0.06]} />
      <meshStandardMaterial {...MAT.panelBg} />
    </mesh>
    {/* Panel frame */}
    <mesh position={[0, 0, -0.01]}>
      <boxGeometry args={[1.35, 0.85, 0.04]} />
      <meshStandardMaterial {...MAT.brushedDark} />
    </mesh>
    {/* HMI Screen content */}
    <group position={[0, 0, 0.035]}>
      <BlisterHMIPanel controls={controls}/>
    </group>
  </group>
);

/** Status Tower with R/Y/G lights */
const StatusTower: React.FC<{ status: string }> = ({ status }) => {
  const isRunning = status === 'RUNNING';
  const isStarting = status === 'STARTING';
  const isError = status === 'ERROR';
  const isStopping = status === 'STOPPING';

  return (
    <group position={[3.3, 2.3, 0]}>
      {/* Tower pole */}
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.6, 8]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
      {/* Green light */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.07, 16]} />
        <meshStandardMaterial
          color="#22c55e"
          emissive="#22c55e"
          emissiveIntensity={isRunning ? 1.2 : 0.05}
          roughness={0.35}
        />
      </mesh>
      {/* Yellow light */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.07, 16]} />
        <meshStandardMaterial
          color="#eab308"
          emissive="#eab308"
          emissiveIntensity={isStarting || isStopping ? 1.2 : 0.05}
          roughness={0.35}
        />
      </mesh>
      {/* Red light */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.07, 16]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={isError ? 1.2 : 0.05}
          roughness={0.35}
        />
      </mesh>
      {/* Top cap */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.02, 0.038, 0.02, 12]} />
        <meshStandardMaterial {...MAT.blackMetal} />
      </mesh>
    </group>
  );
};

/** Support Equipment - batch card, SOP panel, cleaning/calibration tags, e-stops */
const SupportEquipment: React.FC = () => {
  const preview=useEquipmentPreview();
  return (
  <group>
    {/* Batch Card holder */}
    <group position={[-2.5, 1.5, 0.75]}>
      <mesh>
        <boxGeometry args={[0.25, 0.35, 0.01]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.9} metalness={0} />
      </mesh>
      <Text position={[0, 0.12, 0.006]} fontSize={0.025} color="#1e293b" fontWeight="bold">
        BATCH RECORD
      </Text>
      <Text position={[0, 0.06, 0.006]} fontSize={0.018} color="#475569">
        BN: 2024-BL-0847
      </Text>
      <Text position={[0, 0.02, 0.006]} fontSize={0.018} color="#475569">
        Product: Amoxicillin 500mg
      </Text>
      <Text position={[0, -0.02, 0.006]} fontSize={0.018} color="#475569">
        Pack: 2x5 Blister
      </Text>
      {/* Clip */}
      <mesh position={[0, 0.18, 0.01]}>
        <boxGeometry args={[0.08, 0.02, 0.02]} />
        <meshStandardMaterial {...MAT.brushedDark} />
      </mesh>
    </group>

    {/* SOP Panel */}
    <group position={[-3.8, 1.6, 0.72]}>
      <mesh>
        <boxGeometry args={[0.3, 0.4, 0.015]} />
        <meshStandardMaterial color="#dbeafe" roughness={0.85} metalness={0} />
      </mesh>
      <Text position={[0, 0.15, 0.008]} fontSize={0.022} color="#1e40af" fontWeight="bold">
        SOP-BL-012
      </Text>
      <Text position={[0, 0.1, 0.008]} fontSize={0.016} color="#334155">
        Blister Packing
      </Text>
      <Text position={[0, 0.06, 0.008]} fontSize={0.016} color="#334155">
        Line Operation
      </Text>
      <Text position={[0, -0.02, 0.008]} fontSize={0.014} color="#64748b">
        Rev: 05 | Eff: 01-Mar-2024
      </Text>
      {/* Holder bracket */}
      <mesh position={[0, 0.21, -0.01]}>
        <boxGeometry args={[0.32, 0.02, 0.03]} />
        <meshStandardMaterial {...MAT.satinSS} />
      </mesh>
    </group>

    {/* Cleaning Status Tag */}
    <group position={[-1.0, 1.5, 0.72]}>
      <mesh>
        <boxGeometry args={[0.18, 0.12, 0.005]} />
        <meshStandardMaterial color="#dcfce7" roughness={0.9} metalness={0} />
      </mesh>
      <Text position={[0, 0.03, 0.004]} fontSize={0.018} color="#166534" fontWeight="bold">
        CLEAN
      </Text>
      <Text position={[0, -0.01, 0.004]} fontSize={0.013} color="#166534">
        12-May-2024
      </Text>
      <Text position={[0, -0.035, 0.004]} fontSize={0.011} color="#4b5563">
        Op: J.Smith
      </Text>
    </group>

    {/* Calibration Tag */}
    <group position={[1.8, 1.5, 0.72]}>
      <mesh>
        <boxGeometry args={[0.18, 0.12, 0.005]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.9} metalness={0} />
      </mesh>
      <Text position={[0, 0.03, 0.004]} fontSize={0.016} color="#92400e" fontWeight="bold">
        CALIBRATED
      </Text>
      <Text position={[0, -0.01, 0.004]} fontSize={0.012} color="#92400e">
        Due: 12-Nov-2024
      </Text>
      <Text position={[0, -0.035, 0.004]} fontSize={0.011} color="#4b5563">
        Cal ID: TC-2847
      </Text>
    </group>

    {/* Emergency Stop 1 (X=-3.4) */}
    <group position={[-3.4, 1.1, 0.72]} onClick={(e) => { e.stopPropagation(); if(!preview)useBlisterStore.getState().setStatus('ERROR'); }}>
      <mesh>
        <cylinderGeometry args={[0.045, 0.045, 0.03, 16]} />
        <meshStandardMaterial color="#fef08a" roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.03, 0.035, 0.025, 16]} />
        <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={0.3} roughness={0.5} />
      </mesh>
      <Text position={[0, -0.04, 0.01]} fontSize={0.015} color="#dc2626" fontWeight="bold">
        E-STOP
      </Text>
    </group>

    {/* Emergency Stop 2 (X=4.8) */}
    <group position={[4.8, 1.1, 0.72]} onClick={(e) => { e.stopPropagation(); if(!preview)useBlisterStore.getState().setStatus('ERROR'); }}>
      <mesh>
        <cylinderGeometry args={[0.045, 0.045, 0.03, 16]} />
        <meshStandardMaterial color="#fef08a" roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.03, 0.035, 0.025, 16]} />
        <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={0.3} roughness={0.5} />
      </mesh>
      <Text position={[0, -0.04, 0.01]} fontSize={0.015} color="#dc2626" fontWeight="bold">
        E-STOP
      </Text>
    </group>
  </group>
);
};

// ================================================================
// MAIN COMPONENT
// ================================================================
export const BlisterPackingMachine:React.FC<{controls?:PackingControls;view?:PackingView}>=({controls,view='overview'})=>{
  const {status,currentStep,checklist,phase}=useRoomEquipment(useBlisterStore);
  const running=controls?.running??(status==='RUNNING'||status==='STARTING');
  const lesson=controls?.lesson;
  const label:Record<string,BlisterProcessState>={forming:'FORMING',feeding:'FEEDING',sealing:'SEALING',cutting:'CUTTING',done:'COMPLETED',collected:'COMPLETED'};
  const legacyState:BlisterProcessState=status==='ERROR'?'WARNING':phase==='REFLECTION'?'COMPLETED':
    running?view==='infeed'?'FORMING':view==='process'?'SEALING':view==='outfeed'||currentStep>=5?'CUTTING':checklist.tempValidated?'SEALING':checklist.materialVerified?'FEEDING':'FORMING':
    checklist.lineClearanceDone?'READY':'OFF';
  const processState=lesson?(running||lesson.stage==='done'||lesson.stage==='collected'?label[lesson.stage]??'READY':controls?.powered?'READY':'OFF'):legacyState;
  const [roomFocus,setRoomFocus]=useState<PackingView>('overview');
  const area=blisterFocus[view],inspection=blisterFocus[roomFocus];
  const whole=view==='overview';
  const show=(stage:PackingView)=>whole||view===stage;
  const allMaterials=controls?.loaded??true;
  const pvcRollRef=useRef<THREE.Mesh>(null!),aluRollRef=useRef<THREE.Mesh>(null!);
  const formingPlateRef=useRef<THREE.Group>(null!),sealingHeadRef=useRef<THREE.Group>(null!);
  const codingHeadRef=useRef<THREE.Group>(null!),cuttingDieRef=useRef<THREE.Group>(null!);
  const vibratorRef=useRef<THREE.Group>(null!),webSegmentsRef=useRef<THREE.Group>(null!),outputCardsRef=useRef<THREE.Group>(null!);

  const lessonTime=useRef(0),dropping=useRef<THREE.Group>(null);
  const motionRate=lesson?lesson.speed/36:1;
  const stepActive=(step:string)=>!lesson||lesson.stage===step;
  useFrame(({clock},delta)=>{
    if(running&&lesson)lessonTime.current+=delta*motionRate;
    const indexing=Math.cos(lessonTime.current*Math.PI*2);
    const travel=lesson?Math.max(0,indexing)*2.45:1;
    const press=THREE.MathUtils.clamp(-indexing*1.55,0,1);
    if(webSegmentsRef.current)for(const strip of webSegmentsRef.current.children){
      if(running){
       strip.position.x+=delta*.44*motionRate*travel;
       if(strip.position.x>WEB_END)strip.position.x=WEB_START;
      }
      const x=strip.position.x;
      strip.visible=(lesson?lesson.supply:allMaterials)&&x>=area.center-area.width/2&&x<=area.center+area.width/2;
      strip.children[0].visible=x<4.33;
      strip.children[1].visible=x>=-1.37&&x<2.0&&(!lesson||lesson.stage!=='setup');
      strip.children[2].visible=x>=-.33&&x<2.0&&allMaterials&&(!lesson||!['setup','forming'].includes(lesson.stage));
      strip.children[3].visible=x>=2.0&&x<4.33&&(!lesson||['sealing','cutting','done','collected'].includes(lesson.stage));
    }
    if(!running)return;
    const time=lesson?lessonTime.current:clock.elapsedTime,cycle=time*Math.PI*4.8;
    if(pvcRollRef.current)pvcRollRef.current.rotation.z-=delta*.8*motionRate*travel;
    if(aluRollRef.current)aluRollRef.current.rotation.z-=delta*.6*motionRate*travel;
    if(formingPlateRef.current)formingPlateRef.current.position.y=.15+(stepActive('forming')?(lesson?-.056*press:Math.sin(cycle)*.04):0);
    if(sealingHeadRef.current)sealingHeadRef.current.position.y=.2+(stepActive('sealing')?(lesson?-.081*press:Math.cos(cycle)*.035):0);
    if(codingHeadRef.current)codingHeadRef.current.position.y=.12+(stepActive('cutting')?Math.sin(time*7*Math.PI)*.012:0);
    if(cuttingDieRef.current)cuttingDieRef.current.position.y=.1-(stepActive('cutting')?(lesson?press:Math.sin(cycle))*.06:0);
    if(vibratorRef.current&&stepActive('feeding')){
      vibratorRef.current.position.x=Math.sin(time*28*Math.PI)*.003;
      vibratorRef.current.position.z=Math.cos(time*28*Math.PI)*.002;
    }
    if(dropping.current)for(const [i,tablet] of dropping.current.children.entries()){
      const drop=(time*1.72+i*.20)%1;
      tablet.position.set(.025+drop*.102,THREE.MathUtils.lerp(1.171,.949,drop*drop),(i%2===0?-.07:.064)+drop*.052);
      tablet.rotation.x=drop*.56;
    }
    if(outputCardsRef.current&&stepActive('cutting'))for(const card of outputCardsRef.current.children){
      card.position.x+=delta*.31*motionRate;
      if(card.position.x>.51)card.position.x=-.3;
    }
  });

  return <group name="Packing.Primary.Line">
    {whole?<MachineBase/>:<group position={[area.center,0,0]}>
     <RoundedBox args={[area.width,.84,1.44]} position={[0,.42,0]} radius={.055} smoothness={3}>
      <meshStandardMaterial {...MAT.satinSS}/>
     </RoundedBox>
     {[-.30,0,.30].map(x=><group key={x} position={[x*area.width,.38,.727]}>
      <RoundedBox args={[area.width*.26,.65,.025]} radius={.012} smoothness={2}><meshStandardMaterial {...MAT.doorPanel}/></RoundedBox>
      <mesh position={[area.width*.09,.08,.036]}><boxGeometry args={[.07,.134,.041]}/><meshStandardMaterial {...MAT.blackMetal}/></mesh>
     </group>)}
    </group>}
    <SafetyGuard view={view} open={controls?.guardClosed===false}/>
    {show('infeed')&&<group name="Packing.Primary.Forming">
      <PVCUnwindSection rollRef={pvcRollRef} processState={processState}/>
      <mesh position={[-2.35,1,0]} rotation={[0,0,-.05]} visible={lesson?.supply??allMaterials}>
       <boxGeometry args={[.7,.004,.42]}/><meshStandardMaterial {...PVC_FILM}/>
      </mesh>
      <FormingStation plateRef={formingPlateRef} processState={processState}/>
    </group>}
    {show('process')&&<group name="Packing.Primary.FeedingSealing">
      <TabletFeederSection vibratorRef={vibratorRef} processState={processState}/>
      {lesson?.stage==='feeding'&&allMaterials&&<group ref={dropping} name="Packing.Primary.DroppingTablets">
       {Array.from({length:lesson.emptyPocket?5:6},(_,i)=><mesh key={i} position={[.026,1.17,(i%2===0?-.07:.064)]}>
        <cylinderGeometry args={[.024,.024,.017,13]}/><meshStandardMaterial color="#f1d49a" roughness={.56}/>
       </mesh>)}
      </group>}
      <FoilUnwindSection rollRef={aluRollRef} processState={processState}/>
      <HeatSealingStation headRef={sealingHeadRef} processState={processState}/>
    </group>}
    <WebTrack segmentsRef={webSegmentsRef} view={view} emptyPocket={lesson?.emptyPocket}/>
    {show('outfeed')&&<group name="Packing.Primary.FinishedStrip">
      <CodingStation headRef={codingHeadRef} processState={processState}/>
      <CuttingStation dieRef={cuttingDieRef} processState={processState}/>
      <OutputConveyor cardsRef={outputCardsRef} processState={processState}/>
      <AcceptedRejectArea processState={processState}/>
    </group>}
    <HMIControlPanel controls={controls} x={whole?3.3:area.center+area.width*.32} focused={!whole}/>
    {whole&&<StatusTower status={status}/>}
    {!controls&&<>
      <SupportEquipment/>
      <group position={[3.35,2.03,.84]} name="Packing.Primary.RoomFocus">
       {packingViews.map((key,index)=><group key={key} position={[(index-1.5)*.66,0,0]}>
        <InteractiveObject onSelect={()=>setRoomFocus(key)}>
         <mesh><boxGeometry args={[.624,.16,.032]}/><meshStandardMaterial color={roomFocus===key?'#2a8395':'#315362'}/></mesh>
         <Text color="#ffffff" fontSize={.043} position={[0,0,.019]}>{blisterFocus[key].label}</Text>
        </InteractiveObject>
       </group>)}
      </group>
      {roomFocus!=='overview'&&<group position={[inspection.center,1.04,.79]} name="Packing.Primary.InspectionMarker">
       <mesh><boxGeometry args={[inspection.width-.28,.029,.027]}/><meshBasicMaterial color="#77dded" toneMapped={false}/></mesh>
       <Text color="#d9f7ff" fontSize={.096} fontWeight="bold" position={[0,.23,.038]}>{inspection.label}</Text>
      </group>}
    </>}
  </group>;
};
