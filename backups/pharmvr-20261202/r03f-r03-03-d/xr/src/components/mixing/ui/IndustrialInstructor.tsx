import React, { useRef, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, Billboard, Sphere, Cylinder, Box } from '@react-three/drei';
import * as THREE from 'three';
import { useMixingStore } from '../../../stores/useMixingStore';

const INSTRUCTOR_TEXTS = {
  entrance: "Selamat datang di Final Mixing Room atau Ruang Pencampuran Akhir. Pada tahap ini, granul kering yang sudah diayak dicampur dengan magnesium stearate sebagai lubricant dan Aerosil sebagai glidant. Pastikan semua bahan berstatus QA Approved, jumlah sesuai Batch Manufacturing Record, dan line clearance selesai sebelum mesin dijalankan.",
  materials: "Periksa nama bahan, nomor batch, status QA, dan tanggal kedaluwarsa sebelum bahan dimasukkan ke proses.",
  machine: "Pastikan IBC bin terkunci dengan benar. Mesin tidak boleh dijalankan jika clamp belum terkunci atau safety guard belum tertutup.",
  complete: "Proses Final Mixing selesai. Catat waktu, kecepatan, status mesin, dan hasil proses pada batch record sebelum final blend dikirim ke ruang tabletting."
};

export const IndustrialInstructor: React.FC = () => {
  const { status, setNarration } = useMixingStore();
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  
  const [currentSpeech, setCurrentSpeech] = useState<string | null>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    
    // 1. Subtle Idle Animation (Breathing)
    const t = state.clock.getElapsedTime();
    groupRef.current.position.y = Math.sin(t * 0.5) * 0.01;
    
    // 2. Head follows camera slightly
    if (headRef.current) {
      headRef.current.lookAt(camera.position.x, 1.6, camera.position.z);
    }

    // 3. Proximity Logic for Narration
    const distToCamera = groupRef.current.position.distanceTo(camera.position);
    
    // Entrance check (near -4.5, 0, -2)
    const distToEntrance = camera.position.distanceTo(new THREE.Vector3(-4.5, 1.6, -2));
    const distToMaterials = camera.position.distanceTo(new THREE.Vector3(-3.5, 1.6, -3.5));
    const distToMachine = camera.position.distanceTo(new THREE.Vector3(0, 1.6, 1.8));

    let newSpeech = null;
    if (status === 'COMPLETED') {
      newSpeech = INSTRUCTOR_TEXTS.complete;
    } else if (distToMachine < 2) {
      newSpeech = INSTRUCTOR_TEXTS.machine;
      // Point to machine
      if (rightArmRef.current) rightArmRef.current.rotation.x = -Math.PI/3;
    } else if (distToMaterials < 2) {
      newSpeech = INSTRUCTOR_TEXTS.materials;
      // Point to materials
      if (leftArmRef.current) leftArmRef.current.rotation.x = -Math.PI/3;
    } else if (distToEntrance < 3) {
      newSpeech = INSTRUCTOR_TEXTS.entrance;
    }

    if (newSpeech !== currentSpeech) {
      setCurrentSpeech(newSpeech);
      setNarration(newSpeech);
    }
    
    // Reset arm positions if not pointing
    if (newSpeech !== INSTRUCTOR_TEXTS.machine && rightArmRef.current) {
       rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0, 0.1);
    }
    if (newSpeech !== INSTRUCTOR_TEXTS.materials && leftArmRef.current) {
       leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0, 0.1);
    }
  });

  return (
    <group ref={groupRef} position={[4.5, 0, 1]}>
       {/* 1. Body (Cleanroom Gown) */}
       <mesh position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.25, 0.3, 1.5, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
       </mesh>
       
       {/* 2. Head & Hair Cover */}
       <group ref={headRef} position={[0, 1.6, 0]}>
          <mesh>
             <sphereGeometry args={[0.15, 16, 16]} />
             <meshStandardMaterial color="#ffffff" /> {/* Hair cover */}
          </mesh>
          <mesh position={[0, -0.05, 0.1]}>
             <boxGeometry args={[0.15, 0.1, 0.05]} />
             <meshStandardMaterial color="#e0f2fe" /> {/* Mask */}
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.05, 0.05, 0.12]}><sphereGeometry args={[0.015, 8, 8]} /><meshBasicMaterial color="#1e293b" /></mesh>
          <mesh position={[0.05, 0.05, 0.12]}><sphereGeometry args={[0.015, 8, 8]} /><meshBasicMaterial color="#1e293b" /></mesh>
       </group>

       {/* 3. Arms & Gloves */}
       <group ref={leftArmRef} position={[-0.3, 1.4, 0]}>
          <mesh position={[0, -0.3, 0]}>
             <cylinderGeometry args={[0.06, 0.05, 0.6]} />
             <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, -0.65, 0]}>
             <sphereGeometry args={[0.06, 12, 12]} />
             <meshStandardMaterial color="#bfdbfe" /> {/* Blue Nitrile Gloves */}
          </mesh>
       </group>
       
       <group ref={rightArmRef} position={[0.3, 1.4, 0]}>
          <mesh position={[0, -0.3, 0]}>
             <cylinderGeometry args={[0.06, 0.05, 0.6]} />
             <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0, -0.65, 0]}>
             <sphereGeometry args={[0.06, 12, 12]} />
             <meshStandardMaterial color="#bfdbfe" />
          </mesh>
       </group>

       {/* 4. Legs & Cleanroom Shoes */}
       <mesh position={[-0.12, 0.2, 0]}><cylinderGeometry args={[0.08, 0.08, 0.4]} /><meshStandardMaterial color="#ffffff" /></mesh>
       <mesh position={[0.12, 0.2, 0]}><cylinderGeometry args={[0.08, 0.08, 0.4]} /><meshStandardMaterial color="#ffffff" /></mesh>
       <mesh position={[-0.12, 0.05, 0.05]}><boxGeometry args={[0.12, 0.1, 0.25]} /><meshStandardMaterial color="#f8fafc" /></mesh>
       <mesh position={[0.12, 0.05, 0.05]}><boxGeometry args={[0.12, 0.1, 0.25]} /><meshStandardMaterial color="#f8fafc" /></mesh>

       {/* Label Name */}
       <Billboard position={[0, 1.9, 0]}>
          <Text fontSize={0.08} color="#1e3a8a" fontWeight="bold">APOTEKER PRODUKSI</Text>
          <Text position={[0, -0.08, 0]} fontSize={0.04} color="#64748b">INDUSTRIAL INSTRUCTOR</Text>
       </Billboard>
    </group>
  );
};

export const SubtitlePanel: React.FC = () => {
  const { narration } = useMixingStore();
  if (!narration) return null;
  
  return (
    <Billboard position={[0, -1.2, 3]} follow={true}>
       <mesh>
          <planeGeometry args={[4, 0.6]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.56} />
       </mesh>
       <Text 
         position={[0, 0, 0.01]} 
         fontSize={0.08} 
         color="#facc15" 
         fontWeight="bold" 
         maxWidth={3.8} 
         textAlign="center"
       >
          {narration}
       </Text>
    </Billboard>
  );
};
