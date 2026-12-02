import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Billboard, RoundedBox, Text, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { useXR } from '@react-three/xr';
import { useAppStore } from '../../stores/useAppStore';
import UnifiedInteractable from '../navigation/UnifiedInteractable';

export type ViraRuntimeState = 'idle' | 'greeting' | 'speaking' | 'listening' | 'thinking' | 'answering';

const VIRA_STATE_META: Record<ViraRuntimeState, { label: string; color: string; line: string }> = {
  idle: { label: 'IDLE', color: '#38bdf8', line: 'Pilih untuk membuka panduan.' },
  greeting: { label: 'GREETING', color: '#67e8f9', line: 'Welcome to PharmVR Reception.' },
  speaking: { label: 'SPEAKING', color: '#22d3ee', line: 'Briefing in progress.' },
  listening: { label: 'PERCAKAPAN', color: '#34d399', line: 'Pilih topik dari panduan yang tersedia.' },
  thinking: { label: 'THINKING', color: '#fbbf24', line: 'Preparing a contextual answer.' },
  answering: { label: 'ANSWERING', color: '#a78bfa', line: 'Delivering guidance.' },
};

const ViraFallback: React.FC<{ runtimeState: ViraRuntimeState }> = ({ runtimeState }) => {
  const ref = useRef<THREE.Group>(null);
  const handRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const expressive = runtimeState === 'speaking' || runtimeState === 'answering';
    if (ref.current) {
      ref.current.position.y = Math.sin(t * 1.2) * 0.03;
      ref.current.rotation.y = Math.sin(t * 0.8) * 0.04;
    }
    if (handRef.current) {
      handRef.current.rotation.z = expressive
        ? -0.45 + Math.sin(t * 3.2) * 0.16
        : -0.55 + Math.sin(t * 1.2) * 0.04;
    }
  });

  return (
    <group ref={ref} position={[0, 1.0, 0]}>
      <mesh>
        <capsuleGeometry args={[0.18, 1.2, 8, 16]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.56} emissive="#0ea5e9" emissiveIntensity={0.45} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color="#bae6fd" transparent opacity={0.58} emissive="#0ea5e9" emissiveIntensity={0.48} />
      </mesh>
      <mesh ref={handRef} position={[0.28, 0.44, 0.03]} rotation={[0, 0, -0.55]}>
        <capsuleGeometry args={[0.04, 0.42, 6, 10]} />
        <meshStandardMaterial color="#dff8ff" transparent opacity={0.62} emissive="#38bdf8" emissiveIntensity={0.32} />
      </mesh>
    </group>
  );
};

export const ViraGLBInner: React.FC<{ scale: number; runtimeState: ViraRuntimeState; grounded?: boolean }> =
  ({ scale, runtimeState, grounded = false }) => {
  const { scene:source } = useGLTF('/assets/models/vira_hologram.glb');
  const scene=useMemo(()=>{
    const copy=cloneSkeleton(source);
    copy.traverse(child=>{const mesh=child as THREE.Mesh;if(!mesh.isMesh)return;
      mesh.frustumCulled=true;
      const convert=(material:THREE.Material)=>{const m=material.clone() as THREE.MeshStandardMaterial;
        m.transparent=false;m.opacity=1;m.depthWrite=true;
        if(m.emissive){m.emissive.set('#123c45');m.emissiveIntensity=.04;}return m;};
      mesh.material=Array.isArray(mesh.material)?mesh.material.map(convert):convert(mesh.material);
    });return copy;
  },[source]);
  useEffect(()=>()=>scene.traverse(o=>{if(o instanceof THREE.Mesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());}),[scene]);
  const ref=useRef<THREE.Group>(null);
  const groundOffset = useMemo(() => grounded ? -new THREE.Box3().setFromObject(scene).min.y * scale : 0, [scene, grounded, scale]);

  useFrame(({ clock }) => {
    if (!ref.current) return;

    const t = clock.elapsedTime;
    const expressive = runtimeState === 'speaking' || runtimeState === 'answering';
    const breath = 1 + Math.sin(t * 1.1) * 0.006;

    ref.current.position.y = grounded ? groundOffset : Math.sin(t * 1.18) * 0.03;
    ref.current.rotation.y = Math.sin(t * (expressive ? 1.6 : 0.75)) * (expressive ? 0.055 : 0.025);
    ref.current.rotation.z = grounded ? 0 : Math.sin(t * 0.9) * 0.01;
    ref.current.scale.setScalar(grounded ? scale : scale * breath);
  });

  return (
    <group ref={ref} scale={scale} position={[0, groundOffset, 0]}>
      <primitive object={scene} />
    </group>
  );
};

