import React from 'react';
import { Box, Plane, Text } from '@react-three/drei';

function Arrow({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <Box args={[0.2, 0.02, 0.02]}>
        <meshBasicMaterial color="#22d3ee" />
      </Box>
      <Box args={[0.05, 0.05, 0.02]} position={[0.1, 0, 0]} rotation={[0, 0, Math.PI / 4]}>
        <meshBasicMaterial color="#22d3ee" />
      </Box>
    </group>
  );
}

export function ProcessFlowBoard({ position = [5.9, 2.25, 0] }: { position?: [number, number, number] }) {
  const steps = [
    "Penerimaan", "Penyimpanan", "Penimbangan", "Produksi", 
    "QC", "Packaging", "Produk Jadi", "Distribusi"
  ];

  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      {/* Board Base */}
      <Plane args={[4, 1.2]}>
        <meshStandardMaterial color="#0f172a" />
      </Plane>
      <Box args={[4.05, 1.25, 0.02]} position={[0, 0, -0.01]}>
        <meshStandardMaterial color="white" />
      </Box>

      <Text position={[0, 0.5, 0.01]} fontSize={0.08} fontWeight="bold" color="white">
        ALUR PROSES PRODUK / PRODUCT FLOW
      </Text>

      {/* Steps Flow */}
      <group position={[-1.7, 0, 0.01]}>
        {steps.map((step, i) => (
          <group key={i} position={[i * 0.48, 0, 0]}>
            <Box args={[0.4, 0.2, 0.01]}>
              <meshStandardMaterial color="#1e3a5f" />
            </Box>
            <Text position={[0, 0, 0.01]} fontSize={0.03} color="white" textAlign="center" maxWidth={0.35}>
              {step}
            </Text>
            {i < steps.length - 1 && (
              <Arrow position={[0.24, 0, 0]} rotation={[0, 0, 0]} />
            )}
          </group>
        ))}
      </group>
    </group>
  );
}

export function PersonnelFlowMap({ position = [5.9, 0.8, 0] }: { position?: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      {/* Board Base */}
      <Plane args={[4, 1.2]}>
        <meshStandardMaterial color="#0f172a" />
      </Plane>
      <Box args={[4.05, 1.25, 0.02]} position={[0, 0, -0.01]}>
        <meshStandardMaterial color="white" />
      </Box>

      <Text position={[-0.8, 0.5, 0.01]} fontSize={0.08} fontWeight="bold" color="white" anchorX="left">
        DENAH AREA & ALUR PERSONEL
      </Text>

      {/* Map Graphic (Simplified) */}
      <group position={[-0.5, -0.1, 0.01]}>
        {/* Rooms */}
        <Box args={[1, 0.6, 0.01]} position={[-1, 0, 0]}><meshStandardMaterial color="#334155" /></Box>
        <Text position={[-1, 0, 0.01]} fontSize={0.04} color="white">Lobby</Text>
        
        <Box args={[1, 0.6, 0.01]} position={[0.1, 0, 0]}><meshStandardMaterial color="#1e3a5f" /></Box>
        <Text position={[0.1, 0, 0.01]} fontSize={0.04} color="white">Training</Text>
        
        <Box args={[1, 0.6, 0.01]} position={[1.2, 0, 0]}><meshStandardMaterial color="#1e293b" /></Box>
        <Text position={[1.2, 0, 0.01]} fontSize={0.04} color="white">Gowning</Text>

        {/* You Are Here */}
        <mesh position={[0.1, 0.1, 0.02]}>
          <circleGeometry args={[0.02, 16]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        <Text position={[0.1, 0.15, 0.02]} fontSize={0.025} color="#ef4444">ANDA DI SINI</Text>

        {/* Legend */}
        <group position={[1.0, 0.4, 0]}>
          <group position={[0, 0, 0]}>
            <Box args={[0.1, 0.02, 0.01]} material-color="#3b82f6" position={[-0.1, 0, 0]} />
            <Text position={[0, 0, 0]} fontSize={0.02} anchorX="left" color="white">Alur Personel</Text>
          </group>
          <group position={[0, -0.05, 0]}>
            <Box args={[0.1, 0.02, 0.01]} material-color="#f59e0b" position={[-0.1, 0, 0]} />
            <Text position={[0, -0.05, 0]} fontSize={0.02} anchorX="left" color="white">Alur Material</Text>
          </group>
          <group position={[0, -0.1, 0]}>
            <Box args={[0.1, 0.02, 0.01]} material-color="#22c55e" position={[-0.1, 0, 0]} />
            <Text position={[0, -0.1, 0]} fontSize={0.02} anchorX="left" color="white">Emergency Exit</Text>
          </group>
        </group>
      </group>
    </group>
  );
}
