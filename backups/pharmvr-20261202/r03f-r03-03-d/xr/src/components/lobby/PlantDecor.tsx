import React, { useMemo, useLayoutEffect, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface PlantDecorProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  modelPath?: string;
}

/**
 * PlantDecor Component
 * Fitur Utama: Auto-Align ke lantai menggunakan Bounding Box.
 * Memastikan bagian paling bawah model tepat berada di y = 0.
 */
const PlantDecor: React.FC<PlantDecorProps> = ({ 
  position, 
  rotation = [0, 0, 0], 
  scale = 0.75,
  modelPath = '/assets/models/pottanaman.glb'
}) => {
  const { scene } = useGLTF(modelPath);
  const groupRef = useRef<THREE.Group>(null);
  const modelRef = useRef<THREE.Group>(null);

  // Clone scene agar aman digunakan untuk multiple instance
  const clonedScene = useMemo(() => scene.clone(), [scene]);

  useLayoutEffect(() => {
    if (modelRef.current) {
      // 1. Hitung bounding box dari model yang sudah di-clone
      const box = new THREE.Box3().setFromObject(modelRef.current);
      
      // 2. Dapatkan nilai Y minimum (bagian paling bawah model)
      // Kita hitung minY relatif terhadap posisi lokal modelRef
      const minY = box.min.y;
      
      // 3. Offset posisi Y model agar minY menjadi 0 di koordinat dunia group
      // Ini menjamin base pot menempel di lantai (y=0 lobi)
      modelRef.current.position.y = -minY;
      
      // 4. Pastikan bayangan diaktifkan untuk semua mesh di dalam model
      modelRef.current.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    }
  }, [clonedScene]);

  return (
    <group position={position} rotation={rotation} ref={groupRef}>
      {/* Wrapper untuk Scale dan Auto-Alignment */}
      <group scale={scale} ref={modelRef}>
        <primitive object={clonedScene} />
      </group>
    </group>
  );
};

export default PlantDecor;

// Preload untuk menghindari stutter saat loading scene
useGLTF.preload('/assets/models/pottanaman.glb');
