import {useRoomEquipment} from '../production-kit/roomEquipmentPreview';
import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { Interactive } from '@react-three/xr';
import { useMixingStore } from '../../stores/useMixingStore';
import { isPresentationPaused } from '../../features/player-resume-r01/presentationPause';

// --- SHARED UTILITIES ---

const MachineHotspot: React.FC<{ 
  position: [number, number, number], 
  title: string, 
  description: string 
}> = ({ position, title, description }) => {
  const [active, setActive] = useState(false);
  
  return (
    <group position={position} scale={0.6}> {/* Smaller Hotspots */}
      <mesh 
        onPointerOver={() => setActive(true)} 
        onPointerOut={() => setActive(false)} 
        onClick={() => setActive(!active)}
      >
        <sphereGeometry args={[0.015, 16, 16]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.6} />
      </mesh>
      <mesh scale={0.4}>
        <sphereGeometry args={[0.01, 16, 16]} />
        <meshBasicMaterial color="white" />
      </mesh>
      
      {active && (
        <Billboard position={[0, 0.1, 0]}>
          <group scale={0.8}>
            <mesh>
              <planeGeometry args={[0.5, 0.18]} />
              <meshBasicMaterial color="#0f172a" transparent opacity={0.95} />
            </mesh>
            <Text position={[0, 0.05, 0.01]} fontSize={0.03} color="#38bdf8" fontWeight="bold">{title}</Text>
            <Text position={[0, -0.03, 0.01]} fontSize={0.018} color="white" maxWidth={0.45} textAlign="center">{description}</Text>
          </group>
        </Billboard>
      )}
    </group>
  );
};

const SmallLabel: React.FC<{ position: [number, number, number], text: string, color?: string }> = ({ position, text, color = "#94a3b8" }) => (
  <Text position={position} fontSize={0.014} color={color} fontWeight="bold" anchorX="center">{text}</Text>
);

type FinalMixerAudio = {
  context: AudioContext;
  masterGain: GainNode;
  stop: () => void;
};

export function createFinalMixerAudio(): FinalMixerAudio | null {
  const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextCtor) return null;

  const context = new AudioContextCtor() as AudioContext;
  const masterGain = context.createGain();
  masterGain.gain.setValueAtTime(0.0001, context.currentTime);
  masterGain.connect(context.destination);

  // 1. Motor Hum (Continuous low frequency from drive unit)
  const motorOsc1 = context.createOscillator();
  motorOsc1.type = 'sine';
  motorOsc1.frequency.setValueAtTime(60, context.currentTime);
  
  const motorOsc2 = context.createOscillator();
  motorOsc2.type = 'triangle';
  motorOsc2.frequency.setValueAtTime(120, context.currentTime);

  const motorGain = context.createGain();
  motorGain.gain.setValueAtTime(0.04, context.currentTime);

  motorOsc1.connect(motorGain);
  motorOsc2.connect(motorGain);
  motorGain.connect(masterGain);

  motorOsc1.start();
  motorOsc2.start();

  // 2. Powder Tumbling & Heavy Rotation Rumble
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * 0.7; // White noise
  }

  const noiseSource = context.createBufferSource();
  noiseSource.buffer = buffer;
  noiseSource.loop = true;

  // Filter to make it sound like a heavy, muffled rumble
  const rumbleFilter = context.createBiquadFilter();
  rumbleFilter.type = 'lowpass';
  rumbleFilter.frequency.setValueAtTime(320, context.currentTime);

  const rumbleGain = context.createGain();
  rumbleGain.gain.setValueAtTime(0.35, context.currentTime);

  noiseSource.connect(rumbleFilter).connect(rumbleGain).connect(masterGain);
  noiseSource.start();

  // 3. Rhythmic Swell for Tumbling (Blender 12 RPM = 5s/rev. Two tumblings per rev = 2.5s = 0.4 Hz)
  const lfo = context.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.4, context.currentTime);

  const lfoGain = context.createGain();
  lfoGain.gain.setValueAtTime(0.25, context.currentTime); // Modulate volume

  lfo.connect(lfoGain).connect(rumbleGain.gain);
  lfo.start();

  // 4. Subtle Mechanical Creak/Click (Periodic)
  const highFilter = context.createBiquadFilter();
  highFilter.type = 'bandpass';
  highFilter.frequency.setValueAtTime(1800, context.currentTime);
  highFilter.Q.setValueAtTime(3.0, context.currentTime);
  
  const highGain = context.createGain();
  highGain.gain.setValueAtTime(0.0001, context.currentTime);
  
  const highNoiseSource = context.createBufferSource();
  highNoiseSource.buffer = buffer;
  highNoiseSource.loop = true;
  
  highNoiseSource.connect(highFilter).connect(highGain).connect(masterGain);
  highNoiseSource.start();

  const scheduleMechanical = () => {
    if (context.state === 'closed') return;
    const now = context.currentTime;
    highGain.gain.cancelScheduledValues(now);
    highGain.gain.setValueAtTime(0.0001, now);
    highGain.gain.exponentialRampToValueAtTime(0.06, now + 0.05);
    highGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    // Synced roughly with the tumbling (every 2.5s)
    clickTimer = window.setTimeout(scheduleMechanical, 2500); 
  };
  let clickTimer = window.setTimeout(scheduleMechanical, 200);

  // Smooth fade-in for start
  masterGain.gain.exponentialRampToValueAtTime(1.0, context.currentTime + 0.8);

  return {
    context,
    masterGain,
    stop: () => {
      const now = context.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.3);
      window.clearTimeout(clickTimer);
      window.setTimeout(() => {
        motorOsc1.stop();
        motorOsc2.stop();
        noiseSource.stop();
        lfo.stop();
        highNoiseSource.stop();
        void context.close();
      }, 500);
    },
  };
}

