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
  width: 8,
  length: 7,
  height: 4.0,
};

const HALF_W = ROOM.width / 2;
const HALF_D = ROOM.length / 2;
const FRONT_WALL_Z = HALF_D - 0.035;
const BACK_WALL_Z = -HALF_D + 0.035;
const RIGHT_WALL_X = HALF_W - 0.035;

const DOOR_OPENINGS = [
  { wall: 'front' as const, center: -2.5, width: 1.18, padding: 0.08 },
  { wall: 'front' as const, center: 2.5, width: 1.18, padding: 0.08 },
  { wall: 'right' as const, center: 0.55, width: 1.18, padding: 0.08 },
];

const EpoxyFloorFinish: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
      <planeGeometry args={[ROOM.width - 0.28, ROOM.length - 0.28]} />
      <meshStandardMaterial color="#d7e2e7" transparent opacity={0.18} roughness={0.22} metalness={0.02} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.009, 0]}>
      <ringGeometry args={[1.5, 1.52, 72]} />
      <meshBasicMaterial color="#0ea5e9" transparent opacity={0.16} depthWrite={false} />
    </mesh>
    <Text position={[0, 0.018, -1.8]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.08} color="#0ea5e9" fontWeight="bold">
      COATING MACHINE ZONE
    </Text>
  </group>
);

const WallProtectionStrips: React.FC = () => (
  <group>
    <mesh position={[0, 1.16, FRONT_WALL_Z - 0.014]}>
      <boxGeometry args={[ROOM.width - 0.42, 0.052, 0.026]} />
      <meshStandardMaterial color="#7ea4b8" roughness={0.42} metalness={0.08} />
    </mesh>
    <mesh position={[0, 1.16, BACK_WALL_Z + 0.014]}>
      <boxGeometry args={[ROOM.width - 0.42, 0.052, 0.026]} />
      <meshStandardMaterial color="#7ea4b8" roughness={0.42} metalness={0.08} />
    </mesh>
    <mesh position={[-RIGHT_WALL_X + 0.014, 1.16, 0]}>
      <boxGeometry args={[0.026, 0.052, ROOM.length - 0.42]} />
      <meshStandardMaterial color="#7ea4b8" roughness={0.42} metalness={0.08} />
    </mesh>
    <mesh position={[RIGHT_WALL_X - 0.014, 1.16, 0]}>
      <boxGeometry args={[0.026, 0.052, ROOM.length - 0.42]} />
      <meshStandardMaterial color="#7ea4b8" roughness={0.42} metalness={0.08} />
    </mesh>
  </group>
);

const RoomStatusBoard: React.FC = () => (
  <group position={[-1.45, 1.72, FRONT_WALL_Z + 0.018]} rotation={[0, Math.PI, 0]}>
    <RoundedBox args={[1.1, 0.66, 0.035]} radius={0.018}>
      <meshStandardMaterial color="#f8fafc" roughness={0.54} metalness={0.06} />
    </RoundedBox>
    <Text position={[-0.47, 0.22, 0.026]} fontSize={0.036} color="#0f172a" fontWeight="bold" anchorX="left">
      ROOM STATUS
    </Text>
    {['CLEANED', 'LINE CLEARED', 'READY'].map((line, index) => (
      <Text key={line} position={[-0.47, 0.06 - index * 0.13, 0.026]} fontSize={0.029} color="#15803d" fontWeight="bold" anchorX="left">
        {line}
      </Text>
    ))}
  </group>
);

const MaterialPassbox: React.FC = () => (
  <group position={[RIGHT_WALL_X, 1.24, 2.12]} rotation={[0, -Math.PI / 2, 0]}>
    <RoundedBox args={[0.9, 0.62, 0.14]} radius={0.025} castShadow>
      <meshStandardMaterial color="#d9e3ea" roughness={0.46} metalness={0.28} />
    </RoundedBox>
    <RoundedBox position={[0, 0.03, 0.085]} args={[0.62, 0.32, 0.026]} radius={0.014}>
      <meshPhysicalMaterial color="#c7efff" transparent opacity={0.3} roughness={0.08} transmission={0.28} />
    </RoundedBox>
    <mesh position={[0, -0.38, 0.09]}>
      <boxGeometry args={[0.78, 0.065, 0.034]} />
      <meshStandardMaterial color="#94a3b8" roughness={0.32} metalness={0.45} />
    </mesh>
    <Text position={[0, 0.39, 0.096]} fontSize={0.03} color="#0f172a" fontWeight="bold">
      MATERIAL PASSBOX
    </Text>
    <Text position={[0, -0.28, 0.096]} fontSize={0.022} color="#15803d" fontWeight="bold">
      INTERLOCK READY
    </Text>
  </group>
);

const ObservationWindow: React.FC = () => (
  <group position={[RIGHT_WALL_X, 2.35, -2.18]} rotation={[0, -Math.PI / 2, 0]}>
    <RoundedBox args={[1.12, 0.62, 0.08]} radius={0.018}>
      <meshStandardMaterial color="#cbd5e1" roughness={0.34} metalness={0.38} />
    </RoundedBox>
    <RoundedBox position={[0, 0, 0.052]} args={[0.86, 0.4, 0.022]} radius={0.012}>
      <meshPhysicalMaterial color="#dff7ff" transparent opacity={0.24} roughness={0.08} transmission={0.26} />
    </RoundedBox>
    <Text position={[0, -0.42, 0.067]} fontSize={0.025} color="#334155" fontWeight="bold">
      OBSERVATION WINDOW
    </Text>
  </group>
);

