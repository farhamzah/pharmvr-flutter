import {useRoomEquipment,useEquipmentPreview} from '../../production-kit/roomEquipmentPreview';
import React, { useRef, useState, useEffect } from 'react';
import {usePresentationFrame} from '../../../features/player-resume-r01/usePresentationFrame';
import {HsgImpellerBlades,HsgChopperBlades,PerforatedScreen} from './GranulationTooling';
import {HsgCharge,FluidizingGranules,GalleryFluidBed,SieveGranules,FilterDust} from './GranulationProcessVisuals';
import { Text, Float } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGranulationStore } from '../../../stores/useGranulationStore';
import { InteractiveObject } from '../../common/interaction/InteractiveObject';

function createNoiseBuffer(audioContext: AudioContext, durationSeconds = 2) {
  const frameCount = audioContext.sampleRate * durationSeconds;
  const buffer = audioContext.createBuffer(1, frameCount, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    data[i] = (Math.random() * 2 - 1) * 0.35;
  }
  return buffer;
}

const COLORS = {
  stainless: '#cfd5dc', 
  stainlessHigh: '#e2e8f0', 
  panel: '#1e293b',
  display: '#38bdf8',
  button: '#0ea5e9',
  warning: '#ef4444',
  success: '#22c55e',
  inspect: '#facc15',
  glass: '#cbd5e1',
  header: '#38bdf8'
};

const StainlessBar: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  length: number;
  radius?: number;
  color?: string;
}> = ({ position, rotation = [0, 0, 0], length, radius = 0.035, color = '#64748b' }) => (
  <mesh position={position} rotation={rotation} castShadow>
    <cylinderGeometry args={[radius, radius, length, 16]} />
    <meshStandardMaterial color={color} metalness={0.85} roughness={0.2} />
  </mesh>
);

const ClampLatch: React.FC<{ angle: number; radius: number; y: number }> = ({ angle, radius, y }) => (
  <group position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]} rotation={[0, -angle, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.08, 0.16, 0.05]} />
      <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.22} />
    </mesh>
    <mesh position={[0.045, 0, 0]}>
      <sphereGeometry args={[0.025, 12, 12]} />
      <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.16} />
    </mesh>
  </group>
);

type GranulationMachineDemoState = 'OFF' | 'READY' | 'RUNNING' | 'COMPLETED';

type MachineAction='power'|'start'|'stop'|'guard'|'binder'|'shake'|'shakeDone'|'gran-collect';
type RoomOperation={power:()=>void;start:()=>void;stop:()=>void};
export type GranulationControls={
  powered:boolean;
  running:boolean;
  guardClosed:boolean;
  binderAdded:boolean;
  filterShaking:boolean;
  soundEnabled:boolean;
  preview?:{
    settings:readonly [number,number,number];loaded:boolean;progress:number;
    current:number;moisture:number;part?:number;oversize:number;loadFraction?:number;showEducationalAirflow?:boolean;discharged?:boolean;
  };
  permits:(command:MachineAction)=>boolean;
  command:(command:MachineAction)=>void;
};

function ModelKey({label,position,enabled,onSelect}:{label:string;position:[number,number,number];enabled:boolean;onSelect:()=>void}){
 return <group position={position}>
  <InteractiveObject enabled={enabled} onSelect={onSelect}>
   <mesh><boxGeometry args={[.43,.119,.043]}/><meshStandardMaterial color={enabled?'#1d6175':'#798e99'} roughness={.54}/></mesh>
   <Text position={[0,0,.024]} color="#ffffff" fontSize={.038} fontWeight="bold">{label}</Text>
  </InteractiveObject>
 </group>;
}

type HsgOperatorPanelProps = {
  reading?:{impeller:number;chopper:number;current:number;target:number};
  runLabel?:string;
  status: string;
  powerOn: boolean;
  canRun: boolean;
  active: boolean;
  onPower: () => void;
  onStart: () => void;
};

const HsgOperatorPanel: React.FC<HsgOperatorPanelProps> = ({
  status,
  powerOn,
  canRun,
  active,
  onPower,
  onStart,
  runLabel='EXECUTE',
  reading,
}) => (
  <group>
    <mesh castShadow>
      <boxGeometry args={[0.82, 0.92, 0.12]} />
      <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.22} />
    </mesh>
    <mesh position={[0, 0, 0.064]}>
      <boxGeometry args={[0.72, 0.8, 0.018]} />
      <meshStandardMaterial color="#f1f5f9" metalness={0.35} roughness={0.38} />
    </mesh>
    <mesh position={[0, 0.2, 0.078]}>
      <boxGeometry args={[0.6, 0.42, 0.018]} />
      <meshStandardMaterial color="#0f172a" metalness={0.22} roughness={0.35} emissive="#082f49" emissiveIntensity={0.12} />
    </mesh>
    <Text position={[-0.26, 0.37, 0.094]} fontSize={0.04} color="#bae6fd" fontWeight="bold" anchorX="left">
      HSG-600
    </Text>
    <Text position={[0.26, 0.37, 0.094]} fontSize={0.025} color={powerOn ? COLORS.success : COLORS.warning} fontWeight="bold" anchorX="right">
      {powerOn ? 'POWER ON' : 'POWER OFF'}
    </Text>
    <Text position={[-0.26, 0.255, 0.094]} fontSize={0.024} color="#94a3b8" anchorX="left">
      STATUS
    </Text>
    <Text position={[0.26, 0.245, 0.094]} fontSize={0.039} color={active ? COLORS.success : status === 'OFF' ? COLORS.warning : COLORS.display} fontWeight="bold" anchorX="right" maxWidth={0.52}>
      {status}
    </Text>
    <Text position={[-0.26, 0.13, 0.094]} fontSize={0.024} color="#cbd5e1" anchorX="left">
      Impeller
    </Text>
    <Text position={[0.26, 0.13, 0.094]} fontSize={0.026} color="#e0f2fe" anchorX="right">
      {reading?reading.impeller+' rpm':'450 RPM'}
    </Text>
    <Text position={[-0.26, 0.065, 0.094]} fontSize={0.024} color="#cbd5e1" anchorX="left">
      Chopper
    </Text>
    <Text position={[0.26, 0.065, 0.094]} fontSize={0.026} color="#e0f2fe" anchorX="right">
      {reading?reading.chopper+' rpm':'1500 RPM'}
    </Text>
    <Text position={[-0.26, 0.0, 0.094]} fontSize={0.024} color="#cbd5e1" anchorX="left">
      {reading?'ARUS / TARGET':'Binder'}
    </Text>
    <Text position={[0.26, 0.0, 0.094]} fontSize={0.026} color={powerOn ? COLORS.success : '#94a3b8'} fontWeight="bold" anchorX="right">
      {reading?(reading.current?reading.current.toFixed(1):'–')+' / '+reading.target+' A':powerOn?'READY':'WAIT'}
    </Text>
    <Text position={[-0.26, -0.065, 0.094]} fontSize={0.022} color="#cbd5e1" anchorX="left">
      Batch / Material
    </Text>
    <Text position={[0.26, -0.065, 0.094]} fontSize={0.022} color="#e0f2fe" anchorX="right">
      GRAN-001 / Wet Mass
    </Text>

    <group position={[-0.2, -0.27, 0.086]}>
      <InteractiveObject onSelect={onPower}>
        <mesh castShadow>
          <boxGeometry args={[0.24, 0.11, 0.032]} />
          <meshStandardMaterial color={powerOn ? COLORS.warning : COLORS.success} emissive={powerOn ? '#7f1d1d' : '#064e3b'} emissiveIntensity={0.1} roughness={0.3} />
        </mesh>
        <Text position={[0, 0, 0.025]} fontSize={0.028} color="#ffffff" fontWeight="bold">
          POWER
        </Text>
      </InteractiveObject>
    </group>
    <group position={[0.16, -0.27, 0.086]}>
      <InteractiveObject onSelect={onStart} enabled={canRun}>
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.11, 0.032]} />
          <meshStandardMaterial color={canRun ? COLORS.button : '#64748b'} emissive={canRun ? '#0369a1' : '#111827'} emissiveIntensity={0.1} roughness={0.3} />
        </mesh>
        <Text position={[0, 0, 0.025]} fontSize={0.027} color="#ffffff" fontWeight="bold">
          {runLabel}
        </Text>
      </InteractiveObject>
    </group>

    {[
      { x: -0.3, label: 'OFF', color: COLORS.warning, lit: !powerOn },
      { x: -0.1, label: 'RDY', color: COLORS.display, lit: powerOn && !active },
      { x: 0.1, label: 'RUN', color: COLORS.success, lit: active },
      { x: 0.3, label: 'OK', color: COLORS.success, lit: status === 'COMPLETED' },
    ].map((lamp) => (
      <group key={lamp.label} position={[lamp.x, -0.4, 0.078]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.022, 20]} />
          <meshStandardMaterial color={lamp.color} emissive={lamp.color} emissiveIntensity={lamp.lit ? 0.55 : 0.06} roughness={0.22} />
        </mesh>
        <Text position={[0, -0.055, 0.016]} fontSize={0.017} color="#0f172a" fontWeight="bold">
          {lamp.label}
        </Text>
      </group>
    ))}
  </group>
);

