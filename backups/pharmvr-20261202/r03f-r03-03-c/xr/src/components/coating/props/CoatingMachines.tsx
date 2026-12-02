import {useRoomEquipment,useEquipmentPreview} from '../../production-kit/roomEquipmentPreview';
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { CatmullRomLine, Html, RoundedBox, Text } from '@react-three/drei';
import { usePresentationFrame as useFrame } from '../../../features/player-resume-r01/usePresentationFrame';
import {CoatingCabinet,CoatingSpray,CoatingTabletBed,type CoatingLessonVisual} from './CoatingPanVisual';
import { Interactive } from '@react-three/xr';
import * as THREE from 'three';
import { useCoatingStore } from '../../../stores/useCoatingStore';

const COLORS = {
  body: '#d4d8dc',
  bodyLight: '#e8ecf0',
  stainless: '#c0c8d0',
  stainlessLight: '#e2e8ee',
  stainlessDark: '#6b7580',
  trim: '#7c8796',
  panel: '#101827',
  screen: '#06101f',
  accent: '#38bdf8',
  glass: '#bdeaff',
  hose: '#334155',
  hoseHighlight: '#60a5fa',
  green: '#22c55e',
  yellow: '#facc15',
  red: '#ef4444',
  tablet: '#fdfdfd', // off-white start
  mist: '#bfdbfe',
  coatingRed: '#e11d48',
  coatingPink: '#fda4af',
};

// Stainless Steel 316L - pharmaceutical grade finish
const SS_BODY = { color: '#d4d8dc', metalness: 0.82, roughness: 0.22 };
const SS_DARK = { color: '#8a9199', metalness: 0.85, roughness: 0.18 };
const SS_TRIM = { color: '#7d868e', metalness: 0.88, roughness: 0.15 };
const GLASS = { color: '#e8f8ff', transparent: true, opacity: 0.15, roughness: 0.05, metalness: 0.1, depthWrite: false };
const GASKET = { color: '#111827', roughness: 0.9, metalness: 0 };
const RED_LIQUID = { color: '#e11d48', transparent: true, opacity: 0.8, emissive: '#dc2626', emissiveIntensity: 0.2 };

type PositionProps = {
  position: [number, number, number];
  rotation?: [number, number, number];
};

const CompactEquipmentTag: React.FC<{
  position: [number, number, number];
  lines: string[];
  color?: string;
  width?: number;
  rotation?: [number, number, number];
}> = ({ position, lines, color = '#1e293b', width = 0.42, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <planeGeometry args={[width, 0.16]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.44} metalness={0.12} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.074, 0.004]}>
      <planeGeometry args={[width, 0.012]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.1} side={THREE.DoubleSide} />
    </mesh>
    {lines.map((line, index) => (
      <Text
        key={line}
        position={[0, 0.036 - index * 0.054, 0.008]}
        fontSize={index === 0 ? 0.024 : 0.018}
        color={index === 0 ? '#0f172a' : color}
        fontWeight={index === 0 ? 'bold' : 'normal'}
        maxWidth={width - 0.04}
      >
        {line}
      </Text>
    ))}
  </group>
);

const MachineTooltip: React.FC<{ label: string; detail: string }> = ({ label, detail }) => (
  <Html distanceFactor={4} position={[0, 0.45, 0]}>
    <div
      style={{
        background: 'rgba(15, 23, 42, 0.94)',
        border: '1px solid #38bdf8',
        borderRadius: 8,
        color: 'white',
        fontSize: 11,
        padding: '10px 14px',
        pointerEvents: 'none',
        width: 220,
      }}
    >
      <div style={{ color: '#38bdf8', fontWeight: 700, marginBottom: 4 }}>{label}</div>
      <div style={{ lineHeight: 1.4, opacity: 0.9 }}>{detail}</div>
    </div>
  </Html>
);

const StatusTower: React.FC<{ status: string; running: boolean }> = ({ status, running }) => (
  <group position={[-1.02, 2.45, 0.15]}>
    <mesh position={[0, -0.18, 0]}>
      <cylinderGeometry args={[0.014, 0.014, 0.38, 12]} />
      <meshStandardMaterial {...SS_DARK} />
    </mesh>
    {[
      { y: 0.03, color: COLORS.green, active: running || status === 'DRYING' },
      { y: 0.11, color: COLORS.yellow, active: status === 'READY' || status === 'PREHEATING' },
      { y: 0.19, color: COLORS.red, active: status === 'OFF' || status === 'WARNING' },
    ].map((lamp) => (
      <mesh key={lamp.y} position={[0, lamp.y, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.06, 16]} />
        <meshStandardMaterial
          color={lamp.color}
          emissive={lamp.color}
          emissiveIntensity={lamp.active ? 1.1 : 0.08}
          roughness={0.36}
        />
      </mesh>
    ))}
  </group>
);

const HMIButton: React.FC<{ label: string; color: string; position: [number, number, number]; onSelect: () => void }> = ({
  label,
  color,
  position,
  onSelect,
}) => (
  <Interactive onSelect={onSelect}>
    <group position={position}>
      <mesh 
        onClick={(e) => { e.stopPropagation(); onSelect(); }}
        onPointerEnter={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerLeave={(e) => { e.stopPropagation(); document.body.style.cursor = 'auto'; }}
      >
        <boxGeometry args={[0.16, 0.052, 0.018]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <Text position={[0, 0, 0.012]} fontSize={0.014} color="white" fontWeight="bold">
        {label}
      </Text>
    </group>
  </Interactive>
);

const FlowPulse: React.FC<{ points: [number, number, number][]; active: boolean }> = ({ points, active }) => {
  const refs = useRef<THREE.Mesh[]>([]);
  const phase = useRef(0);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))), [points]);

  useFrame((_, delta) => {
    if (!active) return;
    phase.current = (phase.current + delta * 0.32) % 1;
    refs.current.forEach((mesh, index) => {
      const t = (phase.current + index * 0.23) % 1;
      mesh.position.copy(curve.getPoint(t));
    });
  });

  if (!active) return null;

  return (
    <>
      {Array.from({ length: 4 }).map((_, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            if (mesh) refs.current[index] = mesh;
          }}
        >
          <capsuleGeometry args={[0.02, 0.08, 4, 8]} />
          <meshStandardMaterial {...RED_LIQUID} />
        </mesh>
      ))}
    </>
  );
};