const CoatingSolidEnvelope: React.FC = () => (
  <group>
    <mesh position={[0, -0.16, 0]} receiveShadow>
      <boxGeometry args={[ROOM.width + 0.42, 0.32, ROOM.length + 0.42]} />
      <meshStandardMaterial color="#dce8ec" roughness={0.62} metalness={0.01} />
    </mesh>
    <mesh position={[0, ROOM.height + 0.18, 0]} receiveShadow>
      <boxGeometry args={[ROOM.width + 0.54, 0.36, ROOM.length + 0.54]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.84} metalness={0} />
    </mesh>
    <mesh position={[0, ROOM.height - 0.04, HALF_D + 0.15]}>
      <boxGeometry args={[ROOM.width + 0.46, 0.18, 0.3]} />
      <meshStandardMaterial color="#e8f0f2" roughness={0.76} metalness={0.01} />
    </mesh>
    <mesh position={[0, ROOM.height - 0.04, -HALF_D - 0.15]}>
      <boxGeometry args={[ROOM.width + 0.46, 0.18, 0.3]} />
      <meshStandardMaterial color="#e8f0f2" roughness={0.76} metalness={0.01} />
    </mesh>
    <mesh position={[HALF_W + 0.15, ROOM.height - 0.04, 0]}>
      <boxGeometry args={[0.3, 0.18, ROOM.length + 0.46]} />
      <meshStandardMaterial color="#e8f0f2" roughness={0.76} metalness={0.01} />
    </mesh>
    <mesh position={[-HALF_W - 0.15, ROOM.height - 0.04, 0]}>
      <boxGeometry args={[0.3, 0.18, ROOM.length + 0.46]} />
      <meshStandardMaterial color="#e8f0f2" roughness={0.76} metalness={0.01} />
    </mesh>
  </group>
);

const DoorInstructionSign: React.FC = () => (
  <group position={[-2.5, 2.62, FRONT_WALL_Z + 0.018]} rotation={[0, Math.PI, 0]}>
    <RoundedBox args={[1.08, 0.3, 0.032]} radius={0.014}>
      <meshStandardMaterial color="#e2e8f0" roughness={0.58} metalness={0.04} />
    </RoundedBox>
    <Text position={[0, 0.06, 0.024]} fontSize={0.028} color="#0f172a" fontWeight="bold">
      AUTHORIZED PERSONNEL
    </Text>
    <Text position={[0, -0.06, 0.024]} fontSize={0.02} color="#334155">
      PPE + LINE CLEARANCE REQUIRED
    </Text>
  </group>
);

export const CoatingArchitecture: React.FC = () => (
  <group>
    <CoatingSolidEnvelope />
    <CleanroomShell
      width={ROOM.width}
      depth={ROOM.length}
      height={ROOM.height}
      roomName="TABLET COATING ROOM"
      roomClass="GMP PRODUCTION AREA - CLASS D"
      covedCornerRadius={0.13}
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
        columns={3}
        rows={2}
      />
      <CleanroomHVAC width={ROOM.width} depth={ROOM.length} height={ROOM.height} showAirflow />
      <ProductionDoor
        label="COATING ROOM"
        subtitle="CONTROLLED ENTRY"
        statusLabel="INTERLOCK"
        status="locked"
        position={[-2.5, 1.05, FRONT_WALL_Z + 0.02]}
        rotation={[0, Math.PI, 0]}
      />
      <ProductionDoor
        label="MATERIAL EXIT"
        subtitle="CONTROLLED FLOW"
        statusLabel="READY"
        status="ready"
        position={[2.5, 1.05, FRONT_WALL_Z + 0.02]}
        rotation={[0, Math.PI, 0]}
      />
      <ProductionDoor
        label="COATING AIRLOCK"
        subtitle="SERVICE ACCESS"
        statusLabel="INTERLOCK"
        status="locked"
        position={[RIGHT_WALL_X + 0.02, 1.05, 0.55]}
        rotation={[0, -Math.PI / 2, 0]}
      />
      <CleanroomPressureMonitorSetV2
        roomName="COATING"
        pressurePa={15}
        targetMin={10}
        targetMax={25}
        placement="right-of-door"
        position={[-0.35, 1.5, FRONT_WALL_Z + 0.02]}
        rotation={[0, Math.PI, 0]}
        showHotspot={false}
      />
      <Thermohygrometer
        position={[-0.35, 1.05, FRONT_WALL_Z + 0.02]}
        rotation={[0, Math.PI, 0]}
        temperature={22.3}
        humidity={44.5}
        status="normal"
      />
      <RoomStatusBoard />
      <DoorInstructionSign />
      <WallProtectionStrips />
      <MaterialPassbox />
      <ObservationWindow />
    </CleanroomShell>
  </group>
);

export default CoatingArchitecture;
