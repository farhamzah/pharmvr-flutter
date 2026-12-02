import {HeroPart} from '../hero/HeroAsset';
import React, { useRef, useState, useEffect } from 'react';
import { Html, RoundedBox, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTablettingStore } from '../../../stores/useTablettingStore';
import {stackLightState} from './stackLightState';
import {useTablettingPresentationStore} from './tablettingPresentationStore';
import {isLiveWebglQa} from '../../../qa/liveWebglQaMode';
import { GoldenPressBody, GoldenTurret, PRESS_FINISH } from './GoldenPressVisual';
import { advanceTablet } from './goldenTurret';
import { useTabletPressSound } from '../audio/useTabletPressSound';
import { InteractiveObject } from '../../common/interaction/InteractiveObject';

const COLORS = {
  // Premium 304/316L Stainless Steel palette
  stainless: '#d4dae2',
  stainlessDark: '#8a95a3',
  stainlessLight: '#edf1f6',
  stainlessMirror: '#f0f4f8',
  stainlessBrushed: '#bcc5d0',
  gasket: '#2d3748',
  weld: '#a0aab6',
  cabinet: '#c8d0da',
  trim: '#6b7d8f',
  glass: '#c5ecff',
  screen: '#050d18',
  panel: '#0e1929',
  cyan: '#38bdf8',
  green: '#22c55e',
  yellow: '#facc15',
  red: '#ef4444',
  tablet: '#f8fafc',
  belt: '#111827',
  bolt: '#4a5568',
  rubber: '#1a1a2e',
};

// Shared material presets for consistent stainless steel look
const SS_BODY = PRESS_FINISH.steel;
const SS_BRIGHT = PRESS_FINISH.edge;
const SS_BRUSHED = { color: '#b0bac6', roughness: 0.32, metalness: 0.78 };
const SS_DARK = { color: '#7a8694', roughness: 0.28, metalness: 0.82 };
const SS_TRIM = { color: '#5a6b7d', roughness: 0.25, metalness: 0.88 };
const SS_POLISHED = PRESS_FINISH.edge;

type MachinePositionProps = {
  position: [number, number, number];
  rotation: [number, number, number];
};

const MachineTooltip: React.FC<{ label: string; detail: string }> = ({ label, detail }) => (
  <Html distanceFactor={4} position={[0, 0.42, 0]}>
    <div
      style={{
        background: 'rgba(15, 23, 42, 0.95)',
        border: '1px solid #38bdf8',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
        color: 'white',
        fontSize: '11px',
        padding: '10px 14px',
        pointerEvents: 'none',
        width: '210px',
      }}
    >
      <div style={{ color: '#38bdf8', fontWeight: 700, marginBottom: 4 }}>{label}</div>
      <div style={{ lineHeight: 1.4, opacity: 0.9 }}>{detail}</div>
    </div>
  </Html>
);

const FrontLabel: React.FC<{ text: string; position: [number, number, number]; size?: number; color?: string }> = ({
  text,
  position,
  size = 0.035,
  color = '#1e293b',
}) => (
  <Text position={position} fontSize={size} color={color} fontWeight="bold" anchorX="center" anchorY="middle">
    {text}
  </Text>
);

const StatusTower: React.FC<{status:string;position:[number,number,number]}>=({status,position})=>{
 const preview=useTablettingPresentationStore(s=>s.stackLightPreview);
 const lights=stackLightState(import.meta.env.DEV&&isLiveWebglQa()&&preview?preview:status);
 return <group name="SIMULATION_STATE_INDICATOR" position={position}>
  <mesh position={[0,-.09,0]}><cylinderGeometry args={[.013,.013,.20,12]}/><meshStandardMaterial {...SS_DARK}/></mesh>
  <mesh position={[0,-.19,0]}><cylinderGeometry args={[.038,.038,.022,12]}/><meshStandardMaterial {...SS_BRUSHED}/></mesh>
  {([{id:'green',y:0,color:'#4d9b68'},{id:'amber',y:.065,color:'#d1a047'},{id:'red',y:.13,color:'#b45a50'}] as const).map(l=><mesh key={l.id} name={'Indicator '+l.id} position={[0,l.y,0]}>
   <cylinderGeometry args={[.034,.034,.055,16]}/><meshStandardMaterial color={lights[l.id]?l.color:'#39444a'} emissive={l.color} emissiveIntensity={lights[l.id]?.65:0} roughness={.35}/>
  </mesh>)}
  <mesh position={[0,.168,0]}><cylinderGeometry args={[.034,.034,.018,12]}/><meshStandardMaterial {...SS_DARK}/></mesh>
 </group>;
};

