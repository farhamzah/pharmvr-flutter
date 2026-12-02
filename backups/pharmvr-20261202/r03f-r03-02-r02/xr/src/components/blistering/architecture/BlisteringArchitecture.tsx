import React from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import {
  CleanroomHVAC,
  CleanroomPressureMonitorSetV2,
  CleanroomRecessedLighting,
  CleanroomShell,
  ProductionDoor,
} from '../../production-kit';
import Thermohygrometer from '../../equipment/Thermohygrometer';

const ROOM = {
  width: 14,
  length: 10,
  height: 3.8,
};

const HALF_W = ROOM.width / 2;
const HALF_D = ROOM.length / 2;
const FRONT_WALL_Z = HALF_D - 0.035;
const BACK_WALL_Z = -HALF_D + 0.035;
const RIGHT_WALL_X = HALF_W - 0.035;

const DOOR_OPENINGS = [
  { wall: 'front' as const, center: -4.8, width: 1.18, padding: 0.08 },
  { wall: 'front' as const, center: 4.8, width: 1.18, padding: 0.08 },
];

const BlisteringSolidEnvelope: React.FC = () => (
  <group>
    <mesh position={[0, -0.16, 0]} receiveShadow>
      <boxGeometry args={[ROOM.width + 0.42, 0.32, ROOM.length + 0.42]} />
      <meshStandardMaterial color="#dce8ec" roughness={0.62} metalness={0.01} />
    </mesh>
    <mesh position={[0, ROOM.height + 0.18, 0]} receiveShadow>
      <boxGeometry args={[ROOM.width + 0.54, 0.36, ROOM.length + 0.54]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.84} metalness={0} />
    </mesh>
    <mesh position={[0, ROOM.height + 0.015, HALF_D + 0.13]} receiveShadow>
      <boxGeometry args={[ROOM.width + 0.56, 0.18, 0.26]} />
      <meshStandardMaterial color="#e2ebef" roughness={0.74} metalness={0.02} />
    </mesh>
    <mesh position={[0, ROOM.height + 0.015, -HALF_D - 0.13]} receiveShadow>
      <boxGeometry args={[ROOM.width + 0.56, 0.18, 0.26]} />
      <meshStandardMaterial color="#e2ebef" roughness={0.74} metalness={0.02} />
    </mesh>
    <mesh position={[HALF_W + 0.13, ROOM.height + 0.015, 0]} receiveShadow>
      <boxGeometry args={[0.26, 0.18, ROOM.length + 0.56]} />
      <meshStandardMaterial color="#e2ebef" roughness={0.74} metalness={0.02} />
    </mesh>
    <mesh position={[-HALF_W - 0.13, ROOM.height + 0.015, 0]} receiveShadow>
      <boxGeometry args={[0.26, 0.18, ROOM.length + 0.56]} />
      <meshStandardMaterial color="#e2ebef" roughness={0.74} metalness={0.02} />
    </mesh>
  </group>
);

const EpoxyFloorFinish: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
      <planeGeometry args={[ROOM.width - 0.35, ROOM.length - 0.35]} />
      <meshStandardMaterial color="#d7e2e7" transparent opacity={0.18} roughness={0.22} metalness={0.02} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.85, 0.012, 0]}>
      <planeGeometry args={[9.9, 2.15]} />
      <meshBasicMaterial color="#0ea5e9" transparent opacity={0.038} depthWrite={false} />
    </mesh>
    <Text position={[0.85, 0.024, -1.28]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.06} color="#0ea5e9" fontWeight="bold">
      BLISTER LINE CONTROL ZONE
    </Text>
  </group>
);

const WallProtectionStrips: React.FC = () => (
  <group>
    <mesh position={[0, 1.16, FRONT_WALL_Z - 0.014]}>
      <boxGeometry args={[ROOM.width - 0.48, 0.052, 0.026]} />
      <meshStandardMaterial color="#7ea4b8" roughness={0.42} metalness={0.08} />
    </mesh>
    <mesh position={[0, 1.16, BACK_WALL_Z + 0.014]}>
      <boxGeometry args={[ROOM.width - 0.48, 0.052, 0.026]} />
      <meshStandardMaterial color="#7ea4b8" roughness={0.42} metalness={0.08} />
    </mesh>
    <mesh position={[-RIGHT_WALL_X + 0.014, 1.16, 0]}>
      <boxGeometry args={[0.026, 0.052, ROOM.length - 0.48]} />
      <meshStandardMaterial color="#7ea4b8" roughness={0.42} metalness={0.08} />
    </mesh>
    <mesh position={[RIGHT_WALL_X - 0.014, 1.16, 0]}>
      <boxGeometry args={[0.026, 0.052, ROOM.length - 0.48]} />
      <meshStandardMaterial color="#7ea4b8" roughness={0.42} metalness={0.08} />
    </mesh>
  </group>
);