const FlexibleHose: React.FC<{ points: [number, number, number][]; label?: string; active?: boolean }> = ({ points, label, active = false }) => (
  <group>
    {/* Hose changes color to red to show liquid flowing inside */}
    <CatmullRomLine points={points} color={active ? COLORS.coatingRed : COLORS.hose} lineWidth={active ? 5.0 : 4.2} />
    <CatmullRomLine points={points} color={active ? COLORS.coatingPink : COLORS.hoseHighlight} lineWidth={1.3} transparent opacity={active ? 0.8 : 0.35} />
    <FlowPulse points={points} active={active} />
    {[points[0], points[points.length - 1]].map((point, index) => (
      <group key={index} position={point}>
        <mesh>
          <sphereGeometry args={[0.04, 14, 14]} />
          <meshStandardMaterial {...SS_DARK} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.049, 0.007, 8, 18]} />
          <meshStandardMaterial {...SS_TRIM} />
        </mesh>
      </group>
    ))}
    {label && (
      <Text position={points[Math.floor(points.length / 2)]} fontSize={0.018} color={active ? COLORS.coatingRed : COLORS.accent} fontWeight="bold">
        {label}
      </Text>
    )}
  </group>
);

const DecorativeSightGlass: React.FC<{ position: [number, number, number]; radius?: number }> = ({
  position,
  radius = 0.56,
}) => (
  <group position={position}>
    <mesh raycast={() => null} renderOrder={4}>
      <circleGeometry args={[radius, 72]} />
      <meshStandardMaterial
        color="#f0fdff"
        transparent
        opacity={0.08}
        roughness={0.015}
        metalness={0}
        emissive="#dff7ff"
        emissiveIntensity={0.015}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
    <mesh raycast={() => null} position={[-0.16, 0.22, 0.006]} rotation={[0, 0, -0.4]}>
      <capsuleGeometry args={[0.012, 0.28, 4, 12]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />
    </mesh>
    <mesh raycast={() => null} position={[0.26, -0.18, 0.006]} rotation={[0, 0, -0.4]}>
      <capsuleGeometry args={[0.009, 0.18, 4, 12]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.26} depthWrite={false} />
    </mesh>
  </group>
);

const AirflowCues: React.FC<{ dryingActive: boolean; preheatActive: boolean }> = ({ dryingActive, preheatActive }) => {
  const inletRefs = useRef<THREE.Group[]>([]);
  const exhaustRefs = useRef<THREE.Group[]>([]);
  const active = dryingActive || preheatActive;
  const phase = useRef(0);

  useFrame((_, delta) => {
    if (!active) return;
    phase.current = (phase.current + delta * 0.55) % 1;
    inletRefs.current.forEach((arrow, index) => {
      const t = (phase.current + index * 0.25) % 1;
      arrow.position.set(0.62 - t * 0.94, 2.15 - t * 0.58, -0.16 + t * 0.56);
    });
    exhaustRefs.current.forEach((arrow, index) => {
      const t = (phase.current + index * 0.25) % 1;
      arrow.position.set(-0.2 - t * 0.55, 1.62 + t * 0.72, 0.4 - t * 0.58);
    });
  });

  return (
    <group>
      {Array.from({ length: 4 }).map((_, index) => (
        <group
          key={`inlet-${index}`}
          ref={(group) => {
            if (group) inletRefs.current[index] = group;
          }}
          position={[0.62 - index * 0.18, 2.15 - index * 0.1, -0.16 + index * 0.12]}
          rotation={[0.9, 0.45, -0.7]}
        >
          <mesh>
            <coneGeometry args={[0.035, 0.12, 16]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={active ? 0.55 : 0.08} transparent opacity={active ? 0.7 : 0.22} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 4 }).map((_, index) => (
        <group
          key={`exhaust-${index}`}
          ref={(group) => {
            if (group) exhaustRefs.current[index] = group;
          }}
          position={[-0.2 - index * 0.12, 1.62 + index * 0.14, 0.4 - index * 0.12]}
          rotation={[-0.8, -0.35, 0.45]}
        >
          <mesh>
            <coneGeometry args={[0.032, 0.11, 16]} />
            <meshStandardMaterial color="#94a3b8" emissive="#64748b" emissiveIntensity={active ? 0.32 : 0.05} transparent opacity={active ? 0.64 : 0.18} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

type CoatingAudio = {
  context: AudioContext;
  masterGain: GainNode;
  setPanActive: (active: boolean) => void;
  setAirActive: (active: boolean) => void;
  setSprayActive: (active: boolean) => void;
  stop: () => void;
};

function createCoatingAudio(): CoatingAudio | null {
  const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextCtor) return null;

  const context = new AudioContextCtor() as AudioContext;
  const masterGain = context.createGain();
  masterGain.gain.setValueAtTime(0.0001, context.currentTime);
  masterGain.connect(context.destination);

  // 1. Blower (Air) Sound (Pink/White noise with lowpass)
  const noiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.6;
  
  const blowerSource = context.createBufferSource();
  blowerSource.buffer = noiseBuffer;
  blowerSource.loop = true;
  
  const blowerFilter = context.createBiquadFilter();
  blowerFilter.type = 'lowpass';
  blowerFilter.frequency.setValueAtTime(1200, context.currentTime);

  const blowerGain = context.createGain();
  blowerGain.gain.setValueAtTime(0.0001, context.currentTime);
  
  blowerSource.connect(blowerFilter).connect(blowerGain).connect(masterGain);
  blowerSource.start();

  // 2. Pan Rotation (Tablets Tumbling - Low rumble)
  const panFilter = context.createBiquadFilter();
  panFilter.type = 'lowpass';
  panFilter.frequency.setValueAtTime(400, context.currentTime);

  // LFO-modulated gain (for rhythmic tumbling)
  const panLfoGain = context.createGain();
  panLfoGain.gain.setValueAtTime(1.0, context.currentTime); // Base value

  // Master gain for pan (for muting)
  const panGain = context.createGain();
  panGain.gain.setValueAtTime(0.0001, context.currentTime);

  const panSource = context.createBufferSource();
  panSource.buffer = noiseBuffer;
  panSource.loop = true;

  panSource.connect(panFilter).connect(panLfoGain).connect(panGain).connect(masterGain);
  panSource.start();

  // Rhythmic swell for the tumbling pan (Coating pan 8-12 RPM)
  const lfo = context.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(1.2, context.currentTime); 
  const lfoGain = context.createGain();
  lfoGain.gain.setValueAtTime(0.8, context.currentTime); // Modulates by +- 80%
  lfo.connect(lfoGain).connect(panLfoGain.gain);
  lfo.start();

  // 3. Spray Hiss (High frequency white noise)
  const sprayFilter = context.createBiquadFilter();
  sprayFilter.type = 'bandpass';
  sprayFilter.frequency.setValueAtTime(3500, context.currentTime);
  sprayFilter.Q.setValueAtTime(1.5, context.currentTime);

  const sprayGain = context.createGain();
  sprayGain.gain.setValueAtTime(0.0001, context.currentTime);

  const spraySource = context.createBufferSource();
  spraySource.buffer = noiseBuffer;
  spraySource.loop = true;

  spraySource.connect(sprayFilter).connect(sprayGain).connect(masterGain);
  spraySource.start();

  masterGain.gain.exponentialRampToValueAtTime(1.0, context.currentTime + 0.5);

  let isPanActive = false;
  let isAirActive = false;
  let isSprayActive = false;

  return {
    context,
    masterGain,
    setPanActive: (active: boolean) => {
      if (active === isPanActive) return;
      isPanActive = active;
      const now = context.currentTime;
      panGain.gain.cancelScheduledValues(now);
      if (active) {
        panGain.gain.setTargetAtTime(0.2, now, 0.5);
      } else {
        panGain.gain.setTargetAtTime(0.0001, now, 0.5);
      }
    },
    setAirActive: (active: boolean) => {
      if (active === isAirActive) return;
      isAirActive = active;
      const now = context.currentTime;
      blowerGain.gain.cancelScheduledValues(now);
      if (active) {
        blowerGain.gain.setTargetAtTime(0.15, now, 1.0); // Blower winds up slowly
      } else {
        blowerGain.gain.setTargetAtTime(0.0001, now, 1.5); // Blower winds down slowly
      }
    },
    setSprayActive: (active: boolean) => {
      if (active === isSprayActive) return;
      isSprayActive = active;
      const now = context.currentTime;
      sprayGain.gain.cancelScheduledValues(now);
      if (active) {
        sprayGain.gain.setTargetAtTime(0.18, now, 0.1); // Spray starts quickly
      } else {
        sprayGain.gain.setTargetAtTime(0.0001, now, 0.1);
      }
    },
    stop: () => {
      const now = context.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.2);
      window.setTimeout(() => {
        blowerSource.stop();
        panSource.stop();
        spraySource.stop();
        lfo.stop();
        void context.close();
      }, 500);
    }
  };
}

// --- 1. TABLET COATING MACHINE ---
export const TabletCoatingMachine: React.FC<{lesson?:CoatingLessonVisual}> = ({lesson}) => {
  const doorRef=useRef<THREE.Group>(null);
  const panRef = useRef<THREE.Group>(null);
  const pumpIndicatorRef = useRef<THREE.Group>(null);
  const audioRef = useRef<CoatingAudio | null>(null);
  const preview=useEquipmentPreview();
  const {
    panRotation,
    sprayActive,
    dryingActive,
    preheatActive,
    status,
    step,
    qcResults,
    startAll,
    stopAll,
    reset,
  } = useRoomEquipment(useCoatingStore);
  const isRunning = status === 'RUNNING';
  const panActive = panRotation || isRunning;
  const showSpray = sprayActive && panActive;
  const coatingComplete = step === 'drying' || step === 'qc_sampling' || step === 'completed';
  const displayState = step === 'completed'
    ? 'COMPLETED'
    : dryingActive && !sprayActive
    ? 'DRYING'
    : showSpray
    ? 'SPRAYING'
    : panActive
    ? 'PAN_ROTATING'
    : preheatActive
    ? 'READY'
    : status === 'WARNING'
    ? 'WARNING'
    : 'OFF';

  const handleStopAll = () => {
    stopAll();
  };

  const audioActive = (lesson?.soundEnabled??!preview)&&(panActive || preheatActive || dryingActive || sprayActive || isRunning);
  
  useEffect(() => {
    if (audioActive) {
      if (!audioRef.current) {
        audioRef.current = createCoatingAudio();
      }
      void audioRef.current?.context.resume();
      
      const audio = audioRef.current;
      if (audio) {
        audio.setPanActive(panActive);
        audio.setAirActive(preheatActive || dryingActive || isRunning);
        audio.setSprayActive(showSpray);
      }
    } else {
      if (audioRef.current) {
        audioRef.current.setPanActive(false);
        audioRef.current.setAirActive(false);
        audioRef.current.setSprayActive(false);
      }
    }
  }, [audioActive, panActive, preheatActive, dryingActive, isRunning, showSpray]);

  useEffect(() => () => {
    audioRef.current?.stop();
    audioRef.current = null;
  }, []);

  useFrame((_, delta) => {
    if (panActive && panRef.current) panRef.current.rotation.z -= delta * ((lesson?.rpm??8)*Math.PI/30);
    if(doorRef.current)doorRef.current.rotation.y=THREE.MathUtils.damp(doorRef.current.rotation.y,lesson&&!lesson.guardClosed?-1.15:0,9,delta);
    if (showSpray && pumpIndicatorRef.current) pumpIndicatorRef.current.rotation.z -= delta * 2.4;
  });

  return (
    <group position={[0, 0, -0.3]}>
      {/* Rounded main cabinet and service body */}
      <group position={[0, 1.1, 0]}>
        {/* Main Body */}
        <CoatingCabinet/>
        {/* Lower Plinth */}
        <mesh position={[0, -1.1, 0]}>
          <boxGeometry args={[2.48, 0.16, 1.68]} />
          <meshStandardMaterial {...SS_DARK} />
        </mesh>
        {/* Upper Cap */}
        <mesh position={[0, 1.08, 0]}>
          <boxGeometry args={[2.48, 0.08, 1.68]} />
          <meshStandardMaterial {...SS_TRIM} />
        </mesh>
        {/* Side Trims */}
        {[-1.25, 1.25].map((x) => (
          <mesh key={x} position={[x, 0.0, 0.805]}>
            <boxGeometry args={[0.04, 1.62, 0.035]} />
            <meshStandardMaterial color="#b8c0c8" metalness={0.76} roughness={0.22} />
          </mesh>
        ))}
        {/* Handles */}
        <mesh position={[1.33, -0.05, 0.855]}>
          <boxGeometry args={[0.026, 0.36, 0.018]} />
          <meshStandardMaterial {...SS_TRIM} />
        </mesh>
        <mesh position={[0.68, -0.1, 0.855]}>
          <boxGeometry args={[0.024, 0.2, 0.018]} />
          <meshStandardMaterial {...SS_TRIM} />
        </mesh>
        <Text position={[0, 1.0, 0.86]} fontSize={0.058} color="#1e293b" fontWeight="bold">
          Tablet Coating Machine
        </Text>
        <Text position={[0, 0.87, 0.86]} fontSize={0.026} color="#475569">
          GMP Film Coating Unit CT-01 | SS 316L
        </Text>
        <Text position={[0, 0.76, 0.86]} fontSize={0.02} color="#64748b">
          Material: Stainless Steel 316L (Pharmaceutical Grade)
        </Text>
      </group>

      {/* Coating pan opening with transparent inspection door */}
      <group position={[-0.22, 1.18, 0.65]}>
        {/* Interior illumination so tablets are clearly visible through glass */}
        {/* Physical LED Light inside the chamber */}
        <mesh position={[0, 0.65, 0.05]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.02, 0.4, 8, 16]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={3} />
        </mesh>
        
        {/* Enhanced Light sources */}
        <pointLight position={[0, 0.5, 0.1]} intensity={4.5} distance={3.5} color="#ffffff" decay={1.5} castShadow />
        <pointLight position={[0, -0.2, -0.1]} intensity={2.0} distance={2.5} color="#e0e8ff" decay={1.5} />

        {/* Outer housing cut-out cylinder */}
        <mesh position={[0, 0, -0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.84, 0.84, 0.26, 56, 1, true]} />
          <meshStandardMaterial {...SS_DARK} side={THREE.DoubleSide} />
        </mesh>
        {/* Inner shroud leading to pan */}
        <mesh position={[0, 0, -0.12]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.66, 0.78, 0.32, 56, 1, true]} />
          <meshStandardMaterial {...SS_BODY} side={THREE.DoubleSide} />
        </mesh>

        <group ref={doorRef} name="Coating.InspectionDoor" position={[-.72,0,.18]}>
         <group position={[.72,0,-.18]}>
        {/* FRONT DOOR - Outer Frame Ring */}
        <mesh position={[0, 0, 0.18]} castShadow>
          <torusGeometry args={[0.72, 0.04, 16, 72]} />
          <meshStandardMaterial {...SS_TRIM} />
        </mesh>
        <mesh position={[0, 0, 0.16]} castShadow>
          <torusGeometry args={[0.61, 0.045, 16, 72]} />
          <meshStandardMaterial {...SS_DARK} />
        </mesh>
        {/* Frame inner ring */}
        <mesh position={[0, 0, 0.20]}>
          <torusGeometry args={[0.68, 0.026, 12, 56]} />
          <meshStandardMaterial {...SS_BODY} />
        </mesh>
        {/* Rubber gasket */}
        <mesh position={[0, 0, 0.17]}>
          <torusGeometry args={[0.62, 0.024, 12, 56]} />
          <meshStandardMaterial {...GASKET} />
        </mesh>
        {/* Transparent Glass Window — highly transparent so you can see inside */}
        <DecorativeSightGlass position={[0, 0, 0.205]} radius={0.58} />
        {/* Door handle */}
        <mesh position={[0.72, 0, 0.22]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.06, 0.28, 0.04]} />
          <meshStandardMaterial {...SS_TRIM} />
        </mesh>

         </group>
        </group>
        {lesson&&<HMIButton label={lesson.guardClosed?'BUKA':'TUTUP'} color="#225b6d" position={[.61,-.51,.31]} onSelect={lesson.guard}/>}
        {/* COATING PAN (Inner Drum) — visible through the glass */}
        <group ref={panRef} position={[0,0,-.02]} name="Coating.PerforatedPan">
          {/* Main drum body */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.48, 0.6, 0.68, 56, 1, true]} />
            <meshStandardMaterial color="#c8cdd2" metalness={0.75} roughness={0.25} transparent opacity={0.34} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          {Array.from({ length: 28 }).map((_, index) => {
            const angle = (index / 28) * Math.PI * 2;
            const row = index % 2 === 0 ? -0.18 : 0.1;
            return (
              <mesh
                key={`perf-${index}`}
                position={[Math.cos(angle) * 0.5, Math.sin(angle) * 0.5, row]}
                rotation={[0, 0, angle]}
              >
                <circleGeometry args={[0.012, 10]} />
                <meshStandardMaterial color="#64748b" metalness={0.45} roughness={0.38} side={THREE.DoubleSide} />
              </mesh>
            );
          })}
          {/* Pan back wall */}
          <mesh position={[0, 0, -0.26]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.38, 0.46, 0.08, 56]} />
            <meshStandardMaterial color="#c8cdd2" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.24]}>
            <torusGeometry args={[0.5, 0.018, 12, 56]} />
            <meshStandardMaterial {...SS_TRIM} />
          </mesh>
          {/* Internal baffles / mixing blades — visible through glass */}
          <group name="Coating.Baffles">
          {[0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((angle) => (
            <mesh key={angle} position={[Math.cos(angle) * 0.38, Math.sin(angle) * 0.38, 0]} rotation={[0, 0, angle]}>
              <boxGeometry args={[0.045, 0.28, 0.5]} />
              <meshStandardMaterial color="#8a9199" metalness={0.85} roughness={0.18} />
            </mesh>
          ))}
          </group>
          <mesh position={[0, -0.22, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.44, 0.52, 0.18, 48, 1, true, Math.PI, Math.PI]} />
            <meshStandardMaterial color="#9ca3af" metalness={0.7} roughness={0.28} transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
        <CoatingTabletBed loaded={lesson?.loaded??true} active={panActive} spraying={showSpray} complete={coatingComplete} rpm={lesson?.rpm??8} coverage={lesson?.coverage}/>
        <CoatingSpray active={showSpray} rate={lesson?.sprayRate??18}/>
      </group>

      <group position={[-0.22,1.18,0.65]} name="Coating.SprayLance">
        <mesh position={[-.215,.272,.12]} rotation={[0,0,Math.PI/2]}>
          <cylinderGeometry args={[.018,.018,.58,18]}/><meshStandardMaterial {...SS_TRIM}/>
        </mesh>
        {[-.30,-.12,.06].map(x=><group key={x} position={[x,.234,.12]}>
          <mesh><cylinderGeometry args={[.015,.024,.078,16]}/><meshStandardMaterial {...SS_DARK}/></mesh>
          <mesh position={[0,-.037,0]}><cylinderGeometry args={[.018,.013,.023,14]}/>
           <meshStandardMaterial color={showSpray?'#e8bdc8':'#8695a0'} metalness={.55} roughness={.25}/>
          </mesh>
        </group>)}
      </group>

      {/* HMI Panel embedded directly into the machine fascia */}
      <group position={[1.0, 1.05, 0.83]} rotation={[0, 0, 0]}>
        <mesh position={[0, 0, -0.035]}>
          <boxGeometry args={[0.68, 0.78, 0.08]} />
          <meshStandardMaterial {...SS_DARK} />
        </mesh>
        <RoundedBox args={[0.64, 0.74, 0.08]} radius={0.035} smoothness={4} position={[0, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#273244" metalness={0.3} roughness={0.42} />
        </RoundedBox>
        <RoundedBox args={[0.56, 0.52, 0.026]} radius={0.018} smoothness={3} position={[0, 0.07, 0.052]}>
          <meshStandardMaterial color="#020617" metalness={0.05} roughness={0.34} />
        </RoundedBox>
        <mesh position={[0, 0.07, 0.068]}>
          <planeGeometry args={[0.5, 0.45]} />
          <meshBasicMaterial color="#071426" />
        </mesh>
        <mesh position={[-0.42, -0.04, -0.02]}>
          <boxGeometry args={[0.18, 0.18, 0.08]} />
          <meshStandardMaterial {...SS_TRIM} />
        </mesh>
        <Text position={[0, 0.29, 0.074]} fontSize={0.027} color={COLORS.accent} fontWeight="bold">
          COATING CONTROL
        </Text>
        {[
          `Status: ${lesson?.powered&&!panActive?'SIAGA':displayState}`,
          `Pan speed: ${(panActive ? (lesson?.rpm??8) : 0)+' rpm'}`,
          `Spray rate: ${(sprayActive ? (lesson?.sprayRate??18) : 0)+' g/min'}`,
          `Atomizing air: ${sprayActive ? '1.8 bar' : '0 bar'}`,
          lesson?`Udara masuk: ${lesson.inlet} °C`:`Inlet / exhaust: ${preheatActive || dryingActive ? '62 C' : '22 C'} / ${dryingActive ? '44 C' : '28 C'}`,
          lesson?`Bed: ${lesson.heat.toFixed(1)} °C`:`Bed temp: ${preheatActive || dryingActive ? '39 C' : 'RT'}`,
          lesson?`Salut: ${Math.round(lesson.coverage*100)}%`:`Weight gain: ${coatingComplete ? qcResults.weightGain : '0.0%'}`,
          lesson?'MODE LATIHAN':`IPC: ${step === 'qc_sampling' || step === 'completed' ? 'CHECKED' : 'PENDING'}`,
        ].map((line, index) => (
          <Text
            key={index}
            position={[-0.23, 0.205 - index * 0.04, 0.076]}
            fontSize={0.0118}
            color={index === 0 ? COLORS.green : 'white'}
            anchorX="left"
            maxWidth={0.48}
          >
            {line}
          </Text>
        ))}
        
        {/* Simplified ON / OFF / RESET Buttons */}
        {[COLORS.green, COLORS.yellow, COLORS.red].map((lamp, index) => (
          <mesh key={lamp} position={[-0.18 + index * 0.18, -0.27, 0.072]}>
            <cylinderGeometry args={[0.025, 0.025, 0.014, 18]} />
            <meshStandardMaterial color={lamp} emissive={lamp} emissiveIntensity={index === 0 && panActive ? 0.9 : 0.16} />
          </mesh>
        ))}
        <HMIButton label={lesson?.powered?"START":"ON"} color={COLORS.green} position={[-0.15, -0.34, 0.07]} onSelect={startAll} />
        <HMIButton label={lesson&&panActive?"STOP":"OFF"} color={COLORS.red} position={[0, -0.34, 0.07]} onSelect={handleStopAll} />
        <HMIButton label="RESET" color="#d97706" position={[0.15, -0.34, 0.07]} onSelect={reset} />
      </group>

      {/* Exhaust and inlet utility ducts */}
      <group position={[0, 2.25, -0.25]}>
        <group name="Coating.Exhaust">
        <mesh position={[-0.55, 0.35, 0]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.78, 20]} />
          <meshStandardMaterial {...SS_BODY} />
        </mesh>
        <mesh position={[-0.42, -0.08, 0.2]} rotation={[Math.PI / 2.8, 0, -0.42]}>
          <cylinderGeometry args={[0.08, 0.12, 0.62, 18]} />
          <meshStandardMaterial {...SS_BODY} />
        </mesh>
        </group>
        <group name="Coating.AirInlet">
        <mesh position={[0.55, 0.35, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.78, 20]} />
          <meshStandardMaterial {...SS_BODY} />
        </mesh>
        <mesh position={[0.52, -0.04, 0.2]} rotation={[Math.PI / 2.8, 0, 0.42]}>
          <cylinderGeometry args={[0.08, 0.12, 0.62, 18]} />
          <meshStandardMaterial {...SS_BODY} />
        </mesh>
        </group>
        <mesh position={[-0.42, -0.36, 0.43]} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.32, 0.12, 0.08]} />
          <meshStandardMaterial {...SS_DARK} />
        </mesh>
        <mesh position={[0.52, -0.32, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.32, 0.12, 0.08]} />
          <meshStandardMaterial {...SS_DARK} />
        </mesh>
        <CompactEquipmentTag position={[-0.55, 0.88, 0.13]} lines={['EXHAUST AIR', 'Filter / vapor removal']} color="#64748b" width={0.48} />
        <CompactEquipmentTag position={[0.55, 0.88, 0.13]} lines={['INLET AIR', 'Drying temperature']} color="#0ea5e9" width={0.46} />
      </group>
      <AirflowCues dryingActive={dryingActive} preheatActive={preheatActive} />

      <StatusTower status={status} running={isRunning || panActive} />
    </group>
  );
};