// --- Sub-component: High-Fidelity Digital Control Console ---
const ProMachineConsole: React.FC<{ 
  title: string; 
  status: string; 
  onPower: () => void; 
  onStart: () => void; 
  powerOn: boolean;
  canRun: boolean;
  params?: { label: string, value: string }[];
  runLabel?:string;
}> = ({ title, status, onPower, onStart, powerOn, canRun, params, runLabel='EXECUTE' }) => (
  <group>
    {/* Recessed Stainless Console Body */}
    <mesh><boxGeometry args={[0.1, 0.8, 0.6]} /><meshStandardMaterial color={COLORS.stainless} metalness={0.8} roughness={0.1} /></mesh>
    {/* Dark Glass Screen */}
    <group position={[0.051, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <mesh><planeGeometry args={[0.55, 0.75]} /><meshStandardMaterial color={COLORS.panel} roughness={0} metalness={1} /></mesh>
      
      <Text position={[0, 0.32, 0.01]} fontSize={0.04} color={COLORS.header} fontWeight="bold">{title}</Text>
      
      <group position={[0, 0.12, 0.01]}>
        <mesh><planeGeometry args={[0.4, 0.2]} /><meshStandardMaterial color="#0f172a" emissive={COLORS.display} emissiveIntensity={0.05} /></mesh>
        <Text position={[0, 0.05, 0.01]} fontSize={0.02} color="#94a3b8">STATUS</Text>
        <Text position={[0, -0.04, 0.01]} fontSize={0.06} color={status === 'OFF' ? COLORS.warning : COLORS.display} fontWeight="bold">{status}</Text>
      </group>

      {params && params.map((p, i) => (
        <Text key={i} position={[-0.2, -0.05 - i * 0.05, 0.01]} fontSize={0.025} color="white" anchorX="left">
          {p.label}: <Text fontSize={0.025} color={COLORS.header}>{p.value}</Text>
        </Text>
      ))}

      <group position={[0, -0.28, 0.01]}>
        <InteractiveObject onSelect={onPower}>
          <mesh position={[-0.1, 0, 0]}><boxGeometry args={[0.18, 0.08, 0.02]} /><meshStandardMaterial color={powerOn ? COLORS.warning : COLORS.success} /><Text position={[0, 0, 0.012]} fontSize={0.03} color="white" fontWeight="bold">POWER</Text></mesh>
        </InteractiveObject>
        <InteractiveObject onSelect={onStart} enabled={canRun}>
          <mesh position={[0.1, 0, 0]}><boxGeometry args={[0.2, 0.08, 0.02]} /><meshStandardMaterial color={canRun ? COLORS.button : '#4b5563'} /><Text position={[0, 0, 0.012]} fontSize={0.03} color="white" fontWeight="bold">{runLabel}</Text></mesh>
        </InteractiveObject>
      </group>
    </group>
  </group>
);

// 1. HIGH SHEAR GRANULATOR (HSG-600) - Realistic Industrial Detail
export const HighShearGranulator: React.FC<{ demoState?: GranulationMachineDemoState; position?: [number,number,number];controls?:GranulationControls;charge?:boolean;binderAdded?:boolean;roomOperation?:RoomOperation }> = ({ demoState, position = [-4,0,-2],controls,charge,binderAdded,roomOperation }) => {
  const { hsgStatus, hsgPower, toggleHSGPower, runHSGProcess, setInspectingMachine } = useRoomEquipment(useGranulationStore);
  const [manualRun, setManualRun] = useState(false);
  const [inspectionOpen,setInspectionOpen]=useState(false);
  const lid=useRef<THREE.Group>(null);
  const impellerRef = useRef<THREE.Group>(null);
  const chopperRef = useRef<THREE.Group>(null);
  const dischargeGate = useRef<THREE.Group>(null);
  const dischargeTime = useRef(0);
  const audioRef = useRef<{ gain: GainNode; ctx: AudioContext } | null>(null);

  const demoRunning = demoState === 'RUNNING';
  const processStatus = hsgStatus === 'MIXING' ? 'RUNNING' : hsgStatus;
  const displayStatus = controls
    ? controls.running?'RUNNING':controls.powered?'READY':'OFF'
    : manualRun
    ? 'RUNNING'
    : demoState === 'RUNNING'
      ? 'RUNNING'
      : demoState === 'COMPLETED'
        ? 'COMPLETED'
        : demoState ?? processStatus;
  const demoPowerOn = demoState === 'READY' || demoState === 'RUNNING' || demoState === 'COMPLETED';
  const panelPowerOn = controls?.powered??(manualRun || (demoState ? demoPowerOn : hsgPower));

  const visualActive = controls?.running??(hsgStatus==='MIXING'||hsgStatus==='GRANULATING'||manualRun||demoRunning);
  const lidOpen=!visualActive&&(controls?!controls.guardClosed:inspectionOpen);
  const preview=controls?.preview;
  const showContents=lidOpen||visualActive||controls?.binderAdded===true||
    (preview?.part!==undefined&&preview.part>=1&&preview.part<=4);
  const contents=charge??visualActive;
  const dose=controls?.binderAdded??binderAdded??false;
  const primaryAction=visualActive?'stop':'start';
  const hsgSound=visualActive&&(controls?.soundEnabled??!roomOperation);
  useEffect(()=>{if(visualActive)setInspectionOpen(false);},[visualActive]);

  useEffect(() => {
    if (hsgSound && !audioRef.current) {
      const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextCtor) {
        const ctx = new AudioContextCtor() as AudioContext;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(ctx.destination);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 260;
        filter.connect(gain);

        const oscillator = ctx.createOscillator();
        oscillator.type = 'sawtooth';
        oscillator.frequency.value = 72;
        oscillator.connect(filter);
        oscillator.start();

        audioRef.current = { gain, ctx };
      }
    }
    if (audioRef.current) {
      const { gain, ctx } = audioRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(hsgSound ? 0.035 : 0, now + 0.28);
    }
  }, [hsgSound]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        void audioRef.current.ctx.close();
        audioRef.current = null;
      }
    };
  }, []);

  usePresentationFrame((_,delta) => {
    if(dischargeGate.current){
      dischargeTime.current=preview?.discharged?Math.min(2.1,dischargeTime.current+delta):0;
      const opening=dischargeTime.current;
      const target=opening > 0 && opening < 1.7 ? .21 : 0;
      dischargeGate.current.position.x=THREE.MathUtils.damp(dischargeGate.current.position.x,target,11,delta);
    }
    if(lid.current)lid.current.rotation.x=visualActive?0:THREE.MathUtils.damp(lid.current.rotation.x,lidOpen?-1.11:0,8,delta);
    if (visualActive) {
      if(impellerRef.current)impellerRef.current.rotation.y+=delta*(preview?5.3*preview.settings[0]/240:demoRunning?7:hsgStatus==='MIXING'?6:9);
      if(chopperRef.current&&(!preview||dose))chopperRef.current.rotation.x+=delta*(preview?21*preview.settings[1]/1200:25);
    }
  });

  return (
    <group position={position}>
      <InteractiveObject onSelect={() => setInspectingMachine('HSG')} type="target">
        <group>
          {/* Welded stainless cabinet with service panels, typical for production HSG units. */}
          <group position={[0, 0.54, 0]}>
            <mesh castShadow>
              <boxGeometry args={[2.28, 1.08, 1.46]} />
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.86} roughness={0.15} />
            </mesh>
            <mesh position={[0, 0.57, 0]} castShadow>
              <boxGeometry args={[2.38, 0.12, 1.55]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.92} roughness={0.12} />
            </mesh>
            <mesh position={[0, -0.57, 0]} castShadow>
              <boxGeometry args={[2.45, 0.12, 1.62]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.18} />
            </mesh>
            {[-0.48, 0.0, 0.48].map((x) => (
              <mesh key={x} position={[x, 0.02, 0.735]}>
                <boxGeometry args={[0.018, 0.88, 0.018]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.55} roughness={0.24} />
              </mesh>
            ))}
            {[-0.34, 0.34].map((x) => (
              <mesh key={x} position={[x, -0.42, 0.76]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.035, 0.035, 0.03, 14]} />
                <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.3} />
              </mesh>
            ))}
            {[[-0.92, -0.62, -0.56], [0.92, -0.62, -0.56], [-0.92, -0.62, 0.56], [0.92, -0.62, 0.56]].map((pos, i) => (
              <group key={i} position={pos as [number, number, number]}>
                <mesh>
                  <cylinderGeometry args={[0.045, 0.045, 0.18, 14]} />
                  <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.18} />
                </mesh>
                <mesh position={[0, -0.11, 0]}>
                  <cylinderGeometry args={[0.1, 0.1, 0.035, 20]} />
                  <meshStandardMaterial color="#dbe2ea" metalness={0.75} roughness={0.18} />
                </mesh>
              </group>
            ))}
          </group>

          <ModelKey label={lidOpen?'TUTUP LID':'BUKA LID'} position={[-.94,1.15,1.01]}
            enabled={controls?controls.permits('guard'):!visualActive}
            onSelect={()=>controls?controls.command('guard'):setInspectionOpen(value=>!value)}/>
          {controls&&<ModelKey label="PENGIKAT" position={[.08,1.16,1.04]}
            enabled={controls.permits('binder')} onSelect={()=>controls.command('binder')}/>}
          {/* Sanitary bowl, hinged inspection lid and cutaway while mixing. */}
          <group position={[0, 1.46, 0]}>
            <mesh name="Granulation.HSG.Bowl" castShadow>
              <cylinderGeometry args={[1.08,.83,.82,64,1,true,showContents?1.08:0,showContents?Math.PI*2-2.16:Math.PI*2]} />
              <meshStandardMaterial color="#a5b5bf" metalness={.85} roughness={.28} side={THREE.DoubleSide}/>
            </mesh>
            {visualActive&&<mesh raycast={()=>undefined}>
              <cylinderGeometry args={[1.081,.831,.80,32,1,true,-1.08,2.16]}/>
              <meshPhysicalMaterial color="#a4d7e6" transparent opacity={.067} depthWrite={false} roughness={.17} side={THREE.DoubleSide}/>
            </mesh>}
            {showContents&&<pointLight position={[-.58,.58,.89]} intensity={4.3} distance={2.9} color="#edfcff"/>}
            {contents&&<HsgCharge running={visualActive} binderAdded={dose} impeller={impellerRef} chopper={chopperRef}
              mixingSpeed={preview?preview.settings[0]/240:undefined}
              growth={preview?dose?preview.progress:0:undefined} loadFraction={preview?.loadFraction}/> }
            <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.94, 0.018, 8, 64]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.16} />
            </mesh>
            <mesh position={[0, -0.43, 0]}>
              <cylinderGeometry args={[0.84, 0.68, 0.16, 56]} />
              <meshStandardMaterial color="#cfd5dc" metalness={0.92} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.1, 0.026, 10, 64]} />
              <meshStandardMaterial color="#111827" metalness={0.22} roughness={0.42} />
            </mesh>
            <group ref={lid} position={[0,.495,-1.045]} name="Granulation.HSG.Lid">
             <group position={[0,-.495,1.045]}>
            <mesh position={[0, 0.44, 0]} castShadow>
              <cylinderGeometry args={[1.13, 1.13, 0.12, 56]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.08} />
            </mesh>
            <mesh position={[0, 0.53, 0]} castShadow>
              <cylinderGeometry args={[1.02, 1.02, 0.06, 56]} />
              <meshStandardMaterial color="#e5ebf1" metalness={0.95} roughness={0.07} />
            </mesh>
            <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.72, 0.025, 10, 56]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.16} />
            </mesh>

            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return <ClampLatch key={i} angle={a} radius={1.17} y={0.5} />;
            })}

            <group position={[0, 0.68, 0.42]} rotation={[0.2, 0, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.25, 0.25, 0.035, 32]} />
                <meshStandardMaterial color="#64748b" metalness={0.88} roughness={0.12} />
              </mesh>
              <mesh position={[0, 0.022, 0]}>
                <cylinderGeometry args={[0.19, 0.19, 0.028, 32]} />
                <meshStandardMaterial color="#bae6fd" transparent opacity={0.38} metalness={0.5} roughness={0.02} />
              </mesh>
            </group>

            <group position={[-0.62, 0.72, -0.2]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.08, 0.08, 0.2, 18]} />
                <meshStandardMaterial color="#cfd5dc" metalness={0.9} roughness={0.1} />
              </mesh>
              <mesh position={[0, 0.12, 0]} castShadow>
                <sphereGeometry args={[0.1, 18, 12]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.1} />
              </mesh>
              <StainlessBar position={[0.18, 0.1, 0]} rotation={[0, 0, Math.PI / 2]} length={0.36} radius={0.018} />
            </group>

            <group position={[0.5,0.72,0.08]} name="Granulation.HSG.BinderNozzle">
              <mesh castShadow>
                <cylinderGeometry args={[0.12, 0.18, 0.26, 24]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.1} />
              </mesh>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.19, 0.15, 0.12, 24]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
              </mesh>
              <Text position={[0.02, 0.29, 0]} fontSize={0.034} color="#0f172a" fontWeight="bold" rotation={[0, 0, 0]}>
                BINDER
              </Text>
              <mesh position={[0,-.20,0]}><cylinderGeometry args={[.043,.06,.29,18]}/><meshStandardMaterial color="#8196a0" metalness={.84} roughness={.25}/></mesh>
              <mesh position={[0,-.33,0]}><cylinderGeometry args={[.046,.023,.07,14]}/><meshStandardMaterial color="#356976" metalness={.63} roughness={.37}/></mesh>
            </group>

            <group position={[0.38, 0.88, 0.08]} rotation={[0.1, 0.2, -0.25]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.045, 0.045, 0.72, 16]} />
                <meshStandardMaterial color="#cfd5dc" metalness={0.88} roughness={0.12} />
              </mesh>
              <mesh position={[0, 0.42, 0]} castShadow>
                <sphereGeometry args={[0.07, 16, 12]} />
                <meshStandardMaterial color="#22c55e" emissive="#166534" emissiveIntensity={0.08} metalness={0.3} roughness={0.35} />
              </mesh>
            </group>

             </group>
            </group>
            <mesh position={[0, 0.04, 0.84]} rotation={[0, 0, 0]} visible={!showContents}>
              <circleGeometry args={[0.18, 32]} />
              <meshStandardMaterial color="#bae6fd" transparent opacity={0.32} metalness={0.45} roughness={0.04} />
            </mesh>
            <mesh position={[0,0.04,0.845]} visible={!showContents}>
              <ringGeometry args={[0.18, 0.22, 32]} />
              <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.15} />
            </mesh>

            <group ref={impellerRef} name="Granulation.HSG.Impeller" position={[0,-.174,0]}>
              <HsgImpellerBlades/>
            </group>
            <group ref={chopperRef} name="Granulation.HSG.Chopper" position={[.719,-.022,.13]}>
              <HsgChopperBlades/>
            </group>
          </group>

          {/* Side chopper motor and bearing housing. */}
          <group position={[1.12,1.438,.13]} rotation={[0,0,-Math.PI/2]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.22, 0.22, 0.46, 28]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.12} />
            </mesh>
            <mesh position={[0, 0.28, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.24, 0.24, 28]} />
              <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.25} />
            </mesh>
            {Array.from({ length: 6 }).map((_, i) => (
              <mesh key={i} position={[0, 0.42, -0.13 + i * 0.052]}>
                <boxGeometry args={[0.33, 0.03, 0.014]} />
                <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.35} />
              </mesh>
            ))}
            <Text position={[0, 0.62, 0]} fontSize={0.045} color="#0f172a" fontWeight="bold" rotation={[0, 0, -Math.PI / 2]}>
              CHOPPER
            </Text>
          </group>

          {/* Pneumatic bottom discharge valve with short chute for wet mass transfer. */}
          <group position={[0.58,0.98,0.72]} rotation={[.22,.5,0]} name="Granulation.HSG.Discharge">
            <mesh castShadow>
              <cylinderGeometry args={[0.18, 0.18, 0.38, 24]} />
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.9} roughness={0.1} />
            </mesh>
            <mesh position={[0, -0.28, 0]} castShadow>
              <boxGeometry args={[0.38, 0.11, 0.52]} />
              <meshStandardMaterial color="#cfd5dc" metalness={0.9} roughness={0.12} />
            </mesh>
            <StainlessBar position={[0.25, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} length={0.5} radius={0.025} color="#ef4444" />
            <mesh position={[0.52, 0.06, 0]}>
              <sphereGeometry args={[0.055, 16, 16]} />
              <meshStandardMaterial color="#ef4444" metalness={0.25} roughness={0.3} />
            </mesh>
            {preview?.discharged!==undefined&&<group ref={dischargeGate} name="Granulation.HSG.DischargeGate">
              <mesh position={[0,-.14,.16]}>
                <boxGeometry args={[.28,.026,.30]}/><meshStandardMaterial color="#9baeb5" metalness={.82} roughness={.25}/>
              </mesh>
              <StainlessBar position={[.23,-.14,.16]} rotation={[0,0,Math.PI / 2]} length={.32} radius={.022}/>
            </group>}
            <Text position={[0.03, -0.43, 0.28]} fontSize={0.034} color="#475569" fontWeight="bold">
              DISCHARGE
            </Text>
          </group>

          <group position={[0, 2.38, -0.18]}>
            <mesh>
              <boxGeometry args={[1.54, 0.22, 0.03]} />
              <meshStandardMaterial color="#0f172a" metalness={0.3} roughness={0.32} />
            </mesh>
            <Text position={[0, 0.045, 0.026]} fontSize={0.066} color="#e0f2fe" fontWeight="bold">
              HIGH SHEAR GRANULATOR
            </Text>
            <Text position={[0, -0.05, 0.026]} fontSize={0.034} color="#7dd3fc">
              HSG-600 | Wet Mass Preparation
            </Text>
          </group>
        </group>
      </InteractiveObject>

      {controls&&preview?.discharged!==undefined&&<ModelKey label="KELUARKAN" position={[.92,.88,1.20]}
        enabled={controls.permits('gran-collect')} onSelect={()=>controls.command('gran-collect')}/>}
      {/* Machine-mounted right-front HMI with short bracket clearance from bowl and discharge. */}
      <group>
        <mesh position={[1.08, 0.86, 0.78]} castShadow>
          <cylinderGeometry args={[0.034, 0.034, 0.68, 16]} />
          <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.2} />
        </mesh>
        <mesh position={[1.08, 0.52, 0.78]} castShadow>
          <boxGeometry args={[0.28, 0.08, 0.22]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[1.28, 1.16, 0.78]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.026, 0.026, 0.42, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[1.47, 1.16, 0.9]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.026, 0.28, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.22} />
        </mesh>
        {[
          [1.08, 1.16, 0.78],
          [1.48, 1.16, 0.78],
          [1.48, 1.16, 1.04],
        ].map((pos, index) => (
          <mesh key={index} position={pos as [number, number, number]} castShadow>
            <sphereGeometry args={[0.06, 16, 12]} />
            <meshStandardMaterial color="#475569" metalness={0.82} roughness={0.2} />
          </mesh>
        ))}
        <mesh position={[1.15, 1.2, 0.78]} castShadow>
          <boxGeometry args={[0.16, 0.16, 0.08]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.24} />
        </mesh>

        <group position={[1.5, 1.34, 1.06]} rotation={[0, -0.42, 0]} scale={[0.94, 0.94, 0.94]}>
          <mesh position={[0, 0, -0.09]} castShadow>
            <boxGeometry args={[0.9, 0.98, 0.04]} />
            <meshStandardMaterial color="#64748b" metalness={0.76} roughness={0.24} />
          </mesh>
          <HsgOperatorPanel
            status={displayStatus}
            reading={preview?{impeller:preview.settings[0],chopper:preview.settings[1],current:preview.current,target:preview.settings[2]}:undefined}
            active={visualActive}
            onPower={controls?()=>controls.command('power'):demoState?()=>{}:()=>{
              if(lidOpen)return;
              if(roomOperation)roomOperation.power();
              else setManualRun(value=>!value);
            }}
            onStart={controls?()=>controls.command(primaryAction):demoState?()=>{}:
              roomOperation?(visualActive?roomOperation.stop:roomOperation.start):runHSGProcess}
            powerOn={panelPowerOn}
            runLabel={controls||roomOperation?(visualActive?'STOP':'START'):undefined}
            canRun={controls?controls.permits(primaryAction):!lidOpen&&(demoState?demoState==='READY':hsgStatus==='READY'||!!roomOperation&&visualActive)}
          />
        </group>
      </group>
    </group>
  );
};