const HologramEffects: React.FC<{ runtimeState: ViraRuntimeState }> = ({ runtimeState }) => {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const waveRef = useRef<THREE.Mesh>(null);
  const stateColor = VIRA_STATE_META[runtimeState].color;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const activePulse = runtimeState === 'speaking' || runtimeState === 'answering' || runtimeState === 'thinking';

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * (activePulse ? 1.05 : 0.6);
      const mat = ring1Ref.current.material as THREE.MeshBasicMaterial;
      mat.opacity = activePulse ? 0.42 + Math.sin(t * 5) * 0.08 : 0.32;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * (activePulse ? 0.72 : 0.4);
    }
    if (scanRef.current) {
      scanRef.current.position.y = 0.1 + ((t * 0.4) % 1.8);
      const mat = scanRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (runtimeState === 'listening' ? 0.075 : 0.035) + Math.sin(t * 3) * 0.015;
    }
    if (waveRef.current) {
      const s = 1 + ((t * 0.42) % 1);
      waveRef.current.scale.set(s, s, s);
      const mat = waveRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = runtimeState === 'listening' ? 0.22 * (2 - s) : 0.07;
    }
  });

  return (
    <>
      <mesh ref={ring1Ref} position={[0, 1.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.58, 0.65, 48, 1, 0, Math.PI * 1.7]} />
        <meshBasicMaterial color={stateColor} transparent opacity={0.35} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0.7, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.47, 48, 1, 0, Math.PI * 1.2]} />
        <meshBasicMaterial color={stateColor} transparent opacity={0.25} />
      </mesh>
      <mesh ref={scanRef} position={[0, 0.5, 0]}>
        <planeGeometry args={[1.0, 0.04]} />
        <meshBasicMaterial color={stateColor} transparent opacity={0.04} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={waveRef} position={[0, 1.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.68, 0.71, 48]} />
        <meshBasicMaterial color={stateColor} transparent opacity={0.1} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 2.0, 32, 1, true]} />
        <meshBasicMaterial color={stateColor} transparent opacity={0.035} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
};

