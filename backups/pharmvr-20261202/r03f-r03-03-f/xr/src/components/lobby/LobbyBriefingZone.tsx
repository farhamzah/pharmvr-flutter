import React, { useRef } from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Premium central briefing platform.
 * The shape is intentionally simple: light geometry, strong silhouette,
 * and enough motion to feel alive without becoming arcade-like.
 */
export const LobbyBriefingZone: React.FC<{
  position?: [number, number, number];
}> = ({ position = [0, 0, 0] }) => {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (outerRingRef.current) outerRingRef.current.rotation.z = t * 0.12;
    if (innerRingRef.current) innerRingRef.current.rotation.z = -t * 0.18;
    if (scanRef.current) {
      scanRef.current.position.y = 0.58 + Math.sin(t * 1.25) * 0.18;
      const mat = scanRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.08 + Math.sin(t * 2.4) * 0.035;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = Math.sin(t * 0.3) * 0.08;
    }
  });

  const benches = [
    { pos: [-1.45, 0.18, 1.42] as [number, number, number], rot: -0.46 },
    { pos: [0, 0.18, 1.72] as [number, number, number], rot: 0 },
    { pos: [1.45, 0.18, 1.42] as [number, number, number], rot: 0.46 },
  ];

  return (
    <group position={position}>
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <cylinderGeometry args={[2.28, 2.42, 0.05, 72]} />
        <meshStandardMaterial color="#839c94" roughness={.7} metalness={.12} />
      </mesh>
      <mesh position={[0, 0.065, 0]} receiveShadow>
        <cylinderGeometry args={[1.92, 2.06, 0.055, 72]} />
        <meshStandardMaterial color="#eef6fb" roughness={0.32} metalness={0.08} />
      </mesh>
      <mesh ref={outerRingRef} position={[0, 0.101, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.03, 2.16, 72, 1, 0.22, Math.PI * 1.62]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.42} />
      </mesh>
      <mesh ref={innerRingRef} position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.78, 0.84, 64, 1, 0, Math.PI * 1.35]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.34} />
      </mesh>
      <mesh position={[0, 0.108, -0.28]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.06, 2.65]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.22} />
      </mesh>

      {benches.map((bench, index) => (
        <group key={index} position={bench.pos} rotation={[0, bench.rot, 0]}>
          <RoundedBox args={[1.08, 0.23, 0.48]} radius={0.08} smoothness={2} castShadow>
            <meshStandardMaterial color="#51716e" roughness={0.48} metalness={0.22} />
          </RoundedBox>
          <RoundedBox args={[1.0, 0.07, 0.42]} radius={0.055} smoothness={2} position={[0, 0.12, 0]}>
            <meshStandardMaterial color="#8aa49c" roughness={0.5} metalness={0.08} />
          </RoundedBox>
          <mesh position={[0, 0.19, -0.22]}>
            <boxGeometry args={[0.92, 0.022, 0.012]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.62} />
          </mesh>
        </group>
      ))}

      <group ref={coreRef} position={[0, 0.14, -0.05]}>
        <mesh position={[0, 0.23, 0]}>
          <cylinderGeometry args={[0.43, 0.5, 0.28, 40]} />
          <meshStandardMaterial color="#0b1728" roughness={0.26} metalness={0.5} emissive="#082f49" emissiveIntensity={0.08} />
        </mesh>
        <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.34, 0.45, 48]} />
          <meshBasicMaterial color="#67e8f9" transparent opacity={0.48} />
        </mesh>
        <mesh ref={scanRef} position={[0, 0.58, 0]} rotation={[0, 0, 0]}>
          <planeGeometry args={[1.18, 0.05]} />
          <meshBasicMaterial color="#67e8f9" transparent opacity={0.08} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.95, 36, 1, true]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.045} side={THREE.DoubleSide} />
        </mesh>
        <Text
          position={[0, 0.48, 0.02]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.09}
          color="#083344"
          fontWeight="bold"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.1}
          textAlign="center"
        >
          ORIENTASI
        </Text>
      </group>

      <Text
        position={[0, 0.125, -1.28]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.088}
        color="#0f4d66"
        fontWeight="bold"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.02}
      >
        AREA ORIENTASI
      </Text>
    </group>
  );
};