const HandWheel: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position} rotation={[Math.PI / 2, 0, 0]}>
    {/* Outer rim — cast stainless */}
    <mesh>
      <torusGeometry args={[0.095, 0.013, 12, 32]} />
      <meshStandardMaterial color="#3a4556" roughness={0.3} metalness={0.85} />
    </mesh>
    {/* Spokes */}
    {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle) => (
      <mesh key={angle} rotation={[0, 0, angle]}>
        <boxGeometry args={[0.16, 0.013, 0.014]} />
        <meshStandardMaterial {...SS_DARK} />
      </mesh>
    ))}
    {/* Center hub — polished */}
    <mesh>
      <cylinderGeometry args={[0.028, 0.028, 0.02, 20]} />
      <meshStandardMaterial {...SS_POLISHED} />
    </mesh>
    {/* Hub bolt */}
    <mesh position={[0, 0.012, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 0.008, 6]} />
      <meshStandardMaterial color={COLORS.bolt} roughness={0.35} metalness={0.8} />
    </mesh>
  </group>
);

const TabletFlow: React.FC<{
  count?: number;
  active?: boolean;
  startX?: number;
  spacing?: number;
  y?: number;
  z?: number;
  limitX?: number;
  color?: string;
}> = ({ count = 8, active = false, startX = -0.3, spacing = 0.09, y = 0, z = 0, limitX = 0.35, color = COLORS.tablet }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (useTablettingStore.getState().status !== 'RUNNING' || !groupRef.current) return;
    groupRef.current.children.forEach((tablet) => {
      tablet.position.x = advanceTablet(tablet.position.x, delta, startX, limitX);
    });
  });

  return (
    <group name="Animated tablet output" ref={groupRef}>
      {Array.from({ length: count }).map((_, index) => (
        <mesh key={index} position={[startX + index * spacing, y, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.019, 0.019, 0.01, 16]} />
          <meshStandardMaterial color={color} roughness={0.62} />
        </mesh>
      ))}
    </group>
  );
};

const PressHMI: React.FC<{
  status: string;
  params: { targetWeight: number; turretSpeed: number; compressionForce: number };
  onStart: () => void;
  onStop: () => void;
}> = ({
  status,
  params,
  onStart,
  onStop,
}) => {
  const { step } = useTablettingStore();
  const value = (number: number, unit: string) => number > 0 ? `${number} ${unit}` : 'Belum disetel';
  return (
    <group name="Operator HMI" position={[1.20, 1.42, 1.60]} rotation={[0, -0.20, 0]} scale={[.84, .84, .84]}>
      <HeroPart file="operator-hmi.glb" part="HMI enclosure"/>
      <group position={[0, 0.08, 0.087]}>
        <mesh>
          <planeGeometry args={[0.42, 0.52]} />
          <meshBasicMaterial color={COLORS.screen} />
        </mesh>
        <Text position={[0, 0.215, 0.01]} fontSize={0.023} color="#d5e4e7" fontWeight="bold">
          TABLET PRESS
        </Text>
        <Text position={[0, 0.172, 0.01]} fontSize={0.013} color="#9cb3bd">
          MACHINE STATUS
        </Text>
        {[
          `RUN STATE ${status}`,
          `MAIN ${value(params.compressionForce, 'kN')}`,
          `TURRET ${value(params.turretSpeed, 'RPM')}`,
          `BOBOT ${value(params.targetWeight, 'mg')}`,
          `IPC ${step === 'ipc_check' ? 'Diperiksa' : 'Belum diperiksa'}`,
          'PARAMETER SIMULASI',
        ].map((line, index) => (
          <Text
            key={line}
            position={[-0.18, 0.11 - index * 0.039, 0.01]}
            fontSize={index === 5 ? 0.014 : 0.018}
            color={index === 0 ? (status === 'WARNING' ? COLORS.yellow : '#aad8d8') : '#edf3f5'}
            anchorX="left"
          >
            {line}
          </Text>
        ))}
        <Text position={[0,-.183,.012]} fontSize={.015} color="#b6cacf" maxWidth={.37} textAlign="center">
          {status==='WARNING'?'Periksa kondisi mesin':'Kontrol operasi simulasi'}
        </Text>
      </group>
      <InteractiveObject onSelect={onStart}>
        <HeroPart file="operator-hmi.glb" part="HMI START"/>
      </InteractiveObject>
      <Text position={[-0.1, -0.32, 0.12]} fontSize={0.015} color="white" fontWeight="bold">
        START
      </Text>
      <InteractiveObject onSelect={onStop}>
        <HeroPart file="operator-hmi.glb" part="HMI STOP"/>
      </InteractiveObject>
      <Text position={[0.1, -0.32, 0.12]} fontSize={0.015} color="white" fontWeight="bold">
        STOP
      </Text>
      <HeroPart file="operator-hmi.glb" part="HMI emergency"/>
      <Text position={[0, -0.56, 0.07]} fontSize={0.012} color={COLORS.yellow} fontWeight="bold">
        EMERGENCY STOP
      </Text>
    </group>
  );
};

