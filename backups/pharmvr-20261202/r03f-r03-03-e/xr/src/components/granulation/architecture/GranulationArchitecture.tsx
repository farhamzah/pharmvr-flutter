import React from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  CleanroomHVAC,
  CleanroomPressureMonitorSetV2,
  CleanroomRecessedLighting,
  CleanroomShell,
  ProductionDoor,
} from '../../production-kit';

const ROOM = {
  width: 14,
  length: 10,
  height: 4.5,
};

const FRONT_WALL_Z = ROOM.length / 2 - 0.035;
const WALL_BACKING_THICKNESS = 0.36;
const DOOR_OPENINGS = [
  { wall: 'front' as const, center: -5.5, width: 1.25, padding: 0.02 },
  { wall: 'front' as const, center: 5.5, width: 1.25, padding: 0.02 },
];

const GranulationSolidEnvelope: React.FC = () => {
  const halfW = ROOM.width / 2;
  const halfD = ROOM.length / 2;
  const wallY = ROOM.height / 2;

  return (
    <group>
      <mesh position={[0, -WALL_BACKING_THICKNESS / 2, 0]} receiveShadow>
        <boxGeometry args={[ROOM.width + WALL_BACKING_THICKNESS, WALL_BACKING_THICKNESS, ROOM.length + WALL_BACKING_THICKNESS]} />
        <meshStandardMaterial color="#dbe7ea" roughness={0.58} metalness={0.02} />
      </mesh>
      <mesh position={[0, ROOM.height + WALL_BACKING_THICKNESS / 2, 0]} receiveShadow>
        <boxGeometry args={[ROOM.width + WALL_BACKING_THICKNESS, WALL_BACKING_THICKNESS, ROOM.length + WALL_BACKING_THICKNESS]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.82} metalness={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, wallY, -halfD - WALL_BACKING_THICKNESS / 2]} receiveShadow>
        <boxGeometry args={[ROOM.width + WALL_BACKING_THICKNESS * 2, ROOM.height, WALL_BACKING_THICKNESS]} />
        <meshStandardMaterial color="#e9f1f3" roughness={0.78} metalness={0.01} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, wallY, halfD + WALL_BACKING_THICKNESS / 2]} receiveShadow>
        <boxGeometry args={[ROOM.width + WALL_BACKING_THICKNESS * 2, ROOM.height, WALL_BACKING_THICKNESS]} />
        <meshStandardMaterial color="#e9f1f3" roughness={0.78} metalness={0.01} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-halfW - WALL_BACKING_THICKNESS / 2, wallY, 0]} receiveShadow>
        <boxGeometry args={[WALL_BACKING_THICKNESS, ROOM.height, ROOM.length + WALL_BACKING_THICKNESS * 2]} />
        <meshStandardMaterial color="#e9f1f3" roughness={0.78} metalness={0.01} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[halfW + WALL_BACKING_THICKNESS / 2, wallY, 0]} receiveShadow>
        <boxGeometry args={[WALL_BACKING_THICKNESS, ROOM.height, ROOM.length + WALL_BACKING_THICKNESS * 2]} />
        <meshStandardMaterial color="#e9f1f3" roughness={0.78} metalness={0.01} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const GranulationGeometryDebug: React.FC = () => {
  const halfW = ROOM.width / 2;
  const halfD = ROOM.length / 2;
  const lineColor = '#ef4444';
  const labelColor = '#991b1b';

  return (
    <group>
      <mesh position={[0, ROOM.height + 0.035, -halfD]}>
        <boxGeometry args={[ROOM.width, 0.035, 0.035]} />
        <meshBasicMaterial color={lineColor} />
      </mesh>
      <mesh position={[0, ROOM.height + 0.035, halfD]}>
        <boxGeometry args={[ROOM.width, 0.035, 0.035]} />
        <meshBasicMaterial color={lineColor} />
      </mesh>
      <mesh position={[-halfW, ROOM.height + 0.035, 0]}>
        <boxGeometry args={[0.035, 0.035, ROOM.length]} />
        <meshBasicMaterial color={lineColor} />
      </mesh>
      <mesh position={[halfW, ROOM.height + 0.035, 0]}>
        <boxGeometry args={[0.035, 0.035, ROOM.length]} />
        <meshBasicMaterial color={lineColor} />
      </mesh>
      <Text position={[-halfW + 0.18, 2.35, 0]} rotation={[0, Math.PI / 2, 0]} fontSize={0.16} color={labelColor} fontWeight="bold">
        LEFT WALL
      </Text>
      <Text position={[halfW - 0.18, 2.35, 0]} rotation={[0, -Math.PI / 2, 0]} fontSize={0.16} color={labelColor} fontWeight="bold">
        RIGHT WALL
      </Text>
      <Text position={[0, 2.35, -halfD + 0.18]} fontSize={0.16} color={labelColor} fontWeight="bold">
        BACK WALL
      </Text>
      <Text position={[0, ROOM.height - 0.18, 0]} rotation={[Math.PI / 2, 0, 0]} fontSize={0.16} color={labelColor} fontWeight="bold">
        CEILING
      </Text>
    </group>
  );
};

export const GranulationArchitecture: React.FC = () => {
  const showGeometryDebug =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('geom') === '1';

  return (
    <group>
      <GranulationSolidEnvelope />
      <CleanroomShell
        width={ROOM.width}
        depth={ROOM.length}
        height={ROOM.height}
        roomName="GRANULATION ROOM"
        roomClass="Pharmaceutical Granulation & Drying Module"
        covedCornerRadius={0.14}
        wallCeilingCoveRadius={0.14}
        wallWallCoveRadius={0.14}
        covedCornerColor="#e8f0f2"
        covedCornerSegments={8}
        doorOpenings={DOOR_OPENINGS}
        showSolidEnvelope
      >
        <CleanroomRecessedLighting
          roomWidth={ROOM.width}
          roomDepth={ROOM.length}
          roomHeight={ROOM.height}
          columns={3}
          rows={2}
        />
        <CleanroomHVAC width={ROOM.width} depth={ROOM.length} height={ROOM.height} showAirflow />
        <ProductionDoor
          label="GRANULATION"
          subtitle="CONTROLLED ENTRY"
          statusLabel="INTERLOCK"
          status="locked"
          position={[-5.5, 1.05, FRONT_WALL_Z + 0.02]}
          rotation={[0, Math.PI, 0]}
        />
        <ProductionDoor
          label="GRANULATION"
          subtitle="MATERIAL FLOW"
          statusLabel="READY"
          status="ready"
          position={[5.5, 1.05, FRONT_WALL_Z + 0.02]}
          rotation={[0, Math.PI, 0]}
        />
        <CleanroomPressureMonitorSetV2
          roomName="GRANULATION"
          pressurePa={18}
          targetMin={10}
          targetMax={25}
          placement="right-of-door"
          position={[6.28, 1.5, FRONT_WALL_Z]}
          rotation={[0, Math.PI, 0]}
          showHotspot={false}
        />
      </CleanroomShell>
      {showGeometryDebug && <GranulationGeometryDebug />}
    </group>
  );
};