const RoomStatusBoard: React.FC = () => (
  <group position={[-3.2, 1.72, FRONT_WALL_Z + 0.018]} rotation={[0, Math.PI, 0]}>
    <RoundedBox args={[1.18, 0.72, 0.035]} radius={0.02}>
      <meshStandardMaterial color="#f8fafc" roughness={0.54} metalness={0.06} />
    </RoundedBox>
    <Text position={[-0.5, 0.24, 0.026]} fontSize={0.038} color="#0f172a" fontWeight="bold" anchorX="left">
      ROOM STATUS
    </Text>
    {['CLEANED', 'LINE CLEARED', 'READY'].map((line, index) => (
      <Text key={line} position={[-0.5, 0.08 - index * 0.14, 0.026]} fontSize={0.03} color="#15803d" fontWeight="bold" anchorX="left">
        {line}
      </Text>
    ))}
  </group>
);

const MaterialPassbox: React.FC = () => (
  <group position={[RIGHT_WALL_X, 1.32, -3.05]} rotation={[0, -Math.PI / 2, 0]}>
    <RoundedBox args={[1.1, 0.78, 0.16]} radius={0.025} castShadow>
      <meshStandardMaterial color="#d9e3ea" roughness={0.46} metalness={0.28} />
    </RoundedBox>
    <RoundedBox position={[0, 0.02, 0.095]} args={[0.78, 0.46, 0.028]} radius={0.018}>
      <meshPhysicalMaterial color="#c7efff" transparent opacity={0.32} roughness={0.08} transmission={0.35} />
    </RoundedBox>
    <Text position={[0, 0.5, 0.105]} fontSize={0.033} color="#0f172a" fontWeight="bold">
      MATERIAL PASSBOX
    </Text>
    <Text position={[0, -0.36, 0.105]} fontSize={0.024} color="#15803d" fontWeight="bold">
      INTERLOCK READY
    </Text>
  </group>
);

const DoorInstructionSign: React.FC = () => (
  <group position={[-5.9, 2.7, FRONT_WALL_Z + 0.014]} rotation={[0, Math.PI, 0]}>
    <RoundedBox args={[1.16, 0.32, 0.03]} radius={0.016}>
      <meshStandardMaterial color="#e2e8f0" roughness={0.58} metalness={0.04} />
    </RoundedBox>
    <Text position={[0, 0.065, 0.024]} fontSize={0.03} color="#0f172a" fontWeight="bold">
      PRIMARY PACKAGING
    </Text>
    <Text position={[0, -0.065, 0.024]} fontSize={0.021} color="#334155">
      PPE + LINE CLEARANCE REQUIRED
    </Text>
  </group>
);

export const BlisteringArchitecture: React.FC = () => (
  <group>
    <BlisteringSolidEnvelope />
    <CleanroomShell
      width={ROOM.width}
      depth={ROOM.length}
      height={ROOM.height}
      roomName="PRIMARY PACKAGING ROOM - BLISTERING"
      roomClass="GMP CONTROLLED PRODUCTION AREA - CLASS D"
      covedCornerRadius={0.14}
      wallCeilingCoveRadius={0.12}
      wallWallCoveRadius={0.12}
      covedCornerColor="#e8f0f2"
      covedCornerSegments={8}
      doorOpenings={DOOR_OPENINGS}
      showSolidEnvelope
      solidEnvelopeColor="#eef4f5"
    >
      <EpoxyFloorFinish />
      <CleanroomRecessedLighting
        roomWidth={ROOM.width}
        roomDepth={ROOM.length}
        roomHeight={ROOM.height}
        columns={4}
        rows={2}
      />
      <CleanroomHVAC width={ROOM.width} depth={ROOM.length} height={ROOM.height} showAirflow />
      <ProductionDoor
        label="PERSONNEL ENTRY"
        subtitle="PRIMARY PACKAGING"
        statusLabel="INTERLOCK"
        status="locked"
        position={[-4.8, 1.05, FRONT_WALL_Z + 0.02]}
        rotation={[0, Math.PI, 0]}
      />
      <ProductionDoor
        label="MATERIAL EXIT"
        subtitle="TO SECONDARY PACKING"
        statusLabel="READY"
        status="ready"
        position={[4.8, 1.05, FRONT_WALL_Z + 0.02]}
        rotation={[0, Math.PI, 0]}
      />
      <CleanroomPressureMonitorSetV2
        roomName="BLISTERING"
        pressurePa={15}
        targetMin={10}
        targetMax={25}
        position={[-2.05, 1.5, FRONT_WALL_Z + 0.02]}
        rotation={[0, Math.PI, 0]}
        showHotspot={false}
      />
      <Thermohygrometer
        position={[-2.05, 1.05, FRONT_WALL_Z + 0.02]}
        rotation={[0, Math.PI, 0]}
        temperature={22.4}
        humidity={45.2}
        status="normal"
      />
      <RoomStatusBoard />
      <DoorInstructionSign />
      <WallProtectionStrips />
      <MaterialPassbox />
    </CleanroomShell>
  </group>
);