// Visual representation is separated from the unchanged machine/procedure store.
export const RotaryTabletPress: React.FC<{onTurretMount?: (turret: THREE.Group | null) => void;onPressMount?: (press:THREE.Group|null)=>void}> = ({onTurretMount,onPressMount}) => {
  const {status, params, startMachine, stopMachine} = useTablettingStore();
  const enableSound = useTabletPressSound();
  const isRunning = status === 'RUNNING';
  const pressRef=useRef<THREE.Group>(null);useEffect(()=>{onPressMount?.(pressRef.current);return()=>onPressMount?.(null);},[onPressMount]);
  return <group ref={pressRef} name="Rotary Tablet Press" position={[-0.65,0,-1.08]} scale={[.82,.82,.82]}>
    <GoldenPressBody />
    <GoldenTurret readState={useTablettingStore.getState} onMount={onTurretMount} />
    <PressHMI status={status} params={params} onStart={() => {if(useTablettingStore.getState().guardDoorState==='CLOSED')enableSound(); startMachine();}} onStop={() => {enableSound('HMI_STOP'); stopMachine();}} />
    <StatusTower status={status} position={[.86,2.73,.89]} />
    <group name="Tablet discharge" position={[1.15,1.29,.08]} rotation={[0,-.08,-.15]}>
      <RoundedBox args={[.58,.036,.17]} radius={.01} smoothness={2} castShadow>
        <meshStandardMaterial {...PRESS_FINISH.steel}/>
      </RoundedBox>
      {[-.078,.078].map(z=><mesh key={z} position={[0,.05,z]}>
        <boxGeometry args={[.58,.075,.014]}/><meshStandardMaterial {...PRESS_FINISH.edge}/>
      </mesh>)}
      <TabletFlow active={isRunning} count={4} startX={-.22} limitX={.22} y={.04} />
    </group>
    <group name="Sloped ejection transfer" position={[.92,1.53,-.09]} rotation={[0,-.15,-.55]}>
      <mesh><boxGeometry args={[.61,.03,.17]}/><meshStandardMaterial {...PRESS_FINISH.steel}/></mesh>
      {[-.077,.077].map(z=><mesh key={z} position={[0,.047,z]}>
        <boxGeometry args={[.61,.072,.014]}/><meshStandardMaterial {...PRESS_FINISH.edge}/>
      </mesh>)}
    </group>
    <group name="HMI conduit" position={[1.13,.98,1.10]}>
      <mesh rotation={[0,0,-.12]}><cylinderGeometry args={[.014,.014,.58,10]}/><meshStandardMaterial color="#38444b" roughness={.85}/></mesh>
    </group>
  </group>;
};