// --- MACHINERY COMPONENTS ---

const IntegratedHMI: React.FC<{ statusDisplay: string }> = ({ statusDisplay }) => {
  const { status, mixingProgress, startMixing, stopMixing, emergencyStop, isClamped, isSafetyGuardClosed } = useRoomEquipment(useMixingStore);
  
  return (
    <group position={[1.4, -0.05, 0.6]} rotation={[0, -Math.PI / 8, 0]}>
      {/* 1. ARTICULATED STAINLESS ARM */}
      <group>
        <mesh position={[-0.25, 0.1, -0.15]} rotation={[0, 0, Math.PI/2]}>
          <cylinderGeometry args={[0.02, 0.02, 0.5]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
        <mesh position={[-0.5, 0.1, -0.15]}><sphereGeometry args={[0.035, 16, 16]} /><meshStandardMaterial color="#94a3b8" metalness={0.8} /></mesh>
        {/* Cable Conduit to Gearbox */}
        <mesh position={[-0.8, -0.2, -0.4]} rotation={[Math.PI/4, 0.2, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.2]} />
          <meshStandardMaterial color="#475569" roughness={0.3} />
        </mesh>
      </group>

      {/* 2. HMI HOUSING (Larger Screen) */}
      <RoundedBox args={[0.85, 0.65, 0.1]} radius={0.03} smoothness={4} castShadow>
        <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.3} />
      </RoundedBox>

      {/* Touchscreen UI */}
      <group position={[0, 0.08, 0.051]}>
        <mesh><planeGeometry args={[0.78, 0.44]} /><meshStandardMaterial color="#0c112b" /></mesh>
        <group position={[0, 0, 0.001]}>
          <Text position={[0, 0.18, 0]} fontSize={0.034} color="#38bdf8" fontWeight="bold">FINAL MIXING CONTROL</Text>
          
          <group position={[-0.36, 0.08, 0]}>
            {[
              ["Batch", "BMR/FMX-001"],
              ["Product", "Tablet Granule"],
              ["Step", "Final Mixing"],
              ["Speed", "12 RPM"],
              ["Time", "10:00 min"],
              ["Clamp", isClamped ? "LOCKED" : "UNLOCKED"],
              ["Guard", isSafetyGuardClosed ? "CLOSED" : "OPEN"],
              ["Material", "VERIFIED"],
              ["Status", statusDisplay],
              ["Progress", `${Math.floor(mixingProgress)}%`]
            ].map(([k, v], i) => (
              <group key={i} position={[0, -i * 0.03, 0]}>
                <Text position={[0, 0, 0]} fontSize={0.018} color="#94a3b8" anchorX="left">{k}:</Text>
                <Text position={[0.22, 0, 0]} fontSize={0.018} color={k === "Status" && status === "ERROR" ? "#ef4444" : "white"} anchorX="left">{v}</Text>
              </group>
            ))}
          </group>

          {/* Progress Bar */}
          <group position={[0, -0.16, 0]}>
            <mesh position={[0, 0, 0]}><planeGeometry args={[0.7, 0.02]} /><meshStandardMaterial color="#1e293b" /></mesh>
            <mesh position={[-0.35 + (mixingProgress / 100) * 0.35, 0, 0.001]}><planeGeometry args={[(mixingProgress / 100) * 0.7, 0.02]} /><meshStandardMaterial color="#22c55e" /></mesh>
          </group>

          {/* Touch Buttons */}
          <group position={[0.22, -0.05, 0]}>
              <Interactive onSelect={startMixing}>
                <group position={[0, 0.05, 0]} onClick={startMixing} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'default'; }}>
                  <mesh><planeGeometry args={[0.18, 0.05]} /><meshStandardMaterial color={status === 'RUNNING' ? "#1e3a8a" : "#1e3a8a"} opacity={status === 'RUNNING' ? 0.5 : 1} transparent /></mesh>
                  <Text position={[0, 0, 0.01]} fontSize={0.018} color="white">START MIXING</Text>
                </group>
             </Interactive>
             <Interactive onSelect={stopMixing}>
                <group position={[0, -0.02, 0]} onClick={stopMixing} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'default'; }}>
                  <mesh><planeGeometry args={[0.18, 0.05]} /><meshStandardMaterial color="#94a3b8" /></mesh>
                  <Text position={[0, 0, 0.01]} fontSize={0.018} color="white">Stop</Text>
                </group>
             </Interactive>
          </group>
        </group>
      </group>

      {/* Physical Buttons Area */}
      <group position={[0, -0.25, 0.051]}>
        <mesh><planeGeometry args={[0.75, 0.12]} /><meshStandardMaterial color="#cbd5e1" metalness={0.7} /></mesh>
        
        {/* Start Button (Green) */}
        <Interactive onSelect={startMixing}>
          <group position={[-0.28, 0, 0.01]} onClick={startMixing} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'default'; }}>
            <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.02]} /><meshStandardMaterial color="#22c55e" /></mesh>
            <Text position={[0, -0.05, 0.02]} fontSize={0.012} color="white">START</Text>
          </group>
        </Interactive>

        {/* Stop Button (Red) */}
        <Interactive onSelect={stopMixing}>
          <group position={[-0.18, 0, 0.01]} onClick={stopMixing} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'default'; }}>
            <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.02]} /><meshStandardMaterial color="#ef4444" /></mesh>
            <Text position={[0, -0.05, 0.02]} fontSize={0.012} color="white">STOP</Text>
          </group>
        </Interactive>
        
        {/* Selector Switch (Auto/Manual) */}
        <group position={[0.05, 0, 0.01]}>
          <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.01]} /><meshStandardMaterial color="#475569" /></mesh>
          <mesh position={[0, 0.01, 0.01]} rotation={[Math.PI/2, 0, 0.4]}><boxGeometry args={[0.005, 0.04, 0.01]} /><meshStandardMaterial color="white" /></mesh>
          <Text position={[0, -0.05, 0.02]} fontSize={0.012} color="white">AUTO/MAN</Text>
        </group>

        {/* E-Stop (Red with Yellow Ring) */}
        <Interactive onSelect={emergencyStop}>
          <group position={[0.28, 0, 0.01]} onClick={emergencyStop} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'default'; }}>
            <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.01]} /><meshStandardMaterial color="#facc15" /></mesh>
            <mesh position={[0, 0, 0.01]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.02]} /><meshStandardMaterial color="#b91c1c" /></mesh>
            <Text position={[0, -0.06, 0.02]} fontSize={0.012} color="#b91c1c" fontWeight="bold">E-STOP</Text>
          </group>
        </Interactive>
      </group>

      {/* Stack Light */}
      <group position={[0, 0.32, 0]}>
        <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.05]} /><meshStandardMaterial color={status === 'RUNNING' ? "#22c55e" : "#e2e8f0"} emissive={status === 'RUNNING' ? "#22c55e" : "black"} emissiveIntensity={2} /></mesh>
        <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.025, 0.025, 0.05]} /><meshStandardMaterial color={status === 'IDLE' ? "#facc15" : "#e2e8f0"} emissive={status === 'IDLE' ? "#facc15" : "black"} emissiveIntensity={2} /></mesh>
        <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.025, 0.025, 0.05]} /><meshStandardMaterial color={status === 'ERROR' ? "#ef4444" : "#e2e8f0"} emissive={status === 'ERROR' ? "#ef4444" : "black"} emissiveIntensity={2} /></mesh>
        <mesh position={[0, -0.04, 0]}><cylinderGeometry args={[0.008, 0.008, 0.08]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} /></mesh>
      </group>
    </group>
  );
};