// --- 2. SOLUTION SYSTEM ---
export const SolutionTank: React.FC<PositionProps> = ({ position }) => (
  <group position={position}>
    {/* Tank Body */}
    <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.34, 0.34, 0.9, 36]} />
      <meshStandardMaterial {...SS_BODY} />
    </mesh>
    {/* Tank top cap */}
    <mesh position={[0, 1.05, 0]}>
      <cylinderGeometry args={[0.36, 0.36, 0.06, 36]} />
      <meshStandardMaterial {...SS_TRIM} />
    </mesh>
    <mesh position={[0, 1.14, 0]}>
      <cylinderGeometry args={[0.16, 0.16, 0.08, 28]} />
      <meshStandardMaterial {...SS_DARK} />
    </mesh>
    <mesh position={[0, 1.2, 0]}>
      <torusGeometry args={[0.12, 0.012, 8, 24]} />
      <meshStandardMaterial {...SS_TRIM} />
    </mesh>
    {/* Sight glass */}
    <mesh position={[0.29, 0.58, 0.02]}>
      <boxGeometry args={[0.035, 0.55, 0.025]} />
      <meshPhysicalMaterial {...GLASS} />
    </mesh>
    <mesh position={[0.28, 0.58, 0.02]}>
      <boxGeometry args={[0.03, 0.52, 0.02]} />
      <meshStandardMaterial {...RED_LIQUID} />
    </mesh>
    {/* Level markings */}
    {[-0.18, 0, 0.18].map((y) => (
      <mesh key={y} position={[0.315, 0.58 + y, 0.045]}>
        <boxGeometry args={[0.035, 0.006, 0.01]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} />
      </mesh>
    ))}
    {/* Lower bumper trim */}
    <mesh position={[0, 0.12, 0]}>
      <torusGeometry args={[0.35, 0.018, 8, 36]} />
      <meshStandardMaterial {...SS_DARK} />
    </mesh>
    {/* 4 Casters touching ground */}
    {[
      [-0.22, 0.04, -0.22],
      [0.22, 0.04, -0.22],
      [-0.22, 0.04, 0.22],
      [0.22, 0.04, 0.22],
    ].map((pos) => (
      <group key={pos.join('-')} position={pos as [number, number, number]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.035, 12]} />
          <meshStandardMaterial color="#111827" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.08, 8]} />
          <meshStandardMaterial {...SS_DARK} />
        </mesh>
      </group>
    ))}
    {/* Drain port */}
    <mesh position={[0.18, 0.18, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.035, 0.035, 0.12, 16]} />
      <meshStandardMaterial {...SS_TRIM} />
    </mesh>
    <mesh position={[0.18, 0.22, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.026, 0.026, 0.2, 16]} />
      <meshStandardMaterial {...SS_TRIM} />
    </mesh>
    <mesh position={[0.18, 0.22, 0.47]}>
      <sphereGeometry args={[0.036, 14, 14]} />
      <meshStandardMaterial {...SS_DARK} />
    </mesh>
    <CompactEquipmentTag
      position={[0, 1.28, 0.2]}
      lines={['COATING SOLUTION', 'Verified / Ready']}
      color={COLORS.coatingRed}
      width={0.56}
    />
    <Text position={[0, 0.9, 0.36]} fontSize={0.018} color={COLORS.coatingRed} fontWeight="bold">
      SS 316L | red film coat
    </Text>
  </group>
);