// 2. FLUID BED DRYER (FBD-1000) - Tower Detail
export const FluidBedDryer: React.FC<{ demoState?: GranulationMachineDemoState; position?: [number,number,number];controls?:GranulationControls;roomOperation?:RoomOperation;soundEnabled?:boolean }> = ({ demoState, position = [4.5,0,-2.5],controls,roomOperation,soundEnabled=true }) => {
  const { fbdStatus, runFBDProcess, setInspectingMachine } = useRoomEquipment(useGranulationStore);
  const [manualRun, setManualRun] = useState(false);
  const filterRef=useRef<THREE.Group>(null),shakeAge=useRef(0);
  const trolley=useRef<THREE.Group>(null),airCue=useRef<THREE.Group>(null),airClock=useRef(0);
  const [inspectionShake,setInspectionShake]=useState(false);
  const [seenBed,setSeenBed]=useState(false);
  const audioRef = useRef<{ gain: GainNode; ctx: AudioContext } | null>(null);

  const demoRunning = demoState === 'RUNNING';
  const fbdRunning = controls?.running??(fbdStatus==='DRYING'||demoRunning||manualRun);
  const shaker=controls?.filterShaking??inspectionShake;
  const preview=controls?.preview;
  const filterVisible=shaker||preview?.part===3;
  const loadFraction=preview?.loadFraction;
  const galleryBed=loadFraction!==undefined;
  const docked=controls?.guardClosed!==false;
  const displayStatus = controls
    ? shaker?'FILTER SHAKE':fbdRunning?'DRYING':!controls.powered?'OFF':!docked?'BOWL OPEN':'READY'
    : manualRun ? 'RUNNING' : demoState === 'RUNNING'
    ? 'DRYING'
    : demoState === 'COMPLETED'
      ? 'COMPLETE'
      : demoState ?? fbdStatus;

  const canShake=controls?controls.permits('shake'):!fbdRunning&&!shaker&&!demoState&&(fbdStatus==='READY'||fbdStatus==='COMPLETE');
  const runAction=fbdRunning?'stop':'start';
  const sound=controls?.soundEnabled??soundEnabled;
  const motorSound=sound&&fbdRunning&&!roomOperation;
  const filterSound=sound&&shaker;
  useEffect(()=>{if(fbdRunning)setSeenBed(true);},[fbdRunning]);
  useEffect(() => {
    if ((motorSound||filterSound) && !audioRef.current) {
      const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextCtor) {
        const ctx = new AudioContextCtor() as AudioContext;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(ctx.destination);

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 760;
        filter.Q.value = 0.75;
        filter.connect(gain);

        const source = ctx.createBufferSource();
        source.buffer = createNoiseBuffer(ctx, 2);
        source.loop = true;
        source.connect(filter);
        source.start();

        audioRef.current = { gain, ctx };
      }
    }
    if (audioRef.current) {
      const { gain, ctx } = audioRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(motorSound ? .043 : filterSound ? .018 : 0, now + .22);
    }
  }, [motorSound,filterSound]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        void audioRef.current.ctx.close();
        audioRef.current = null;
      }
    };
  }, []);

  usePresentationFrame((_,dt) => {
    if(trolley.current){
      trolley.current.position.x=THREE.MathUtils.damp(trolley.current.position.x,docked?0:-.35,8,dt);
      trolley.current.position.z=THREE.MathUtils.damp(trolley.current.position.z,docked?0:1.05,8,dt);
    }
    if(airCue.current&&fbdRunning){
      airClock.current+=dt*(preview?.settings[1]??65)/65;
      airCue.current.children.forEach((arrow, index)=>{
        const step=(airClock.current*.7+index*.23)%1;
        arrow.position.y=1.75+.91*step;
        arrow.scale.setScalar(.66+.34*Math.sin(Math.PI*step));
      });
    }
    if(!filterRef.current)return;
    if(!shaker){shakeAge.current=0;filterRef.current.rotation.z=0;return;}
    shakeAge.current+=dt;
    filterRef.current.rotation.z=Math.sin(shakeAge.current*42)*.074*(1-Math.min(shakeAge.current/1.65,1));
    if(shakeAge.current>=1.65){
     if(controls)controls.command('shakeDone');
     else setInspectionShake(false);
    }
  });
  return (
    <group position={position}>
      <InteractiveObject onSelect={() => setInspectingMachine('FBD')} type="target">
        <group>
          {/* Air plenum base with inlet duct and rounded sanitary skirt. */}
          <group position={[0, 0.46, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[1.0, 1.18, 0.78, 56]} />
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.88} roughness={0.14} />
            </mesh>
            <mesh position={[0, -0.43, 0]} castShadow>
              <cylinderGeometry args={[1.18, 1.24, 0.12, 56]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.16} />
            </mesh>
            <group name="Granulation.FBD.AirInlet">
            <mesh position={[-1.22, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.22, 0.28, 0.72, 24]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.72} roughness={0.22} />
            </mesh>
            <mesh position={[-1.63, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.29, 0.29, 0.08, 24]} />
              <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.24} />
            </mesh>
            </group>
            <group position={[0.72, 0.12, 0.82]}>
              <mesh castShadow>
                <boxGeometry args={[0.32, 0.42, 0.08]} />
                <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.3} />
              </mesh>
              <Text position={[0, 0.12, 0.048]} fontSize={0.03} color="#bae6fd" fontWeight="bold">DP</Text>
              <Text position={[0, 0.02, 0.048]} fontSize={0.045} color={fbdRunning ? COLORS.success : '#e0f2fe'} fontWeight="bold">
                {fbdRunning ? 'OK' : '0.0'}
              </Text>
            </group>
          </group>

          {/* Product bowl and settled load travel together on the trolley. */}
          <group ref={trolley} name="Granulation.FBD.TrolleyTravel">
          <group position={[0, 1.18, 0]} name="Granulation.FBD.ProductBowl">
            <mesh castShadow>
              <cylinderGeometry args={[1.12, 1.0, 0.74, 56, 1, galleryBed]} />
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.84} roughness={0.24} side={galleryBed?THREE.DoubleSide:THREE.FrontSide} />
            </mesh>
            <group name="Granulation.FBD.Distributor">
            <mesh position={[0, 0.4, 0]} castShadow>
              <cylinderGeometry args={[1.18, 1.18, 0.08, 56]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.12} />
            </mesh>
            {Array.from({ length: 36 }).map((_, i) => {
              const row = Math.floor(i / 6);
              const col = i % 6;
              return (
                <mesh key={i} position={[-0.45 + col * 0.18, 0.42, -0.45 + row * 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.018, 8]} />
                  <meshBasicMaterial color="#475569" transparent opacity={0.55} />
                </mesh>
              );
            })}
            </group>
            <mesh position={[0,-.39,0]} castShadow><cylinderGeometry args={[1.07,1.07,.08,56]}/><meshStandardMaterial color="#64748b" metalness={.86} roughness={.14}/></mesh>
            {[[0.78, 0.78], [-0.78, 0.78], [0.78, -0.78], [-0.78, -0.78]].map((pos, i) => (
              <group key={i} position={[pos[0], -0.5, pos[1]]}>
                <mesh castShadow>
                  <boxGeometry args={[0.11, 0.18, 0.11]} />
                  <meshStandardMaterial color="#64748b" metalness={0.55} roughness={0.28} />
                </mesh>
                <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.075, 0.075, 0.055, 18]} />
                  <meshStandardMaterial color="#1f2937" metalness={0.25} roughness={0.45} />
                </mesh>
              </group>
            ))}
            <StainlessBar position={[0, -0.44, 0.86]} rotation={[0, 0, Math.PI / 2]} length={1.62} radius={0.025} />
          </group>

          {galleryBed&&preview?.loaded&&<GalleryFluidBed running={fbdRunning} loadFraction={loadFraction}
            dryingProgress={(18-preview.moisture)/16} airflow={preview.settings[1]/65}/>}
          </group>

          {/* Clear expansion chamber with viewport and fluidization zone. */}
          <group position={[0, 2.35, 0]} name="Granulation.FBD.Chamber">
            <mesh castShadow raycast={() => null}>
              <cylinderGeometry args={[1.28,1.08,1.58,56,1,galleryBed,galleryBed?-1.03:0,galleryBed?2.06:Math.PI*2]}/>
              <meshPhysicalMaterial
                color="#dff7ff"
                transparent
                opacity={galleryBed ? .12 : .34}
                metalness={0.05}
                roughness={0.02}
                clearcoat={0.85}
                clearcoatRoughness={0.08}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            {galleryBed&&<mesh castShadow>
              <cylinderGeometry args={[1.28,1.08,1.58,56,1,true,1.03,Math.PI*2-2.06]}/>
              <meshStandardMaterial color="#aebcc5" metalness={.72} roughness={.32} side={THREE.DoubleSide}/>
            </mesh>}
            <mesh position={[0, -0.83, 0]}>
              <cylinderGeometry args={[1.15, 1.15, 0.12, 56]} />
              <meshStandardMaterial color="#334155" metalness={0.94} roughness={0.12} />
            </mesh>
            <mesh position={[0, 0.83, 0]}>
              <cylinderGeometry args={[1.28, 1.28, 0.12, 56]} />
              <meshStandardMaterial color="#334155" metalness={0.94} roughness={0.12} />
            </mesh>
            <mesh position={[0, -0.68, 0]}>
              <cylinderGeometry args={[1.04,1,.28,56,1,galleryBed,galleryBed?1.03:0,galleryBed?Math.PI*2-2.06:Math.PI*2]}/>
              <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.12} transparent opacity={0.72} side={galleryBed?THREE.DoubleSide:THREE.FrontSide}/>
            </mesh>
            <mesh position={[0, -0.55, 0]} visible={fbdRunning&&!galleryBed}>
              <cylinderGeometry args={[0.74, 0.9, 0.18, 48]} />
              <meshStandardMaterial color="#d6a949" emissive="#92400e" emissiveIntensity={0.12} roughness={0.65} transparent opacity={0.82} />
            </mesh>
            {[-0.42, 0.42].map((x) => (
              <mesh key={x} position={[x, 0.06, 1.292]} rotation={[0, 0, 0.08 * Math.sign(x || 1)]}>
                <planeGeometry args={[0.09, 1.34]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.28} />
              </mesh>
            ))}
            <mesh position={[0, 0, 1.305]} raycast={() => null}>
              <circleGeometry args={[0.42, 40]} />
              <meshPhysicalMaterial color="#e0f7ff" transparent opacity={galleryBed ? .12 : .44} roughness={0.02} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0, 1.315]}>
              <ringGeometry args={[0.42, 0.48, 40]} />
              <meshStandardMaterial color="#1e293b" metalness={0.88} roughness={0.14} />
            </mesh>
            {galleryBed&&<group name="Granulation.FBD.ViewportFasteners">
              {Array.from({length:8},(_,i)=>{
                const angle=i*Math.PI/4;
                return <mesh key={i} position={[Math.cos(angle)*.454,Math.sin(angle)*.454,1.323]} rotation={[Math.PI/2,0,0]}>
                  <cylinderGeometry args={[.022,.022,.018,6]}/><meshStandardMaterial color="#d8e1e6" metalness={.8} roughness={.3}/>
                </mesh>;
              })}
            </group>}
            {[-0.36, 0, 0.36].map((x) => (
              <mesh key={x} position={[x, 0, -1.03]} castShadow>
                <boxGeometry args={[0.13, 1.42, 0.08]} />
                <meshStandardMaterial color="#f8fafc" metalness={0.62} roughness={0.18} />
              </mesh>
            ))}
            <group position={[0.92, -0.15, 0.18]} rotation={[0, 0, Math.PI / 2]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.12, 0.12, 0.28, 20]} />
                <meshStandardMaterial color="#cfd5dc" metalness={0.9} roughness={0.12} />
              </mesh>
              <mesh position={[0, 0.17, 0]}>
                <sphereGeometry args={[0.08, 16, 12]} />
                <meshStandardMaterial color="#22c55e" metalness={0.3} roughness={0.28} />
              </mesh>
            </group>
          </group>

          {/* Filter bag housing, top exhaust, and lift clamps. */}
          <group position={[0, 3.48, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[1.28,1.28,.86,50,1,true,filterVisible ? .82 : 0,filterVisible?Math.PI*2-1.64:Math.PI*2]}/>
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={.85} roughness={.25} side={THREE.DoubleSide}/>
            </mesh>
            <mesh position={[0, 0.48, 0]} castShadow>
              <cylinderGeometry args={[1.2, 1.28, 0.18, 56]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.92} roughness={0.1} />
            </mesh>
            <group ref={filterRef} name="Granulation.FBD.Filter" position={[0,.24,0]} visible={filterVisible}>
             <mesh position={[0,.287,.36]}><boxGeometry args={[1.68,.045,.37]}/>
              <meshStandardMaterial color="#9caeb5" metalness={.79} roughness={.36}/>
             </mesh>
             {[-.66,-.32,0,.32,.66].map(x=><group key={x} position={[x,-.27,.34]}>
              <mesh><capsuleGeometry args={[.113,.44,5,13]}/><meshStandardMaterial color="#e0d9c7" roughness={.96}/></mesh>
              <mesh position={[0,-.16,.111]}><boxGeometry args={[.011,.39,.007]}/>
               <meshStandardMaterial color="#b4aa93" roughness={.95}/>
              </mesh>
              <mesh position={[0,.264,0]}><cylinderGeometry args={[.128,.128,.039,17]}/>
               <meshStandardMaterial color="#687b82" metalness={.62} roughness={.43}/></mesh>
             </group>)}
            </group>
            {galleryBed&&<group name="Granulation.FBD.FilterHousingClamps">
             {[.62,1.67,2.74,3.83,4.94,5.96].map(angle=><ClampLatch key={angle} angle={angle} radius={1.29} y={-.34}/>)}
            </group>}
            <group name="Granulation.FBD.Exhaust">
            <mesh position={[0.0, 0.78, -0.58]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.32, 0.4, 1.08, 28]} />
              <meshStandardMaterial color="#64748b" metalness={0.72} roughness={0.22} />
            </mesh>
            <mesh position={[0.0, 0.78, -1.16]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.1, 28]} />
              <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.28} />
            </mesh>
          </group>

          </group>

          {galleryBed&&preview?.showEducationalAirflow!==false&&<group ref={airCue} visible={fbdRunning} name="Granulation.FBD.Airflow">
            {[-.57,-.19,.19,.57].map(x=><mesh key={x} position={[x,1.75,.39]} raycast={()=>null}>
              <coneGeometry args={[.047,.14,8]}/>
              <meshBasicMaterial color="#43d6ef" transparent opacity={.58} depthWrite={false}/>
            </mesh>)}
          </group>}

          {/* Heavy duty sanitary clamp rings and latch hardware between sections. */}
          {[0.78, 1.6, 3.08].map((y) => (
            <group key={y} position={[0, y, 0]}>
              <mesh>
                <cylinderGeometry args={[1.34, 1.34, 0.08, 56]} />
                <meshStandardMaterial color="#64748b" metalness={0.95} roughness={0.1} />
              </mesh>
              {[0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((a) => (
                <ClampLatch key={a} angle={a} radius={1.38} y={0} />
              ))}
            </group>
          ))}

          <Text position={[0, 4.12, 0]} fontSize={0.11} color={COLORS.header} fontWeight="bold">
            FLUID BED DRYER
          </Text>

          {preview&&shaker&&<FilterDust/>}
          {!galleryBed&&<FluidizingGranules running={fbdRunning} settled={preview?preview.loaded:seenBed}
                dryingProgress={preview?(18-preview.moisture)/16:undefined} airflow={preview?preview.settings[1]/65:undefined}/>}
          <group visible={fbdRunning&&!galleryBed} position={[0, 1.72, 0]}>
            {[0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((angle, i) => (
              <mesh key={angle} position={[Math.cos(angle) * 0.34, 0.62, Math.sin(angle) * 0.34]} rotation={[0, -angle, 0]}>
                <planeGeometry args={[0.18, 1.55]} />
                <meshBasicMaterial color={i % 2 === 0 ? '#bae6fd' : '#67e8f9'} transparent opacity={0.2} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        </group>
      </InteractiveObject>

      {galleryBed&&controls&&<ModelKey label={docked?'TARIK TROLI':'KUNCI WADAH'} position={[.68,.66,1.36]}
        enabled={controls.permits('guard')} onSelect={()=>controls.command('guard')}/>}
      {/* Operator Console (Facing operator) */}
      <ModelKey label="SHAKE FILTER" position={[.67,1.1,1.18]} enabled={canShake}
        onSelect={()=>controls?controls.command('shake'):setInspectionShake(true)}/>
      <group position={[-1.6, 1.8, 1.2]} rotation={[0, Math.PI * 1.1, 0]}>
        <ProMachineConsole
          title="FBD SYSTEM"
          status={displayStatus}
          onPower={controls?()=>controls.command('power'):demoState?()=>{}:()=>{if(!shaker){
            if(roomOperation)roomOperation.power();
            else setManualRun(value=>!value);
          }}}
          onStart={controls?()=>controls.command(runAction):demoState?()=>{}:
            roomOperation?(fbdRunning?roomOperation.stop:roomOperation.start):runFBDProcess}
          powerOn={controls?.powered??(manualRun||fbdStatus==='READY'||fbdStatus==='DRYING')}
          runLabel={controls||roomOperation?(fbdRunning?'STOP':'START'):undefined}
          canRun={controls?controls.permits(runAction):!shaker&&(demoState?demoState==='READY':fbdStatus==='READY'||!!roomOperation&&fbdRunning)}
          params={preview?[{label:'UDARA MASUK',value:preview.settings[0]+' °C'},
            {label:'ALIRAN UDARA',value:preview.settings[1]+'%'},{label:'KADAR AIR',value:preview.loaded?preview.moisture.toFixed(1)+'%':'–'}]:
            [{label:'INLET AIR',value:'60°C'},{label:'EXHAUST',value:'42°C'}]}
        />
      </group>
    </group>
  );
};

const PharmaWetGranulator: React.FC<{
  label: string;
  onOperate: () => void;
  demoRunning?: boolean;
  processRunning?:boolean;
  controls?:GranulationControls;
  soundEnabled?:boolean;
}> = ({ label, onOperate, demoRunning = false,processRunning,controls,soundEnabled=true }) => {
  const { setInspectingMachine } = useRoomEquipment(useGranulationStore);
  const rotorRef = useRef<THREE.Group>(null);
  const [running, setRunning] = useState(false);
  const audioRef = useRef<{ gain: GainNode; ctx: AudioContext } | null>(null);
  const isRunning=controls?.running??(processRunning===undefined?running||demoRunning:processRunning);
  const operate=controls?.powered?(isRunning?'stop':'start'):'power';
  const sifterSound=isRunning&&(controls?.soundEnabled??soundEnabled);
  const machineStatus=isRunning?'RUNNING':controls&&!controls.powered?'OFF':'READY';

  useEffect(() => {
    if (sifterSound && !audioRef.current) {
      const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextCtor) {
        const ctx = new AudioContextCtor() as AudioContext;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(ctx.destination);

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 400;
        filter.Q.value = 1.2;
        filter.connect(gain);

        const source = ctx.createBufferSource();
        source.buffer = createNoiseBuffer(ctx, 2);
        source.loop = true;
        source.connect(filter);
        source.start();

        audioRef.current = { gain, ctx };
      }
    }
    if (audioRef.current) {
      const { gain, ctx } = audioRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      if (sifterSound) {
        gain.gain.linearRampToValueAtTime(0.02, now + 0.1);
      } else {
        gain.gain.linearRampToValueAtTime(0, now + 0.2);
      }
    }
  }, [sifterSound]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        void audioRef.current.ctx.close();
        audioRef.current = null;
      }
    };
  }, []);

  usePresentationFrame((state, delta) => {
    if (isRunning && rotorRef.current) {
      rotorRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 12*(controls?.preview?controls.preview.settings[0]/70:1)) * 0.78;
      rotorRef.current.position.z = Math.sin(state.clock.elapsedTime * 28) * 0.006;
      if (sifterSound && audioRef.current) {
        audioRef.current.gain.gain.value = 0.02 + Math.sin(state.clock.elapsedTime * 18) * 0.012;
      }
    } else if (rotorRef.current) {
      rotorRef.current.rotation.x *= Math.max(0, 1 - delta * 8);
      rotorRef.current.position.z *= Math.max(0, 1 - delta * 8);
    }
  });

  const preview=useEquipmentPreview();
  const handleOperate = () => {
    if(controls){controls.command(operate);return;}
    if(preview)return;
    if(processRunning===undefined)setRunning(value=>!value);
    onOperate();
  };

  return (
    <group>
      <InteractiveObject onSelect={() => setInspectingMachine('WET_SIEVE')} type="target">
        <group>
          {/* Rectangular mobile base plate and leveling feet, matching the reference silhouette. */}
          <group position={[0, 0.14, 0]}>
            <mesh position={[0.12, 0, 0]} castShadow>
              <boxGeometry args={[2.15, 0.14, 1.48]} />
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.9} roughness={0.16} />
            </mesh>
            <mesh position={[0.12, 0.085, 0]} castShadow>
              <boxGeometry args={[2.04, 0.035, 1.36]} />
              <meshStandardMaterial color="#f1f5f9" metalness={0.9} roughness={0.12} />
            </mesh>
            {[[-0.82, -0.16, -0.55], [0.92, -0.16, -0.55], [-0.82, -0.16, 0.55], [0.92, -0.16, 0.55]].map((pos, i) => (
              <group key={i} position={pos as [number, number, number]}>
                <mesh castShadow rotation={[0, 0, 0]}>
                  <cylinderGeometry args={[0.035, 0.035, 0.22, 14]} />
                  <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.18} />
                </mesh>
                <mesh position={[0, -0.13, 0]} castShadow>
                  <cylinderGeometry args={[0.105, 0.105, 0.035, 20]} />
                  <meshStandardMaterial color="#dbe2ea" metalness={0.75} roughness={0.18} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Tall stainless pedestal/control cabinet. */}
          <group position={[-0.55, 0.98, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.82, 1.55, 0.86]} />
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.92} roughness={0.13} />
            </mesh>
            <mesh position={[0.412, 0, 0]}>
              <boxGeometry args={[0.018, 1.36, 0.74]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.18} />
            </mesh>
            {[-0.46, -0.18, 0.1, 0.38].map((y) => (
              <mesh key={y} position={[0.421, y, 0]}>
                <boxGeometry args={[0.012, 0.01, 0.78]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.2} />
              </mesh>
            ))}
            <mesh position={[-0.22, -0.78, 0.46]} rotation={[0.2, 0.6, 0]}>
              <torusGeometry args={[0.17, 0.018, 8, 28]} />
              <meshStandardMaterial color="#111827" metalness={0.25} roughness={0.45} />
            </mesh>
          </group>

          {/* Compact attached GMP-style HMI with guarded controls and status lamps. */}
          <group position={[-1.02, 1.48, 0.48]} rotation={[0, 0.06, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.52, 0.72, 0.1]} />
              <meshStandardMaterial color="#d7dee8" metalness={0.78} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0, 0.054]}>
              <boxGeometry args={[0.45, 0.64, 0.014]} />
              <meshStandardMaterial color="#f1f5f9" metalness={0.42} roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.215, 0.066]}>
              <boxGeometry args={[0.38, 0.23, 0.018]} />
              <meshStandardMaterial color="#0f172a" metalness={0.2} roughness={0.38} emissive="#082f49" emissiveIntensity={0.12} />
            </mesh>
            <Text position={[-0.16, 0.292, 0.08]} fontSize={0.026} color="#bae6fd" fontWeight="bold" anchorX="left">
              HMI STATUS
            </Text>
            <Text position={[-0.16, 0.238, 0.08]} fontSize={0.02} color="#94a3b8" anchorX="left">
              {controls?.preview?'Ayakan '+controls.preview.settings[1]+' mm':'Screen 1.0 mm'}
            </Text>
            <Text position={[-0.16, 0.158, 0.08]} fontSize={0.021} color="#cbd5e1" anchorX="left">
              STATUS
            </Text>
            <Text position={[0.16, 0.158, 0.08]} fontSize={0.034} color={isRunning ? COLORS.success : COLORS.display} fontWeight="bold" anchorX="right">
              {machineStatus}
            </Text>
            <Text position={[-0.16, 0.088, 0.08]} fontSize={0.021} color="#cbd5e1" anchorX="left">
              VERIFIED
            </Text>
            <Text position={[0.16, 0.088, 0.08]} fontSize={0.024} color={COLORS.success} fontWeight="bold" anchorX="right">
              YES
            </Text>
            {[
              { x: -0.16, y: -0.075, color: COLORS.warning, label: 'STOP', size: 0.034 },
              { x: 0, y: -0.075, color: isRunning ? COLORS.success : '#166534', label: 'RUN', size: 0.034 },
              { x: 0.16, y: -0.075, color: '#e2e8f0', label: 'RESET', size: 0.032 },
            ].map((button, i) => (
              <group key={button.label} position={[button.x, button.y, 0.074]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[button.size, button.size, 0.032, 28]} />
                  <meshStandardMaterial
                    color={button.color}
                    emissive={isRunning && i === 1 ? COLORS.success : '#000000'}
                    emissiveIntensity={isRunning && i === 1 ? 0.5 : 0}
                    metalness={0.18}
                    roughness={0.34}
                  />
                </mesh>
                <mesh position={[0, 0, 0.018]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[button.size * 1.18, 0.004, 8, 18]} />
                  <meshStandardMaterial color="#334155" metalness={0.62} roughness={0.22} />
                </mesh>
                <Text position={[0, -0.065, 0.014]} fontSize={0.017} color="#0f172a" fontWeight="bold">
                  {button.label}
                </Text>
              </group>
            ))}
            <mesh position={[0, -0.245, 0.072]}>
              <boxGeometry args={[0.34, 0.058, 0.02]} />
              <meshStandardMaterial color="#0f766e" emissive={isRunning ? COLORS.success : '#064e3b'} emissiveIntensity={isRunning ? 0.22 : 0.08} metalness={0.18} roughness={0.32} />
            </mesh>
            <Text position={[0, -0.245, 0.09]} fontSize={0.022} color="#ffffff" fontWeight="bold">
              {isRunning ? 'OSCILLATING' : 'READY'}
            </Text>
          </group>

          {/* Horizontal granulator head mounted on the pedestal. */}
          <group position={[0.28, 1.64, 0]}>
            <mesh castShadow visible={!isRunning}>
              <boxGeometry args={[1.18, .6, .88]}/>
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={.82} roughness={.22}/>
            </mesh>
            {isRunning&&<mesh position={[0,0,-.229]}>
              <boxGeometry args={[1.15,.59,.39]}/>
              <meshStandardMaterial color="#8294a1" metalness={.59} roughness={.46}/>
            </mesh>}
            <mesh position={[0.01, 0.02, 0.465]} castShadow>
              <boxGeometry args={[1.06, 0.48, 0.045]} />
              <meshStandardMaterial color={isRunning?'#9bc7d4':'#d7dde5'} transparent={isRunning} opacity={isRunning ? .24 : 1} depthWrite={!isRunning} metalness={.57} roughness={.25}/>
            </mesh>
            <PerforatedScreen name="Granulation.Wet.Screen" position={[.01,-.13,.497]}/>
            <mesh position={[-0.6, 0.01, 0]}>
              <boxGeometry args={[0.045, 0.56, 0.84]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.14} />
            </mesh>

            {/* Twin bearing housings and handwheel caps, like an industrial oscillating wet granulator. */}
            {[-0.18, 0.22].map((x, i) => (
              <group key={i} position={[x, 0.045, 0.535]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.155, 0.155, 0.06, 40]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.86} roughness={0.18} />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.035]} castShadow>
                  <cylinderGeometry args={[0.092, 0.092, 0.07, 36]} />
                  <meshStandardMaterial color="#b8c2cc" metalness={0.82} roughness={0.2} />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.082]}>
                  <cylinderGeometry args={[0.044, 0.044, 0.036, 24]} />
                  <meshStandardMaterial color="#334155" metalness={0.72} roughness={0.26} />
                </mesh>
                {Array.from({ length: 8 }).map((_, bolt) => {
                  const a = (bolt / 8) * Math.PI * 2;
                  return (
                    <mesh
                      key={bolt}
                      position={[Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0.083]}
                      rotation={[Math.PI / 2, 0, 0]}
                    >
                      <cylinderGeometry args={[0.01, 0.01, 0.012, 8]} />
                      <meshStandardMaterial color="#64748b" metalness={0.78} roughness={0.25} />
                    </mesh>
                  );
                })}
              </group>
            ))}

            {/* Oscillating rotor cue behind the perforated screen. */}
            <group ref={rotorRef} position={[0.02,-.1,.26]} name="Granulation.Wet.Rotor">
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.024, 0.024, 0.72, 16]} />
                <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.2} />
              </mesh>
              {[-0.27, -0.09, 0.09, 0.27].map((x, i) => (
                <mesh key={i} position={[x, 0, 0]} rotation={[0, 0, (i * Math.PI) / 3]}>
                  <boxGeometry args={[0.045, 0.3, 0.038]} />
                  <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.24} />
                </mesh>
              ))}
            </group>

            {[-0.43, 0.43].map((x) => (
              <group key={x} position={[x, 0.36, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.032, 0.032, 0.18, 14]} />
                  <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.18} />
                </mesh>
                <mesh position={[0, 0.1, 0]}>
                  <sphereGeometry args={[0.055, 14, 14]} />
                  <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.2} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Open rectangular hopper with thin rim and sloped sides. */}
          <group position={[.28,2.22,-.02]} name="Granulation.Wet.Hopper">
            <mesh position={[0, -0.31, 0]} castShadow>
              <boxGeometry args={[0.72, 0.22, 0.52]} />
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.02, -0.34]} rotation={[-0.42, 0, 0]} castShadow>
              <boxGeometry args={[1.14, 0.045, 0.56]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.82} roughness={0.22} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0.02, 0.34]} rotation={[0.42, 0, 0]} castShadow>
              <boxGeometry args={[1.14, 0.045, 0.56]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.82} roughness={0.22} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-0.6, 0.02, 0]} rotation={[0, 0, -0.34]} castShadow>
              <boxGeometry args={[0.045, 0.5, 0.83]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.82} roughness={0.22} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0.6, 0.02, 0]} rotation={[0, 0, 0.34]} castShadow>
              <boxGeometry args={[0.045, 0.5, 0.83]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.82} roughness={0.22} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0.24, 0]} castShadow>
              <boxGeometry args={[1.26, 0.04, 0.9]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.82} roughness={0.2} />
            </mesh>
            <mesh position={[0, -0.08, 0]}>
              <boxGeometry args={[0.64, 0.035, 0.44]} />
              <meshStandardMaterial color="#b8c2cc" metalness={0.72} roughness={0.28} />
            </mesh>
            <StainlessBar position={[0.0, 0.39, -0.12]} rotation={[0, 0, Math.PI / 2]} length={0.36} radius={0.018} color="#475569" />

            {/* Rear-hinged safety cover, opened from the actual hopper rim. */}
            <mesh position={[0, 0.31, -0.46]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 1.14, 18]} />
              <meshStandardMaterial color="#475569" metalness={0.82} roughness={0.22} />
            </mesh>
            {[-0.46, 0.46].map((x) => (
              <mesh key={x} position={[x, 0.31, -0.46]} castShadow>
                <boxGeometry args={[0.13, 0.06, 0.08]} />
                <meshStandardMaterial color="#64748b" metalness={0.76} roughness={0.24} />
              </mesh>
            ))}
            <group position={[0, 0.31, -0.46]} rotation={[-0.78, 0, 0]}>
              <mesh position={[0, 0, 0.42]} castShadow>
                <boxGeometry args={[1.18, 0.035, 0.84]} />
                <meshStandardMaterial color="#d1d5db" metalness={0.78} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.028, 0.42]} castShadow>
                <boxGeometry args={[1.02, 0.018, 0.68]} />
                <meshStandardMaterial color="#f8fafc" metalness={0.45} roughness={0.42} />
              </mesh>
              <mesh position={[0, 0.055, 0.18]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
                <torusGeometry args={[0.16, 0.014, 8, 30]} />
                <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.24} />
              </mesh>
              <mesh position={[0, -0.028, 0.82]}>
                <boxGeometry args={[1.0, 0.018, 0.055]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.72} roughness={0.26} />
              </mesh>
            </group>
            {[-0.5, 0.5].map((x) => (
              <group key={x}>
                <mesh position={[x, 0.45, -0.2]} rotation={[0.72, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.013, 0.013, 0.5, 12]} />
                  <meshStandardMaterial color="#475569" metalness={0.82} roughness={0.24} />
                </mesh>
                <mesh position={[x, 0.24, -0.28]} rotation={[0.72, 0, 0]} castShadow>
                  <cylinderGeometry args={[0.018, 0.018, 0.2, 12]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.72} roughness={0.26} />
                </mesh>
              </group>
            ))}
          </group>

          {isRunning&&<SieveGranules wet position={[.28,1.56,.45]}
            flow={controls?.preview?controls.preview.settings[2]/2:undefined} opening={controls?.preview?controls.preview.settings[1]/1.5:undefined}/> }
          {/* Sloped discharge tray under the granulator head. */}
          <group position={[0.21, 1.18, 0.3]} rotation={[-0.16, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.94, 0.07, 0.48]} />
              <meshStandardMaterial color="#cfd5dc" metalness={0.78} roughness={0.24} />
            </mesh>
            <mesh position={[-0.45, 0.055, 0]}>
              <boxGeometry args={[0.035, 0.12, 0.48]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.72} roughness={0.24} />
            </mesh>
            <mesh position={[0.45, 0.055, 0]}>
              <boxGeometry args={[0.035, 0.12, 0.48]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.72} roughness={0.24} />
            </mesh>
            <Text position={[0.02, 0.08, 0.255]} fontSize={0.032} color="#475569" fontWeight="bold">
              FLOW TO BIN
            </Text>
          </group>

          {/* Rear motor bulge and access cover. */}
          <group position={[0.14, 1.64, -0.52]}>
            <mesh castShadow>
              <boxGeometry args={[0.72, 0.46, 0.16]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.15} />
            </mesh>
            {Array.from({ length: 5 }).map((_, i) => (
              <mesh key={i} position={[-0.24 + i * 0.12, -0.02, -0.086]}>
                <boxGeometry args={[0.018, 0.36, 0.018]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.22} />
              </mesh>
            ))}
          </group>

          {/* Small product bin beneath the chute so the process still reads clearly in the scene. */}
          <group position={[.36,.52,.64]} name="Granulation.Wet.Bin">
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[0.56, 0.44, 0.52]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.65} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.2, 0.272]}>
              <boxGeometry args={[0.48, 0.3, 0.014]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.12} roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[0.6, 0.055, 0.56]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.48, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.46, 0.42]} />
              <meshStandardMaterial color="#d6c3aa" metalness={0.05} roughness={0.86} />
            </mesh>
            {Array.from({ length: 22 }).map((_, i) => (
              <mesh
                key={i}
                position={[-0.2 + (i % 6) * 0.08 + (i % 2) * 0.012, 0.505 + (i % 3) * 0.006, -0.17 + Math.floor(i / 6) * 0.08 + (i % 5) * 0.006]}
                castShadow
              >
                <sphereGeometry args={[0.018 + (i % 4) * 0.002, 8, 8]} />
                <meshStandardMaterial color="#c9b18f" metalness={0.02} roughness={0.9} />
              </mesh>
            ))}
            <Text position={[0, 0.265, 0.284]} fontSize={0.034} color="#0f172a" fontWeight="bold" maxWidth={0.42}>
              WET GRANULES
            </Text>
            <Text position={[0, 0.19, 0.284]} fontSize={0.024} color="#475569" maxWidth={0.42}>
              GRAN-001
            </Text>
          </group>

          {/* Nameplate */}
          <group position={[0.0, 0.88, 0.46]}>
            <mesh castShadow>
              <boxGeometry args={[0.78, 0.14, 0.028]} />
              <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.3} />
            </mesh>
            <Text position={[0, 0.02, 0.026]} fontSize={0.044} color="#e0f2fe" fontWeight="bold">
              WET GRANULATOR
            </Text>
            <Text position={[0, -0.045, 0.026]} fontSize={0.025} color="#bae6fd">
              OSCILLATING SCREEN
            </Text>
          </group>

          <group position={[0.28, 2.55, 0.48]}>
            <mesh>
              <boxGeometry args={[0.82, 0.19, 0.026]} />
              <meshStandardMaterial color="#0f172a" metalness={0.28} roughness={0.34} />
            </mesh>
            <Text position={[0, 0.038, 0.022]} fontSize={0.04} color="#e0f2fe" fontWeight="bold">
              PENGAYAK BASAH
            </Text>
            <Text position={[0, -0.043, 0.022]} fontSize={0.028} color="#7dd3fc">
              Wet Sieve
            </Text>
          </group>
        </group>
      </InteractiveObject>

      <group position={[-1.02, 1.12, 0.54]}>
        <InteractiveObject onSelect={handleOperate} enabled={!controls||controls.permits(operate)}>
          <mesh castShadow position={[0, 0, 0]}>
            <boxGeometry args={[0.28, 0.082, 0.045]} />
            <meshStandardMaterial color={isRunning ? COLORS.success : '#0f766e'} metalness={0.28} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0, 0.028]}>
            <boxGeometry args={[0.22, 0.044, 0.014]} />
            <meshStandardMaterial color={isRunning ? '#34d399' : COLORS.button} emissive={isRunning ? COLORS.success : '#0369a1'} emissiveIntensity={0.18} metalness={0.12} roughness={0.28} />
          </mesh>
          <Text position={[0, 0, 0.041]} fontSize={0.023} color="white" fontWeight="bold">
            {isRunning?'STOP':controls&&!controls.powered?'POWER':'START'}
          </Text>
        </InteractiveObject>
      </group>
    </group>
  );
};