type IBCGalleryView={rotor:React.RefObject<THREE.Group>;cutaway:boolean;binDocked:boolean;contents?:React.ReactNode};
const IBCBinGroup: React.FC<{gallery?:IBCGalleryView}> = ({gallery}) => {
  const cutaway=gallery?.cutaway===true;
  const { loadGranules } = useRoomEquipment(useMixingStore);
  
  return (
    <group onClick={gallery?undefined:loadGranules} onPointerOver={gallery?undefined:() => { document.body.style.cursor = 'pointer'; }} onPointerOut={gallery?undefined:() => { document.body.style.cursor = 'default'; }}>
      {/* 1. Main Square Bin Body (Top) - Proportioned 1.8m x 1.2m */}
      <group position={[0, 0, 0]}>
        <RoundedBox args={[1.8, 1.2, 1.8]} radius={0.18} smoothness={4} castShadow={!cutaway}>
          <meshPhysicalMaterial 
            color={gallery?'#bbcbd1':'#ffffff'}
            metalness={cutaway?.16:.90}
            roughness={gallery?.32:.20}
            transparent={cutaway} opacity={cutaway?.095:1} depthWrite={!cutaway}
            reflectivity={0.9}
            clearcoat={cutaway?0:gallery?.25:1.0}
          />
        </RoundedBox>
        {!cutaway&&<><Text position={[0, 0.2, 0.91]} fontSize={0.056} color="#1e293b" fontWeight="bold">{gallery?'IBC BIN · MX-03A':'FINAL MIXER / BLENDER'}</Text>
        <Text position={[0, 0.08, 0.91]} fontSize={0.03} color="#475569">{gallery?'GRANUL LATIHAN':'BATCH: BMR/FMX-001'}</Text>
        {/* Weld Line (Minimalist) */}
        <mesh position={[0, 0, 0]}><boxGeometry args={[1.805, 0.005, 1.805]} /><meshBasicMaterial color="#cbd5e1" /></mesh>
        <mesh position={[0, 0.4, 0]}><boxGeometry args={[1.805, 0.002, 1.805]} /><meshBasicMaterial color="#cbd5e1" /></mesh>
        </>}
      </group>

      {/* 2. Conical Hopper (Bottom) - Shortened for Clearance (0.6m) */}
      <mesh position={[0, -0.9, 0]} rotation={[0, Math.PI/4, 0]}>
        <cylinderGeometry args={[0.9, 0.18, 0.6, 4]} />
        <meshPhysicalMaterial color={gallery?'#bbcbd1':'#ffffff'} metalness={cutaway?.16:.90} roughness={gallery?.33:.20} clearcoat={cutaway?0:gallery?.25:.80}
          transparent={cutaway} opacity={cutaway?.095:1} depthWrite={!cutaway}/>
      </mesh>

      {/* 3. Discharge Assembly & Butterfly Valve (y=0.35 above floor approx) */}
      <group position={[0, -1.25, 0]}>
        <mesh><cylinderGeometry args={[0.2, 0.2, 0.1, 32]} /><meshStandardMaterial color="#cbd5e1" metalness={1} /></mesh>
        <mesh position={[0, -0.06, 0]}><cylinderGeometry args={[0.18, 0.18, 0.02, 32]} /><meshStandardMaterial color="#94a3b8" /></mesh>
        {/* Handle */}
        <mesh position={[0.2, 0, 0]} rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.012, 0.012, 0.25]} /><meshStandardMaterial color="#94a3b8" metalness={1} /></mesh>
        <mesh position={[0.3, 0, 0]}><sphereGeometry args={[0.025]} /><meshStandardMaterial color="#ef4444" /></mesh>
      </group>

      {/* 4. Top Lid Unit */}
      <group position={[0, 0.65, 0]}>
        <mesh><cylinderGeometry args={[0.3, 0.3, 0.06, 32]} /><meshStandardMaterial color="#ffffff" metalness={1} /></mesh>
        <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.25, 0.25, 0.02, 32]} /><meshStandardMaterial color="#cbd5e1" metalness={1} /></mesh>
        {/* Lid Handle */}
        <mesh position={[0, 0.08, 0]} rotation={[0, 0, Math.PI/2]}><cylinderGeometry args={[0.01, 0.01, 0.15]} /><meshStandardMaterial color="#94a3b8" metalness={1} /></mesh>
      </group>
      {gallery?.contents}
    </group>
  );
};
const MinimalistSafetyGuard: React.FC = () => {
  const { isSafetyGuardClosed, toggleSafetyGuard } = useRoomEquipment(useMixingStore);
  
  return (
    <group position={[0, 0, 0]}> {/* Position handled by parent */}
      {/* Polycarbonate Panels (15-25% opacity) */}
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[3.2, 1.6, 0.01]} />
        <meshPhysicalMaterial 
          color="#ffffff" 
          transparent 
          opacity={0.18} 
          transmission={1.0}
          roughness={0.05}
          depthWrite={false}
        />
      </mesh>
      
      {/* Side Panels */}
      {[[-1.6, 0], [1.6, 0]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.8, -0.5]} rotation={[0, Math.PI/2, 0]}>
          <boxGeometry args={[1.0, 1.6, 0.01]} />
          <meshPhysicalMaterial color="#ffffff" transparent opacity={0.18} transmission={1.0} depthWrite={false} />
        </mesh>
      ))}

      {/* Frame (Stainless) */}
      <group>
        <mesh position={[0, 1.6, 0]}><boxGeometry args={[3.22, 0.015, 0.015]} /><meshStandardMaterial color="#cbd5e1" metalness={0.9} /></mesh>
        <mesh position={[-1.6, 0.8, 0]}><boxGeometry args={[0.015, 1.6, 0.015]} /><meshStandardMaterial color="#cbd5e1" metalness={0.9} /></mesh>
        <mesh position={[1.6, 0.8, 0]}><boxGeometry args={[0.015, 1.6, 0.015]} /><meshStandardMaterial color="#cbd5e1" metalness={0.9} /></mesh>
        <mesh position={[0, 0.01, 0]}><boxGeometry args={[3.22, 0.02, 0.02]} /><meshStandardMaterial color="#cbd5e1" metalness={0.9} /></mesh>
      </group>

      {/* Door Unit */}
      <group position={[0, 0, 0.01]} onClick={toggleSafetyGuard} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'default'; }}>
        <mesh position={[0, 0.8, 0]}><boxGeometry args={[0.8, 1.58, 0.01]} /><meshPhysicalMaterial color="#ffffff" transparent opacity={0.22} transmission={0.9} /></mesh>
        <mesh position={[0.35, 0.9, 0.02]}><cylinderGeometry args={[0.008, 0.008, 0.12]} /><meshStandardMaterial color="#cbd5e1" metalness={1} /></mesh>
        
        {/* Status Indicators */}
        <group position={[0.4, 1.5, 0.02]}>
          <mesh position={[0, 0, 0]}><boxGeometry args={[0.03, 0.04, 0.02]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} /></mesh>
          <mesh position={[0, 0, 0.011]}><planeGeometry args={[0.015, 0.015]} /><meshBasicMaterial color={isSafetyGuardClosed ? "#22c55e" : "#ef4444"} /></mesh>
        </group>
      </group>

      <Billboard position={[0, 1.65, 0.02]}>
        <Text fontSize={0.015} color={isSafetyGuardClosed ? "#22c55e" : "#ef4444"} fontWeight="bold">GUARD {isSafetyGuardClosed ? "CLOSED" : "OPEN"}</Text>
      </Billboard>

      <MachineHotspot 
        position={[-1.2, 1.2, 0.05]} 
        title="Safety Guard" 
        description="Safety guard mencegah operator kontak dengan bagian mesin yang berputar. Mesin tidak dapat dijalankan jika guard terbuka." 
      />
    </group>
  );
};

