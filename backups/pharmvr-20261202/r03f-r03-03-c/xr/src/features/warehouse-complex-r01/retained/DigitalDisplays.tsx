import React, { useState, useEffect } from 'react';
import {Box} from '@react-three/drei';
import {WarehouseText as Text} from '../WarehouseText';
import { getWarehouseMaterials } from './WarehouseMaterials';

const mats = getWarehouseMaterials('medium');

export function DigitalStatusBoard({ position }: { position: [number, number, number] }) {
  const [temp, setTemp] = useState(24.5);
  const [rh, setRh] = useState(48);

  useEffect(() => {
    const interval = setInterval(() => {
      setTemp(t => t + (Math.random() - 0.5) * 0.2);
      setRh(r => r + (Math.random() - 0.5) * 1.0);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <group position={position}>
      {/* Screen */}
      <Box args={[2.5, 1.5, 0.1]} material={mats.digitalScreen} />
      <Box args={[2.6, 1.6, 0.05]} position={[0, 0, -0.05]} material={mats.stainless} />

      <Text font="/assets/fonts/Inter.woff" position={[-1.1, 0.5, 0.06]} fontSize={0.12} color="#94a3b8" anchorX="left" fontWeight="bold">
        WAREHOUSE MONITORING
      </Text>

      <Text font="/assets/fonts/Inter.woff" position={[-1.1, 0.2, 0.06]} fontSize={0.25} color="#22c55e" anchorX="left" fontWeight="bold">
        STATUS: NORMAL
      </Text>

      <group position={[-1.1, -0.3, 0.06]}>
        <Text font="/assets/fonts/Inter.woff" fontSize={0.15} color="#38bdf8" anchorX="left">
          TEMP: {temp.toFixed(1)}°C
        </Text>
        <Text font="/assets/fonts/Inter.woff" position={[0, -0.2, 0]} fontSize={0.15} color="#38bdf8" anchorX="left">
          RH: {rh.toFixed(0)}%
        </Text>
      </group>

      <group position={[0.2, -0.3, 0.06]}>
        <Text font="/assets/fonts/Inter.woff" fontSize={0.12} color="#94a3b8" anchorX="left">Pending QC: 12 Lots</Text>
        <Text font="/assets/fonts/Inter.woff" position={[0, -0.2, 0]} fontSize={0.12} color="#22c55e" anchorX="left">Approved: 86 Lots</Text>
      </group>
    </group>
  );
}

export function EmergencyExitSign({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <Box args={[0.5, 0.25, 0.05]}>
        <meshBasicMaterial color="#166534" />
      </Box>
      <Text font="/assets/fonts/Inter.woff" position={[0, 0, 0.03]} fontSize={0.12} color="white" fontWeight="bold">
        EXIT →
      </Text>
      <pointLight intensity={0.5} distance={2} color="#22c55e" />
    </group>
  );
}