const DryOscillatingGranulator: React.FC<{
  label: string;
  onOperate: () => void;
  demoRunning?: boolean;
  processRunning?:boolean;
  controls?:GranulationControls;
  soundEnabled?:boolean;
}> = ({ label, onOperate, demoRunning = false,processRunning,controls,soundEnabled=true }) => {
  const { setInspectingMachine } = useRoomEquipment(useGranulationStore);
  const rotorRef = useRef<THREE.Group>(null);
  const [running, setRunning] = useState(false);
  const audioRef = useRef<{ gain: GainNode; ctx: AudioContext } | null>(null);
  const isRunning=controls?.running??(processRunning===undefined?running||demoRunning:processRunning);
  const operate=controls?.powered?(isRunning?'stop':'start'):'power';
  const sifterSound=isRunning&&(controls?.soundEnabled??soundEnabled);

  useEffect(() => {
    if (sifterSound && !audioRef.current) {
      const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextCtor) {
        const ctx = new AudioContextCtor() as AudioContext;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(ctx.destination);

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 520;
        filter.Q.value = 1.0;
        filter.connect(gain);

        const source = ctx.createBufferSource();
        source.buffer = createNoiseBuffer(ctx, 2);
        source.loop = true;
        source.connect(filter);
        source.start();

        audioRef.current = { gain, ctx };
      }
    }
    if (audioRef.current) {
      const { gain, ctx } = audioRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      if (sifterSound) {
        gain.gain.linearRampToValueAtTime(0.018, now + 0.1);
      } else {
        gain.gain.linearRampToValueAtTime(0, now + 0.2);
      }
    }
  }, [sifterSound]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        void audioRef.current.ctx.close();
        audioRef.current = null;
      }
    };
  }, []);

  usePresentationFrame((state, delta) => {
    if (isRunning && rotorRef.current) {
      rotorRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 9*(controls?.preview?controls.preview.settings[0]/65:1)) * 0.72;
      rotorRef.current.position.y = Math.sin(state.clock.elapsedTime * 28) * 0.003;
      if (sifterSound && audioRef.current) {
        audioRef.current.gain.gain.value = 0.018 + Math.sin(state.clock.elapsedTime * 14) * 0.01;
      }
    } else if (rotorRef.current) {
      rotorRef.current.rotation.x *= Math.max(0, 1 - delta * 8);
    }
  });

  const preview=useEquipmentPreview();
  const handleOperate = () => {
    if(controls){controls.command(operate);return;}
    if(preview)return;
    if(processRunning===undefined)setRunning(value=>!value);
    onOperate();
  };

  return (
    <group>
      <InteractiveObject onSelect={() => setInspectingMachine('DRY_SIEVE')} type="target">
        <group>
          {/* Stainless mobile pedestal, Frewitt-style compact production footprint. */}
          <group position={[-0.48, 0.8, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.78, 1.42, 0.82]} />
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.92} roughness={0.12} />
            </mesh>
            <mesh position={[0.395, 0, 0]}>
              <boxGeometry args={[0.018, 1.22, 0.68]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.18} />
            </mesh>
            {[-0.36, -0.08, 0.2, 0.48].map((y) => (
              <mesh key={y} position={[0.405, y, 0]}>
                <boxGeometry args={[0.012, 0.01, 0.7]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.2} />
              </mesh>
            ))}
          </group>

          {/* Low base plate with leveling feet. */}
          <group position={[0.03, 0.14, 0]}>
            <mesh castShadow>
              <boxGeometry args={[2.0, 0.13, 1.28]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.88} roughness={0.14} />
            </mesh>
            {[[-0.82, -0.15, -0.48], [0.82, -0.15, -0.48], [-0.82, -0.15, 0.48], [0.82, -0.15, 0.48]].map((pos, i) => (
              <group key={i} position={pos as [number, number, number]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.035, 0.035, 0.2, 14]} />
                  <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.18} />
                </mesh>
                <mesh position={[0, -0.12, 0]} castShadow>
                  <cylinderGeometry args={[0.1, 0.1, 0.035, 20]} />
                  <meshStandardMaterial color="#dbe2ea" metalness={0.75} roughness={0.18} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Oscillating screen chamber: horizontal barrel with visible screen basket cues. */}
          <group position={[0.22, 1.34, 0]}>
            <mesh castShadow visible={!isRunning}>
              <boxGeometry args={[1.12,.48,.72]}/>
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={.89} roughness={.22}/>
            </mesh>
            {isRunning&&<mesh position={[0,0,-.23]}>
              <boxGeometry args={[1.10,.475,.25]}/>
              <meshStandardMaterial color="#7b8c99" metalness={.59} roughness={.48}/>
            </mesh>}
            <mesh position={[0, 0, 0.375]} castShadow>
              <boxGeometry args={[1.0, 0.38, 0.04]} />
              <meshStandardMaterial color={isRunning?'#a5d0da':'#cfd5dc'} transparent={isRunning} opacity={isRunning ? .25 : 1} depthWrite={!isRunning} metalness={.62} roughness={.23}/>
            </mesh>
            <mesh position={[-0.57, 0, 0]}>
              <boxGeometry args={[0.05, 0.5, 0.76]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.14} />
            </mesh>
            <mesh position={[0.57, 0, 0]}>
              <boxGeometry args={[0.05, 0.5, 0.76]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.14} />
            </mesh>

            <group ref={rotorRef} position={[0,0,.20]} name="Granulation.Dry.Rotor">
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.036, 0.036, 0.9, 20]} />
                <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.16} />
              </mesh>
              {Array.from({ length: 7 }).map((_, i) => (
                <mesh key={i} position={[-0.36 + i * 0.12, 0, 0]} rotation={[0, 0, (i % 2) * Math.PI / 2]}>
                  <boxGeometry args={[0.04, 0.34, 0.055]} />
                  <meshStandardMaterial color="#64748b" metalness={0.86} roughness={0.14} />
                </mesh>
              ))}
            </group>

            <PerforatedScreen name="Granulation.Dry.Screen" position={[0,-.075,.381]} wide/>
            {/* Clamp knobs/handwheel style fasteners */}
            {[-0.42, 0.42].map((x) => (
              <group key={x} position={[x, 0.33, 0.38]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.055, 0.055, 0.06, 18]} />
                  <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.18} />
                </mesh>
                <mesh position={[0, 0, 0.045]} rotation={[0, 0, Math.PI / 2]}>
                  <torusGeometry args={[0.09, 0.01, 8, 24]} />
                  <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.2} />
                </mesh>
              </group>
            ))}
          </group>

          {isRunning&&<SieveGranules wet={false} position={[.22,1.39,.415]}
            flow={controls?.preview?controls.preview.settings[2]/2:undefined} opening={controls?.preview?.settings[1]}
            oversize={controls?.preview?.oversize}/> }
          {/* Rectangular dry granule feed hopper. */}
          <group position={[.18,1.82,-.02]} name="Granulation.Dry.Hopper">
            <mesh position={[0, -0.2, 0]} castShadow>
              <boxGeometry args={[0.78, 0.14, 0.52]} />
              <meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.92} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0.05, -0.3]} rotation={[-0.34, 0, 0]} castShadow>
              <boxGeometry args={[1.0, 0.055, 0.48]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.9} roughness={0.12} />
            </mesh>
            <mesh position={[0, 0.05, 0.3]} rotation={[0.34, 0, 0]} castShadow>
              <boxGeometry args={[1.0, 0.055, 0.48]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.9} roughness={0.12} />
            </mesh>
            <mesh position={[-0.53, 0.05, 0]} rotation={[0, 0, -0.28]} castShadow>
              <boxGeometry args={[0.055, 0.42, 0.72]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.9} roughness={0.12} />
            </mesh>
            <mesh position={[0.53, 0.05, 0]} rotation={[0, 0, 0.28]} castShadow>
              <boxGeometry args={[0.055, 0.42, 0.72]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.9} roughness={0.12} />
            </mesh>
            <mesh position={[0, 0.28, 0]} castShadow>
              <boxGeometry args={[1.12, 0.035, 0.8]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.95} roughness={0.08} />
            </mesh>
          </group>

          {/* Side drive module, compact like market oscillating granulators. */}
          <group position={[-0.77, 1.34, -0.02]}>
            <mesh castShadow>
              <boxGeometry args={[0.34, 0.5, 0.64]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.14} />
            </mesh>
            <mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.2, 0.2, 0.28, 24]} />
              <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.28} />
            </mesh>
            {Array.from({ length: 5 }).map((_, i) => (
              <mesh key={i} position={[-0.35, -0.18 + i * 0.09, 0.22]}>
                <boxGeometry args={[0.04, 0.016, 0.32]} />
                <meshStandardMaterial color="#1e293b" />
              </mesh>
            ))}
          </group>

          {/* Sloped discharge chute and closed collection bin. */}
          <group position={[0.28, 0.94, 0.36]} rotation={[-0.22, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.78, 0.08, 0.52]} />
              <meshStandardMaterial color="#cfd5dc" metalness={0.92} roughness={0.12} />
            </mesh>
          </group>
          <group position={[.34,.42,.78]} name="Granulation.Dry.Bin">
            <mesh position={[0, 0.2, 0]} castShadow>
              <boxGeometry args={[0.62, 0.4, 0.56]} />
              <meshStandardMaterial color="#dbe2ea" metalness={0.65} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.43, 0]}>
              <boxGeometry args={[0.68, 0.055, 0.62]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.16} />
            </mesh>
            <Text position={[0, 0.22, 0.29]} fontSize={0.05} color="#0f172a" fontWeight="bold">
              DRY GRANULES
            </Text>
          </group>

          {/* Local controls and brand-style nameplate. */}
          <group position={[-0.84, 0.94, 0.43]}>
            <mesh castShadow>
              <boxGeometry args={[0.36, 0.48, 0.06]} />
              <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.22} />
            </mesh>
            {[0.13, -0.02, -0.17].map((y, i) => (
              <mesh key={i} position={[-0.08, y, 0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.035, 0.035, 0.025, 18]} />
                <meshStandardMaterial color={i === 0 ? COLORS.warning : i === 1 ? COLORS.success : '#f8fafc'} emissive={isRunning && i === 1 ? COLORS.success : '#000000'} emissiveIntensity={isRunning && i === 1 ? 0.45 : 0} />
              </mesh>
            ))}
            <Text position={[0.04, 0.14, 0.04]} fontSize={0.026} color="#bae6fd" fontWeight="bold">OSC</Text>
            <Text position={[0.04, -0.02, 0.04]} fontSize={0.024} color="#e0f2fe">{controls?.preview?controls.preview.settings[0]+' /mnt':'75 rpm'}</Text>
          </group>

          <group position={[0.16, 0.72, 0.38]}>
            <mesh castShadow>
              <boxGeometry args={[0.82, 0.14, 0.028]} />
              <meshStandardMaterial color="#0f172a" metalness={0.35} roughness={0.3} />
            </mesh>
            <Text position={[0, 0.026, 0.026]} fontSize={0.041} color="#e0f2fe" fontWeight="bold">
              FREWITT-STYLE OSCILLATING
            </Text>
            <Text position={[0, -0.042, 0.026]} fontSize={0.024} color="#bae6fd">
              DRY GRANULE SIEVE
            </Text>
          </group>

          <Text position={[0, 2.34, 0]} fontSize={0.105} color={COLORS.header} fontWeight="bold">
            {label.toUpperCase()}
          </Text>
        </group>
      </InteractiveObject>

      <group position={[-0.82, 0.58, 0.78]}>
        <InteractiveObject onSelect={handleOperate} enabled={!controls||controls.permits(operate)}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.13, 0.09]} />
            <meshStandardMaterial color={isRunning ? COLORS.success : COLORS.button} metalness={0.15} roughness={0.3} />
          </mesh>
          <Text position={[0, 0, 0.05]} fontSize={0.036} color="white" fontWeight="bold">
            {isRunning?'STOP':controls&&!controls.powered?'POWER':'START'}
          </Text>
        </InteractiveObject>
      </group>
    </group>
  );
};

