import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFrame } from '@react-three/fiber';
import { Interactive } from '@react-three/xr';
import { Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore, SceneData } from '../../stores/useSceneStore';

interface SceneButtonProps {
  scene: SceneData;
  index: number;
  onSelect: (slug: string) => void;
}

function SceneButton({ scene, index, onSelect }: SceneButtonProps) {
  const [hovered, setHovered] = useState(false);
  
  // Curved UI Logic: Buttons are slightly rotated based on index
  const yOffset = -(index * 0.14);
  const zOffset = Math.abs(index - 1) * 0.03; // Curve effect
  const rotationY = (index - 1) * 0.02;

  const handleSelect = () => {
    if (!scene.is_locked) {
      onSelect(scene.slug);
    } else {
      alert('Scene terkunci. Selesaikan scene sebelumnya terlebih dahulu.');
    }
  };

  const bgColor = scene.is_locked ? "#94a3b8" : (hovered ? "#0ea5e9" : "#ffffff");
  const textColor = scene.is_locked ? "#f1f5f9" : (hovered ? "#ffffff" : "#0f172a");

  return (
    <Interactive
      onSelect={handleSelect}
      onHover={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <group
        position={[0, yOffset, zOffset]}
        rotation={[0, rotationY, 0]}
        onPointerOver={() => { setHovered(true); document.body.style.cursor = scene.is_locked ? 'not-allowed' : 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
        onClick={handleSelect}
      >
        <RoundedBox args={[1.0, 0.15, 0.04]} radius={0.02} smoothness={4}>
          <meshStandardMaterial
            color={bgColor}
            emissive={hovered && !scene.is_locked ? "#38bdf8" : "#000000"}
            emissiveIntensity={hovered && !scene.is_locked ? 0.4 : 0}
            transparent={!hovered}
            opacity={0.95}
          />
        </RoundedBox>

        <Text
          position={[-0.45, 0.03, 0.045]}
          fontSize={0.045}
          color={textColor}
          fontWeight="bold"
          anchorX="left"
          maxWidth={0.8}
        >
          {scene.is_locked ? '🔒 ' : ''}{scene.title.toUpperCase()}
        </Text>
        <Text
          position={[-0.45, -0.03, 0.045]}
          fontSize={0.022}
          color={scene.is_locked ? "#e2e8f0" : (hovered ? "#e0f2fe" : "#475569")}
          anchorX="left"
          maxWidth={0.8}
        >
          {scene.description || 'Simulasi Standar CPOB'}
        </Text>

        {!scene.is_locked && (
          <mesh position={[0.42, 0, 0.03]}>
            <circleGeometry args={[0.04, 32]} />
            <meshStandardMaterial color={hovered ? "#ffffff" : "#0ea5e9"} />
            <Text position={[0, 0, 0.01]} fontSize={0.04} color={hovered ? "#0ea5e9" : "white"} fontWeight="bold">
              {'>'}
            </Text>
          </mesh>
        )}
      </group>
    </Interactive>
  );
}

export default function ModuleKiosk({
  position = [-3.8, 1.45, -2.5],
}: {
  position?: [number, number, number]
}) {
  const navigate = useNavigate();
  const groupRef = useRef<THREE.Group>(null);
  
  const scenes = useSceneStore((state) => state.scenes);
  const isLoading = useSceneStore((state) => state.isLoading);
  const fetchScenes = useSceneStore((state) => state.fetchScenes);
  const sceneRegistrySource = useSceneStore((state) => state.sceneRegistrySource);
  const sceneRegistryError = useSceneStore((state) => state.sceneRegistryError);

  useEffect(() => {
    fetchScenes();
  }, [fetchScenes]);

  useFrame(({ camera }) => {
    if (groupRef.current) {
      // Smooth lookAt for accessibility
      const targetPos = new THREE.Vector3(camera.position.x, groupRef.current.position.y, camera.position.z);
      groupRef.current.lookAt(targetPos);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Premium Glass Frame */}
      <mesh castShadow>
        <boxGeometry args={[1.2, 1.8, 0.02]} />
        <meshStandardMaterial
          color="#0ea5e9"
          roughness={0}
          metalness={1}
          transparent
          opacity={0.15}
        />
      </mesh>
      
      {/* Glowing Border */}
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[1.22, 1.82, 0.005]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.4} wireframe />
      </mesh>

      {/* Header Area */}
      <group position={[0, 0.75, 0.02]}>
        <Text position={[0, 0.05, 0]} fontSize={0.09} color="#38bdf8" fontWeight="bold">
          GATEWAY TERMINAL
        </Text>
        <Text position={[0, -0.05, 0]} fontSize={0.025} color="white">
          SISTEM MANAJEMEN PEMBELAJARAN VR
        </Text>
        <mesh position={[0, -0.1, 0]}>
          <planeGeometry args={[0.8, 0.005]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>

      {/* Dynamic List */}
      <group position={[0, 0.45, 0.02]}>
        {isLoading && scenes.length === 0 ? (
           <Text position={[0, -0.4, 0]} fontSize={0.04} color="#38bdf8">MENYINKRONKAN DATA API...</Text>
        ) : scenes.length === 0 ? (
           <group position={[0, -0.4, 0]}>
             <Text fontSize={0.035} color="#ef4444" fontWeight="bold">TIDAK ADA DATA SCENE</Text>
             <Text position={[0, -0.06, 0]} fontSize={0.02} color="#94a3b8">Pastikan backend & seeder sudah dijalankan</Text>
           </group>
        ) : (
          scenes.slice(0, 10).map((scene, idx) => (
            <SceneButton
              key={scene.id}
              scene={scene}
              index={idx}
              onSelect={(slug) => navigate(`/scene/${slug}`)}
            />
          ))
        )}
      </group>

      {/* Footer Info */}
      <group position={[0, -0.8, 0.02]}>
         <mesh position={[-0.4, 0, 0]}>
           <circleGeometry args={[0.015, 16]} />
           <meshBasicMaterial color="#22c55e" />
         </mesh>
         <Text position={[-0.35, 0, 0]} fontSize={0.02} color="#22c55e" anchorX="left">
           REGISTRY: {sceneRegistrySource.toUpperCase()}
         </Text>
         <Text position={[0.4, 0, 0]} fontSize={0.018} color={sceneRegistryError ? '#facc15' : '#94a3b8'} anchorX="right" maxWidth={0.7}>
           {sceneRegistryError ? 'FALLBACK AKTIF' : 'PHARMVR v2.5.0'}
         </Text>
      </group>
    </group>
  );
}