export const IBCBlender: React.FC<{gallery?:IBCGalleryView}> = ({gallery}) => {
  const { status, toggleClamp, isClamped } = useRoomEquipment(useMixingStore);
  const rotatingGroupRef = useRef<THREE.Group>(null);
  const lowerDock=useRef<THREE.Group>(null);
  const inGallery=Boolean(gallery);
  const mixerAudioRef = useRef<FinalMixerAudio | null>(null);
  
  const statusDisplay = status === 'RUNNING' ? "MIXING RUNNING" : status === 'COMPLETED' ? "MIXING COMPLETE" : status === 'ERROR' ? "SYSTEM ERROR" : "READY";

  useEffect(() => {
    if (!inGallery&&status === 'RUNNING') {
      if (!mixerAudioRef.current) {
        mixerAudioRef.current = createFinalMixerAudio();
      }

      void mixerAudioRef.current?.context.resume();
      return;
    }

    mixerAudioRef.current?.stop();
    mixerAudioRef.current = null;
  }, [status,inGallery]);

  useEffect(() => () => {
    mixerAudioRef.current?.stop();
    mixerAudioRef.current = null;
  }, []);

  useFrame((_, delta) => {
    if(gallery){
      if(lowerDock.current&&!isPresentationPaused()){
        lowerDock.current.position.y=THREE.MathUtils.damp(lowerDock.current.position.y,gallery.binDocked?-.40:-.71,9,Math.min(delta,.05));
      }
      return;
    }
    if (status === 'RUNNING' && rotatingGroupRef.current) {
      // 12 RPM = 0.2 RPS. Delta is in seconds.
      // 0.2 * 2 * PI = 1.256 radians per second.
      rotatingGroupRef.current.rotation.x += delta * 1.256; 
    }
  });

  return (
    <group position={[0, 0, -1]}>
      {/* 1. MACHINE FRAME (STATIC) - Everything that doesn't rotate */}
      <group position={[0, 2.0, 0]}>
        {/* Left & Right Pillars */}
        {[-1.6, 1.6].map(x => (
          <group key={x} position={[x, -0.5, 0]}>
            <RoundedBox args={[0.18, 3.0, 0.35]} radius={0.01} smoothness={4} castShadow>
              <meshPhysicalMaterial color="#f1f5f9" metalness={0.9} roughness={0.2} clearcoat={0.5} />
            </RoundedBox>
            {/* Base Plate & Anchor Feet */}
            <mesh position={[0, -1.48, 0]}>
              <boxGeometry args={[0.4, 0.04, 0.6]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} />
            </mesh>
            {[[-0.15, -0.25], [0.15, -0.25], [-0.15, 0.25], [0.15, 0.25]].map(([bx, bz], i) => (
              <mesh key={i} position={[bx, -1.48, bz]}><cylinderGeometry args={[0.02, 0.02, 0.04]} /><meshStandardMaterial color="#cbd5e1" metalness={1} /></mesh>
            ))}
          </group>
        ))}

        {/* Heavy Duty Motor Gearbox */}
        <group position={[-1.85, 0.1, 0]}>
          <RoundedBox args={[0.5, 0.6, 0.5]} radius={0.05} smoothness={4}>
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.3} />
          </RoundedBox>
          <mesh position={[0, 0, -0.26]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.15, 0.15, 0.1, 32]} /><meshStandardMaterial color="#475569" metalness={0.5} /></mesh>
          <Text position={[0, 0.35, 0]} fontSize={0.035} color="#64748b" fontWeight="bold">DRIVE UNIT</Text>
        </group>

        {/* HMI Control Panel */}
        {!gallery&&<IntegratedHMI statusDisplay={statusDisplay} />}

        {/* Safety Guard (Compact Enclosure) */}
        {!gallery&&<group position={[0, -2.0, 2.1]}> {/* Safe clearance for rotation envelope */}
          <MinimalistSafetyGuard />
        </group>}

        {/* Clamp Mechanism (Interactive) */}
        {!gallery&&<group position={[1.1, 0.1, 0.25]} onClick={toggleClamp} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'default'; }}>
          <mesh position={[0, isClamped ? -0.15 : 0.15, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.1]} />
            <meshStandardMaterial color={isClamped ? "#22c55e" : "#cbd5e1"} metalness={0.9} />
          </mesh>
          <mesh><cylinderGeometry args={[0.015, 0.015, 0.5]} /><meshStandardMaterial color="#e2e8f0" metalness={0.9} /></mesh>
          <SmallLabel position={[0, 0.3, 0]} text="Clamp Lock" color={isClamped ? "#4ade80" : "white"} />
          <MachineHotspot position={[0, 0.2, 0.1]} title="Clamp Lock" description="Sistem penguncian pneumatik untuk menahan bin saat rotasi." />
        </group>}

        {/* 2. ROTATING BIN GROUP (DYNAMIC) - Pivot at shaft center */}
        <group ref={gallery?.rotor??rotatingGroupRef} position={[0, 0, 0]} name={gallery?'LGTC.Mixing.Rotor':undefined}>
          {/* Main Shaft (Left & Right Components) */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 3.2, 32]} />
            <meshPhysicalMaterial color="#f1f5f9" metalness={1} roughness={0.02} reflectivity={1} />
          </mesh>
          
          {/* Flange Visuals (Rotating with shaft) */}
          {[-1.35, 1.35].map(x => (
            <group key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI/2]}>
              <mesh><cylinderGeometry args={[0.22, 0.22, 0.1, 32]} /><meshStandardMaterial color="#ffffff" metalness={1} roughness={0.05} /></mesh>
              {[0, Math.PI/2, Math.PI, Math.PI*1.5].map((r, i) => (
                <mesh key={i} position={[Math.cos(r)*0.16, 0.05, Math.sin(r)*0.16]}><cylinderGeometry args={[0.015, 0.015, 0.03]} /><meshStandardMaterial color="#cbd5e1" metalness={1} /></mesh>
              ))}
            </group>
          ))}

          {/* Main Bin Assembly (Includes Hopper, Lid, Valve) */}
          <group>
            <mesh position={[0, 0, 0]} castShadow>
              <boxGeometry args={[2.0, 0.2, 1.1]} />
              <meshPhysicalMaterial color="#f8fafc" metalness={0.9} roughness={0.2} clearcoat={1.0} />
            </mesh>
            <group ref={lowerDock} position={[0, gallery?-.71:-.40, 0]}>
              <IBCBinGroup gallery={gallery}/>
            </group>
          </group>

          {!gallery&&<Billboard position={[0, 1.0, 0]}>
            <Text fontSize={0.056} color="#0891b2" fontWeight="bold">FINAL MIXER</Text>
          </Billboard>}
        </group>
      </group>

      {/* Safety Area Marker */}
      {!gallery&&<group position={[0, 0.02, 0]}>
        <mesh rotation={[-Math.PI/2, 0, 0]}>
          <ringGeometry args={[3.0, 3.05, 64]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.4} />
        </mesh>
      </group>}
    </group>
  );
};