// 3. SIEVING / GRANULATING MACHINES
export const SievingMachine: React.FC<{ 
  position: [number, number, number], 
  label: string, 
  type: 'WET_SIEVE' | 'DRY_SIEVE',
  onOperate: () => void;
  demoRunning?: boolean;
  processRunning?:boolean;
  controls?:GranulationControls;
  soundEnabled?:boolean;
}> = ({ position, label, type, onOperate, demoRunning = false,processRunning,controls,soundEnabled=true }) => {
  const { setInspectingMachine } = useRoomEquipment(useGranulationStore);
  const meshRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (meshRef.current) meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 40) * 0.004;
  });

  if (type === 'WET_SIEVE') {
    return (
      <group position={position}>
        <group scale={[0.78, 0.78, 0.78]}>
          <PharmaWetGranulator label={label} onOperate={onOperate} demoRunning={demoRunning} processRunning={processRunning} controls={controls} soundEnabled={soundEnabled}/>
        </group>
      </group>
    );
  }

  if (type === 'DRY_SIEVE') {
    return (
      <group position={position}>
        <group scale={[0.84, 0.84, 0.84]}>
          <DryOscillatingGranulator label={label} onOperate={onOperate} demoRunning={demoRunning} processRunning={processRunning} controls={controls} soundEnabled={soundEnabled}/>
        </group>
      </group>
    );
  }

  return (
    <group position={position}>
      <InteractiveObject onSelect={() => setInspectingMachine(type)} type="target">
        <group>
          {/* Tripod Base Support */}
          {[0, Math.PI*2/3, Math.PI*4/3].map((angle, i) => (
            <mesh key={i} position={[Math.cos(angle)*0.5, 0.4, Math.sin(angle)*0.5]} rotation={[0.2, -angle, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.8]} /><meshStandardMaterial color="#475569" metalness={0.8} />
            </mesh>
          ))}
          {/* Stainless Vibrating Housing */}
          <group ref={meshRef} position={[0, 1.1, 0]}>
            <mesh castShadow><cylinderGeometry args={[0.65, 0.65, 0.6, 32]} /><meshStandardMaterial color={COLORS.stainlessHigh} metalness={0.9} roughness={0.1} /></mesh>
            <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.68, 0.68, 0.08, 32]} /><meshStandardMaterial color="#94a3b8" metalness={1} /></mesh>
            
            {/* Funnel Hopper */}
            <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.65, 0.15, 0.7, 32]} /><meshStandardMaterial color={COLORS.stainless} metalness={0.7} /></mesh>
            
            {/* Discharge Outlet & Bin */}
            <group position={[0.6, -0.2, 0.4]} rotation={[0.4, 0.8, 0]}>
               <mesh><cylinderGeometry args={[0.15, 0.15, 0.5, 16]} /><meshStandardMaterial color={COLORS.stainless} /></mesh>
               <group position={[0, -0.4, 0]} rotation={[-0.4, -0.8, 0]}>
                  <mesh position={[0, 0.2, 0]}><boxGeometry args={[0.6, 0.4, 0.6]} /><meshStandardMaterial color="#cfd5dc" metalness={0.6} /></mesh>
                  <mesh position={[0, 0.41, 0]} rotation={[-Math.PI/2, 0, 0]}><planeGeometry args={[0.6, 0.6]} /><meshStandardMaterial color="#94a3b8" /></mesh>
                  <Text position={[0, 0.2, 0.31]} fontSize={0.06} color="#1e293b" fontWeight="bold">BIN-GR</Text>
               </group>
            </group>
          </group>
        </group>
      </InteractiveObject>

      <group position={[0, 0.5, 1.0]}>
        <InteractiveObject onSelect={onOperate}>
          <mesh><boxGeometry args={[0.4, 0.12, 0.1]} /><meshStandardMaterial color={COLORS.button} /><Text position={[0, 0, 0.06]} fontSize={0.04} color="white" fontWeight="bold">START</Text></mesh>
        </InteractiveObject>
      </group>
      <Text position={[0, 2.2, 0]} fontSize={0.12} color={COLORS.header} fontWeight="bold">{label.toUpperCase()}</Text>
    </group>
  );
};