const ViraActionButton: React.FC<{
  label: string;
  x: number;
  color: string;
  onSelect: () => void;
}> = ({ label, x, color, onSelect }) => (
  <group position={[x, 0, 0]}>
    <UnifiedInteractable id={`vira-action-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} label={label} onSelect={onSelect} dwellMs={3000}>
      <RoundedBox args={[0.88, 0.22, 0.024]} radius={0.025}>
        <meshStandardMaterial color="#07111f" roughness={0.38} metalness={0.15} emissive={color} emissiveIntensity={0.08} />
      </RoundedBox>
      <mesh position={[-0.35, 0, 0.018]}>
        <circleGeometry args={[0.035, 14]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <Text position={[0.04, 0, 0.02]} fontSize={0.045} color="#e0f2fe" fontWeight="bold" anchorX="center" maxWidth={0.68}>
        {label}
      </Text>
    </UnifiedInteractable>
  </group>
);

const ViraStatusPanel: React.FC<{
  runtimeState: ViraRuntimeState;
  onAsk: () => void;
  onTalk: () => void;
}> = ({ runtimeState, onAsk, onTalk }) => {
  const meta = VIRA_STATE_META[runtimeState];

  return (
    <Billboard position={[0.05, 2.62, 0.08]}>
      <group>
        <RoundedBox args={[1.82, 0.66, 0.035]} radius={0.035}>
          <meshStandardMaterial color="#07111f" transparent opacity={0.9} roughness={0.32} metalness={0.2} emissive="#082f49" emissiveIntensity={0.1} />
        </RoundedBox>
        <mesh position={[0, 0.31, 0.023]}>
          <planeGeometry args={[1.66, 0.012]} />
          <meshBasicMaterial color={meta.color} transparent opacity={0.86} />
        </mesh>
        <Text position={[-0.76, 0.18, 0.026]} fontSize={0.052} color={meta.color} fontWeight="bold" anchorX="left">
          VIRA · ORIENTASI
        </Text>
        <Text position={[0.76, 0.18, 0.026]} fontSize={0.05} color="#f8fafc" fontWeight="bold" anchorX="right">
          {meta.label}
        </Text>
        <Text position={[0, -0.02, 0.026]} fontSize={0.047} color="#cbd5e1" anchorX="center" maxWidth={1.55} textAlign="center">
          {meta.line}
        </Text>
        <group position={[0, -0.22, 0.03]}>
          <ViraActionButton label="ASK VIRA" x={-0.47} color="#38bdf8" onSelect={onAsk} />
          <ViraActionButton label="TALK" x={0.47} color="#34d399" onSelect={onTalk} />
        </group>
      </group>
    </Billboard>
  );
};

export const ViraGLB: React.FC<{
  position?: [number, number, number];
  scale?: number;
}> = ({ position = [0, 0, 0], scale = 1.0 }) => {
  const {isPresenting}=useXR();
  const setViraChatOpen = useAppStore(state => state.setViraChatOpen);
  const isViraChatOpen = useAppStore(state => state.isViraChatOpen);
  const [runtimeState, setRuntimeState] = useState<ViraRuntimeState>('greeting');

  useEffect(() => {
    const settle = window.setTimeout(() => setRuntimeState('idle'), 4200);
    const setSpeaking = () => setRuntimeState('speaking');
    const setIdle = () => setRuntimeState(isViraChatOpen ? 'listening' : 'idle');
    const setListening = () => setRuntimeState('listening');
    const setThinking = () => setRuntimeState('thinking');
    const setAnswering = () => setRuntimeState('answering');

    window.addEventListener('vira-speak-start', setSpeaking);
    window.addEventListener('vira-speak-end', setIdle);
    window.addEventListener('vira-listening-start', setListening);
    window.addEventListener('vira-listening-end', setIdle);
    window.addEventListener('vira-thinking-start', setThinking);
    window.addEventListener('vira-thinking-end', setAnswering);

    return () => {
      window.clearTimeout(settle);
      window.removeEventListener('vira-speak-start', setSpeaking);
      window.removeEventListener('vira-speak-end', setIdle);
      window.removeEventListener('vira-listening-start', setListening);
      window.removeEventListener('vira-listening-end', setIdle);
      window.removeEventListener('vira-thinking-start', setThinking);
      window.removeEventListener('vira-thinking-end', setAnswering);
    };
  }, [isViraChatOpen]);

  useEffect(() => {
    if (isViraChatOpen && runtimeState === 'idle') {
      setRuntimeState('listening');
    }
  }, [isViraChatOpen, runtimeState]);

  const openViraChat = useCallback((nextState: ViraRuntimeState = 'listening') => {
    if(isPresenting){window.dispatchEvent(new CustomEvent('phvr-lobby-guide'));return;}
    setRuntimeState(nextState);
    setViraChatOpen(true);
  }, [setViraChatOpen,isPresenting]);

  const startViraGreeting = useCallback(() => {
    openViraChat('greeting');
    window.dispatchEvent(new CustomEvent('vira-lobby-ready'));
  }, [openViraChat]);

  return (
    <group position={position}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.9, 1.05, 0.08, 48]} />
        <meshStandardMaterial color="#07111f" metalness={0.58} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.055, 0]}>
        <cylinderGeometry args={[0.72, 0.86, 0.11, 48]} />
        <meshStandardMaterial color="#e5edf6" metalness={0.42} roughness={0.2} emissive="#082f49" emissiveIntensity={0.04} />
      </mesh>
      <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.69, 48]} />
        <meshBasicMaterial color={VIRA_STATE_META[runtimeState].color} transparent opacity={0.58} />
      </mesh>
      <mesh position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.48, 40]} />
        <meshBasicMaterial color={VIRA_STATE_META[runtimeState].color} transparent opacity={0.12} />
      </mesh>

      <group position={[0, 0.12, 0]}>
        {/* Existing avatar and interaction retained; no repeated transparent scan cylinders. */}
      </group>



      <group position={[0, 1.1, 0]}>
        <UnifiedInteractable id="vira-avatar-open-chat" label="Talk to Vira" onSelect={() => openViraChat('listening')} dwellMs={3000}>
          <Suspense fallback={<ViraFallback runtimeState={runtimeState} />}>
            <ViraGLBInner scale={scale} runtimeState={runtimeState} />
          </Suspense>
        </UnifiedInteractable>
      </group>

      <UnifiedInteractable id="vira-avatar-hitbox" label="Vira Assistant" onSelect={() => openViraChat('listening')} dwellMs={3000}>
        <mesh position={[0, 1.38, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 2.15, 18]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </UnifiedInteractable>

      <ViraStatusPanel
        runtimeState={runtimeState}
        onAsk={() => openViraChat('listening')}
        onTalk={startViraGreeting}
      />

      <Billboard position={[0, 0.28, 0.86]}>
        <group>
          <RoundedBox args={[1.72, 0.26, 0.025]} radius={0.024}>
            <meshStandardMaterial color="#061526" roughness={0.42} metalness={0.15} transparent opacity={0.92} />
          </RoundedBox>
          <Text position={[0, 0.035, 0.018]} fontSize={0.068} color="#e0f2fe" fontWeight="bold" anchorX="center">
            VIRA
          </Text>
          <Text position={[0, -0.075, 0.018]} fontSize={0.044} color="#7dd3fc" anchorX="center">
            Asisten virtual PharmVR
          </Text>
        </group>
      </Billboard>
    </group>
  );
};

useGLTF.preload('/assets/models/vira_hologram.glb');
