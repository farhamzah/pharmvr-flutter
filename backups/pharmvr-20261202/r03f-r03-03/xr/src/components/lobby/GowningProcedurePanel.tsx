import React from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const steps = [
  "1. Lepas alas kaki → ganti sandal area",
  "2. Cuci tangan 6 langkah WHO (20 detik)",
  "3. Kenakan hair cap (tutup seluruh rambut)",
  "4. Kenakan masker bedah / N95",
  "5. Kenakan baju gowning (jumpsuit steril)",
  "6. Kenakan sarung tangan lateks/nitril",
  "7. Sanitasi tangan dengan alkohol 70%",
  "8. Lewati air shower / sticky mat",
];

export default function GowningProcedurePanel({ position = [4.2, 1.8, -2.5], rotation = [0, -Math.PI / 2, 0] }: { position?: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Background Panel */}
      <mesh receiveShadow>
        <planeGeometry args={[1.4, 2.2]} />
        <meshStandardMaterial color="#ffffff" roughness={0.2} />
      </mesh>
      
      {/* Header */}
      <mesh position={[0, 0.95, 0.01]}>
        <planeGeometry args={[1.4, 0.2]} />
        <meshStandardMaterial color="#059669" />
      </mesh>
      <Text position={[0, 0.95, 0.02]} fontSize={0.07} color="white" fontWeight="bold">
        PROSEDUR GOWNING
      </Text>
      <Text position={[0, 0.8, 0.02]} fontSize={0.04} color="#059669" fontWeight="bold">
        AREA PRODUKSI KELAS C/D
      </Text>

      {/* Steps List */}
      <group position={[-0.6, 0.6, 0.02]}>
        {steps.map((step, i) => (
          <group key={i} position={[0, -i * 0.18, 0]}>
            <mesh position={[-0.05, 0, 0]}>
              <circleGeometry args={[0.02, 16]} />
              <meshBasicMaterial color="#059669" />
            </mesh>
            <Text position={[0, 0, 0]} fontSize={0.045} color="#1e293b" anchorX="left" maxWidth={1.1}>
              {step}
            </Text>
          </group>
        ))}
      </group>

      {/* Warning Footer */}
      <mesh position={[0, -0.9, 0.01]}>
        <planeGeometry args={[1.3, 0.25]} />
        <meshStandardMaterial color="#fef2f2" />
      </mesh>
      <Text position={[0, -0.9, 0.02]} fontSize={0.03} color="#dc2626" textAlign="center" maxWidth={1.2}>
        {"DILARANG membawa makanan, minuman, atau\nbenda pribadi (HP, perhiasan) ke area produksi."}
      </Text>
    </group>
  );
}