export const PumpStation: React.FC<PositionProps> = ({ position }) => {
  const { sprayActive } = useRoomEquipment(useCoatingStore);
  const rollerRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (sprayActive && rollerRef.current) rollerRef.current.rotation.z -= delta * 2.2;
  });

  return (
    <group position={position}>
      {/* Trolley base resting on floor y=0 */}
      <group position={[0, 0.4, 0]}>
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.76, 0.05, 0.48]} />
          <meshStandardMaterial {...SS_BODY} />
        </mesh>
        <mesh position={[0, -0.35, 0]}>
          <boxGeometry args={[0.82, 0.05, 0.54]} />
          <meshStandardMaterial {...SS_TRIM} />
        </mesh>
        {/* Legs */}
        {[[-0.32, -0.18], [0.32, -0.18], [-0.32, 0.18], [0.32, 0.18]].map((p) => (
          <mesh key={p.join('-')} position={[p[0], 0, p[1]]}>
            <cylinderGeometry args={[0.02, 0.02, 0.7, 12]} />
            <meshStandardMaterial {...SS_DARK} />
          </mesh>
        ))}
        {/* Casters touching ground */}
        {[[-0.34, -0.22], [0.34, -0.22], [-0.34, 0.22], [0.34, 0.22]].map((p) => (
          <mesh key={`caster-${p.join('-')}`} position={[p[0], -0.38, p[1]]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.028, 12]} />
            <meshStandardMaterial color="#1f2937" roughness={0.9} />
          </mesh>
        ))}
      </group>
      {/* Pump resting on trolley top y=0.75 + 0.025 = 0.775 */}
      <group position={[0, 0.9, 0.04]}>
        {/* Pump base plate flush with table */}
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.42, 0.05, 0.42]} />
          <meshStandardMaterial {...SS_DARK} />
        </mesh>
        {/* Main pump housing */}
        <RoundedBox args={[0.36, 0.34, 0.42]} radius={0.04} smoothness={4} position={[0, 0.1, 0]} castShadow>
          <meshStandardMaterial {...SS_BODY} />
        </RoundedBox>
        {/* Pump Roller / Head */}
        <group ref={rollerRef} position={[0, 0.1, 0.22]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.04, 24]} />
            <meshStandardMaterial color={COLORS.panel} roughness={0.44} />
          </mesh>
          {[0, Math.PI * 0.67, Math.PI * 1.33].map((angle) => (
            <mesh key={angle} position={[Math.cos(angle) * 0.07, Math.sin(angle) * 0.07, 0.025]}>
              <sphereGeometry args={[0.025, 12, 12]} />
              <meshStandardMaterial {...SS_TRIM} />
            </mesh>
          ))}
        </group>
        <mesh position={[0.15, 0.06, 0.235]}>
          <planeGeometry args={[0.09, 0.05]} />
          <meshBasicMaterial color={sprayActive ? COLORS.green : COLORS.screen} />
        </mesh>
        <mesh position={[-0.2, 0.1, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.14, 14]} />
          <meshStandardMaterial {...SS_TRIM} />
        </mesh>
        <mesh position={[0.22, 0.1, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.14, 14]} />
          <meshStandardMaterial {...SS_TRIM} />
        </mesh>
        <CompactEquipmentTag
          position={[0, 0.39, 0.22]}
          lines={['DOSING PUMP', sprayActive ? '18 g/min active' : 'Calibrated standby']}
          color={sprayActive ? COLORS.green : COLORS.accent}
          width={0.48}
        />
      </group>
    </group>
  );
};

