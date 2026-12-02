import React from 'react';
import { Text, RoundedBox, Billboard } from '@react-three/drei';

export default function DeviceTutorial({ position = [0, 1.2, 2] }: { position?: [number, number, number] }) {
  return (
    <group position={position}>
      <Billboard>
        <RoundedBox args={[1.0, 0.7, 0.05]} radius={0.03} smoothness={4}>
          <meshStandardMaterial color="#1e293b" transparent opacity={0.85} roughness={0.1} />
        </RoundedBox>
        
        {/* Accent Top Border */}
        <mesh position={[0, 0.34, 0.03]}>
           <planeGeometry args={[1.0, 0.02]} />
           <meshBasicMaterial color="#0284c7" />
        </mesh>

        <Text position={[0, 0.25, 0.035]} fontSize={0.06} color="#38bdf8" fontWeight="bold">
          PANDUAN KONTROL
        </Text>
        
        <group position={[-0.35, 0.05, 0.035]}>
           <Text fontSize={0.035} color="white" anchorX="left" fontWeight="medium">
             • KLIK LANTAI: Teleport
           </Text>
           <Text position={[0, -0.1, 0]} fontSize={0.035} color="white" anchorX="left" fontWeight="medium">
             • KLIK OBJEK: Interaksi
           </Text>
           <Text position={[0, -0.2, 0]} fontSize={0.035} color="white" anchorX="left" fontWeight="medium">
             • DRAG: Lihat Sekitar
           </Text>
        </group>
        
        {/* Subtle Glow */}
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[1.05, 0.75]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.2} />
        </mesh>
      </Billboard>
    </group>
  );
}
