import React from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

export default function RegulatoryCorner({ position = [-3.5, 1.5, -4.2], rotation = [0, 0, 0] }: { position?: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Background Panel */}
      <mesh receiveShadow>
        <planeGeometry args={[1.2, 1.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.1} />
      </mesh>
      
      {/* Header */}
      <mesh position={[0, 0.7, 0.01]}>
        <planeGeometry args={[1.2, 0.15]} />
        <meshStandardMaterial color="#0369a1" />
      </mesh>
      <Text position={[0, 0.7, 0.02]} fontSize={0.06} color="white" fontWeight="bold">
        REGULASI FARMASI
      </Text>

      {/* Content Nasional */}
      <group position={[-0.5, 0.5, 0.02]}>
        <Text fontSize={0.05} color="#0369a1" fontWeight="bold" anchorX="left">
          NASIONAL (INDONESIA):
        </Text>
        {[
          "• UU No. 36/2009 — Kesehatan",
          "• PP No. 51/2009 — Pekerjaan Kefarmasian",
          "• Permenkes No. 1799/2010 — Industri Farmasi",
          "• CPOB 2018 — Pedoman BPOM RI"
        ].map((item, i) => (
          <Text key={i} position={[0, -0.1 - i * 0.08, 0]} fontSize={0.035} color="#334155" anchorX="left">
            {item}
          </Text>
        ))}
      </group>

      {/* Content Internasional */}
      <group position={[-0.5, -0.1, 0.02]}>
        <Text fontSize={0.05} color="#059669" fontWeight="bold" anchorX="left">
          INTERNASIONAL:
        </Text>
        {[
          "• WHO-GMP Guidelines",
          "• ICH Q7 — GMP for Active Ingredients",
          "• ISO 9001:2015 — Quality Management",
          "• PIC/S GMP Guide",
          "• EU GMP Annex 1 — Sterile Manufacturing"
        ].map((item, i) => (
          <Text key={i} position={[0, -0.1 - i * 0.08, 0]} fontSize={0.035} color="#334155" anchorX="left">
            {item}
          </Text>
        ))}
      </group>

      {/* Border Decoration */}
      <mesh position={[0.58, 0, 0.01]}>
        <planeGeometry args={[0.02, 1.6]} />
        <meshStandardMaterial color="#0369a1" />
      </mesh>
    </group>
  );
}