export const CoatingSolutionLine: React.FC = () => {
  const { sprayActive } = useRoomEquipment(useCoatingStore);
  return (
    <group>
      <FlexibleHose
        points={[
          [-2.28, 0.55, -1.28],
          [-2.16, 0.74, -0.98],
          [-1.92, 0.88, -0.78],
          [-1.68, 0.88, -0.62],
        ]}
        active={sprayActive}
      />
      <FlexibleHose
        points={[
          [-1.48, 0.9, -0.58],
          [-1.2, 1.18, -0.34],
          [-0.8, 1.44, 0.18],
          [-0.4, 1.4, 0.4],
          [-0.22, 1.25, 0.58],
        ]}
        active={sprayActive}
      />
      {sprayActive && (
        <CompactEquipmentTag
          position={[-1.02, 1.62, 0.08]}
          lines={['FLOW ACTIVE', 'Tank -> pump -> nozzle']}
          color={COLORS.green}
          width={0.54}
        />
      )}
    </group>
  );
};

const SampleTabletSet: React.FC<{
  origin: [number, number, number];
  color: string;
  count?: number;
}> = ({ origin, color, count = 10 }) => (
  <group position={origin}>
    {Array.from({ length: count }).map((_, index) => (
      <mesh
        key={index}
        position={[
          (index % 5) * 0.045 - 0.09,
          0.018,
          Math.floor(index / 5) * 0.048 - 0.025,
        ]}
        rotation={[Math.PI / 2, 0, (index * Math.PI) / 8]}
        castShadow
      >
        <cylinderGeometry args={[0.019, 0.019, 0.01, 18]} />
        <meshStandardMaterial color={color} roughness={0.46} />
      </mesh>
    ))}
  </group>
);