// --- Component: IPC VISUAL INSTRUMENT CLUSTER ---
export const IPCInstrumentCluster: React.FC<MachinePositionProps> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <group position={[0, 0.78, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.08, 0.08, 0.52]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.37, 0]}>
        <boxGeometry args={[1.1, 0.72, 0.06]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.16, 0.292]}>
        <boxGeometry args={[0.48, 0.12, 0.012]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.52} metalness={0.08} />
      </mesh>
      <Text position={[0, 0.17, 0.302]} fontSize={0.022} color="#1e293b" fontWeight="bold">
        IPC / BMR STATION
      </Text>
      {['Weight', 'Hardness', 'Thickness'].map((label, index) => (
        <Text key={label} position={[-0.32 + index * 0.32, 0.08, 0.29]} fontSize={0.014} color="#475569">
          {label}
        </Text>
      ))}

      {/* Digital scale */}
      <group position={[-0.36, -0.02, 0.05]}>
        <mesh>
          <boxGeometry args={[0.28, 0.055, 0.22]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.035, 0.02]}>
          <boxGeometry args={[0.22, 0.018, 0.17]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.34} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.05, 0.02]}>
          <boxGeometry args={[0.16, 0.008, 0.12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.36} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0.07, 0.1]}>
          <planeGeometry args={[0.12, 0.045]} />
          <meshBasicMaterial color={COLORS.screen} />
        </mesh>
      </group>

      {/* Hardness tester */}
      <group position={[0, -0.01, 0.03]}>
        <mesh>
          <boxGeometry args={[0.26, 0.055, 0.2]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.52} metalness={0.08} />
        </mesh>
        <mesh position={[0.03, 0.07, 0.02]}>
          <boxGeometry args={[0.16, 0.05, 0.11]} />
          <meshStandardMaterial color="#dbe2ea" roughness={0.46} metalness={0.12} />
        </mesh>
        <mesh position={[0.06, 0.12, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.24, 12]} />
          <meshStandardMaterial color={COLORS.stainlessDark} roughness={0.36} metalness={0.3} />
        </mesh>
        <mesh position={[0.06, 0.25, 0]}>
          <boxGeometry args={[0.12, 0.05, 0.14]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.46} metalness={0.12} />
        </mesh>
        <mesh position={[0.06, 0.16, 0.08]}>
          <cylinderGeometry args={[0.018, 0.018, 0.07, 12]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
      </group>

      {/* Thickness gauge / caliper */}
      <group position={[0.34, -0.015, 0.02]}>
        <mesh>
          <boxGeometry args={[0.3, 0.035, 0.035]} />
          <meshStandardMaterial color={COLORS.stainlessDark} roughness={0.38} metalness={0.3} />
        </mesh>
        <mesh position={[-0.1, 0.04, 0]}>
          <boxGeometry args={[0.035, 0.12, 0.03]} />
          <meshStandardMaterial color={COLORS.stainlessDark} roughness={0.38} metalness={0.3} />
        </mesh>
        <mesh position={[0.1, 0.04, 0]}>
          <boxGeometry args={[0.035, 0.12, 0.03]} />
          <meshStandardMaterial color={COLORS.stainlessDark} roughness={0.38} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.09, 0.04]}>
          <planeGeometry args={[0.11, 0.04]} />
          <meshBasicMaterial color={COLORS.screen} />
        </mesh>
        <mesh position={[0.17, 0.06, 0.005]}>
          <boxGeometry args={[0.04, 0.1, 0.018]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.42} metalness={0.16} />
        </mesh>
      </group>

      {/* Sample tray */}
      <group position={[0, 0.055, -0.19]}>
        <mesh>
          <boxGeometry args={[0.38, 0.025, 0.18]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.58} metalness={0.08} />
        </mesh>
        {Array.from({ length: 8 }).map((_, index) => (
          <mesh key={index} position={[-0.14 + (index % 4) * 0.09, 0.028, -0.04 + Math.floor(index / 4) * 0.08]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.01, 16]} />
            <meshStandardMaterial color={COLORS.tablet} roughness={0.62} />
          </mesh>
        ))}
      </group>

      {/* Friability cue, sample cups, and BMR logbook */}
      <group position={[-0.44, 0.075, -0.18]}>
        <mesh>
          <boxGeometry args={[0.18, 0.1, 0.16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.48} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.06, 24]} />
          <meshStandardMaterial color="#dbeafe" roughness={0.32} metalness={0.16} transparent opacity={0.82} />
        </mesh>
        <mesh position={[0, 0.08, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.04, 0.004, 8, 24]} />
          <meshStandardMaterial color="#60a5fa" roughness={0.32} metalness={0.22} />
        </mesh>
        <Text position={[0, 0.16, 0.08]} fontSize={0.014} color="#334155" fontWeight="bold">
          FRIAB
        </Text>
      </group>
      {[
        { x: 0.34, color: COLORS.green, label: 'A' },
        { x: 0.48, color: COLORS.red, label: 'R' },
      ].map((cup) => (
        <group key={cup.label} position={[cup.x, 0.085, -0.16]}>
          <mesh>
            <cylinderGeometry args={[0.045, 0.036, 0.08, 18]} />
            <meshStandardMaterial color={cup.color} roughness={0.5} metalness={0.1} />
          </mesh>
          <Text position={[0, 0.065, 0]} fontSize={0.018} color="#ffffff" fontWeight="bold">
            {cup.label}
          </Text>
        </group>
      ))}
      <group position={[-0.48, 0.09, 0.18]} rotation={[0, 0, -0.08]}>
        <mesh>
          <boxGeometry args={[0.18, 0.012, 0.25]} />
          <meshStandardMaterial color="#ffffff" roughness={0.72} />
        </mesh>
        {[-0.06, -0.02, 0.02].map((z) => (
          <mesh key={z} position={[0, 0.012, z]}>
            <boxGeometry args={[0.12, 0.004, 0.004]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
          </mesh>
        ))}
        <Text position={[0, 0.014, 0.02]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.016} color="#334155" maxWidth={0.14} textAlign="center">
          BMR
        </Text>
      </group>
      <mesh position={[-0.28, 0.1, 0.18]} rotation={[0, 0, 0.85]}>
        <cylinderGeometry args={[0.006, 0.006, 0.22, 8]} />
        <meshStandardMaterial color="#111827" roughness={0.48} />
      </mesh>
    </group>
  </group>
);

