import React from 'react';
import { Text, RoundedBox } from '@react-three/drei';
import { PHARMA_COLORS } from '../../shared/materials/pharmaMaterials';

export function TrainingFlowMap({ position = [0, 0, 0], rotation = [0, 0, 0] }: { position?: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[4.8, 3.4, 0.05]} radius={0.04}>
        <meshStandardMaterial color={PHARMA_COLORS.panelDark} roughness={0.4} />
      </RoundedBox>

      <Text position={[0, 1.45, 0.03]} fontSize={0.14} color={PHARMA_COLORS.panelHeader} fontWeight="bold">
        ALUR PROSES PRODUKSI SOLID (NON-STERIL)
      </Text>
      <mesh position={[0, 1.32, 0.03]}><planeGeometry args={[4.4, 0.005]} /><meshBasicMaterial color={PHARMA_COLORS.accentStrip} /></mesh>

      <group position={[0, 0, 0.03]}>
        {/* Steps */}
        {[
          { label: 'Weighing\n(Penimbangan)', x: -1.8, y: 0.7 },
          { label: 'Granulation\n(Granulasi)', x: 0, y: 0.7 },
          { label: 'Final Mixing\n(Pencampuran)', x: 1.8, y: 0.7 },
          { label: 'Tabletting\n(Pencetakan)', x: 1.8, y: -0.1 },
          { label: 'Coating\n(Penyalutan)', x: 0, y: -0.1 },
          { label: 'Blistering\n(Kemas Primer)', x: -1.8, y: -0.1 },
          { label: 'Secondary Pkg\n(Kemas Sekunder)', x: -1.8, y: -0.9 },
          { label: 'QA Release\n& Warehouse', x: 0, y: -0.9 },
        ].map((step, i) => (
          <group position={[step.x, step.y, 0]} key={i}>
            <RoundedBox args={[1.5, 0.5, 0.02]} radius={0.02}>
              <meshStandardMaterial color={PHARMA_COLORS.signageBlue} roughness={0.5} />
            </RoundedBox>
            <Text position={[0, 0, 0.015]} fontSize={0.075} color="#ffffff" textAlign="center" lineHeight={1.2}>
              {step.label}
            </Text>
          </group>
        ))}

        {/* Arrows */}
        <group position={[0, 0, 0]}>
          <Text position={[-0.9, 0.7, 0]} fontSize={0.15} color={PHARMA_COLORS.signageCyan}>{"\u2794"}</Text>
          <Text position={[0.9, 0.7, 0]} fontSize={0.15} color={PHARMA_COLORS.signageCyan}>{"\u2794"}</Text>
          <Text position={[1.8, 0.3, 0]} rotation={[0, 0, -Math.PI/2]} fontSize={0.15} color={PHARMA_COLORS.signageCyan}>{"\u2794"}</Text>
          
          <Text position={[0.9, -0.1, 0]} fontSize={0.15} color={PHARMA_COLORS.signageCyan}>{"\u2B05"}</Text>
          <Text position={[-0.9, -0.1, 0]} fontSize={0.15} color={PHARMA_COLORS.signageCyan}>{"\u2B05"}</Text>
          <Text position={[-1.8, -0.5, 0]} rotation={[0, 0, -Math.PI/2]} fontSize={0.15} color={PHARMA_COLORS.signageCyan}>{"\u2794"}</Text>
          
          <Text position={[-0.9, -0.9, 0]} fontSize={0.15} color={PHARMA_COLORS.signageCyan}>{"\u2794"}</Text>
        </group>
      </group>
    </group>
  );
}