const CoatingDefectTile: React.FC<{
  position: [number, number, number];
  label: string;
  color: string;
  cue: 'dots' | 'chip' | 'stuck' | 'rough' | 'ring';
}> = ({ position, label, color, cue }) => (
  <group position={position}>
    <mesh position={[0, 0, 0]} castShadow>
      <boxGeometry args={[0.18, 0.018, 0.14]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.018, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 0.012, 24]} />
      <meshStandardMaterial color={color} roughness={0.48} />
    </mesh>
    {cue === 'dots' && [0, 1, 2, 3].map((dot) => (
      <mesh key={dot} position={[-0.024 + dot * 0.016, 0.027, dot % 2 === 0 ? -0.012 : 0.015]}>
        <sphereGeometry args={[0.008, 8, 8]} />
        <meshStandardMaterial color={dot % 2 === 0 ? '#b45309' : '#fef3c7'} roughness={0.55} />
      </mesh>
    ))}
    {cue === 'chip' && (
      <mesh position={[0.026, 0.03, -0.022]} rotation={[0.3, 0, 0.4]}>
        <boxGeometry args={[0.032, 0.01, 0.02]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.62} />
      </mesh>
    )}
    {cue === 'stuck' && (
      <mesh position={[0.045, 0.028, 0.025]} rotation={[Math.PI / 2, 0, 0.35]}>
        <cylinderGeometry args={[0.032, 0.032, 0.01, 18]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
    )}
    {cue === 'rough' && [0, 1, 2].map((ridge) => (
      <mesh key={ridge} position={[-0.03 + ridge * 0.03, 0.03, 0]}>
        <boxGeometry args={[0.012, 0.012, 0.055]} />
        <meshStandardMaterial color="#92400e" roughness={0.72} />
      </mesh>
    ))}
    {cue === 'ring' && (
      <mesh position={[0, 0.031, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.026, 0.006, 8, 20]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.6} />
      </mesh>
    )}
    <Text position={[0, 0.044, 0.085]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.012} color="#334155" fontWeight="bold" maxWidth={0.16}>
      {label}
    </Text>
  </group>
);