// --- Component: COLLECTION BINS ---
export const ProductionBins: React.FC<{ type: 'ACCEPTED' | 'REJECT'; position: [number, number, number] }> = ({
  type,
  position,
}) => {
  const isReject = type === 'REJECT';
  return (
    <group position={position}>
      <RoundedBox position={[0,.30,0]} args={[.48,.54,.44]} radius={.035} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial {...PRESS_FINISH.steel}/>
      </RoundedBox>
      <RoundedBox position={[0,.585,0]} args={[.50,.035,.46]} radius={.012} smoothness={2}>
        <meshStandardMaterial {...PRESS_FINISH.edge}/>
      </RoundedBox>
      <mesh position={[0,.609,0]}><boxGeometry args={[.26,.012,.20]}/><meshStandardMaterial color="#3e5560" roughness={.6}/></mesh>
      {[-.26,.26].map(x=><mesh key={x} position={[x,.37,0]}><boxGeometry args={[.018,.03,.22]}/><meshStandardMaterial {...PRESS_FINISH.trim}/></mesh>)}
      {[-0.18, 0.18].map((x) =>
        [-0.16, 0.16].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.02, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.026, 0.026, 0.03, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.2} />
          </mesh>
        )),
      )}
      <group position={[0, 0.34, 0.238]}>
        <mesh>
          <planeGeometry args={[0.2, 0.065]} />
          <meshBasicMaterial color={isReject ? '#7f1d1d' : '#166534'} />
        </mesh>
        <Text position={[0, 0.002, 0.012]} fontSize={0.014} color="white" fontWeight="bold">
          {isReject ? 'REJECT' : 'ACCEPT'}
        </Text>
      </group>
      {isReject && (
        <group position={[0.18, 0.47, 0.24]} rotation={[0, 0, -0.12]}>
          <mesh>
            <planeGeometry args={[0.17, 0.045]} />
            <meshBasicMaterial color="#fef2f2" />
          </mesh>
          <Text position={[0, 0, 0.01]} fontSize={0.01} color="#7f1d1d" fontWeight="bold">
            HOLD
          </Text>
        </group>
      )}
    </group>
  );
};