export const StainlessTable: React.FC<PositionProps> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.38, 0.06, 0.78]} />
      <meshStandardMaterial color={COLORS.stainlessLight} roughness={0.19} metalness={0.84} />
    </mesh>
    <mesh position={[0, 0.72, 0]}>
      <boxGeometry args={[1.32, 0.045, 0.72]} />
      <meshStandardMaterial color="#aab4bf" roughness={0.23} metalness={0.82} />
    </mesh>
    {[[-0.6, -0.33], [0.6, -0.33], [-0.6, 0.33], [0.6, 0.33]].map((p) => (
      <mesh key={p.join('-')} position={[p[0], 0.38, p[1]]}>
        <cylinderGeometry args={[0.024, 0.024, 0.78, 12]} />
        <meshStandardMaterial color={COLORS.stainlessDark} roughness={0.18} metalness={0.86} />
      </mesh>
    ))}

    <CompactEquipmentTag
      position={[0, 0.99, 0.41]}
      lines={['IPC CHECKPOINT', 'Weight | Hardness | Thickness']}
      color={COLORS.accent}
      width={0.68}
    />

    {/* Comparison trays */}
    <group position={[-0.45, 0.84, -0.18]}>
      <mesh>
        <boxGeometry args={[0.32, 0.025, 0.2]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.46} metalness={0.25} />
      </mesh>
      <Text position={[0, 0.025, -0.125]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.014} color="#334155" fontWeight="bold">
        CORE
      </Text>
      <SampleTabletSet origin={[0, 0.016, 0.01]} color="#fffaf0" count={8} />
    </group>
    <group position={[-0.45, 0.84, 0.15]}>
      <mesh>
        <boxGeometry args={[0.32, 0.025, 0.2]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.46} metalness={0.25} />
      </mesh>
      <Text position={[0, 0.025, 0.125]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.014} color="#334155" fontWeight="bold">
        COATED
      </Text>
      <SampleTabletSet origin={[0, 0.016, -0.01]} color="#f8d38d" count={8} />
    </group>

    {/* Balance / weight gain check */}
    <group position={[0.02, 0.845, -0.2]}>
      <mesh position={[0, 0.015, 0]}>
        <boxGeometry args={[0.24, 0.035, 0.18]} />
        <meshStandardMaterial color="#d1d5db" roughness={0.34} metalness={0.62} />
      </mesh>
      <mesh position={[0, 0.05, -0.01]}>
        <cylinderGeometry args={[0.07, 0.07, 0.01, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.04, 0.08]}>
        <boxGeometry args={[0.16, 0.045, 0.012]} />
        <meshBasicMaterial color="#06101f" />
      </mesh>
      <Text position={[0, 0.043, 0.088]} fontSize={0.011} color={COLORS.green} fontWeight="bold">
        +3.2%
      </Text>
      <Text position={[0, 0.085, -0.105]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.012} color="#334155" fontWeight="bold">
        WEIGHT GAIN
      </Text>
    </group>

    {/* Hardness / visual inspection device */}
    <group position={[0.32, 0.845, -0.18]}>
      <RoundedBox args={[0.2, 0.13, 0.18]} radius={0.018} smoothness={3} position={[0, 0.055, 0]} castShadow>
        <meshStandardMaterial color="#cbd5e1" roughness={0.32} metalness={0.66} />
      </RoundedBox>
      <mesh position={[0, 0.09, 0.092]}>
        <planeGeometry args={[0.13, 0.052]} />
        <meshBasicMaterial color="#06101f" />
      </mesh>
      <Text position={[0, 0.09, 0.096]} fontSize={0.01} color={COLORS.accent} fontWeight="bold">
        HARDNESS
      </Text>
      <mesh position={[0, 0.05, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.16, 12]} />
        <meshStandardMaterial color="#64748b" roughness={0.24} metalness={0.8} />
      </mesh>
    </group>

    {/* Thickness gauge and inspection lens */}
    <group position={[0.56, 0.845, 0.06]}>
      <mesh position={[0, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.07, 0.006, 8, 26]} />
        <meshStandardMaterial color="#64748b" roughness={0.22} metalness={0.82} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.11, 0.014, 0.12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.34} metalness={0.7} />
      </mesh>
      <Text position={[0, 0.13, 0.08]} fontSize={0.011} color="#334155" fontWeight="bold">
        THICKNESS
      </Text>
    </group>
    <group position={[0.23, 0.845, 0.2]}>
      <mesh position={[0, 0.17, 0]} rotation={[0.15, 0.2, -0.12]}>
        <torusGeometry args={[0.07, 0.008, 8, 28]} />
        <meshPhysicalMaterial color="#dff7ff" transparent opacity={0.42} roughness={0.04} metalness={0} depthWrite={false} />
      </mesh>
      <mesh position={[-0.052, 0.1, 0.045]} rotation={[0.75, 0, -0.65]}>
        <cylinderGeometry args={[0.008, 0.008, 0.16, 10]} />
        <meshStandardMaterial color="#64748b" roughness={0.25} metalness={0.82} />
      </mesh>
    </group>
    <group position={[0.05, 0.845, 0.25]}>
      <mesh position={[0, 0.18, 0]} rotation={[0.35, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.26, 12]} />
        <meshStandardMaterial color="#64748b" roughness={0.24} metalness={0.8} />
      </mesh>
      <mesh position={[0.04, 0.3, 0.03]} rotation={[0.65, 0, -0.45]}>
        <coneGeometry args={[0.055, 0.09, 18]} />
        <meshStandardMaterial color="#e2e8f0" emissive="#ffffff" emissiveIntensity={0.35} roughness={0.28} metalness={0.35} />
      </mesh>
    </group>

    {/* Compact defect sample rail */}
    <group position={[0.02, 0.835, 0.33]}>
      {[
        ['ORANGE', '#f59e0b', 'ring'],
        ['MOTTLE', '#fbbf24', 'dots'],
        ['CHIP', '#f8d38d', 'chip'],
        ['STICK', '#eab308', 'stuck'],
        ['ROUGH', '#d97706', 'rough'],
      ].map(([label, color, cue], index) => (
        <CoatingDefectTile
          key={label}
          position={[-0.42 + index * 0.21, 0.025, 0]}
          label={label}
          color={color}
          cue={cue as 'dots' | 'chip' | 'stuck' | 'rough' | 'ring'}
        />
      ))}
    </group>

    {/* BMR clipboard, pen, and sample cups */}
    <group position={[0.48, 0.845, 0.26]} rotation={[0, 0, -0.08]}>
      <mesh position={[0, 0.012, 0]}>
        <boxGeometry args={[0.2, 0.018, 0.28]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.028, 0.11]}>
        <boxGeometry args={[0.08, 0.012, 0.025]} />
        <meshStandardMaterial color="#64748b" roughness={0.34} metalness={0.65} />
      </mesh>
      {['Batch', 'IPC', 'BMR'].map((line, index) => (
        <Text key={line} position={[-0.075, 0.032, 0.055 - index * 0.055]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.012} color="#334155" anchorX="left">
          {line}
        </Text>
      ))}
      <mesh position={[0.095, 0.042, -0.09]} rotation={[Math.PI / 2, 0, -0.3]}>
        <cylinderGeometry args={[0.005, 0.005, 0.18, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} />
      </mesh>
    </group>
    <group position={[0.64, 0.845, -0.25]}>
      {[
        ['ACCEPT', COLORS.green, -0.055],
        ['REJECT', COLORS.red, 0.065],
      ].map(([label, cupColor, z]) => (
        <group key={label as string} position={[0, 0.02, z as number]}>
          <mesh>
            <cylinderGeometry args={[0.045, 0.055, 0.05, 18, 1, true]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.45} metalness={0.35} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.035, 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.08, 0.022]} />
            <meshStandardMaterial color={cupColor as string} roughness={0.45} />
          </mesh>
          <Text position={[0, 0.037, 0.043]} fontSize={0.009} color="white" fontWeight="bold">
            {label as string}
          </Text>
        </group>
      ))}
    </group>

    {/* Color uniformity board */}
    <group position={[-0.63, 0.98, 0.06]} rotation={[0, 0, 0]}>
      <mesh>
        <boxGeometry args={[0.035, 0.34, 0.22]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.42} metalness={0.22} />
      </mesh>
      {[0, 1, 2].map((index) => (
        <mesh key={index} position={[0.02, 0.07 - index * 0.07, -0.045 + index * 0.045]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.026, 0.026, 0.008, 18]} />
          <meshStandardMaterial color={['#fde68a', '#f8d38d', '#f59e0b'][index]} roughness={0.5} />
        </mesh>
      ))}
      <Text position={[0.026, 0.15, 0.125]} rotation={[0, Math.PI / 2, 0]} fontSize={0.011} color="#334155" fontWeight="bold">
        COLOR
      </Text>
    </group>
  </group>
);

export const ProductionBin: React.FC<{ position: [number, number, number]; label: string; color?: string }> = ({
  position,
  label,
  color = COLORS.stainless,
}) => {
  const isCore = label.toUpperCase().includes('UNCOATED') || label.toUpperCase().includes('CORE');
  const title = isCore ? 'CORE TABLETS' : 'COATED TABLETS';
  const subtitle = isCore ? 'From Tabletting' : 'For IPC sampling';
  const status = isCore ? 'Released for Coating' : 'Awaiting QC release';
  const tagColor = isCore ? COLORS.green : COLORS.accent;

  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.7, 0.56]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <boxGeometry args={[0.62, 0.05, 0.62]} />
        <meshStandardMaterial color={COLORS.stainlessLight} roughness={0.2} metalness={0.82} />
      </mesh>
      <mesh position={[0, 0.76, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.46, 0.34, 0.026]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.48} metalness={0.18} />
      </mesh>
      <SampleTabletSet origin={[0, 0.79, 0]} color={isCore ? '#fffaf0' : '#f8d38d'} count={14} />
      <CompactEquipmentTag
        position={[0, 0.62, 0.31]}
        lines={[title, subtitle, isCore ? 'TAB-001' : 'COA-001']}
        color={tagColor}
        width={0.56}
      />
      <group position={[0, 0.28, 0.315]}>
        <mesh>
          <planeGeometry args={[0.38, 0.09]} />
          <meshStandardMaterial color={tagColor} roughness={0.45} metalness={0.1} side={THREE.DoubleSide} />
        </mesh>
        <Text position={[0, 0.017, 0.006]} fontSize={0.018} color="white" fontWeight="bold" maxWidth={0.34}>
          {isCore ? 'VERIFIED' : 'IPC HOLD'}
        </Text>
      </group>
      <Text position={[0, 0.17, 0.32]} fontSize={0.015} color="#334155" maxWidth={0.45}>
        {status}
      </Text>
    </group>
  );
};

export const BmrSopStation: React.FC<PositionProps> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.82, 0.08, 0.42]} />
      <meshStandardMaterial color={COLORS.stainlessLight} roughness={0.22} metalness={0.78} />
    </mesh>
    {[[-0.34, -0.16], [0.34, -0.16], [-0.34, 0.16], [0.34, 0.16]].map((p) => (
      <mesh key={p.join('-')} position={[p[0], 0.42, p[1]]}>
        <cylinderGeometry args={[0.018, 0.018, 0.78, 10]} />
        <meshStandardMaterial {...SS_DARK} />
      </mesh>
    ))}
    <group position={[-0.18, 0.9, 0.02]} rotation={[0, 0, -0.08]}>
      <mesh>
        <boxGeometry args={[0.26, 0.018, 0.34]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.02, 0.14]}>
        <boxGeometry args={[0.1, 0.014, 0.03]} />
        <meshStandardMaterial color="#64748b" roughness={0.32} metalness={0.65} />
      </mesh>
      {['Batch verified', 'Solution verified', 'IPC completed', 'BMR completed'].map((line, index) => (
        <Text key={line} position={[-0.105, 0.028, 0.07 - index * 0.065]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.011} color="#334155" anchorX="left" maxWidth={0.22}>
          {line}
        </Text>
      ))}
    </group>
    <group position={[0.2, 0.93, 0.03]} rotation={[0.2, 0, 0]}>
      <mesh>
        <boxGeometry args={[0.26, 0.018, 0.32]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.5} />
      </mesh>
      <Text position={[0, 0.022, 0.09]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.017} color="#0f172a" fontWeight="bold">
        SOP HOLDER
      </Text>
      <Text position={[0, 0.024, -0.025]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.012} color="#334155" maxWidth={0.22}>
        Coating IPC / BMR review
      </Text>
    </group>
    <mesh position={[0.37, 0.93, -0.12]} rotation={[Math.PI / 2, 0, -0.4]}>
      <cylinderGeometry args={[0.006, 0.006, 0.2, 8]} />
      <meshStandardMaterial color="#1e293b" roughness={0.44} />
    </mesh>
    <CompactEquipmentTag
      position={[0, 1.18, 0.24]}
      lines={['BMR / SOP STATION', 'Batch traceability']}
      color="#475569"
      width={0.56}
    />
  </group>
);
